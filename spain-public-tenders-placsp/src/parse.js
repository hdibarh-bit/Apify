import { XMLParser } from 'fast-xml-parser';

// Parser for the official PLACSP ATOM/CODICE syndication feeds (Ministerio de Hacienda).
const ARRAYS = new Set(['entry', 'link', 'PartyIdentification', 'RequiredCommodityClassification', 'TenderResult',
    'ProcurementProjectLot', 'WinningParty', 'AdditionalDocumentReference', 'deleted-entry']);
const parser = new XMLParser({
    removeNSPrefix: true,
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    textNodeName: '#text',
    parseTagValue: false,
    parseAttributeValue: false,
    trimValues: true,
    isArray: (name) => ARRAYS.has(name),
});

export const STATUS = { PRE: 'Prior notice', PUB: 'Open for bids', EV: 'Under evaluation', ADJ: 'Awarded', RES: 'Resolved (contract signed)', ANUL: 'Cancelled' };
export const TYPES = {
    1: 'Supplies', 2: 'Services', 3: 'Works', 21: 'Public service management', 22: 'Services concession',
    31: 'Public works concession', 32: 'Works concession', 40: 'Public-private partnership', 7: 'Special administrative',
    8: 'Private', 50: 'Patrimonial', 999: 'Other',
};
export const PROCEDURES = {
    1: 'Open', 2: 'Restricted', 3: 'Negotiated without publicity', 4: 'Negotiated with publicity', 5: 'Competitive dialogue',
    6: 'Minor contract', 7: 'Based on framework agreement', 8: 'Design contest', 9: 'Simplified open', 10: 'Innovation partnership',
    11: 'Based on innovation partnership', 12: 'Based on dynamic purchasing system', 13: 'Competitive procedure with negotiation',
    100: 'Internal rules', 999: 'Other',
};
export const RESULTS = {
    1: 'Provisionally awarded', 2: 'Definitively awarded', 3: 'Void (no valid bids)', 4: 'Withdrawn', 5: 'Renounced',
    6: 'Provisionally void', 7: 'Definitively void', 8: 'Awarded', 9: 'Contract signed', 10: 'Best bidder: documentation requested',
    11: 'Best bidder: award proposed',
};

const txt = (x) => {
    if (x == null) return null;
    if (Array.isArray(x)) return txt(x[0]);
    if (typeof x === 'object') return x['#text'] != null ? String(x['#text']) : null;
    const s = String(x).trim();
    return s || null;
};
const num = (x) => {
    const s = txt(x);
    if (s == null) return null;
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
};
const arr = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);
const ids = (party) => {
    const out = {};
    for (const pi of arr(party?.PartyIdentification)) {
        const id = pi?.ID;
        const scheme = (id && typeof id === 'object' && id['@_schemeName']) || 'ID';
        const v = txt(id);
        if (v) out[scheme] = v;
    }
    return out;
};
// Spanish legal-entity tax IDs (CIF) start with a letter in this set; personal NIF/NIE start with a digit or X/Y/Z/K/L/M.
const COMPANY_NIF = /^[ABCDEFGHJNPQRSUVW]\d{7}[0-9A-J]$/i;
export const isCompanyNif = (nif) => COMPANY_NIF.test(String(nif || '').replace(/[\s.-]/g, ''));

function parentChain(p) {
    const names = [];
    let cur = p?.ParentLocatedParty;
    while (cur && names.length < 10) {
        const n = txt(cur?.PartyName?.Name);
        if (n) names.push(n);
        cur = cur.ParentLocatedParty;
    }
    return names;
}

function winners(tr) {
    return arr(tr?.WinningParty).map((w) => {
        const i = ids(w);
        const nif = i.NIF || i.CIF || null;
        const company = nif ? isCompanyNif(nif) : false;
        return {
            name: company ? txt(w?.PartyName?.Name) : null,
            taxId: company ? nif : null,
            isCompany: company,
            regionCode: txt(w?.PhysicalLocation?.CountrySubentityCode),
            country: txt(w?.PhysicalLocation?.Address?.Country?.IdentificationCode),
        };
    });
}

function awards(cfs) {
    return arr(cfs?.TenderResult).map((tr) => {
        const code = txt(tr?.ResultCode);
        const total = tr?.AwardedTenderedProject?.LegalMonetaryTotal;
        return {
            lot: txt(tr?.AwardedTenderedProject?.ProcurementProjectLotID),
            result: RESULTS[code] || code,
            awardDate: txt(tr?.AwardDate),
            receivedTenders: num(tr?.ReceivedTenderQuantity),
            smeAwarded: txt(tr?.SMEAwardedIndicator) == null ? null : txt(tr?.SMEAwardedIndicator) === 'true',
            winners: winners(tr),
            amountExclTax: num(total?.TaxExclusiveAmount),
            amountInclTax: num(total?.PayableAmount),
            contractDate: txt(tr?.Contract?.IssueDate),
        };
    });
}

export function entryToItem(e, source) {
    const cfs = e?.ContractFolderStatus;
    if (!cfs) return null;
    const party = cfs?.LocatedContractingParty?.Party;
    const pid = ids(party);
    const proj = cfs?.ProcurementProject;
    const budget = proj?.BudgetAmount;
    const status = txt(cfs?.ContractFolderStatusCode);
    const type = txt(proj?.TypeCode);
    const proc = txt(cfs?.TenderingProcess?.ProcedureCode);
    const deadline = cfs?.TenderingProcess?.TenderSubmissionDeadlinePeriod;
    const loc = proj?.RealizedLocation;
    const cpv = [...new Set([...arr(proj?.RequiredCommodityClassification), ...arr(cfs?.ProcurementProjectLot).flatMap((l) => arr(l?.ProcurementProject?.RequiredCommodityClassification))]
        .map((c) => txt(c?.ItemClassificationCode)).filter(Boolean))];
    const docs = [cfs?.LegalDocumentReference, cfs?.TechnicalDocumentReference, ...arr(cfs?.AdditionalDocumentReference)]
        .filter(Boolean)
        .map((d) => ({ name: txt(d?.ID), url: txt(d?.Attachment?.ExternalReference?.URI) }))
        .filter((d) => d.url);
    const link = arr(e?.link).map((l) => l?.['@_href']).find(Boolean) || null;
    const lots = arr(cfs?.ProcurementProjectLot).map((l) => ({
        lot: txt(l?.ID),
        title: txt(l?.ProcurementProject?.Name),
        budgetExclTax: num(l?.ProcurementProject?.BudgetAmount?.TaxExclusiveAmount),
    }));
    const deadlineDate = txt(deadline?.EndDate);
    return {
        id: txt(e?.id),
        folderId: txt(cfs?.ContractFolderID),
        title: txt(proj?.Name) || txt(e?.title),
        status: STATUS[status] || status,
        statusCode: status,
        contractType: TYPES[type] || type,
        procedure: PROCEDURES[proc] || proc,
        urgency: txt(cfs?.TenderingProcess?.UrgencyCode),
        estimatedValue: num(budget?.EstimatedOverallContractAmount),
        budgetExclTax: num(budget?.TaxExclusiveAmount),
        budgetInclTax: num(budget?.TotalAmount),
        currency: (budget?.TaxExclusiveAmount && budget.TaxExclusiveAmount['@_currencyID']) || 'EUR',
        cpvCodes: cpv.length ? cpv : null,
        region: txt(loc?.CountrySubentity),
        nutsCode: txt(loc?.CountrySubentityCode),
        submissionDeadline: deadlineDate ? `${deadlineDate}${txt(deadline?.EndTime) ? `T${txt(deadline.EndTime)}` : ''}` : null,
        durationValue: num(proj?.PlannedPeriod?.DurationMeasure),
        durationUnit: proj?.PlannedPeriod?.DurationMeasure?.['@_unitCode'] ?? null,
        buyerName: txt(party?.PartyName?.Name),
        buyerTaxId: pid.NIF || null,
        buyerDir3: pid.DIR3 || null,
        buyerCity: txt(party?.PostalAddress?.CityName),
        buyerWebsite: txt(party?.WebsiteURI),
        buyerHierarchy: parentChain(cfs?.LocatedContractingParty).reverse(),
        euFunded: txt(cfs?.TenderingTerms?.FundingProgramCode) ? txt(cfs.TenderingTerms.FundingProgramCode) !== 'NO-EU' : null,
        lots: lots.length ? lots : null,
        awards: (() => { const a = awards(cfs); return a.length ? a : null; })(),
        documents: docs.length ? docs : null,
        updatedAt: txt(e?.updated),
        feed: source,
        url: link,
    };
}

export function parseFeed(xml) {
    const doc = parser.parse(xml);
    const feed = doc?.feed || {};
    const next = arr(feed.link).find((l) => l?.['@_rel'] === 'next')?.['@_href'] || null;
    return { entries: arr(feed.entry), next, updated: txt(feed.updated) };
}

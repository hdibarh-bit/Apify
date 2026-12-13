import { Readable } from 'node:stream';
import { Actor, log } from 'apify';
import { parse } from 'csv-parse';
import { download } from './http.js';

// CanadaBuys tender notices, official open data feed of Public Services and Procurement Canada.
// Dataset 6abd20d4-7a1c-4b38-baa2-9525d0bb2fd2 on open.canada.ca, Open Government Licence - Canada.
const BASE = 'https://canadabuys.canada.ca/opendata/pub/';
const FILES = {
    open: 'openTenderNotice-ouvertAvisAppelOffres.csv',
    new: 'newTenderNotice-nouvelAvisAppelOffres.csv',
};
const EVENT = 'tender';
const CATEGORIES = { CNST: 'Construction', GD: 'Goods', SRV: 'Services', SRVTGD: 'Services related to goods' };

const list = (v) => (Array.isArray(v) ? v : v ? String(v).split(',') : []).map((s) => String(s).trim()).filter(Boolean);
const multi = (v) => (v ? String(v).split(/\r?\n/).map((s) => s.replace(/^\*/, '').trim()).filter(Boolean) : []);
const orNull = (v) => (v == null || String(v).trim() === '' ? null : String(v).trim());
const arr = (a) => (a.length ? a : null);
const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const scrub = (s) => (s == null ? s : String(s)
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[email removed]')
    .replace(/(\+?\(?\d[\d ().-]{8,}\d)/g, (m) => (m.replace(/\D/g, '').length >= 10 ? '[phone removed]' : m)));

export function fileFor(source) {
    if (FILES[source]) return FILES[source];
    const m = /^(\d{4})-(\d{4})$/.exec(String(source || ''));
    if (m) return `${m[1]}-${m[2]}-TenderNotice-AvisAppelOffres.csv`;
    return FILES.open;
}

export function toItem(r, includeFrench) {
    const g = (k) => orNull(r[k]);
    const codes = multi(r.unspsc);
    const descEn = multi(r['unspscDescription-eng']);
    const descFr = multi(r['unspscDescription-fra']);
    const cats = multi(r['procurementCategory-categorieApprovisionnement']);
    const item = {
        referenceNumber: g('referenceNumber-numeroReference'),
        solicitationNumber: g('solicitationNumber-numeroSollicitation'),
        amendmentNumber: g('amendmentNumber-numeroModification'),
        title: g('title-titre-eng'),
        titleFr: g('title-titre-fra'),
        status: g('tenderStatus-appelOffresStatut-eng'),
        noticeType: g('noticeType-avisType-eng'),
        procurementMethod: g('procurementMethod-methodeApprovisionnement-eng'),
        selectionCriteria: g('selectionCriteria-criteresSelection-eng'),
        limitedTenderingReason: g('limitedTenderingReason-raisonAppelOffresLimite-eng'),
        procurementCategories: arr(cats.map((c) => CATEGORIES[c] || c)),
        unspsc: arr(codes.map((code, i) => ({ code, description: descEn[i] || null }))),
        gsin: arr(multi(r['gsin-nibs'])),
        gsinDescription: arr(multi(r['gsinDescription-nibsDescription-eng'])),
        tradeAgreements: arr(multi(r['tradeAgreements-accordsCommerciaux-eng'])),
        regionsOfOpportunity: arr(multi(r['regionsOfOpportunity-regionAppelOffres-eng'])),
        regionsOfDelivery: arr(multi(r['regionsOfDelivery-regionsLivraison-eng'])),
        contractingEntity: g('contractingEntityName-nomEntitContractante-eng'),
        contractingEntityCity: g('contractingEntityAddressCity-entiteContractanteAdresseVille-eng'),
        contractingEntityProvince: g('contractingEntityAddressProvince-entiteContractanteAdresseProvince-eng'),
        contractingEntityCountry: g('contractingEntityAddressCountry-entiteContractanteAdressePays-eng'),
        endUserEntities: arr(multi(r['endUserEntitiesName-nomEntitesUtilisateurFinal-eng'])),
        publicationDate: g('publicationDate-datePublication'),
        closingDate: g('tenderClosingDate-appelOffresDateCloture'),
        amendmentDate: g('amendmentDate-dateModification'),
        expectedContractStart: g('expectedContractStartDate-dateDebutContratPrevue'),
        expectedContractEnd: g('expectedContractEndDate-dateFinContratPrevue'),
        description: scrub(g('tenderDescription-descriptionAppelOffres-eng'))?.slice(0, 20000) ?? null,
        attachments: arr(multi(r['attachment-piecesJointes-eng']).filter((u) => /^https?:/i.test(u))),
        url: g('noticeURL-URLavis-eng'),
        urlFr: g('noticeURL-URLavis-fra'),
    };
    if (includeFrench) {
        item.descriptionFr = scrub(g('tenderDescription-descriptionAppelOffres-fra'))?.slice(0, 20000) ?? null;
        item.contractingEntityFr = g('contractingEntityName-nomEntitContractante-fra');
        item.unspscFr = arr(codes.map((code, i) => ({ code, description: descFr[i] || null })));
    } else {
        delete item.titleFr;
    }
    return item;
}

export function makeFilter(input) {
    const kws = list(input.keywords).map(norm);
    const cats = list(input.procurementCategories).map((c) => c.toUpperCase());
    const unspsc = list(input.unspscPrefixes).map((c) => c.replace(/\D/g, '')).filter(Boolean);
    const regions = list(input.regionsOfDelivery).map(norm);
    const entities = list(input.contractingEntities).map(norm);
    const types = list(input.noticeTypes).map(norm);
    const lastDays = Number(input.publishedLastDays) > 0 ? Number(input.publishedLastDays) : null;
    const since = lastDays ? new Date(Date.now() - lastDays * 86400000).toISOString().slice(0, 10) : null;
    const closingAfter = /^\d{4}-\d{2}-\d{2}$/.test(String(input.closingAfter || '')) ? input.closingAfter : null;
    const kwRe = kws.map((k) => new RegExp(`(^|[^a-z0-9])${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i'));
    return (r) => {
        if (kwRe.length) {
            const hay = norm([r['title-titre-eng'], r['title-titre-fra'], r['tenderDescription-descriptionAppelOffres-eng'], r['tenderDescription-descriptionAppelOffres-fra'], r['gsinDescription-nibsDescription-eng'], r['unspscDescription-eng']].join(' '));
            if (!kwRe.some((re) => re.test(hay))) return false;
        }
        if (cats.length && !multi(r['procurementCategory-categorieApprovisionnement']).some((c) => cats.includes(c.toUpperCase()))) return false;
        if (unspsc.length && !multi(r.unspsc).some((c) => unspsc.some((p) => c.startsWith(p)))) return false;
        if (regions.length) {
            const reg = norm(r['regionsOfDelivery-regionsLivraison-eng']);
            if (!regions.some((x) => reg.includes(x))) return false;
        }
        if (entities.length) {
            const e = norm(`${r['contractingEntityName-nomEntitContractante-eng']} ${r['endUserEntitiesName-nomEntitesUtilisateurFinal-eng']}`);
            if (!entities.some((x) => e.includes(x))) return false;
        }
        if (types.length && !types.some((t) => norm(r['noticeType-avisType-eng']).includes(t))) return false;
        if (since && String(r['publicationDate-datePublication'] || '') < since) return false;
        if (closingAfter && String(r['tenderClosingDate-appelOffresDateCloture'] || '').slice(0, 10) < closingAfter) return false;
        return true;
    };
}

await Actor.init();
try {
    const input = (await Actor.getInput()) || {};
    const maxResults = Math.max(1, Number(input.maxResults) || 100);
    const url = BASE + fileFor(input.source || 'open');
    const keep = makeFilter(input);
    const includeFrench = input.includeFrench === true;
    log.info(`Reading ${url}`);
    const res = await download(url, { log });
    const parser = Readable.fromWeb(res.body).pipe(parse({ columns: true, bom: true, relax_quotes: true, relax_column_count: true, skip_empty_lines: true }));
    // A notice can appear once per amendment: keep the latest amendment of each reference number, then filter.
    const latest = new Map();
    let scanned = 0;
    for await (const r of parser) {
        scanned++;
        const ref = r['referenceNumber-numeroReference'] || r['solicitationNumber-numeroSollicitation'] || `row-${scanned}`;
        const prev = latest.get(ref);
        if (!prev || String(r['amendmentNumber-numeroModification'] || '') >= String(prev['amendmentNumber-numeroModification'] || '')) latest.set(ref, r);
    }
    const matched = [...latest.values()].filter(keep);
    const rows = matched.sort((a, b) => String(b['publicationDate-datePublication']).localeCompare(String(a['publicationDate-datePublication'])));
    log.info(`Scanned ${scanned} rows, ${rows.length} matching notices.`);
    let pushed = 0;
    for (const r of rows) {
        if (pushed >= maxResults) break;
        const out = await Actor.pushData(toItem(r, includeFrench), EVENT);
        pushed++;
        if (out?.eventChargeLimitReached) { log.info('Max charge reached, stopping.'); break; }
    }
    log.info(`Done. Tenders saved: ${pushed}.`);
    if (pushed === 0) log.warning('No tender matched. Try broader filters, or source "open" for all currently open tenders.');
} catch (err) {
    log.exception(err, 'Run failed');
    await Actor.fail(String(err.message || err));
}
await Actor.exit();

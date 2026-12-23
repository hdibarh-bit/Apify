import { Actor, log } from 'apify';
import { createClient, QuotaError, KeyError, redact } from './http.js';
import { readExtract } from './extract.js';
import { companyName, contactName, scrub } from './privacy.js';

// Two official SAM.gov sources (U.S. General Services Administration, U.S. federal government data, public domain):
// 1. Without API key (default): the public daily "Contract Opportunities" extract, see extract.js.
// 2. With the user's own free API key: Get Opportunities Public API v2, live and with attachment links.
//    Docs: https://open.gsa.gov/api/get-opportunities-public-api/ (personal keys without a SAM.gov role: 10 requests/day).
const API = 'https://api.sam.gov/opportunities/v2/search';
const PAGE = 1000; // API maximum per request: one request covers up to 1,000 notices.
const EVENT = 'opportunity';

// Notice type codes (ptype) and the type names returned by the API.
const TYPES = {
    o: ['Solicitation'],
    k: ['Combined Synopsis/Solicitation'],
    p: ['Presolicitation'],
    r: ['Sources Sought'],
    s: ['Special Notice'],
    a: ['Award Notice'],
    u: ['Justification', 'Justification and Approval (J&A)'],
    i: ['Intent to Bundle Requirements (DoD-Funded)'],
    g: ['Sale of Surplus Property'],
};

const list = (v) => (Array.isArray(v) ? v : v ? String(v).split(',') : []).map((s) => String(s).trim()).filter(Boolean);
const isoDate = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) ? s : null);
const toUs = (iso) => `${iso.slice(5, 7)}/${iso.slice(8, 10)}/${iso.slice(0, 4)}`;
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
const daysAhead = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
const today = () => new Date().toISOString().slice(0, 10);
const num = (v) => { const n = Number(v); return Number.isFinite(n) && v !== '' && v != null ? n : null; };
const htmlToText = (h) => String(h || '')
    .replace(/<(br|\/p|\/div|\/li|\/h\d)[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();

export function buildQuery(input) {
    const lastDays = Math.min(365, Math.max(1, Number(input.postedLastDays) || 7));
    let from = isoDate(input.postedFrom) || daysAgo(lastDays);
    const to = isoDate(input.postedTo) || today();
    if (from > to) from = to;
    // API limit: posted date range of at most one year.
    const oneYearBefore = new Date(new Date(to).getTime() - 364 * 86400000).toISOString().slice(0, 10);
    if (from < oneYearBefore) from = oneYearBefore;
    const qs = { postedFrom: toUs(from), postedTo: toUs(to) };
    const types = list(input.noticeTypes).map((t) => t.toLowerCase()).filter((t) => TYPES[t]);
    if (types.length === 1) qs.ptype = types[0];
    const naics = list(input.naicsCodes).map((c) => c.replace(/\D/g, '')).filter(Boolean);
    if (naics.length === 1 && naics[0].length === 6) qs.ncode = naics[0];
    const psc = list(input.pscCodes).map((c) => c.toUpperCase().replace(/[^A-Z0-9]/g, '')).filter(Boolean);
    if (psc.length === 1) qs.ccode = psc[0];
    if (input.setAside) qs.typeOfSetAside = input.setAside;
    const states = list(input.states).map((s) => s.toUpperCase().slice(0, 2));
    if (states.length === 1) qs.state = states[0];
    if (input.title) qs.title = String(input.title).trim();
    if (input.organizationName) qs.organizationName = String(input.organizationName).trim();
    if (input.solicitationNumber) qs.solnum = String(input.solicitationNumber).trim();
    // Award, justification, special and bundling notices have no response deadline: "open only" does not apply to them.
    const noDeadlineTypesOnly = types.length > 0 && types.every((t) => ['a', 'u', 's', 'i'].includes(t));
    const rdlFrom = isoDate(input.responseDeadlineFrom) || (input.openOnly !== false && !noDeadlineTypesOnly ? today() : null);
    const rdlTo = isoDate(input.responseDeadlineTo);
    if (rdlFrom) qs.rdlfrom = toUs(rdlFrom);
    if (rdlTo) qs.rdlto = toUs(rdlTo);
    if (qs.rdlfrom && !qs.rdlto) qs.rdlto = toUs(daysAhead(364));
    return {
        qs,
        // Same filters, applied row by row to the public extract, which has no server-side filtering.
        extract: {
            from,
            to,
            types: types.length ? new Set(types.flatMap((t) => TYPES[t])) : null,
            naics: naics.length ? naics : null,
            psc: psc.length ? psc : null,
            states: states.length ? new Set(states) : null,
            keywords: list(input.keywords).map((k) => k.toLowerCase()),
            keywordsInDescription: input.keywordsInDescription === true,
            activeOnly: input.activeOnly !== false,
            setAside: input.setAside ? String(input.setAside).toUpperCase() : null,
            title: String(input.title || '').trim().toLowerCase() || null,
            organizationName: String(input.organizationName || '').trim().toLowerCase() || null,
            solicitationNumber: String(input.solicitationNumber || '').trim().toLowerCase() || null,
            rdlFrom,
            rdlTo,
        },
        local: {
            types: types.length > 1 ? new Set(types.flatMap((t) => TYPES[t])) : null,
            naics: naics.length > 1 || (naics.length === 1 && naics[0].length < 6) ? naics : null,
            psc: psc.length > 1 ? psc : null,
            states: states.length > 1 ? new Set(states) : null,
            keywords: list(input.keywords).map((k) => k.toLowerCase()),
            activeOnly: input.activeOnly !== false,
        },
    };
}

function matches(o, f) {
    if (f.activeOnly && o.active && o.active !== 'Yes') return false;
    if (f.types && !f.types.has(o.type) && !f.types.has(o.baseType)) return false;
    if (f.naics) {
        const codes = [o.naicsCode, ...(o.naicsCodes || [])].filter(Boolean).map(String);
        if (!codes.some((c) => f.naics.some((p) => c.startsWith(p)))) return false;
    }
    if (f.psc && !f.psc.some((p) => String(o.classificationCode || '').toUpperCase().startsWith(p))) return false;
    if (f.states) {
        const st = String(o.placeOfPerformance?.state?.code || o.officeAddress?.state || '').toUpperCase();
        if (!f.states.has(st)) return false;
    }
    if (f.keywords.length) {
        const t = `${o.title || ''} ${f.keywordsInDescription ? o.descriptionText || '' : ''}`.toLowerCase();
        if (!f.keywords.some((k) => t.includes(k))) return false;
    }
    return true;
}

function matchesExtract(o, f) {
    if (o.postedDate && o.postedDate > f.to) return false;
    if (f.setAside && String(o.typeOfSetAside || '').toUpperCase() !== f.setAside) return false;
    if (f.title && !String(o.title || '').toLowerCase().includes(f.title)) return false;
    if (f.organizationName && !String(o.fullParentPathName || '').toLowerCase().includes(f.organizationName)) return false;
    if (f.solicitationNumber && String(o.solicitationNumber || '').toLowerCase() !== f.solicitationNumber) return false;
    const due = o.responseDeadLine ? o.responseDeadLine.slice(0, 10) : null;
    if (f.rdlFrom && (!due || due < f.rdlFrom)) return false;
    if (f.rdlTo && (!due || due > f.rdlTo)) return false;
    return matches(o, f);
}

function toItem(o) {
    const path = o.organization
        ? [o.organization.department, o.organization.subTier, o.organization.office]
        : String(o.fullParentPathName || '').split('.').map((s) => s.trim()).filter(Boolean);
    const aw = o.award || null;
    const awardeeName = companyName(aw?.awardee?.name);
    const awardee = awardeeName ? aw.awardee : null; // sole proprietors: no name, UEI or location
    const pop = o.placeOfPerformance || {};
    return {
        noticeId: o.noticeId ?? null,
        title: o.title ?? null,
        solicitationNumber: o.solicitationNumber || null,
        noticeType: o.type ?? null,
        baseType: o.baseType ?? null,
        active: o.active === 'Yes',
        postedDate: o.postedDate ?? null,
        responseDeadline: o.responseDeadLine || null,
        archiveDate: o.archiveDate || null,
        department: path[0] ?? null,
        subTier: path[1] ?? null,
        office: path.length > 2 ? path[path.length - 1] : null,
        organizationPath: o.fullParentPathName ?? null,
        organizationCode: o.fullParentPathCode ?? null,
        naicsCode: o.naicsCode || null,
        naicsCodes: Array.isArray(o.naicsCodes) && o.naicsCodes.length ? o.naicsCodes : null,
        pscCode: o.classificationCode || null,
        setAsideCode: o.typeOfSetAside && o.typeOfSetAside !== 'NONE' ? o.typeOfSetAside : null,
        setAside: o.typeOfSetAsideDescription && o.typeOfSetAside !== 'NONE' ? o.typeOfSetAsideDescription : null,
        placeOfPerformanceCity: pop.city?.name ?? null,
        placeOfPerformanceState: pop.state?.code ?? null,
        placeOfPerformanceStateName: pop.state?.name ?? null,
        placeOfPerformanceZip: pop.zip ?? null,
        placeOfPerformanceCountry: pop.country?.code ?? null,
        officeCity: o.officeAddress?.city ?? null,
        officeState: o.officeAddress?.state ?? null,
        officeZip: o.officeAddress?.zipcode ?? null,
        awardNumber: aw?.number || null,
        awardDate: aw?.date || null,
        awardAmount: num(aw?.amount),
        awardeeName,
        awardeeWithheld: Boolean(aw?.awardee?.name) && !awardeeName,
        awardeeUei: awardee?.ueiSAM || null,
        awardeeCity: awardee?.location?.city?.name ?? null,
        awardeeState: awardee?.location?.state?.code ?? null,
        awardeeCountry: awardee?.location?.country?.code ?? null,
        description: null,
        attachmentLinks: Array.isArray(o.resourceLinks) && o.resourceLinks.length ? o.resourceLinks : null,
        additionalInfoLink: o.additionalInfoLink || null,
        url: o.noticeId ? `https://sam.gov/opp/${o.noticeId}/view` : null,
    };
}

let requests = 0;

// Live API with the user's own key.
async function runApi({ apiKey, qs, local, maxResults, maxApiRequests, includeDescription }) {
    log.info(`Source: live SAM.gov API with your key. Query: ${JSON.stringify(qs)}; local filters: ${JSON.stringify({ ...local, types: local.types && [...local.types], states: local.states && [...local.states] })}`);
    const get = createClient({ minIntervalMs: 500, log, onRequest: () => { requests++; } });
    const withKey = (u) => `${u}${u.includes('?') ? '&' : '?'}api_key=${encodeURIComponent(apiKey)}`;
    let pushed = 0;
    let scanned = 0;
    for (let offset = 0; ; offset += PAGE) {
        if (requests >= maxApiRequests) { log.warning(`Stopped after ${requests} API requests (maxApiRequests). Raise it if your key allows more.`); break; }
        const params = new URLSearchParams({ ...qs, limit: String(PAGE), offset: String(offset) });
        const data = await get(withKey(`${API}?${params}`));
        const rows = data.opportunitiesData || [];
        if (offset === 0) log.info(`SAM.gov reports ${data.totalRecords ?? '?'} notices for the query.`);
        for (const o of rows) {
            scanned++;
            if (!matches(o, local)) continue;
            const item = toItem(o);
            if (includeDescription && o.description && /^https:\/\/api\.sam\.gov\//.test(o.description) && requests < maxApiRequests) {
                try {
                    const d = await get(withKey(o.description));
                    item.description = scrub(htmlToText(d?.description ?? ''), (o.pointOfContact || []).map((c) => contactName(c.fullName))) || null;
                } catch (e) {
                    if (e instanceof QuotaError) log.warning('API key quota reached while fetching descriptions; continuing without descriptions.');
                    else log.warning(`Description not fetched for ${o.noticeId}: ${redact(e.message)}`);
                }
            }
            const res = await Actor.pushData(item, EVENT);
            pushed++;
            if (res?.eventChargeLimitReached) log.info('Max charge reached, stopping.');
            if (res?.eventChargeLimitReached || pushed >= maxResults) return { pushed, scanned };
        }
        if (rows.length < PAGE || offset + PAGE >= (data.totalRecords || 0)) break;
    }
    return { pushed, scanned };
}

// Public daily extract, no key.
async function runExtract({ extract, maxResults, includeDescription }) {
    log.info(`Source: official SAM.gov public daily extract (no API key). Filters: ${JSON.stringify({ ...extract, types: extract.types && [...extract.types], states: extract.states && [...extract.states] })}`);
    let pushed = 0;
    let scanned = 0;
    for await (const o of readExtract({ from: extract.from, log })) {
        scanned++;
        if (!matchesExtract(o, extract)) continue;
        const item = toItem(o);
        if (includeDescription) item.description = scrub(htmlToText(o.descriptionText), o.contactNames) || null;
        const res = await Actor.pushData(item, EVENT);
        pushed++;
        if (res?.eventChargeLimitReached) log.info('Max charge reached, stopping.');
        if (res?.eventChargeLimitReached || pushed >= maxResults) break;
    }
    return { pushed, scanned };
}

await Actor.init();
try {
    const input = (await Actor.getInput()) || {};
    const apiKey = String(input.apiKey || process.env.SAM_API_KEY || '').trim();
    const { qs, local, extract } = buildQuery(input);
    const options = {
        apiKey,
        qs,
        local,
        extract,
        maxResults: Math.max(1, Number(input.maxResults) || 100),
        maxApiRequests: Math.max(1, Number(input.maxApiRequests) || 5),
        includeDescription: input.includeDescription === true,
    };
    const { pushed, scanned } = apiKey ? await runApi(options) : await runExtract(options);
    log.info(`Done. Notices saved: ${pushed} (scanned ${scanned}, SAM.gov API requests used: ${requests}).`);
    await Actor.setStatusMessage(`${pushed} notices saved${apiKey ? `, ${requests} SAM.gov API request(s) used` : ''}.`);
    if (pushed === 0) log.warning('No notice matched. Try broader filters or a longer period.');
} catch (err) {
    let msg = redact(err.message || err);
    if (err instanceof QuotaError) msg = `Your SAM.gov API key reached its daily request limit (personal keys without a SAM.gov role allow 10 requests per day). Leave the API key empty to use the public daily extract, or try again tomorrow. Details: ${msg}`;
    if (err instanceof KeyError) msg = `SAM.gov refused the API key (invalid or expired; personal keys expire after 90 days). Leave the API key empty to use the public daily extract, or generate a new key at sam.gov > Profile > Account Details. Details: ${msg}`;
    log.error(msg);
    await Actor.setStatusMessage(msg.slice(0, 300));
    await Actor.fail(msg);
}
await Actor.exit();

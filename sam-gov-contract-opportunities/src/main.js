import { Actor, log } from 'apify';
import { createClient, QuotaError, KeyError, redact } from './http.js';

// Official SAM.gov Get Opportunities Public API v2 (U.S. General Services Administration).
// Docs: https://open.gsa.gov/api/get-opportunities-public-api/ — U.S. federal government data, public domain.
// Each user brings their own free SAM.gov API key (personal keys without a SAM.gov role: 10 requests/day).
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
const scrub = (s) => (s == null ? s : String(s)
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[email removed]')
    .replace(/(\+?\d[\d ().-]{8,}\d)/g, (m) => (m.replace(/\D/g, '').length >= 10 ? '[phone removed]' : m)));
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
        const t = String(o.title || '').toLowerCase();
        if (!f.keywords.some((k) => t.includes(k))) return false;
    }
    return true;
}

function toItem(o) {
    const path = String(o.fullParentPathName || '').split('.').map((s) => s.trim()).filter(Boolean);
    const aw = o.award || null;
    const awardee = aw?.awardee || null;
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
        awardeeName: awardee?.name || null,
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

await Actor.init();
let requests = 0;
try {
    const input = (await Actor.getInput()) || {};
    const apiKey = String(input.apiKey || process.env.SAM_API_KEY || '').trim();
    if (!apiKey) {
        const msg = 'A free SAM.gov API key is required (input field "SAM.gov API key"). Get it in 2 minutes: sign in at sam.gov > Profile > Account Details > Public API Key. See the README.';
        await Actor.setStatusMessage(msg);
        await Actor.fail(msg);
    }
    const maxResults = Math.max(1, Number(input.maxResults) || 100);
    const maxApiRequests = Math.max(1, Number(input.maxApiRequests) || 5);
    const includeDescription = input.includeDescription === true;
    const { qs, local } = buildQuery(input);
    log.info(`Query: ${JSON.stringify(qs)}; local filters: ${JSON.stringify({ ...local, types: local.types && [...local.types], states: local.states && [...local.states] })}`);
    const get = createClient({ minIntervalMs: 500, log, onRequest: () => { requests++; } });
    const withKey = (u) => `${u}${u.includes('?') ? '&' : '?'}api_key=${encodeURIComponent(apiKey)}`;

    let pushed = 0;
    let scanned = 0;
    let stop = false;
    for (let offset = 0; !stop && pushed < maxResults; offset += PAGE) {
        if (requests >= maxApiRequests) { log.warning(`Stopped after ${requests} API requests (maxApiRequests). Raise it if your key allows more.`); break; }
        const params = new URLSearchParams({ ...qs, limit: String(PAGE), offset: String(offset) });
        const data = await get(withKey(`${API}?${params}`));
        const rows = data.opportunitiesData || [];
        if (offset === 0) log.info(`SAM.gov reports ${data.totalRecords ?? '?'} notices for the query.`);
        for (const o of rows) {
            scanned++;
            if (!matches(o, local)) continue;
            const item = toItem(o);
            if (includeDescription && o.description && /^https:\/\/api\.sam\.gov\//.test(o.description)) {
                if (requests < maxApiRequests) {
                    try {
                        const d = await get(withKey(o.description));
                        item.description = scrub(htmlToText(d?.description ?? '')) || null;
                    } catch (e) {
                        if (e instanceof QuotaError) { log.warning('API key quota reached while fetching descriptions; continuing without descriptions.'); }
                        else log.warning(`Description not fetched for ${o.noticeId}: ${redact(e.message)}`);
                    }
                }
            }
            const res = await Actor.pushData(item, EVENT);
            pushed++;
            if (res?.eventChargeLimitReached) { log.info('Max charge reached, stopping.'); stop = true; break; }
            if (pushed >= maxResults) { stop = true; break; }
        }
        if (rows.length < PAGE || offset + PAGE >= (data.totalRecords || 0)) break;
    }
    log.info(`Done. Notices saved: ${pushed} (scanned ${scanned}, SAM.gov API requests used: ${requests}).`);
    await Actor.setStatusMessage(`${pushed} notices saved, ${requests} SAM.gov API request(s) used.`);
    if (pushed === 0) log.warning('No notice matched. Try broader filters or a longer period.');
} catch (err) {
    let msg = redact(err.message || err);
    if (err instanceof QuotaError) msg = `Your SAM.gov API key reached its daily request limit (personal keys without a SAM.gov role allow 10 requests per day). Try again tomorrow or use a key with a higher limit. Details: ${msg}`;
    if (err instanceof KeyError) msg = `SAM.gov refused the API key (invalid or expired; personal keys expire after 90 days). Generate a new one at sam.gov > Profile > Account Details. Details: ${msg}`;
    log.error(msg);
    await Actor.setStatusMessage(msg.slice(0, 300));
    await Actor.fail(msg);
}
await Actor.exit();

import { Actor, log } from 'apify';
import { createClient } from './http.js';
import { isNaturalPerson } from './privacy.js';

// Official TED (Tenders Electronic Daily) Search API v3, anonymous access.
// Docs: https://docs.ted.europa.eu/api/latest/index.html — reuse allowed (Commission Decision 2011/833/EU).
const API = 'https://api.ted.europa.eu/v3/notices/search';
const PAGE = 100;
const MAX_WINDOW = 15000; // TED refuses page x limit above this value
const EVENT = 'tender';

const FIELDS = [
    'publication-number', 'notice-identifier', 'notice-type', 'form-type', 'procedure-type', 'contract-nature',
    'notice-title', 'title-proc', 'description-lot', 'buyer-name', 'buyer-country', 'organisation-city-buyer',
    'place-of-performance', 'publication-date', 'dispatch-date', 'deadline-receipt-tender-date-lot',
    'classification-cpv', 'estimated-value-proc', 'estimated-value-cur-proc', 'total-value', 'total-value-cur',
    'winner-name', 'winner-country', 'winner-person', 'framework-agreement-lot',
];

const NOTICE_GROUPS = {
    competition: ['cn-standard', 'cn-social', 'cn-desg', 'subco', 'qu-sy'],
    award: ['can-standard', 'can-social', 'can-desg', 'can-tran', 'can-modif'],
    prior: ['pin-only', 'pin-buyer', 'pin-rtl', 'pin-tran', 'pin-cfc-standard', 'pin-cfc-social'],
};

const list = (v) => (Array.isArray(v) ? v : v ? String(v).split(',') : []).map((s) => String(s).trim()).filter(Boolean);
const isoDate = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) ? s : null);
const ymd = (d) => d.replace(/-/g, '');
const token = (s) => String(s).replace(/[^A-Za-z0-9*-]/g, '');
const phrase = (s) => `"${String(s).replace(/["\\]/g, ' ').trim()}"`;
const today = () => new Date().toISOString().slice(0, 10);

export function buildQuery(input) {
    if (input.expertQuery && String(input.expertQuery).trim()) return String(input.expertQuery).trim();
    const w = [];
    const kws = list(input.keywords);
    if (kws.length) w.push(`FT~(${kws.map(phrase).join(' OR ')})`);
    const countries = list(input.countries).map((c) => token(c).toUpperCase()).filter(Boolean);
    if (countries.length) w.push(`buyer-country IN (${countries.join(' ')})`);
    const cpv = list(input.cpvCodes).map(token).filter(Boolean);
    if (cpv.length) w.push(`(${cpv.map((c) => `classification-cpv=${c}`).join(' OR ')})`);
    const natures = list(input.contractNatures).map(token).filter(Boolean);
    if (natures.length) w.push(`contract-nature IN (${natures.join(' ')})`);
    const types = list(input.noticeCategories).flatMap((g) => NOTICE_GROUPS[g] || []);
    if (types.length) w.push(`notice-type IN (${types.join(' ')})`);
    const from = isoDate(input.publishedFrom);
    const to = isoDate(input.publishedTo);
    if (from) w.push(`publication-date>=${ymd(from)}`);
    if (to) w.push(`publication-date<=${ymd(to)}`);
    if (!from && !to) {
        const days = Math.max(1, Number(input.publishedLastDays) || 7);
        const d = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
        w.push(`publication-date>=${ymd(d)}`);
    }
    if (input.onlyOpen) w.push(`deadline-receipt-tender-date-lot>=${ymd(today())}`);
    return `${w.join(' AND ')} SORT BY publication-date DESC`;
}

// Remove e-mail addresses and phone numbers that buyers sometimes paste into free text.
const scrub = (s) => (s == null ? s : String(s)
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[email removed]')
    .replace(/(\+?\d[\d ().-]{8,}\d)/g, (m) => (m.replace(/\D/g, '').length >= 9 ? '[phone removed]' : m)));

const LANGS = ['eng', 'fra', 'deu', 'spa', 'ita', 'nld', 'pol', 'por'];
// TED returns multilingual maps ({ fra: [...], eng: [...] }): pick the preferred language, then fall back.
function pick(v, lang) {
    if (v == null) return null;
    if (typeof v !== 'object' || Array.isArray(v)) return v;
    const order = [lang, 'eng', 'mul', ...LANGS, ...Object.keys(v)];
    for (const k of order) if (v[k] != null) return v[k];
    return null;
}
const first = (v) => (Array.isArray(v) ? (v[0] ?? null) : v ?? null);
const uniq = (v) => (Array.isArray(v) ? [...new Set(v.filter((x) => x != null && x !== ''))] : v == null ? [] : [v]);
const num = (v) => { const n = Number(first(v)); return Number.isFinite(n) && n > 0 ? n : null; };
const date = (v) => { const d = first(v); return d ? String(d).slice(0, 10) : null; };

// Split winners into organizations (returned) and natural persons (withheld).
export function splitWinners(n, lang) {
    const names = [].concat(pick(n['winner-name'], lang) ?? []);
    const countries = [].concat(n['winner-country'] ?? []);
    const flags = [].concat(n['winner-person'] ?? []).map((v) => String(v) === 'true');
    // TED lists are not always aligned with the names: fall back to "all" (flags) or "any" (countries).
    const aligned = (arr) => arr.length === names.length;
    const kept = names.filter((name, i) => {
        const flagged = aligned(flags) ? flags[i] : flags.length > 0 && flags.every(Boolean);
        const options = aligned(countries) ? [countries[i]] : [...new Set(countries)];
        return !(options.length ? options : ['']).some((country) => isNaturalPerson(name, { flagged, country }));
    });
    return { winners: uniq(kept), withheld: kept.length < names.length };
}

function toItem(n, lang) {
    const id = n['publication-number'];
    const deadlines = uniq(n['deadline-receipt-tender-date-lot']).map((d) => String(d).slice(0, 10)).sort();
    const title = pick(n['title-proc'], lang) ?? pick(n['notice-title'], lang);
    const lotDescriptions = uniq(pick(n['description-lot'], lang));
    const { winners, withheld } = splitWinners(n, lang);
    const estimated = num(n['estimated-value-proc']);
    const total = num(n['total-value']);
    const langUpper = (lang || 'eng').toUpperCase();
    return {
        id,
        title: first(title),
        description: scrub(lotDescriptions[0] ?? null),
        lotsCount: lotDescriptions.length || null,
        buyer: first(pick(n['buyer-name'], lang)),
        buyerCity: first(n['organisation-city-buyer']),
        buyerCountry: first(n['buyer-country']),
        noticeType: n['notice-type'] ?? null,
        formType: n['form-type'] ?? null,
        procedure: n['procedure-type'] ?? null,
        contractNature: first(uniq(n['contract-nature'])),
        placeOfPerformance: uniq(n['place-of-performance']),
        publishedAt: date(n['publication-date']),
        deadline: deadlines[0] ?? null,
        cpvCodes: uniq(n['classification-cpv']),
        estimatedValue: estimated,
        estimatedValueCurrency: estimated != null ? first(n['estimated-value-cur-proc']) : null,
        totalValue: total,
        totalValueCurrency: total != null ? first(n['total-value-cur']) : null,
        frameworkAgreement: uniq(n['framework-agreement-lot']).some((x) => x && x !== 'none') || null,
        winners: winners.length ? winners : null,
        winnersWithheld: withheld,
        winnerCountries: uniq(n['winner-country']).length ? uniq(n['winner-country']) : null,
        url: `https://ted.europa.eu/en/notice/-/detail/${id}`,
        pdfUrl: n.links?.pdf?.[langUpper] ?? n.links?.pdf?.ENG ?? null,
    };
}

await Actor.init();
try {
    const input = (await Actor.getInput()) || {};
    const maxResults = Math.max(1, Number(input.maxResults) || 100);
    const lang = String(input.language || 'eng').toLowerCase();
    const query = buildQuery(input);
    log.info(`TED query: ${query}`);
    const call = createClient({ minIntervalMs: 400, log });
    let pushed = 0;
    // Numbered pages, not the ITERATION mode: with a sort order, its token loops after a few hundred notices.
    const limit = Math.min(PAGE, maxResults);
    const seen = new Set();
    for (let page = 1; pushed < maxResults; page++) {
        if (page * limit > MAX_WINDOW) {
            log.warning(`TED returns at most ${MAX_WINDOW} notices per search. Split the period to get the rest.`);
            break;
        }
        const body = { query, fields: FIELDS, limit, page, paginationMode: 'PAGE_NUMBER' };
        const data = await call(API, body);
        if (page === 1) log.info(`Matching notices: ${data.totalNoticeCount}`);
        const notices = data.notices || [];
        let stop = false;
        for (const n of notices) {
            if (seen.has(n['publication-number'])) continue;
            seen.add(n['publication-number']);
            const res = await Actor.pushData(toItem(n, lang), EVENT);
            pushed++;
            if (res?.eventChargeLimitReached) { log.info('Max charge reached, stopping.'); stop = true; break; }
            if (pushed >= maxResults) { stop = true; break; }
        }
        if (stop || notices.length < limit) break;
    }
    log.info(`Done. Notices saved: ${pushed}.`);
    if (pushed === 0) log.warning('No notice matched. Try broader filters or more days.');
} catch (err) {
    log.exception(err, 'Run failed');
    await Actor.fail(String(err.message || err));
}
await Actor.exit();

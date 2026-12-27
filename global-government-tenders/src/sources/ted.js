// TED (Tenders Electronic Daily), official EU Search API v3, anonymous. Reuse allowed (Decision 2011/833/EU).
import { list, first, num, clip, record } from '../util.js';

const API = 'https://api.ted.europa.eu/v3/notices/search';
const FIELDS = ['publication-number', 'notice-type', 'procedure-type', 'contract-nature', 'notice-title', 'title-proc',
    'description-lot', 'buyer-name', 'buyer-country', 'organisation-city-buyer', 'publication-date',
    'deadline-receipt-tender-date-lot', 'classification-cpv', 'estimated-value-proc', 'estimated-value-cur-proc'];
const COMPETITION = ['cn-standard', 'cn-social', 'cn-desg', 'subco', 'qu-sy'];
const phrase = (s) => `"${String(s).replace(/["\\]/g, ' ').trim()}"`;
const ymd = (d) => d.replace(/-/g, '');
const pick = (v) => {
    if (v == null || typeof v !== 'object' || Array.isArray(v)) return v ?? null;
    for (const k of ['eng', 'mul', 'fra', 'deu', 'spa', 'ita', ...Object.keys(v)]) if (v[k] != null) return v[k];
    return null;
};
const uniq = (v) => (Array.isArray(v) ? [...new Set(v.filter((x) => x != null && x !== ''))] : v == null ? [] : [v]);

const PAGE = 50;

export default {
    key: 'ted',
    label: 'TED (European Union)',
    async *fetch({ keywords, since, today, onlyOpen, countries, call, maxPages }) {
        const w = [];
        const kws = list(keywords);
        if (kws.length) w.push(`FT~(${kws.map(phrase).join(' OR ')})`);
        const iso3 = list(countries).map((c) => c.replace(/[^A-Za-z]/g, '').toUpperCase()).filter((c) => c.length === 3);
        if (iso3.length) w.push(`buyer-country IN (${iso3.join(' ')})`);
        w.push(`notice-type IN (${COMPETITION.join(' ')})`);
        w.push(`publication-date>=${ymd(since)}`);
        if (onlyOpen) w.push(`deadline-receipt-tender-date-lot>=${ymd(today)}`);
        const query = `${w.join(' AND ')} SORT BY publication-date DESC`;
        // Numbered pages: with a sort order, the ITERATION token loops after a few hundred notices.
        for (let page = 1; page <= maxPages && page * PAGE <= 15000; page++) {
            const body = { query, fields: FIELDS, limit: PAGE, page, paginationMode: 'PAGE_NUMBER' };
            const data = await call(API, body);
            for (const n of data.notices || []) {
                const id = n['publication-number'];
                const deadlines = uniq(n['deadline-receipt-tender-date-lot']).map(String).sort();
                const est = num(n['estimated-value-proc']);
                yield record({
                    source: 'TED (EU)',
                    country: null,
                    countryCode: first(n['buyer-country']),
                    noticeId: id,
                    title: first(pick(n['title-proc']) ?? pick(n['notice-title'])),
                    description: clip(first(uniq(pick(n['description-lot'])))),
                    buyer: first(pick(n['buyer-name'])),
                    buyerCity: first(n['organisation-city-buyer']),
                    noticeType: n['notice-type'] ?? null,
                    procedure: n['procedure-type'] ?? null,
                    category: first(uniq(n['contract-nature'])),
                    status: 'open',
                    publishedAt: first(n['publication-date']),
                    deadline: deadlines[0]?.slice(0, 10) ?? null,
                    estimatedValue: est,
                    currency: est != null ? first(n['estimated-value-cur-proc']) : null,
                    classificationCodes: uniq(n['classification-cpv']),
                    classificationScheme: 'CPV',
                    url: `https://ted.europa.eu/en/notice/-/detail/${id}`,
                });
            }
            if ((data.notices || []).length < PAGE) break;
        }
    },
};

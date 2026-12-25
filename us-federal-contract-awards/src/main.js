import { Actor, log } from 'apify';
import { createClient } from './http.js';
import { isOrganization } from './privacy.js';

// Official USAspending.gov API v2 (U.S. Department of the Treasury), anonymous access.
// Docs: https://api.usaspending.gov/docs/endpoints — U.S. federal government data, public domain.
const API = 'https://api.usaspending.gov/api/v2/search/spending_by_award/';
const PAGE = 100;
const EVENT = 'award';

const TYPE_GROUPS = {
    contracts: ['A', 'B', 'C', 'D'],
    idvs: ['IDV_A', 'IDV_B', 'IDV_B_A', 'IDV_B_B', 'IDV_B_C', 'IDV_C', 'IDV_D', 'IDV_E'],
};

const FIELDS = [
    'Award ID', 'Recipient Name', 'Recipient UEI', 'Award Amount', 'Total Outlays', 'Description',
    'Start Date', 'End Date', 'Awarding Agency', 'Awarding Sub Agency', 'Funding Agency', 'Contract Award Type',
    'NAICS', 'PSC', 'Place of Performance State Code', 'Place of Performance Country Code',
    'Place of Performance City Code', 'Place of Performance Zip5', 'Recipient Location',
    'Last Modified Date', 'Base Obligation Date', 'def_codes', 'generated_internal_id',
];

const list = (v) => (Array.isArray(v) ? v : v ? String(v).split(',') : []).map((s) => String(s).trim()).filter(Boolean);
const isoDate = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) ? s : null);
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
const today = () => new Date().toISOString().slice(0, 10);
const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : null; };
const scrub = (s) => (s == null ? s : String(s)
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[email removed]')
    .replace(/(\+?\d[\d ().-]{8,}\d)/g, (m) => (m.replace(/\D/g, '').length >= 10 ? '[phone removed]' : m)));

export function buildFilters(input) {
    const groups = list(input.awardTypes).length ? list(input.awardTypes) : ['contracts'];
    const f = {};
    const from = isoDate(input.dateFrom) || daysAgo(Math.max(1, Number(input.lastDays) || 30));
    const to = isoDate(input.dateTo) || today();
    f.time_period = [{ start_date: from < '2007-10-01' ? '2007-10-01' : from, end_date: to, date_type: input.dateType || 'action_date' }];
    const kws = list(input.keywords).filter((k) => k.length >= 3);
    if (kws.length) f.keywords = kws;
    const agencies = list(input.awardingAgencies).map((name) => ({ type: 'awarding', tier: 'toptier', name }));
    const subs = list(input.awardingSubAgencies).map((name) => ({ type: 'awarding', tier: 'subtier', name }));
    if (agencies.length || subs.length) f.agencies = [...agencies, ...subs];
    const naics = list(input.naicsCodes).map((c) => c.replace(/\D/g, '')).filter(Boolean);
    if (naics.length) f.naics_codes = { require: naics };
    const psc = list(input.pscCodes).map((c) => c.toUpperCase().replace(/[^A-Z0-9]/g, '')).filter(Boolean);
    if (psc.length) f.psc_codes = psc;
    const states = list(input.states).map((s) => s.toUpperCase().slice(0, 2));
    if (states.length) f.place_of_performance_locations = states.map((state) => ({ country: 'USA', state }));
    const recipients = list(input.recipients);
    if (recipients.length) f.recipient_search_text = recipients;
    const min = num(input.minAmount);
    const max = num(input.maxAmount);
    if (min != null || max != null) {
        const b = {};
        if (min != null) b.lower_bound = min;
        if (max != null) b.upper_bound = max;
        f.award_amounts = [b];
    }
    return { groups, filters: f };
}

function toItem(r, group) {
    const id = r.generated_internal_id;
    const org = isOrganization(r['Recipient Name']);
    const loc = (org && r['Recipient Location']) || {};
    return {
        awardId: r['Award ID'] ?? null,
        awardCategory: group === 'idvs' ? 'IDV' : 'contract',
        awardType: r['Contract Award Type'] ?? null,
        recipientName: org ? r['Recipient Name'] : null,
        recipientWithheld: Boolean(r['Recipient Name']) && !org,
        recipientUei: org ? r['Recipient UEI'] ?? null : null,
        recipientCity: loc.city_name ?? null,
        recipientState: loc.state_code ?? null,
        recipientCountry: loc.location_country_code ?? loc.country_name ?? null,
        description: scrub(r.Description ?? null),
        awardAmount: num(r['Award Amount']),
        totalOutlays: num(r['Total Outlays']),
        currency: 'USD',
        awardingAgency: r['Awarding Agency'] ?? null,
        awardingSubAgency: r['Awarding Sub Agency'] ?? null,
        fundingAgency: r['Funding Agency'] ?? null,
        naicsCode: r.NAICS?.code ?? null,
        naicsDescription: r.NAICS?.description ?? null,
        pscCode: r.PSC?.code ?? null,
        pscDescription: r.PSC?.description ?? null,
        placeOfPerformanceState: r['Place of Performance State Code'] ?? null,
        placeOfPerformanceCountry: r['Place of Performance Country Code'] ?? null,
        placeOfPerformanceZip: r['Place of Performance Zip5'] ?? null,
        baseObligationDate: r['Base Obligation Date'] ?? null,
        startDate: r['Start Date'] ?? null,
        endDate: r['End Date'] ?? null,
        lastModified: r['Last Modified Date'] ?? null,
        disasterCodes: Array.isArray(r.def_codes) && r.def_codes.length ? r.def_codes : null,
        url: id ? `https://www.usaspending.gov/award/${encodeURIComponent(id)}` : null,
    };
}

const SORTS = { amount: 'Award Amount', date: 'Base Obligation Date', modified: 'Last Modified Date' };

await Actor.init();
try {
    const input = (await Actor.getInput()) || {};
    const maxResults = Math.max(1, Number(input.maxResults) || 100);
    const { groups, filters } = buildFilters(input);
    const sort = SORTS[input.sortBy] || SORTS.amount;
    const order = input.sortOrder === 'asc' ? 'asc' : 'desc';
    log.info(`Filters: ${JSON.stringify(filters)}; award groups: ${groups.join(', ')}`);
    const call = createClient({ minIntervalMs: 300, log });
    let pushed = 0;
    let stop = false;
    for (const group of groups) {
        const codes = TYPE_GROUPS[group];
        if (!codes || stop) continue;
        for (let page = 1; !stop && pushed < maxResults; page++) {
            const limit = Math.min(PAGE, maxResults - pushed);
            const body = { filters: { ...filters, award_type_codes: codes }, fields: FIELDS, page, limit, sort, order, subawards: false };
            const data = await call(API, body);
            const rows = data.results || [];
            for (const r of rows) {
                const res = await Actor.pushData(toItem(r, group), EVENT);
                pushed++;
                if (res?.eventChargeLimitReached) { log.info('Max charge reached, stopping.'); stop = true; break; }
                if (pushed >= maxResults) { stop = true; break; }
            }
            if (!rows.length || !data.page_metadata?.hasNext) break;
        }
    }
    log.info(`Done. Awards saved: ${pushed}.`);
    if (pushed === 0) log.warning('No award matched. Try broader filters or a longer period.');
} catch (err) {
    log.exception(err, 'Run failed');
    await Actor.fail(String(err.message || err));
}
await Actor.exit();

import { Actor, log } from 'apify';
import { createClient } from './http.js';
import { isOrganization } from './privacy.js';

// Official AusTender OCDS API (Australian Government, Department of Finance), anonymous access.
// Docs: https://github.com/austender/austender-ocds-api — contract notices licensed CC BY 3.0 AU.
const API = 'https://api.tenders.gov.au/ocds/findByDates';
const EVENT = 'contract';
const DATE_TYPES = ['contractPublished', 'contractLastModified', 'contractStart', 'contractEnd'];

const list = (v) => (Array.isArray(v) ? v : v ? String(v).split(',') : []).map((s) => String(s).trim()).filter(Boolean);
const isoDate = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) ? s : null);
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : null; };
const day = (s) => (s ? String(s).slice(0, 10) : null);
const scrub = (s) => (s == null ? s : String(s)
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[email removed]')
    .replace(/(\+?\d[\d ().-]{8,}\d)/g, (m) => (m.replace(/\D/g, '').length >= 9 ? '[phone removed]' : m)));
const words = (s) => String(s || '').toLowerCase();
// ocid "prod-<32 hex>" -> AusTender GUID used in public notice URLs.
const guid = (ocid) => {
    const h = String(ocid || '').replace(/^prod-/, '');
    return /^[0-9a-f]{32}$/i.test(h) ? `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}` : null;
};

// Split [from, to] into windows of at most `size` days (keeps each API query small).
function windows(from, to, size = 7) {
    const out = [];
    let a = new Date(`${from}T00:00:00Z`);
    const end = new Date(`${to}T23:59:59Z`);
    while (a <= end) {
        const b = new Date(Math.min(a.getTime() + size * 86400000 - 1000, end.getTime()));
        out.push([a.toISOString().replace('.000', ''), b.toISOString().replace('.000', '')]);
        a = new Date(b.getTime() + 1000);
    }
    return out.reverse(); // newest first
}

export function toItems(rel) {
    const parties = rel.parties || [];
    const byId = Object.fromEntries(parties.map((p) => [p.id, p]));
    const buyer = parties.find((p) => (p.roles || []).includes('procuringEntity'));
    const abn = (p) => (p?.additionalIdentifiers || []).find((i) => i.scheme === 'AU-ABN')?.id ?? null;
    const out = [];
    for (const c of rel.contracts || []) {
        const award = (rel.awards || []).find((a) => a.id === c.awardID) || (rel.awards || [])[0] || {};
        const suppliers = (award.suppliers || []).map((s) => byId[s.id] || s);
        const first = suppliers[0] || {};
        const sup = isOrganization(first.name) ? first : {};
        const others = suppliers.slice(1).map((s) => s.name).filter(isOrganization);
        const addr = sup.address || {};
        const amendments = c.amendments || [];
        const g = guid(rel.ocid);
        out.push({
            contractId: c.id ?? null,
            agencyReference: c.title ?? null,
            description: scrub(c.description ?? null),
            agency: buyer?.name ?? null,
            agencyAbn: abn(buyer),
            supplierName: sup.name ?? null,
            supplierWithheld: suppliers.some((s) => s.name && !isOrganization(s.name)),
            supplierAbn: abn(sup),
            supplierCity: addr.locality || null,
            supplierState: addr.region || null,
            supplierPostcode: addr.postalCode || null,
            supplierCountry: addr.countryName || null,
            otherSuppliers: others.length ? others : null,
            value: num(c.value?.amount),
            currency: c.value?.currency ?? 'AUD',
            unspscCode: c.items?.[0]?.classification?.id ?? null,
            procurementMethod: rel.tender?.procurementMethodDetails ?? rel.tender?.procurementMethod ?? null,
            status: c.status ?? null,
            publishedAt: day(c.dateSigned ?? award.date ?? rel.date),
            startDate: day(c.period?.startDate),
            endDate: day(c.period?.endDate),
            amendmentsCount: amendments.length || null,
            lastAmendedAt: amendments.length ? day(amendments[amendments.length - 1].date) : null,
            lastModified: rel.date ?? null,
            ocid: rel.ocid ?? null,
            url: g ? `https://www.tenders.gov.au/Cn/Show/${g}` : null,
        });
    }
    return out;
}

export function matcher(input) {
    const kws = list(input.keywords).map(words);
    const agencies = list(input.agencies).map(words);
    const suppliers = list(input.suppliers).map(words);
    const unspsc = list(input.unspscCodes).map((c) => c.replace(/\D/g, '')).filter(Boolean);
    const methods = list(input.procurementMethods).map(words);
    const min = num(input.minValue);
    const max = num(input.maxValue);
    return (it) => {
        if (kws.length && !kws.some((k) => words(`${it.description} ${it.agencyReference}`).includes(k))) return false;
        if (agencies.length && !agencies.some((a) => words(it.agency).includes(a))) return false;
        if (suppliers.length && !suppliers.some((s) => words(it.supplierName).includes(s) || it.supplierAbn === s.replace(/\s/g, ''))) return false;
        if (unspsc.length && !unspsc.some((u) => String(it.unspscCode || '').startsWith(u.replace(/0+$/, '') || u))) return false;
        if (methods.length && !methods.some((m) => words(it.procurementMethod).includes(m))) return false;
        if (min != null && (it.value == null || it.value < min)) return false;
        if (max != null && (it.value == null || it.value > max)) return false;
        return true;
    };
}

await Actor.init();
try {
    const input = (await Actor.getInput()) || {};
    const maxResults = Math.max(1, Number(input.maxResults) || 100);
    const dateType = DATE_TYPES.includes(input.dateType) ? input.dateType : 'contractPublished';
    const from = isoDate(input.dateFrom) || daysAgo(Math.max(1, Number(input.lastDays) || 7));
    const to = isoDate(input.dateTo) || new Date().toISOString().slice(0, 10);
    const match = matcher(input);
    const call = createClient({ minIntervalMs: 500, log });
    const seen = new Set();
    let pushed = 0;
    let scanned = 0;
    let stop = false;
    log.info(`AusTender ${dateType} from ${from} to ${to}`);
    for (const [a, b] of windows(from, to)) {
        let url = `${API}/${dateType}/${a}/${b}`;
        while (url && !stop) {
            let data;
            try {
                data = await call(url);
            } catch (err) {
                // AusTender answers HTTP 400 "No Records found" for windows without notices (weekends, holidays).
                if (/^HTTP 400 .*No Records found/is.test(err.message)) break;
                throw err;
            }
            const rels = data.releases || [];
            for (const rel of rels) {
                for (const it of toItems(rel)) {
                    scanned++;
                    if (!it.contractId || seen.has(it.contractId) || !match(it)) continue;
                    seen.add(it.contractId);
                    const res = await Actor.pushData(it, EVENT);
                    pushed++;
                    if (res?.eventChargeLimitReached) { log.info('Max charge reached, stopping.'); stop = true; break; }
                    if (pushed >= maxResults) { stop = true; break; }
                }
                if (stop) break;
            }
            const next = data.links?.next;
            url = rels.length && next && next !== url ? next : null;
        }
        if (stop) break;
    }
    log.info(`Done. Contracts saved: ${pushed} (scanned ${scanned}).`);
    if (pushed === 0) log.warning('No contract matched. Try broader filters or more days.');
} catch (err) {
    log.exception(err, 'Run failed');
    await Actor.fail(String(err.message || err));
}
await Actor.exit();

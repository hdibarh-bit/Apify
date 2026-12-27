import { Actor, log } from 'apify';
import { createClient } from './http.js';
import { isSupplierOrganization } from './supplier.js';

// Official UK public procurement APIs (OCDS), Open Government Licence v3.0:
// - Contracts Finder: https://www.contractsfinder.service.gov.uk/apidocumentation
// - Find a Tender: https://www.find-tender.service.gov.uk/Developer/Documentation
const SOURCES = {
    contractsFinder: {
        label: 'Contracts Finder',
        firstUrl: ({ from, to, stages }) => {
            const p = new URLSearchParams({ publishedFrom: from, publishedTo: to, limit: '100' });
            if (stages.length) p.set('stages', stages.join(','));
            return `https://www.contractsfinder.service.gov.uk/Published/Notices/OCDS/Search?${p}`;
        },
        noticeUrl: (r) => r.tender?.documents?.find((d) => /Notice/.test(d.documentType || ''))?.url
            || r.awards?.[0]?.documents?.[0]?.url
            || `https://www.contractsfinder.service.gov.uk/Notice/${String(r.id).replace(/-\d+$/, '')}`,
    },
    findATender: {
        label: 'Find a Tender',
        firstUrl: ({ from, to, stages }) => {
            const p = new URLSearchParams({ updatedFrom: `${from}T00:00:00`, updatedTo: `${to}T23:59:59`, limit: '100' });
            if (stages.length) p.set('stages', stages.join(','));
            return `https://www.find-tender.service.gov.uk/api/1.0/ocdsReleasePackages?${p}`;
        },
        noticeUrl: (r) => `https://www.find-tender.service.gov.uk/Notice/${r.id}`,
    },
};
const EVENT = 'tender';
const MAX_PAGES_PER_SOURCE = 300;

const list = (v) => (Array.isArray(v) ? v : v ? String(v).split(',') : []).map((s) => String(s).trim()).filter(Boolean);
const isoDate = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) ? s : null);
const day = (ms) => new Date(ms).toISOString().slice(0, 10);
// Remove e-mail addresses and phone numbers that buyers sometimes paste into free text.
const scrub = (s) => (s == null ? s : String(s)
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[email removed]')
    .replace(/(\+?\d[\d ().-]{8,}\d)/g, (m) => (m.replace(/\D/g, '').length >= 9 ? '[phone removed]' : m)));
const clip = (s, n = 2000) => (s ? scrub(String(s)).replace(/\s+/g, ' ').trim().slice(0, n) : null);

function toItem(r, sourceKey) {
    const t = r.tender || {};
    const buyerParty = (r.parties || []).find((p) => (p.roles || []).includes('buyer')) || {};
    const regions = new Set();
    for (const it of t.items || []) for (const a of it.deliveryAddresses || []) if (a.region) regions.add(a.region);
    for (const l of t.lots || []) for (const a of l.deliveryAddresses || []) if (a.region) regions.add(a.region);
    const awards = r.awards || [];
    const parties = new Map((r.parties || []).map((p) => [p.id, p]));
    const awarded = awards.flatMap((a) => a.suppliers || []).filter((s) => s.name);
    const organizations = awarded.filter((s) => isSupplierOrganization(s.name, parties.get(s.id)));
    const suppliers = [...new Set(organizations.map((s) => s.name))];
    const awardedValue = awards.reduce((s, a) => s + (Number(a.value?.amount) || 0), 0);
    const cpv = [t.classification, ...(t.additionalClassifications || [])].filter((c) => c && c.scheme === 'CPV');
    const suit = t.suitability || {};
    return {
        source: SOURCES[sourceKey].label,
        id: r.id,
        ocid: r.ocid,
        noticeType: (r.tag || []).join(', ') || null,
        title: clip(t.title, 500),
        description: clip(t.description || r.description),
        buyer: r.buyer?.name || buyerParty.name || null,
        buyerCity: buyerParty.address?.locality || null,
        buyerPostalCode: buyerParty.address?.postalCode || null,
        regions: [...regions],
        status: t.status || null,
        procurementMethod: t.procurementMethodDetails || t.procurementMethod || null,
        category: t.mainProcurementCategory || null,
        cpvCode: cpv[0]?.id || null,
        cpvDescription: cpv[0]?.description || null,
        cpvCodes: [...new Set(cpv.map((c) => c.id))],
        value: t.value?.amount ?? t.minValue?.amount ?? null,
        currency: t.value?.currency ?? t.minValue?.currency ?? null,
        publishedAt: t.datePublished || r.date || null,
        deadline: t.tenderPeriod?.endDate || null,
        contractStart: t.contractPeriod?.startDate || null,
        contractEnd: t.contractPeriod?.endDate || null,
        lotsCount: t.lots?.length || null,
        suitableForSme: suit.sme ?? null,
        suitableForVcse: suit.vcse ?? null,
        awardDate: awards[0]?.date || null,
        awardedValue: awards.length ? awardedValue || null : null,
        suppliers: suppliers.length ? suppliers : null,
        suppliersWithheld: organizations.length < awarded.length,
        url: SOURCES[sourceKey].noticeUrl(r),
    };
}

export function makeFilter(input) {
    const esc = (k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const kws = list(input.keywords).map((k) => new RegExp(`(^|[^\\p{L}\\p{N}])${esc(k)}($|[^\\p{L}\\p{N}])`, 'iu'));
    const cpv = list(input.cpvCodes).map((c) => c.replace(/\*$/, '').replace(/0+$/, ''));
    const regions = list(input.regions).map((x) => x.toLowerCase());
    const minValue = Number(input.minValue) || null;
    const maxValue = Number(input.maxValue) || null;
    const now = Date.now();
    return (it) => {
        if (kws.length) {
            const hay = `${it.title || ''} ${it.description || ''}`;
            if (!kws.some((k) => k.test(hay))) return false;
        }
        if (cpv.length && !it.cpvCodes.some((c) => cpv.some((p) => c.startsWith(p)))) return false;
        if (regions.length && !it.regions.some((r) => regions.some((x) => r.toLowerCase().includes(x)))) return false;
        if (minValue && !(Number(it.value) >= minValue)) return false;
        if (maxValue && !(Number(it.value) <= maxValue)) return false;
        if (input.onlyOpen && !(it.deadline && Date.parse(it.deadline) >= now)) return false;
        if (input.smeSuitableOnly && it.suitableForSme !== true) return false;
        return true;
    };
}

await Actor.init();
try {
    const input = (await Actor.getInput()) || {};
    const maxResults = Math.max(1, Number(input.maxResults) || 100);
    const sources = list(input.sources).filter((s) => SOURCES[s]);
    if (!sources.length) sources.push('contractsFinder', 'findATender');
    const stages = list(input.stages).filter((s) => ['planning', 'tender', 'award'].includes(s));
    let from = isoDate(input.publishedFrom);
    let to = isoDate(input.publishedTo) || day(Date.now());
    if (!from) from = day(Date.now() - Math.max(1, Number(input.publishedLastDays) || 7) * 86400000);
    const keep = makeFilter(input);
    const getJson = createClient({ minIntervalMs: 500, log });
    const seen = new Set();
    let pushed = 0;
    let scanned = 0;
    outer: for (const [idx, key] of sources.entries()) {
        // Share the quota between sources so each one is represented.
        const quota = pushed + Math.ceil((maxResults - pushed) / (sources.length - idx));
        let url = SOURCES[key].firstUrl({ from, to, stages });
        log.info(`${SOURCES[key].label}: ${from} → ${to}${stages.length ? ` (${stages.join(', ')})` : ''}`);
        for (let page = 0; url && page < MAX_PAGES_PER_SOURCE; page++) {
            const data = await getJson(url);
            const releases = data.releases || [];
            for (const r of releases) {
                scanned++;
                const uid = `${key}:${r.id}`;
                if (seen.has(uid)) continue;
                seen.add(uid);
                const item = toItem(r, key);
                if (!keep(item)) continue;
                const res = await Actor.pushData(item, EVENT);
                pushed++;
                if (res?.eventChargeLimitReached) { log.info('Max charge reached, stopping.'); break outer; }
                if (pushed >= maxResults) break outer;
                if (pushed >= quota) { url = null; break; }
            }
            if (!url) break;
            const next = data.links?.next;
            url = releases.length && next && next !== url ? next : null;
        }
    }
    log.info(`Done. Notices scanned: ${scanned}, saved: ${pushed}.`);
    if (pushed === 0) log.warning('No notice matched. Try broader filters or more days.');
} catch (err) {
    log.exception(err, 'Run failed');
    await Actor.fail(String(err.message || err));
}
await Actor.exit();

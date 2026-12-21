// UK official procurement APIs (OCDS), Open Government Licence v3.0: Find a Tender + Contracts Finder.
import { clip, record, keywordMatcher } from '../util.js';

const FEEDS = [
    {
        label: 'Find a Tender (UK)',
        first: (from, to) => `https://www.find-tender.service.gov.uk/api/1.0/ocdsReleasePackages?${new URLSearchParams({ updatedFrom: `${from}T00:00:00`, updatedTo: `${to}T23:59:59`, stages: 'tender', limit: '100' })}`,
        url: (r) => `https://www.find-tender.service.gov.uk/Notice/${r.id}`,
    },
    {
        label: 'Contracts Finder (UK)',
        first: (from, to) => `https://www.contractsfinder.service.gov.uk/Published/Notices/OCDS/Search?${new URLSearchParams({ publishedFrom: from, publishedTo: to, stages: 'tender', limit: '100' })}`,
        url: (r) => `https://www.contractsfinder.service.gov.uk/Notice/${String(r.id).replace(/-\d+$/, '')}`,
    },
];

export default {
    key: 'uk',
    label: 'UK (Find a Tender + Contracts Finder)',
    async *fetch({ keywords, since, today, onlyOpen, call, maxPages }) {
        const match = keywordMatcher(keywords);
        const now = Date.now();
        const seen = new Set();
        for (const feed of FEEDS) {
            let url = feed.first(since, today);
            for (let page = 0; url && page < maxPages; page++) {
                const data = await call(url);
                const releases = data.releases || [];
                for (const r of releases) {
                    const t = r.tender || {};
                    if (!(r.tag || []).includes('tender') && !t.tenderPeriod) continue;
                    if (seen.has(r.ocid || r.id)) continue;
                    seen.add(r.ocid || r.id);
                    const deadline = t.tenderPeriod?.endDate || null;
                    if (onlyOpen && !(deadline && Date.parse(deadline) >= now)) continue;
                    if (!match(t.title, t.description)) continue;
                    const buyerParty = (r.parties || []).find((p) => (p.roles || []).includes('buyer')) || {};
                    const cpv = [t.classification, ...(t.additionalClassifications || [])].filter((c) => c && c.scheme === 'CPV');
                    const value = t.value?.amount ?? t.minValue?.amount ?? null;
                    yield record({
                        source: feed.label,
                        country: 'United Kingdom',
                        countryCode: 'GBR',
                        noticeId: r.id,
                        title: t.title,
                        description: clip(t.description || r.description),
                        buyer: r.buyer?.name || buyerParty.name || null,
                        buyerCity: buyerParty.address?.locality || null,
                        noticeType: (r.tag || []).join(', ') || null,
                        procedure: t.procurementMethodDetails || t.procurementMethod || null,
                        category: t.mainProcurementCategory || null,
                        status: t.status || null,
                        publishedAt: t.datePublished || r.date,
                        deadline,
                        estimatedValue: Number(value) > 0 ? Number(value) : null,
                        currency: t.value?.currency ?? t.minValue?.currency ?? null,
                        classificationCodes: [...new Set(cpv.map((c) => c.id))],
                        classificationScheme: 'CPV',
                        url: feed.url(r),
                    });
                }
                const next = data.links?.next;
                url = releases.length && next && next !== url ? next : null;
            }
        }
    },
};

// Helpers shared by all sources.
export const list = (v) => (Array.isArray(v) ? v : v ? String(v).split(',') : []).map((s) => String(s).trim()).filter(Boolean);
export const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const day = (ms) => new Date(ms).toISOString().slice(0, 10);
export const isoDay = (s) => (s ? String(s).slice(0, 10) : null);
export const first = (v) => (Array.isArray(v) ? (v[0] ?? null) : v ?? null);
export const num = (v) => { const n = Number(first(v)); return Number.isFinite(n) && n > 0 ? n : null; };
// Remove e-mail addresses and phone numbers that buyers sometimes paste into free text.
export const scrub = (s) => (s == null || s === '' ? null : String(s)
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[email removed]')
    .replace(/(\+?\(?\d[\d ().-]{8,}\d)/g, (m) => (m.replace(/\D/g, '').length >= 10 ? '[phone removed]' : m)));
export const clip = (s, n = 2000) => { const t = scrub(s); return t ? t.replace(/\s+/g, ' ').trim().slice(0, n) : null; };

// Keyword matcher on title + description (accent and case insensitive, word start).
export function keywordMatcher(keywords) {
    const res = list(keywords).map(norm).map((k) => new RegExp(`(^|[^a-z0-9])${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i'));
    if (!res.length) return () => true;
    return (...texts) => { const hay = norm(texts.filter(Boolean).join(' ')); return res.some((re) => re.test(hay)); };
}

// Decode the few HTML entities some feeds leave in text fields.
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
export const decode = (s) => (s == null ? s : String(s)
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m));

// Common output record. Every source maps its notices to this shape.
export function record(o) {
    return {
        source: o.source,
        country: o.country ?? null,
        countryCode: o.countryCode ?? null,
        noticeId: o.noticeId != null ? String(o.noticeId) : null,
        title: o.title ? decode(o.title).replace(/\s+/g, ' ').trim().slice(0, 500) : null,
        description: o.description ? decode(o.description) : null,
        buyer: o.buyer ? decode(o.buyer) : null,
        buyerCity: o.buyerCity ?? null,
        region: o.region ?? null,
        noticeType: o.noticeType ?? null,
        procedure: o.procedure ?? null,
        category: o.category ?? null,
        status: o.status ?? null,
        publishedAt: isoDay(o.publishedAt),
        deadline: o.deadline ? String(o.deadline).slice(0, 19) : null,
        estimatedValue: o.estimatedValue ?? null,
        currency: o.estimatedValue != null ? (o.currency ?? null) : null,
        classificationCodes: o.classificationCodes?.length ? o.classificationCodes : null,
        classificationScheme: o.classificationCodes?.length ? (o.classificationScheme ?? null) : null,
        url: o.url ?? null,
    };
}

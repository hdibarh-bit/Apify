import { Actor, log } from 'apify';
import { createClient } from './http.js';
import { createLegalForms } from './legal.js';

// Official open data: "Liste des entreprises RGE" published by ADEME on data.ademe.fr (Licence Ouverte / Etalab 2.0).
// API: Data Fair, https://data.ademe.fr/datasets/liste-des-entreprises-rge-2 — one row per company x qualification.
const API = 'https://data.ademe.fr/data-fair/api/v1/datasets/liste-des-entreprises-rge-2/lines';
const PAGE = 1000;
const EVENT = 'company';
const FIELDS = ['siret', 'nom_entreprise', 'adresse', 'code_postal', 'commune', 'latitude', 'longitude', 'site_internet',
    'code_qualification', 'nom_qualification', 'url_qualification', 'nom_certificat', 'domaine', 'meta_domaine',
    'organisme', 'particulier', 'lien_date_debut', 'lien_date_fin'];
// Phone numbers and e-mails are never requested: many RGE firms are sole traders whose contact details are personal data.

const META = {
    efficiency: "Travaux d'efficacité énergétique",
    renewables: "Installations d'énergies renouvelables",
    studies: 'Etudes énergétiques',
    global: 'Rénovation globale',
};

const list = (v) => (Array.isArray(v) ? v : v ? String(v).split(',') : []).map((s) => String(s).trim()).filter(Boolean);
const esc = (s) => String(s).replace(/([+\-=&|><!(){}[\]^"~*?:\\/])/g, '\\$1');
const quote = (s) => `"${String(s).replace(/["\\]/g, '\\$&')}"`;
const today = () => new Date().toISOString().slice(0, 10);

export function buildQs(input) {
    const parts = [];
    const deps = list(input.departments).map((d) => d.toUpperCase().replace(/[^0-9AB]/g, '')).filter(Boolean);
    const cps = list(input.postalCodes).map((c) => c.replace(/\D/g, '')).filter(Boolean);
    const geo = [
        ...deps.map((d) => `code_postal:${esc(d === '2A' || d === '2B' ? '20' : d)}*`),
        ...cps.map((c) => (c.length >= 5 ? `code_postal:${quote(c)}` : `code_postal:${c}*`)),
        ...list(input.cities).map((c) => `commune:${quote(c.toUpperCase())}`),
    ];
    if (geo.length) parts.push(`(${geo.join(' OR ')})`);
    const metas = list(input.workCategories).map((m) => META[m]).filter(Boolean);
    if (metas.length) parts.push(`(${metas.map((m) => `meta_domaine:${quote(m)}`).join(' OR ')})`);
    const domains = list(input.domains);
    if (domains.length) parts.push(`(${domains.map((d) => `domaine:${quote(d)}`).join(' OR ')})`);
    const bodies = list(input.qualificationBodies).map((b) => b.toLowerCase());
    if (bodies.length) parts.push(`(${bodies.map((b) => `organisme:${quote(b)}`).join(' OR ')})`);
    const sirets = list(input.sirets).map((s) => s.replace(/\D/g, '')).filter(Boolean);
    if (sirets.length) parts.push(`(${sirets.map((s) => (s.length === 14 ? `siret:${quote(s)}` : `siret:${s}*`)).join(' OR ')})`);
    if (input.individualCustomersOnly === true) parts.push('particulier:true');
    if (input.validOnly !== false) parts.push(`lien_date_fin:[${today()} TO *]`);
    return parts.join(' AND ');
}

// Foreign firms have no real SIRET: ADEME uses placeholder identifiers starting with 000000000 and postal code 00000.
const isForeign = (r) => /^0{9}/.test(String(r.siret || '')) || r.code_postal === '00000';

function newCompany(r) {
    const foreign = isForeign(r);
    const cp = foreign ? null : r.code_postal || null;
    return {
        siret: foreign ? null : r.siret || null,
        siren: !foreign && r.siret ? String(r.siret).slice(0, 9) : null,
        ademeId: r.siret || null,
        foreignCompany: foreign,
        companyName: r.nom_entreprise || null,
        address: r.adresse || null,
        postalCode: cp,
        city: r.commune || null,
        department: cp ? (cp.startsWith('97') ? cp.slice(0, 3) : cp.slice(0, 2)) : null,
        latitude: Number.isFinite(r.latitude) ? r.latitude : null,
        longitude: Number.isFinite(r.longitude) ? r.longitude : null,
        website: r.site_internet || null,
        worksForIndividuals: false,
        workCategories: [],
        domains: [],
        qualificationBodies: [],
        qualificationsCount: 0,
        nextExpiry: null,
        qualifications: [],
    };
}

function addQualification(c, r) {
    const add = (arr, v) => { if (v && !arr.includes(v)) arr.push(v); };
    add(c.workCategories, r.meta_domaine);
    add(c.domains, r.domaine);
    add(c.qualificationBodies, r.organisme);
    if (r.particulier === true) c.worksForIndividuals = true;
    if (!c.website && r.site_internet) c.website = r.site_internet;
    const validTo = r.lien_date_fin && r.lien_date_fin !== '2099-01-01' ? r.lien_date_fin : null;
    if (validTo && (!c.nextExpiry || validTo < c.nextExpiry)) c.nextExpiry = validTo;
    c.qualifications.push({
        code: r.code_qualification || null,
        name: r.nom_qualification || null,
        certificate: r.nom_certificat || null,
        domain: r.domaine || null,
        workCategory: r.meta_domaine || null,
        body: r.organisme || null,
        validFrom: r.lien_date_debut || null,
        validTo,
        certificateUrl: r.url_qualification || null,
    });
    c.qualificationsCount = c.qualifications.length;
}

await Actor.init();
try {
    const input = (await Actor.getInput()) || {};
    const maxResults = Math.max(1, Number(input.maxResults) || 100);
    const includeForeign = input.includeForeign === true;
    const qs = buildQs(input);
    const q = String(input.search || '').trim();
    log.info(`Query: ${qs || '(all)'}${q ? ` ; full-text: ${q}` : ''}`);
    const get = createClient({ minIntervalMs: 250, log });
    const legalForms = createLegalForms({
        getMirror: createClient({ minIntervalMs: 250, maxRetries: 2, log }),
        getSearch: createClient({ minIntervalMs: 200, log }),
        log,
    });
    const params = new URLSearchParams({ size: String(PAGE), sort: 'siret', select: FIELDS.join(',') });
    if (qs) params.set('qs', qs);
    if (q) params.set('q', q);
    let url = `${API}?${params}`;
    let current = null;
    let pushed = 0;
    let rows = 0;
    let stop = false;
    let excludedId = null;
    let excluded = 0;
    const flush = async () => {
        if (!current) return;
        const res = await Actor.pushData(current, EVENT);
        pushed++;
        current = null;
        if (res?.eventChargeLimitReached) { log.info('Max charge reached, stopping.'); stop = true; }
        if (pushed >= maxResults) stop = true;
    };
    while (url && !stop) {
        const data = await get(url);
        if (rows === 0) log.info(`${data.total ?? '?'} qualification rows match.`);
        const page = data.results || [];
        for (const [i, r] of page.entries()) {
            rows++;
            if (excludedId && excludedId === r.siret) continue;
            if (!includeForeign && isForeign(r)) continue;
            if (current && current.ademeId !== (r.siret || null)) { await flush(); if (stop) break; }
            if (!current && !isForeign(r)) {
                const sirenOf = (x) => String(x.siret || '').slice(0, 9);
                const upcoming = page.slice(i + 1).filter((x) => !isForeign(x)).map(sirenOf);
                if (!(await legalForms.isLegalEntity(sirenOf(r), upcoming))) { excludedId = r.siret; excluded++; continue; }
            }
            if (!current) current = newCompany(r);
            addQualification(current, r);
        }
        url = !stop && (data.results || []).length ? data.next : null;
    }
    if (!stop) await flush();
    log.info(`Done. Companies saved: ${pushed} (from ${rows} qualification rows). Sole traders excluded: ${excluded}.`);
    if (pushed === 0) log.warning('No company matched. Try broader filters.');
} catch (err) {
    log.exception(err, 'Run failed');
    await Actor.fail(String(err.message || err));
}
await Actor.exit();

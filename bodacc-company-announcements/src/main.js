import { Actor, log } from 'apify';
import { createClient } from './http.js';

// Official BODACC open data (DILA, Licence Ouverte): https://bodacc-datadila.opendatasoft.com
const API = 'https://bodacc-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/annonces-commerciales/records';
const PAGE = 100;
const API_MAX_OFFSET = 10000;
const EVENT = 'announcement';
const PERSONAL_HINT = /administration|g[ée]rant|pr[ée]sident|directeur|commissaire|associ[ée] unique|dirigeant/i;
// Court rulings often name the appointed administrator / liquidator (natural persons): drop that free text.
const NAMED_PERSON = /ma[îi]tre|\bMe\b|\bM\.|\bMme\b|repr[ée]sent|mandataire|liquidateur|administrateur|commissaire/i;

const q = (s) => `"${String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
const list = (v) => (Array.isArray(v) ? v : v ? String(v).split(',') : []).map((s) => String(s).trim()).filter(Boolean);
const isoDate = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) ? s : null);
const parseJson = (s) => { if (!s) return null; if (typeof s === 'object') return s; try { return JSON.parse(s); } catch { return null; } };
const asArray = (x) => (Array.isArray(x) ? x : x ? [x] : []);

function buildWhere(input) {
    const w = [];
    const fam = list(input.announcementTypes);
    if (fam.length) w.push('(' + fam.map((f) => `familleavis=${q(f)}`).join(' OR ') + ')');
    const deps = list(input.departments);
    if (deps.length) w.push('(' + deps.map((d) => `numerodepartement=${q(d.padStart(2, '0'))}`).join(' OR ') + ')');
    const cps = list(input.postalCodes);
    if (cps.length) w.push('(' + cps.map((c) => `cp=${q(c)}`).join(' OR ') + ')');
    const sirens = list(input.sirenList).map((s) => s.replace(/\s/g, '').slice(0, 9)).filter((s) => /^\d{9}$/.test(s));
    if (sirens.length) w.push('(' + sirens.map((s) => `registre=${q(s)}`).join(' OR ') + ')');
    const kws = list(input.keywords);
    if (kws.length) w.push('(' + kws.map((k) => q(k)).join(' OR ') + ')');
    const from = isoDate(input.publishedFrom);
    const to = isoDate(input.publishedTo);
    if (from) w.push(`dateparution>=date'${from}'`);
    if (to) w.push(`dateparution<=date'${to}'`);
    if (!from && !to && input.publishedLastDays) w.push(`dateparution>=now(days=-${Math.max(1, Number(input.publishedLastDays))})`);
    return w.join(' AND ');
}

function legalEntity(r) {
    const lp = parseJson(r.listepersonnes);
    const persons = asArray(lp?.personne);
    // Keep only announcements about legal entities (personnes morales). Natural persons are excluded (GDPR).
    if (!persons.length || persons.some((p) => p?.typePersonne !== 'pm')) return null;
    return persons[0];
}

const addr = (a) => (a ? [a.numeroVoie, a.typeVoie, a.nomVoie, a.complGeographique, a.codePostal, a.ville].filter(Boolean).join(' ') : null);

function toItem(r, pm) {
    const jug = parseJson(r.jugement);
    const acte = parseJson(r.acte);
    const modif = parseJson(r.modificationsgenerales);
    const rad = parseJson(r.radiationaurcs);
    const depot = parseJson(r.depot);
    const desc = modif?.descriptif && !PERSONAL_HINT.test(modif.descriptif) ? modif.descriptif : null;
    return {
        id: r.id,
        publishedAt: r.dateparution ?? null,
        type: r.familleavis ?? null,
        typeLabel: r.familleavis_lib ?? null,
        noticeKind: r.typeavis_lib ?? null,
        companyName: pm.denomination ?? r.commercant ?? null,
        acronym: pm.sigle ?? null,
        siren: (pm.numeroImmatriculation?.numeroIdentification || '').replace(/\s/g, '') || (r.registre?.[0] ?? null),
        registry: pm.numeroImmatriculation?.nomGreffeImmat ?? null,
        legalForm: pm.formeJuridique ?? null,
        capital: pm.capital?.montantCapital != null ? Number(pm.capital.montantCapital) : null,
        capitalCurrency: pm.capital?.devise ?? null,
        activity: pm.activite ?? null,
        headOfficeAddress: addr(pm.adresseSiegeSocial),
        postalCode: r.cp ?? null,
        city: r.ville ?? null,
        department: r.numerodepartement ?? null,
        departmentName: r.departement_nom_officiel ?? null,
        region: r.region_nom_officiel ?? null,
        court: r.tribunal ?? null,
        judgment: jug ? { family: jug.famille ?? null, nature: jug.nature ?? null, date: jug.date ?? null, details: jug.complementJugement && !NAMED_PERSON.test(jug.complementJugement) ? jug.complementJugement : null } : null,
        registrationDate: acte?.dateImmatriculation ?? null,
        activityStartDate: acte?.dateCommencementActivite ?? null,
        creationCategory: acte?.creation?.categorieCreation ?? null,
        sale: acte?.vente ? { category: acte.vente.categorieVente ?? null, effectiveDate: acte.vente.dateEffet ?? null } : null,
        modification: desc,
        modificationDate: modif?.dateCommencementActivite ?? modif?.dateEffet ?? null,
        deregistration: rad ? (rad.radiationPM || rad.radiationPP || rad.commentaire || 'yes') : null,
        accountsFiling: depot ? { closingDate: depot.dateCloture ?? null, type: depot.typeDepot ?? null, description: depot.descriptif ?? null } : null,
        url: r.url_complete ?? null,
    };
}

await Actor.init();
try {
    const input = (await Actor.getInput()) || {};
    const maxResults = Math.min(Number(input.maxResults) || 100, API_MAX_OFFSET);
    const where = buildWhere(input);
    if (!where) throw new Error('Set at least one filter (announcement type, department, date range, SIREN or keyword).');
    log.info(`Filter: ${where}`);
    const getJson = createClient({ minIntervalMs: 250, log });
    let pushed = 0; let skipped = 0;
    for (let offset = 0; offset < API_MAX_OFFSET && pushed < maxResults; offset += PAGE) {
        const p = new URLSearchParams({ limit: String(Math.min(PAGE, API_MAX_OFFSET - offset)), offset: String(offset), order_by: 'dateparution desc, id desc', where });
        const data = await getJson(`${API}?${p}`);
        if (offset === 0) log.info(`Matching announcements (before excluding natural persons): ${data.total_count}`);
        const results = data.results || [];
        let stop = false;
        for (const r of results) {
            const pm = legalEntity(r);
            if (!pm) { skipped++; continue; }
            const { eventChargeLimitReached } = await Actor.pushData(toItem(r, pm), EVENT);
            pushed++;
            if (eventChargeLimitReached) { log.info('Max charge reached, stopping.'); stop = true; break; }
            if (pushed >= maxResults) { stop = true; break; }
        }
        if (stop || results.length < PAGE) break;
    }
    log.info(`Done. Announcements saved: ${pushed}. Excluded (natural persons / sole traders): ${skipped}.`);
    if (pushed === 0) log.warning('No announcement matched. Try broader filters.');
} catch (err) {
    log.exception(err, 'Run failed');
    await Actor.fail(String(err.message || err));
}
await Actor.exit();

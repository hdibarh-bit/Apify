import { Actor, log } from 'apify';
import { createClient } from './http.js';
import { isNaturalPerson } from './privacy.js';

// Official BOAMP open data (DILA, Licence Ouverte): https://boamp-datadila.opendatasoft.com
const API = 'https://boamp-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/boamp/records';
const PAGE = 100; // API maximum per request
const API_MAX_OFFSET = 10000;
const EVENT = 'tender';

const q = (s) => `"${String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
const list = (v) => (Array.isArray(v) ? v : v ? String(v).split(',') : []).map((s) => String(s).trim()).filter(Boolean);
const isoDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) ? s : null;

export function buildWhere(input) {
    const w = [];
    const kws = list(input.keywords);
    if (kws.length) {
        const field = input.searchInTitleOnly === false ? null : 'objet';
        w.push('(' + kws.map((k) => (field ? `search(${field}, ${q(k)})` : q(k))).join(' OR ') + ')');
    }
    const deps = list(input.departments);
    if (deps.length) w.push('(' + deps.map((d) => `code_departement=${q(d)}`).join(' OR ') + ')');
    const types = list(input.contractTypes);
    if (types.length) w.push('(' + types.map((t) => `type_marche=${q(t)}`).join(' OR ') + ')');
    // BOAMP spells prior information notices with a hyphen.
    const natures = list(input.noticeTypes).map((n) => (n === 'PRE_INFORMATION' ? 'PRE-INFORMATION' : n));
    if (natures.length) w.push('(' + natures.map((n) => `nature=${q(n)}`).join(' OR ') + ')');
    const buyers = list(input.buyers);
    if (buyers.length) w.push('(' + buyers.map((b) => `search(nomacheteur, ${q(b)})`).join(' OR ') + ')');
    const from = isoDate(input.publishedFrom);
    const to = isoDate(input.publishedTo);
    if (from) w.push(`dateparution>=date'${from}'`);
    if (to) w.push(`dateparution<=date'${to}'`);
    if (!from && !to && input.publishedLastDays) w.push(`dateparution>=now(days=-${Math.max(1, Number(input.publishedLastDays))})`);
    if (input.onlyOpen) {
        // Awards, cancellations and modifications have no deadline: keep them when they are explicitly requested.
        const noDeadline = natures.filter((n) => ['ATTRIBUTION', 'ANNULATION', 'MODIFICATION'].includes(n));
        w.push(`(${['datelimitereponse>=now()', ...noDeadline.map((n) => `nature=${q(n)}`)].join(' OR ')})`);
    }
    return w.join(' AND ');
}

const parseJson = (s) => { if (!s || typeof s !== 'string') return null; try { return JSON.parse(s); } catch { return null; } };

// Walk the eForms / legacy JSON to grab CPV codes and the estimated value when present.
function extractDetails(donnees) {
    const d = parseJson(donnees);
    if (!d) return {};
    const cpv = new Set();
    let amount = null; let currency = null; let description = null; let lots = 0;
    const walk = (o, key) => {
        if (!o || typeof o !== 'object') return;
        if (Array.isArray(o)) { o.forEach((x) => walk(x, key)); return; }
        const code = o['cbc:ItemClassificationCode'];
        if (code && (code['@listName'] === 'cpv') && code['#text']) cpv.add(code['#text']);
        if (o.CPV && o.CPV.PRINCIPAL) cpv.add(String(o.CPV.PRINCIPAL));
        const est = o['cbc:EstimatedOverallContractAmount'];
        if (est && amount == null && est['#text']) { amount = Number(est['#text']); currency = est['@currencyID'] || null; }
        if (!description && o['cbc:Description'] && key === 'cac:ProcurementProject') description = o['cbc:Description']['#text'] || null;
        if (key === 'cac:ProcurementProjectLot') lots++;
        for (const [k, v] of Object.entries(o)) walk(v, k);
    };
    walk(d, null);
    return { cpvCodes: [...cpv], estimatedValue: Number.isFinite(amount) ? amount : null, currency, description, lotsCount: lots || null };
}

// Contracts are sometimes awarded to sole traders: their names are personal data and are withheld.
function splitAwardees(v) {
    const names = [].concat(v ?? []);
    const kept = names.filter((name) => !isNaturalPerson(name, { country: 'FRA' }));
    if (kept.length === names.length) return { awardee: v ?? null, awardeeWithheld: false };
    return { awardee: kept.length ? kept : null, awardeeWithheld: true };
}

function toItem(r) {
    const det = extractDetails(r.donnees);
    return {
        id: r.idweb,
        title: r.objet ?? null,
        description: det.description ?? null,
        buyer: r.nomacheteur ?? null,
        noticeType: r.nature_libelle || r.nature || null,
        noticeTypeCode: r.nature ?? null,
        family: r.famille_libelle ?? null,
        procedure: r.procedure_libelle ?? null,
        contractTypes: r.type_marche ?? null,
        departments: r.code_departement ?? null,
        publishedAt: r.dateparution ?? null,
        deadline: r.datelimitereponse ?? null,
        endOfDisplay: r.datefindiffusion ?? null,
        categories: r.descripteur_libelle ?? null,
        cpvCodes: det.cpvCodes?.length ? det.cpvCodes : null,
        estimatedValue: det.estimatedValue ?? null,
        currency: det.currency ?? null,
        lotsCount: det.lotsCount ?? null,
        ...splitAwardees(r.titulaire),
        status: r.etat ?? null,
        url: r.url_avis || `https://www.boamp.fr/pages/avis/?q=idweb:${r.idweb}`,
    };
}

await Actor.init();
try {
    const input = (await Actor.getInput()) || {};
    const maxResults = Math.min(Number(input.maxResults) || 100, API_MAX_OFFSET);
    const where = buildWhere(input);
    log.info(`Filter: ${where || '(none)'}`);
    const getJson = createClient({ minIntervalMs: 250, log });
    let pushed = 0;
    for (let offset = 0; offset < API_MAX_OFFSET && pushed < maxResults; offset += PAGE) {
        const p = new URLSearchParams({ limit: String(Math.min(PAGE, API_MAX_OFFSET - offset)), offset: String(offset), order_by: 'dateparution desc, idweb desc' });
        if (where) p.set('where', where);
        const data = await getJson(`${API}?${p}`);
        if (offset === 0) log.info(`Matching notices: ${data.total_count}`);
        const results = data.results || [];
        let stop = false;
        for (const r of results) {
            const { eventChargeLimitReached } = await Actor.pushData(toItem(r), EVENT);
            pushed++;
            if (eventChargeLimitReached) { log.info('Max charge reached, stopping.'); stop = true; break; }
            if (pushed >= maxResults) { stop = true; break; }
        }
        if (stop || results.length < PAGE) break;
    }
    log.info(`Done. Notices saved: ${pushed}.`);
    if (pushed === 0) log.warning('No notice matched. Try broader filters.');
} catch (err) {
    log.exception(err, 'Run failed');
    await Actor.fail(String(err.message || err));
}
await Actor.exit();

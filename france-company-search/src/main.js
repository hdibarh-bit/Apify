import { Actor, log } from 'apify';
import { createClient } from './http.js';

// Official French government API (Licence Ouverte / Etalab): https://recherche-entreprises.api.gouv.fr
const API = 'https://recherche-entreprises.api.gouv.fr/search';
const PER_PAGE = 25; // API maximum
const API_MAX_RESULTS = 10000; // API pagination ceiling per query

const EFFECTIFS = {
    NN: 'Non employeur / non renseigné', '00': '0 salarié', '01': '1 ou 2', '02': '3 à 5', '03': '6 à 9',
    11: '10 à 19', 12: '20 à 49', 21: '50 à 99', 22: '100 à 199', 31: '200 à 249', 32: '250 à 499',
    41: '500 à 999', 42: '1 000 à 1 999', 51: '2 000 à 4 999', 52: '5 000 à 9 999', 53: '10 000 et plus',
};

const list = (v) => (Array.isArray(v) ? v : v ? String(v).split(',') : []).map((s) => String(s).trim()).filter(Boolean);

function buildParams(input) {
    const p = new URLSearchParams();
    if (input.query) p.set('q', input.query);
    const map = {
        activite_principale: list(input.nafCodes),
        section_activite_principale: list(input.nafSections),
        departement: list(input.departments),
        code_postal: list(input.postalCodes),
        region: list(input.regions),
        tranche_effectif_salarie: list(input.employeeRanges),
        categorie_entreprise: list(input.companyCategories),
        nature_juridique: list(input.legalForms),
    };
    for (const [k, v] of Object.entries(map)) if (v.length) p.set(k, v.join(','));
    if (input.status && input.status !== 'ALL') p.set('etat_administratif', input.status);
    for (const [flag, param] of [['onlyRge', 'est_rge'], ['onlyQualiopi', 'est_qualiopi'], ['onlyEss', 'est_ess'], ['onlyBio', 'est_bio'], ['onlyTrainingOrgs', 'est_organisme_formation'], ['onlyMissionCompanies', 'est_societe_mission']]) {
        if (input[flag]) p.set(param, 'true');
    }
    if (input.minRevenue != null && input.minRevenue !== '') p.set('ca_min', String(input.minRevenue));
    if (input.maxRevenue != null && input.maxRevenue !== '') p.set('ca_max', String(input.maxRevenue));
    p.set('per_page', String(PER_PAGE));
    return p;
}

function latestFinances(fin) {
    if (!fin || typeof fin !== 'object') return {};
    const years = Object.keys(fin).sort();
    const y = years[years.length - 1];
    if (!y) return {};
    return { financesYear: Number(y), revenue: fin[y]?.ca ?? null, netIncome: fin[y]?.resultat_net ?? null };
}

// Non-personal output only: legal entities, no natural-person directors, no sole proprietors.
function isPersonalData(c) {
    return c?.complements?.est_entrepreneur_individuel === true || String(c?.nature_juridique) === '1000';
}

function toItem(c) {
    const s = c.siege || {};
    const comp = c.complements || {};
    return {
        siren: c.siren,
        siret: s.siret ?? null,
        name: c.nom_raison_sociale || c.nom_complet,
        fullName: c.nom_complet,
        acronym: c.sigle ?? null,
        tradeNames: s.liste_enseignes ?? null,
        status: c.etat_administratif === 'A' ? 'active' : 'closed',
        legalFormCode: c.nature_juridique ?? null,
        nafCode: c.activite_principale ?? null,
        nafSection: c.section_activite_principale ?? null,
        companyCategory: c.categorie_entreprise ?? null,
        employeeRangeCode: c.tranche_effectif_salarie ?? null,
        employeeRange: EFFECTIFS[c.tranche_effectif_salarie] ?? null,
        employeeRangeYear: c.annee_tranche_effectif_salarie ? Number(c.annee_tranche_effectif_salarie) : null,
        creationDate: c.date_creation ?? null,
        closureDate: c.date_fermeture ?? null,
        address: s.adresse ?? null,
        postalCode: s.code_postal ?? null,
        city: s.libelle_commune ?? null,
        inseeCityCode: s.commune ?? null,
        department: s.departement ?? null,
        region: s.region ?? null,
        latitude: s.latitude ? Number(s.latitude) : null,
        longitude: s.longitude ? Number(s.longitude) : null,
        establishmentsCount: c.nombre_etablissements ?? null,
        openEstablishmentsCount: c.nombre_etablissements_ouverts ?? null,
        vatNumbers: c.tva ?? null,
        ...latestFinances(c.finances),
        finances: c.finances ?? null,
        collectiveAgreements: comp.liste_idcc ?? null,
        isRge: !!comp.est_rge,
        isQualiopi: !!comp.est_qualiopi,
        isEss: !!comp.est_ess,
        isOrganic: !!comp.est_bio,
        isTrainingOrganization: !!comp.est_organisme_formation,
        isMissionCompany: !!comp.est_societe_mission,
        isAssociation: !!comp.est_association,
        isPublicSector: !!comp.est_service_public || !!comp.est_administration,
        corporateOfficers: (c.dirigeants || [])
            .filter((d) => d.type_dirigeant === 'personne morale')
            .map((d) => ({ name: d.denomination ?? null, siren: d.siren ?? null, role: d.qualite ?? null })),
        lastUpdate: c.date_mise_a_jour ?? null,
        sourceUrl: `https://annuaire-entreprises.data.gouv.fr/entreprise/${c.siren}`,
    };
}

await Actor.init();
try {
    const input = (await Actor.getInput()) || {};
    const maxResults = Math.min(Number(input.maxResults) || 100, API_MAX_RESULTS);
    const sirens = list(input.sirenList).map((s) => s.replace(/\s/g, ''));
    const getJson = createClient({ minIntervalMs: 160, log }); // ~6 req/s, API limit is 7 req/s

    const queries = [];
    if (sirens.length) {
        for (const s of sirens) {
            if (!/^\d{9}(\d{5})?$/.test(s)) { log.warning(`Ignored invalid SIREN/SIRET: ${s}`); continue; }
            const p = new URLSearchParams({ q: s.slice(0, 9), per_page: '1' });
            queries.push({ params: p, single: s.slice(0, 9) });
        }
    } else {
        const p = buildParams(input);
        const hasFilter = [...p.keys()].some((k) => k !== 'per_page');
        if (!hasFilter) throw new Error('Provide a search query, a SIREN list or at least one filter (NAF code, department, postal code...).');
        if (input.query && input.query.length < 3 && [...p.keys()].length <= 2) throw new Error('Search query must have at least 3 characters.');
        queries.push({ params: p });
    }

    let pushed = 0; let skipped = 0;
    const seen = new Set();
    outer: for (const q of queries) {
        for (let page = 1; ; page++) {
            q.params.set('page', String(page));
            const data = await getJson(`${API}?${q.params}`);
            const results = data.results || [];
            if (page === 1 && !q.single) log.info(`Matching companies reported by the API: ${data.total_results}`);
            for (const c of results) {
                if (q.single && c.siren !== q.single) continue;
                if (seen.has(c.siren)) continue;
                seen.add(c.siren);
                if (isPersonalData(c)) { skipped++; continue; }
                if (c.opposition_diffusion_commerciale === true) { skipped++; continue; }
                const res = await Actor.pushData(toItem(c)); // charged via the apify-default-dataset-item event set in the Store pricing
                const eventChargeLimitReached = res?.eventChargeLimitReached === true;
                pushed++;
                if (eventChargeLimitReached) { log.info('Max charge reached, stopping.'); break outer; }
                if (pushed >= maxResults) break outer;
            }
            if (q.single || results.length < PER_PAGE || page >= (data.total_pages || 0) || page * PER_PAGE >= API_MAX_RESULTS) break;
        }
    }
    log.info(`Done. Companies saved: ${pushed}. Excluded (sole proprietors / commercial-use opt-out): ${skipped}.`);
    if (pushed === 0) log.warning('No company matched. Try broader filters.');
} catch (err) {
    log.exception(err, 'Run failed');
    await Actor.fail(String(err.message || err));
}
await Actor.exit();

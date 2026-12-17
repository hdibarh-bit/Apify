import { Actor, log } from 'apify';
import { createClient } from './http.js';
import { parseFeed, entryToItem } from './parse.js';

// Spanish public tenders from the official open-data syndication feeds of the
// Plataforma de Contratación del Sector Público (Ministerio de Hacienda).
// Reuse authorised for commercial and non-commercial purposes (Ley 37/2007), source cited.
const FEEDS = {
    placsp: 'https://contrataciondelestado.es/sindicacion/sindicacion_643/licitacionesPerfilesContratanteCompleto3.atom',
    aggregated: 'https://contrataciondelestado.es/sindicacion/sindicacion_1044/PlataformasAgregadasSinMenores.atom',
};
const EVENT = 'tender';

const list = (v) => (Array.isArray(v) ? v : v ? String(v).split(',') : []).map((s) => String(s).trim()).filter(Boolean);
const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

await Actor.init();
try {
    const input = (await Actor.getInput()) || {};
    const maxResults = Math.max(1, Number(input.maxResults) || 100);
    const lastDays = Math.min(60, Math.max(1, Number(input.lastDays) || 2));
    const maxPages = Math.max(1, Number(input.maxFeedPages) || 30);
    // The official feeds are published in batches and can lag a few days behind real time, so the
    // period is counted back from the newest update found in each feed, not from the current time.
    const DAY = 86400000;
    const sources = list(input.sources).filter((s) => FEEDS[s]);
    const keywords = list(input.keywords).map(norm);
    const statuses = list(input.statuses).map((s) => s.toUpperCase());
    const types = list(input.contractTypes).map(String);
    const cpvs = list(input.cpvPrefixes).map((c) => c.replace(/\D/g, '')).filter(Boolean);
    const regions = list(input.regions).map(norm);
    const buyer = norm(input.buyerContains || '');
    const minValue = Number(input.minValue) > 0 ? Number(input.minValue) : null;
    const companyWinnersOnly = input.awardedOnly === true;

    const match = (it, typeCode) => {
        if (statuses.length && !statuses.includes(it.statusCode)) return false;
        if (types.length && !types.includes(String(typeCode))) return false;
        if (keywords.length) {
            const t = norm(`${it.title} ${(it.lots || []).map((l) => l.title).join(' ')}`);
            if (!keywords.some((k) => t.includes(k))) return false;
        }
        if (cpvs.length && !(it.cpvCodes || []).some((c) => cpvs.some((p) => c.startsWith(p)))) return false;
        if (regions.length) {
            const r = norm(`${it.region || ''} ${it.nutsCode || ''} ${(it.buyerHierarchy || []).join(' ')} ${it.buyerCity || ''}`);
            if (!regions.some((x) => r.includes(x))) return false;
        }
        if (buyer && !norm(it.buyerName).includes(buyer)) return false;
        if (minValue && !((it.budgetExclTax ?? it.estimatedValue ?? 0) >= minValue)) return false;
        if (companyWinnersOnly && !(it.awards || []).some((a) => a.winners.some((w) => w.isCompany))) return false;
        return true;
    };

    const call = createClient({ minIntervalMs: 800, log });
    const state = (sources.length ? sources : Object.keys(FEEDS)).map((s) => ({ source: s, url: FEEDS[s], pages: 0, done: false, cutoff: null }));
    const seen = new Set();
    let pushed = 0;
    let scanned = 0;
    let stop = false;
    // Feeds are newest first, one entry per update: walk them page by page, round-robin between sources.
    while (!stop && state.some((s) => !s.done)) {
        for (const s of state) {
            if (stop || s.done) continue;
            if (!s.url || s.pages >= maxPages) { s.done = true; continue; }
            log.info(`Reading ${s.source} feed, page ${s.pages + 1}`);
            const { entries, next } = parseFeed(await call(s.url));
            s.pages++;
            s.url = next;
            let older = false;
            for (const e of entries) {
                const ts = typeof e.updated === 'string' ? Date.parse(e.updated) : NaN;
                if (Number.isFinite(ts) && s.cutoff === null) {
                    s.cutoff = ts - lastDays * DAY;
                    log.info(`${s.source}: newest update ${new Date(ts).toISOString()}, reading back to ${new Date(s.cutoff).toISOString()}`);
                }
                if (Number.isFinite(ts) && ts < s.cutoff) { older = true; continue; }
                const id = typeof e.id === 'string' ? e.id : null;
                if (!id || seen.has(id)) continue; // keep the latest version of each tender only
                seen.add(id);
                scanned++;
                const typeCode = e?.ContractFolderStatus?.ProcurementProject?.TypeCode;
                const it = entryToItem(e, s.source);
                if (!it || !match(it, typeof typeCode === 'object' ? typeCode['#text'] : typeCode)) continue;
                const res = await Actor.pushData(it, EVENT);
                pushed++;
                if (res?.eventChargeLimitReached) { log.info('Max charge reached, stopping.'); stop = true; break; }
                if (pushed >= maxResults) { stop = true; break; }
            }
            if (older || !next) s.done = true;
            if (s.pages >= maxPages && !s.done) log.warning(`${s.source}: page cap (${maxPages}) reached before the start of the period; raise maxFeedPages for more.`);
        }
    }
    log.info(`Done. Tenders saved: ${pushed} (distinct tenders scanned: ${scanned}).`);
    if (pushed === 0) log.warning('No tender matched. Widen lastDays, remove filters or raise maxFeedPages.');
} catch (err) {
    log.exception(err, 'Run failed');
    await Actor.fail(String(err.message || err));
}
await Actor.exit();

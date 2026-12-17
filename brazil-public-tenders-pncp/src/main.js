import { Actor, log } from 'apify';
import { createClient } from './http.js';

// Brazilian public procurement processes from the official PNCP consultation API
// (Portal Nacional de Contratações Públicas, Lei 14.133/2021). Public, free access, published for reuse.
const API = 'https://pncp.gov.br/api/consulta/v1/contratacoes';
const PAGE = 50;
const MAX_PAGES = 400; // safety cap per run
const EVENT = 'tender';

const MODALITIES = {
    1: 'Leilão - Eletrônico', 2: 'Diálogo Competitivo', 3: 'Concurso', 4: 'Concorrência - Eletrônica',
    5: 'Concorrência - Presencial', 6: 'Pregão - Eletrônico', 7: 'Pregão - Presencial', 8: 'Dispensa de Licitação',
    9: 'Inexigibilidade', 10: 'Manifestação de Interesse', 11: 'Pré-qualificação', 12: 'Credenciamento', 13: 'Leilão - Presencial',
};
const ALL_MODALITIES = [6, 8, 4, 9, 12, 7, 5, 1, 13, 2, 3, 10, 11];
const SPHERES = { F: 'Federal', E: 'State', M: 'Municipal', D: 'Federal District' };
const POWERS = { E: 'Executive', L: 'Legislative', J: 'Judiciary', N: 'Not applicable' };

const list = (v) => (Array.isArray(v) ? v : v ? String(v).split(',') : []).map((s) => String(s).trim()).filter(Boolean);
const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const ymd = (d) => d.toISOString().slice(0, 10).replace(/-/g, '');
const digits = (s) => String(s || '').replace(/\D/g, '');
const scrub = (s) => (s == null || s === '' ? null : String(s)
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[email removed]')
    .replace(/(\+?\(?\d[\d ().-]{8,}\d)/g, (m) => (m.replace(/\D/g, '').length >= 10 ? '[phone removed]' : m))
    .replace(/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g, '[CPF removed]'));

export function toItem(r) {
    const org = r.orgaoEntidade || {};
    const unit = r.unidadeOrgao || {};
    const cnpj = digits(org.cnpj);
    return {
        pncpId: r.numeroControlePNCP ?? null,
        object: r.objetoCompra ?? null,
        modality: r.modalidadeNome ?? MODALITIES[r.modalidadeId] ?? null,
        modalityId: r.modalidadeId ?? null,
        disputeMode: r.modoDisputaNome ?? null,
        instrumentType: r.tipoInstrumentoConvocatorioNome ?? null,
        status: r.situacaoCompraNome ?? null,
        legalBasis: r.amparoLegal?.nome ?? null,
        purchaseNumber: r.numeroCompra ?? null,
        processNumber: r.processo ?? null,
        year: r.anoCompra ?? null,
        sequence: r.sequencialCompra ?? null,
        priceRegistration: r.srp ?? null,
        estimatedValue: r.valorTotalEstimado ?? null,
        awardedValue: r.valorTotalHomologado ?? null,
        currency: 'BRL',
        publishedAt: r.dataPublicacaoPncp ?? null,
        updatedAt: r.dataAtualizacaoGlobal ?? r.dataAtualizacao ?? null,
        proposalOpening: r.dataAberturaProposta ?? null,
        proposalDeadline: r.dataEncerramentoProposta ?? null,
        buyerName: org.razaoSocial ?? null,
        buyerCnpj: cnpj || null,
        buyerSphere: SPHERES[org.esferaId] || org.esferaId || null,
        buyerPower: POWERS[org.poderId] || org.poderId || null,
        unitName: unit.nomeUnidade ?? null,
        unitCode: unit.codigoUnidade ?? null,
        city: unit.municipioNome ?? null,
        cityIbgeCode: unit.codigoIbge ?? null,
        state: unit.ufSigla ?? null,
        stateName: unit.ufNome ?? null,
        additionalInfo: scrub(r.informacaoComplementar),
        electronicProcessUrl: r.linkProcessoEletronico || null,
        sourceSystemUrl: r.linkSistemaOrigem || null,
        url: cnpj && r.anoCompra && r.sequencialCompra ? `https://pncp.gov.br/app/editais/${cnpj}/${r.anoCompra}/${r.sequencialCompra}` : null,
    };
}

await Actor.init();
try {
    const input = (await Actor.getInput()) || {};
    const mode = input.mode === 'published' ? 'published' : 'open';
    const maxResults = Math.max(1, Number(input.maxResults) || 100);
    const keywords = list(input.keywords).map(norm);
    const states = list(input.states).map((s) => s.toUpperCase());
    const mods = list(input.modalities).map(Number).filter((n) => MODALITIES[n]);
    const minValue = Number(input.minValue) > 0 ? Number(input.minValue) : null;
    const city = digits(input.cityIbgeCode);
    const buyer = digits(input.buyerCnpj);
    const today = new Date();
    const base = {};
    let endpoint;
    if (mode === 'open') {
        endpoint = `${API}/proposta`;
        const days = Math.min(365, Math.max(1, Number(input.closingWithinDays) || 60));
        base.dataFinal = ymd(new Date(today.getTime() + days * 86400000));
    } else {
        endpoint = `${API}/publicacao`;
        const days = Math.min(365, Math.max(1, Number(input.lastDays) || 3));
        base.dataInicial = ymd(new Date(today.getTime() - (days - 1) * 86400000));
        base.dataFinal = ymd(today);
    }
    if (city) base.codigoMunicipioIbge = city;
    if (buyer) base.cnpj = buyer;
    // The "published" endpoint requires one modality per query; the "open" one accepts none.
    const modLoop = mods.length ? mods : (mode === 'published' ? ALL_MODALITIES : [null]);
    const stateLoop = states.length ? states : [null];
    const call = createClient({ minIntervalMs: 300, log });
    const seen = new Set();
    let pushed = 0;
    let pages = 0;
    let scanned = 0;
    let stop = false;
    for (const uf of stateLoop) {
        for (const mod of modLoop) {
            // The API returns the oldest processes first: read the last page first to get the newest first.
            const query = async (page) => {
                if (++pages > MAX_PAGES) { log.warning(`Page cap (${MAX_PAGES}) reached, narrow the filters for more.`); stop = true; return null; }
                const qs = new URLSearchParams({ ...base, pagina: String(page), tamanhoPagina: String(PAGE) });
                if (uf) qs.set('uf', uf);
                if (mod) qs.set('codigoModalidadeContratacao', String(mod));
                return call(`${endpoint}?${qs}`);
            };
            const first = await query(1);
            const total = Number(first?.totalPaginas || 0);
            for (let page = total; !stop && page >= 1; page--) {
                const data = page === 1 ? first : await query(page);
                if (!data) break;
                const rows = [...(data.data || [])].reverse();
                for (const r of rows) {
                    scanned++;
                    if (seen.has(r.numeroControlePNCP)) continue;
                    seen.add(r.numeroControlePNCP);
                    if (keywords.length) {
                        const text = norm(`${r.objetoCompra} ${r.informacaoComplementar || ''}`);
                        if (!keywords.some((k) => text.includes(k))) continue;
                    }
                    if (minValue && !(Number(r.valorTotalEstimado) >= minValue)) continue;
                    const res = await Actor.pushData(toItem(r), EVENT);
                    pushed++;
                    if (res?.eventChargeLimitReached) { log.info('Max charge reached, stopping.'); stop = true; break; }
                    if (pushed >= maxResults) { stop = true; break; }
                }
            }
            if (stop) break;
        }
        if (stop) break;
    }
    log.info(`Done. Tenders saved: ${pushed} (scanned ${scanned}, newest first).`);
    if (pushed === 0) log.warning('No tender matched. Widen the period, remove keywords or check the state codes (e.g. SP, RJ).');
} catch (err) {
    log.exception(err, 'Run failed');
    await Actor.fail(String(err.message || err));
}
await Actor.exit();

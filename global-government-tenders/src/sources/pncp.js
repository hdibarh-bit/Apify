// Brazil PNCP (Portal Nacional de Contratações Públicas), official public consultation API.
// Endpoint "proposta" = processes currently open for proposals.
import { clip, record, keywordMatcher } from '../util.js';

const API = 'https://pncp.gov.br/api/consulta/v1/contratacoes/proposta';
const digits = (s) => String(s || '').replace(/\D/g, '');
const ymd = (d) => d.toISOString().slice(0, 10).replace(/-/g, '');

export default {
    key: 'pncp',
    label: 'PNCP (Brazil)',
    async *fetch({ keywords, since, call, maxPages }) {
        const match = keywordMatcher(keywords);
        const dataFinal = ymd(new Date(Date.now() + 60 * 86400000));
        const query = (page) => call(`${API}?${new URLSearchParams({ dataFinal, pagina: String(page), tamanhoPagina: '50' })}`);
        const firstPage = await query(1);
        const total = Number(firstPage?.totalPaginas || 0);
        // The API returns the oldest processes first: read from the last page to get the newest first.
        for (let page = total, n = 0; page >= 1 && n < maxPages; page--, n++) {
            const data = page === 1 ? firstPage : await query(page);
            for (const r of [...(data?.data || [])].reverse()) {
                if (String(r.dataPublicacaoPncp || '').slice(0, 10) < since) continue;
                if (!match(r.objetoCompra, r.informacaoComplementar)) continue;
                const org = r.orgaoEntidade || {};
                const unit = r.unidadeOrgao || {};
                const cnpj = digits(org.cnpj);
                yield record({
                    source: 'PNCP (Brazil)',
                    country: 'Brazil',
                    countryCode: 'BRA',
                    noticeId: r.numeroControlePNCP,
                    title: r.objetoCompra,
                    description: clip(r.informacaoComplementar)?.replace(/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g, '[CPF removed]') ?? null,
                    buyer: org.razaoSocial ?? null,
                    buyerCity: unit.municipioNome ?? null,
                    region: unit.ufSigla ?? null,
                    noticeType: r.tipoInstrumentoConvocatorioNome ?? null,
                    procedure: r.modalidadeNome ?? null,
                    category: null,
                    status: r.situacaoCompraNome ?? null,
                    publishedAt: r.dataPublicacaoPncp,
                    deadline: r.dataEncerramentoProposta ?? null,
                    estimatedValue: Number(r.valorTotalEstimado) > 0 ? Number(r.valorTotalEstimado) : null,
                    currency: 'BRL',
                    url: cnpj && r.anoCompra && r.sequencialCompra ? `https://pncp.gov.br/app/editais/${cnpj}/${r.anoCompra}/${r.sequencialCompra}` : null,
                });
            }
        }
    },
};

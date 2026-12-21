// BOAMP, French official public procurement bulletin, open data DILA (Licence Ouverte 2.0).
import { list, record } from '../util.js';

const API = 'https://boamp-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/boamp/records';
const TYPES = { SERVICES: 'services', FOURNITURES: 'supplies', TRAVAUX: 'works' };
const q = (s) => `"${String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

export default {
    key: 'boamp',
    label: 'BOAMP (France)',
    async *fetch({ keywords, since, onlyOpen, call, maxPages }) {
        const w = [];
        const kws = list(keywords);
        if (kws.length) w.push(`(${kws.map((k) => `search(objet, ${q(k)})`).join(' OR ')})`);
        w.push(`dateparution>=date'${since}'`);
        if (onlyOpen) w.push('datelimitereponse>=now()');
        for (let page = 0; page < maxPages; page++) {
            const p = new URLSearchParams({ limit: '100', offset: String(page * 100), order_by: 'dateparution desc, idweb desc', where: w.join(' AND ') });
            const data = await call(`${API}?${p}`);
            const rows = data.results || [];
            for (const r of rows) {
                yield record({
                    source: 'BOAMP (France)',
                    country: 'France',
                    countryCode: 'FRA',
                    noticeId: r.idweb,
                    title: r.objet,
                    description: null,
                    buyer: r.nomacheteur ?? null,
                    noticeType: r.nature_libelle || r.nature || null,
                    procedure: r.procedure_libelle ?? null,
                    category: [].concat(r.type_marche || []).map((t) => TYPES[t] || String(t).toLowerCase()).join(', ') || null,
                    status: r.etat ?? null,
                    publishedAt: r.dateparution,
                    deadline: r.datelimitereponse ?? null,
                    estimatedValue: null,
                    region: Array.isArray(r.code_departement) ? r.code_departement.map((d) => `Département ${d}`).join(', ') : r.code_departement ?? null,
                    url: r.url_avis || `https://www.boamp.fr/pages/avis/?q=idweb:${r.idweb}`,
                });
            }
            if (rows.length < 100) break;
        }
    },
};

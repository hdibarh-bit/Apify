// CanadaBuys open tender notices, official open data feed (Open Government Licence - Canada).
import { Readable } from 'node:stream';
import { parse } from 'csv-parse';
import { download } from '../http.js';
import { clip, record, keywordMatcher } from '../util.js';

const URL_OPEN = 'https://canadabuys.canada.ca/opendata/pub/openTenderNotice-ouvertAvisAppelOffres.csv';
const lines = (v) => (v ? String(v).split(/\r?\n/).map((s) => s.replace(/^\*/, '').trim()).filter(Boolean) : []);
const CATEGORIES = { CNST: 'works', GD: 'goods', SRV: 'services', SRVTGD: 'services related to goods' };
const orNull = (v) => (v == null || String(v).trim() === '' ? null : String(v).trim());

export default {
    key: 'canada',
    label: 'CanadaBuys (Canada)',
    async *fetch({ keywords, since, today, onlyOpen, log }) {
        const match = keywordMatcher(keywords);
        const res = await download(URL_OPEN, { log });
        const parser = Readable.fromWeb(res.body).pipe(parse({ columns: true, bom: true, relax_quotes: true, relax_column_count: true, skip_empty_lines: true }));
        const latest = new Map();
        for await (const r of parser) {
            const ref = r['referenceNumber-numeroReference'] || r['solicitationNumber-numeroSollicitation'];
            if (!ref) continue;
            const prev = latest.get(ref);
            if (!prev || String(r['amendmentNumber-numeroModification'] || '') >= String(prev['amendmentNumber-numeroModification'] || '')) latest.set(ref, r);
        }
        const rows = [...latest.values()]
            .filter((r) => String(r['publicationDate-datePublication'] || '') >= since)
            .filter((r) => !onlyOpen || !r['tenderClosingDate-appelOffresDateCloture'] || String(r['tenderClosingDate-appelOffresDateCloture']).slice(0, 10) >= today)
            .filter((r) => match(r['title-titre-eng'], r['title-titre-fra'], r['tenderDescription-descriptionAppelOffres-eng'], r['gsinDescription-nibsDescription-eng'], r['unspscDescription-eng']))
            .sort((a, b) => String(b['publicationDate-datePublication']).localeCompare(String(a['publicationDate-datePublication'])));
        for (const r of rows) {
            yield record({
                source: 'CanadaBuys (Canada)',
                country: 'Canada',
                countryCode: 'CAN',
                noticeId: orNull(r['referenceNumber-numeroReference']),
                title: orNull(r['title-titre-eng']),
                description: clip(r['tenderDescription-descriptionAppelOffres-eng']),
                buyer: orNull(r['contractingEntityName-nomEntitContractante-eng']),
                buyerCity: orNull(r['contractingEntityAddressCity-entiteContractanteAdresseVille-eng']),
                region: lines(r['regionsOfDelivery-regionsLivraison-eng']).join(', ') || null,
                noticeType: orNull(r['noticeType-avisType-eng']),
                procedure: orNull(r['procurementMethod-methodeApprovisionnement-eng']),
                category: lines(r['procurementCategory-categorieApprovisionnement']).map((c) => CATEGORIES[c] || c).join(', ') || null,
                status: orNull(r['tenderStatus-appelOffresStatut-eng']),
                publishedAt: orNull(r['publicationDate-datePublication']),
                deadline: orNull(r['tenderClosingDate-appelOffresDateCloture']),
                estimatedValue: null,
                classificationCodes: lines(r.unspsc),
                classificationScheme: 'UNSPSC',
                // The feed's notice URL is often empty: fall back to the first official tender document link.
                url: orNull(r['noticeURL-URLavis-eng']) || lines(r['attachment-piecesJointes-eng']).find((u) => /^https?:/i.test(u)) || null,
            });
        }
    },
};

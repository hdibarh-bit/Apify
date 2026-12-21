// World Bank procurement notices, official search API (dataset "Procurement Notice", CC BY 4.0).
import { list, record } from '../util.js';

const API = 'https://search.worldbank.org/api/v2/procnotices';
const FIELDS = 'id,notice_type,noticedate,notice_status,submission_deadline_date,project_ctry_name,project_id,project_name,bid_reference_no,bid_description,procurement_group,procurement_method_name,contact_organization,regionname';
const TYPES = new Set(['Invitation for Bids', 'Request for Expression of Interest', 'Invitation for Prequalification']);
const GROUPS = { GO: 'Goods', CW: 'Civil Works', CS: 'Consulting Services', NC: 'Non-consulting Services' };
const MONTHS = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06', Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12' };
const wbDate = (s) => {
    const m = /^(\d{1,2})-([A-Za-z]{3})-(\d{4})$/.exec(String(s || ''));
    return m ? `${m[3]}-${MONTHS[m[2]] || '01'}-${m[1].padStart(2, '0')}` : (s ? String(s).slice(0, 10) : null);
};

export default {
    key: 'worldbank',
    label: 'World Bank (developing countries)',
    async *fetch({ keywords, since, today, onlyOpen, call, maxPages }) {
        const base = { format: 'json', rows: '100', srt: 'submission_date', order: 'desc', fl: FIELDS };
        const kws = list(keywords).join(' ');
        if (kws) base.qterm = kws;
        for (let page = 0; page < maxPages; page++) {
            const data = await call(`${API}?${new URLSearchParams({ ...base, os: String(page * 100) })}`);
            const rows = data.procnotices || [];
            let older = false;
            for (const r of rows) {
                const d = wbDate(r.noticedate);
                if (d && d < since) { older = true; continue; }
                if (!TYPES.has(r.notice_type)) continue;
                const deadline = r.submission_deadline_date ? String(r.submission_deadline_date).slice(0, 10) : null;
                if (onlyOpen && !(deadline && deadline >= today)) continue;
                yield record({
                    source: 'World Bank',
                    country: r.project_ctry_name ?? null,
                    countryCode: null,
                    noticeId: r.id,
                    title: r.bid_description || r.project_name,
                    description: r.project_name ? `Project: ${r.project_name}${r.project_id ? ` (${r.project_id})` : ''}` : null,
                    buyer: r.contact_organization ?? null,
                    region: r.regionname ?? null,
                    noticeType: r.notice_type ?? null,
                    procedure: r.procurement_method_name ?? null,
                    category: GROUPS[r.procurement_group] || r.procurement_group || null,
                    status: r.notice_status ?? null,
                    publishedAt: d,
                    deadline,
                    estimatedValue: null,
                    url: r.id ? `https://projects.worldbank.org/en/projects-operations/procurement-detail/${r.id}` : null,
                });
            }
            if (rows.length < 100 || older) break;
        }
    },
};

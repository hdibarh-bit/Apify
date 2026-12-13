import { Actor, log } from 'apify';
import { createClient } from './http.js';

// World Bank procurement notices, official public search API (anonymous access).
// Dataset "Procurement Notice" (World Bank Data Catalog 0037776), licensed CC BY 4.0.
const API = 'https://search.worldbank.org/api/v2/procnotices';
const PAGE = 100;
const FIELDS = 'id,notice_type,noticedate,notice_lang_name,notice_status,submission_deadline_date,submission_deadline_time,project_ctry_name,project_id,project_name,bid_reference_no,bid_description,procurement_group,procurement_method_code,procurement_method_name,contact_organization,contact_ctry_name,submission_date,notice_text,regionname,sector';
const EVENT = 'notice';

const GROUPS = { GO: 'Goods', CW: 'Civil Works', CS: 'Consulting Services', NC: 'Non-consulting Services' };
const TYPES = {
    ifb: 'Invitation for Bids',
    reoi: 'Request for Expression of Interest',
    gpn: 'General Procurement Notice',
    award: 'Contract Award',
    prequal: 'Invitation for Prequalification',
};
const MONTHS = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06', Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12' };
// Individual consultant selection: the awardee is a natural person -> never output the name.
const PERSONAL_METHODS = new Set(['INDV', 'IC']);

const list = (v) => (Array.isArray(v) ? v : v ? String(v).split(',') : []).map((s) => String(s).trim()).filter(Boolean);
const wbDate = (s) => {
    const m = /^(\d{1,2})-([A-Za-z]{3})-(\d{4})$/.exec(String(s || ''));
    return m ? `${m[3]}-${MONTHS[m[2]] || '01'}-${m[1].padStart(2, '0')}` : (s ? String(s).slice(0, 10) : null);
};
const isoDay = (s) => (s ? String(s).slice(0, 10) : null);
const ENTITIES = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', hellip: '…', bull: '•', middot: '·', deg: '°', eacute: 'é', egrave: 'è', ecirc: 'ê', agrave: 'à', acirc: 'â', ccedil: 'ç', ocirc: 'ô', ucirc: 'û', icirc: 'î', iuml: 'ï', euml: 'ë', uuml: 'ü', ouml: 'ö', auml: 'ä', aacute: 'á', iacute: 'í', oacute: 'ó', uacute: 'ú', ntilde: 'ñ', Eacute: 'É', Agrave: 'À', laquo: '«', raquo: '»', euro: '€', copy: '©', reg: '®', trade: '™', times: '×' };
const decode = (s) => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&([a-zA-Z]+);/g, (m, n) => ENTITIES[n] ?? m);
const scrub = (s) => (s == null ? s : String(s)
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[email removed]')
    .replace(/(\+?\(?\d[\d ().-]{8,}\d)/g, (m) => (m.replace(/\D/g, '').length >= 9 ? '[phone removed]' : m))
    .replace(/^.*\b(attn|attention|contact person|personne (de|à) contacter|a l'attention de|à l'attention de)\b.*$/gim, '[contact removed]'));
export const htmlToText = (html) => {
    if (!html) return null;
    const t = decode(String(html)
        .replace(/<(br|\/p|\/div|\/li|\/tr|\/h\d)[^>]*>/gi, '\n')
        .replace(/<[^>]+>/g, ' '))
        .replace(/[ \t ]+/g, ' ')
        .replace(/ *\n */g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    return t || null;
};
const money = (cur, amt) => {
    if (!amt) return { currency: cur || null, amount: null };
    const n = Number(String(amt).replace(/,/g, ''));
    return { currency: cur || null, amount: Number.isFinite(n) ? n : null };
};

// Parse the awarded bidders (companies) of a Contract Award notice. Beneficial ownership
// (natural persons) and evaluated/rejected bidders are never read.
export function parseAward(html, methodCode) {
    if (!html) return {};
    const s = String(html);
    const out = {};
    const awardDate = /Date Notification of Award Issued<\/b><br\/>\(YYYY\/MM\/DD\)<br\/>(\d{4})\/(\d{2})\/(\d{2})/.exec(s);
    if (awardDate) out.awardDate = `${awardDate[1]}-${awardDate[2]}-${awardDate[3]}`;
    const dur = /Duration of Contract<\/b><br\/><br\/>([^<]+)</.exec(s);
    if (dur) out.contractDuration = decode(dur[1]).trim();
    const start = s.indexOf('Awarded Bidder(s):');
    if (start < 0) return out;
    let end = s.length;
    for (const mark of ['Beneficial Ownership', 'Evaluated Bidder(s)', 'Rejected Bidder(s)']) {
        const i = s.indexOf(mark, start);
        if (i > 0 && i < end) end = i;
    }
    const seg = s.slice(start, end);
    const chunks = seg.split(/<div class='col-sm-5'><div class='row col-sm-12'><b>/).slice(1);
    const personal = PERSONAL_METHODS.has(String(methodCode || '').toUpperCase());
    out.awardedBidders = chunks.map((c) => {
        const nameRaw = decode(c.slice(0, c.indexOf('</b>'))).trim();
        const idm = /\((\d+)\)\s*$/.exec(nameRaw);
        const country = /Country:\s*([^<]+)</.exec(c);
        const signed = /Signed Contract price<br\/>\s*([A-Z]{3})?\s*([\d.,]+)?/.exec(c);
        const evald = /Evaluated Bid Price<br\/>\s*([A-Z]{3})?\s*([\d.,]+)?/.exec(c);
        const sp = signed ? money(signed[1], signed[2]) : { currency: null, amount: null };
        const ep = evald ? money(evald[1], evald[2]) : { currency: null, amount: null };
        return {
            name: personal ? null : nameRaw.replace(/\s*\(\d+\)\s*$/, '') || null,
            bidderId: personal ? null : idm?.[1] ?? null,
            country: country ? decode(country[1]).trim() : null,
            signedContractPrice: sp.amount,
            evaluatedBidPrice: ep.amount,
            currency: sp.currency || ep.currency,
        };
    }).filter((b) => b.name || b.country || b.signedContractPrice != null);
    return out;
}

function toItem(r, includeText) {
    const isAward = r.notice_type === 'Contract Award';
    const award = isAward ? parseAward(r.notice_text, r.procurement_method_code) : {};
    const sectors = Array.isArray(r.sector) ? r.sector.map((x) => x.sector_description).filter(Boolean) : null;
    return {
        noticeId: r.id ?? null,
        noticeType: r.notice_type ?? null,
        noticeStatus: r.notice_status ?? null,
        noticeDate: wbDate(r.noticedate),
        submissionDeadline: isoDay(r.submission_deadline_date),
        submissionDeadlineTime: r.submission_deadline_time ?? null,
        title: r.bid_description ?? null,
        bidReference: r.bid_reference_no ?? null,
        country: r.project_ctry_name ?? null,
        region: r.regionname ?? null,
        projectId: r.project_id ?? null,
        projectName: r.project_name ?? null,
        procurementGroup: GROUPS[r.procurement_group] || r.procurement_group || null,
        procurementMethod: r.procurement_method_name ?? null,
        procurementMethodCode: r.procurement_method_code ?? null,
        sectors: sectors && sectors.length ? sectors : null,
        buyerOrganization: r.contact_organization ?? null,
        buyerCountry: r.contact_ctry_name ?? null,
        language: r.notice_lang_name ?? null,
        awardDate: award.awardDate ?? null,
        contractDuration: award.contractDuration ?? null,
        awardedBidders: award.awardedBidders?.length ? award.awardedBidders : null,
        noticeText: includeText && !isAward ? scrub(htmlToText(r.notice_text))?.slice(0, 20000) ?? null : null,
        url: r.id ? `https://projects.worldbank.org/en/projects-operations/procurement-detail/${r.id}` : null,
    };
}

await Actor.init();
try {
    const input = (await Actor.getInput()) || {};
    const maxResults = Math.max(1, Number(input.maxResults) || 100);
    const lastDays = Number(input.lastDays) > 0 ? Number(input.lastDays) : null;
    const cutoff = lastDays ? new Date(Date.now() - lastDays * 86400000).toISOString().slice(0, 10) : null;
    const includeText = input.includeNoticeText !== false;
    const countries = list(input.countries);
    const types = list(input.noticeTypes).map((t) => TYPES[t] || t);
    const groups = list(input.procurementGroups).map((g) => g.toUpperCase());
    const keywords = list(input.keywords).join(' ');
    const base = { format: 'json', rows: String(PAGE), srt: 'submission_date', order: 'desc', fl: FIELDS };
    if (keywords) base.qterm = keywords;
    if (types.length === 1) base.notice_type = types[0];
    if (groups.length === 1) base.procurement_group = groups[0];
    if (input.projectId) base.project_id = String(input.projectId).trim();
    if (input.language) base.notice_lang_name_exact = String(input.language).trim();
    const call = createClient({ minIntervalMs: 400, log });
    let pushed = 0;
    let stop = false;
    const seen = new Set();
    for (const country of countries.length ? countries : [null]) {
        if (stop) break;
        for (let os = 0; !stop && pushed < maxResults; os += PAGE) {
            const qs = new URLSearchParams({ ...base, os: String(os) });
            if (country) qs.set('project_ctry_name', country);
            const data = await call(`${API}?${qs}`);
            const rows = data.procnotices || [];
            let older = false;
            for (const r of rows) {
                const d = wbDate(r.noticedate);
                if (cutoff && d && d < cutoff) { older = true; continue; }
                if (types.length > 1 && !types.includes(r.notice_type)) continue;
                if (groups.length > 1 && !groups.includes(r.procurement_group)) continue;
                if (seen.has(r.id)) continue;
                seen.add(r.id);
                const res = await Actor.pushData(toItem(r, includeText), EVENT);
                pushed++;
                if (res?.eventChargeLimitReached) { log.info('Max charge reached, stopping.'); stop = true; break; }
                if (pushed >= maxResults) { stop = true; break; }
            }
            if (!rows.length || rows.length < PAGE || older) break;
            if (os + PAGE >= Number(data.total || 0)) break;
        }
    }
    log.info(`Done. Notices saved: ${pushed}.`);
    if (pushed === 0) log.warning('No notice matched. Check the country name spelling (e.g. "Kenya", "Congo, Democratic Republic of") or widen the period.');
} catch (err) {
    log.exception(err, 'Run failed');
    await Actor.fail(String(err.message || err));
}
await Actor.exit();

import { Readable, pipeline } from 'node:stream';
import { parse } from 'csv-parse';
import { contactName } from './privacy.js';

// Official SAM.gov public daily extract "Contract Opportunities" (GSA, SAM.gov > Data Services), no API key.
// Notices are sorted by posted date, newest first: reading stops as soon as the requested period is passed.
export const EXTRACT_URL = 'https://sam.gov/api/prod/fileextractservices/v1/api/download/Contract%20Opportunities/datagov/ContractOpportunitiesFullCSV.csv?privacy=Public';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clean = (v) => { const s = String(v ?? '').trim(); return s || null; };

// Maps a CSV row to the shape returned by the API. Contact e-mails, phones and fax are never read;
// contact names are only used to remove them from the description and are never returned.
export function rowToNotice(r) {
    const department = clean(r['Department/Ind.Agency']);
    const parts = [department, clean(r['Sub-Tier']), clean(r.Office)].filter(Boolean);
    const awardee = clean(r.Awardee);
    const awardNumber = clean(r.AwardNumber);
    return {
        noticeId: clean(r.NoticeId),
        title: clean(r.Title),
        solicitationNumber: clean(r['Sol#']),
        type: clean(r.Type),
        baseType: clean(r.BaseType),
        active: clean(r.Active),
        postedDate: clean(r.PostedDate)?.slice(0, 10) ?? null,
        responseDeadLine: clean(r.ResponseDeadLine),
        archiveDate: clean(r.ArchiveDate),
        organization: { department, subTier: clean(r['Sub-Tier']), office: clean(r.Office) },
        fullParentPathName: parts.join('.') || null,
        fullParentPathCode: [clean(r.CGAC), clean(r['FPDS Code']), clean(r['AAC Code'])].filter(Boolean).join('.') || null,
        naicsCode: clean(r.NaicsCode),
        classificationCode: clean(r.ClassificationCode),
        typeOfSetAside: clean(r.SetASideCode),
        typeOfSetAsideDescription: clean(r.SetASide),
        placeOfPerformance: {
            city: { name: clean(r.PopCity) }, state: { code: clean(r.PopState) }, zip: clean(r.PopZip), country: { code: clean(r.PopCountry) },
        },
        officeAddress: { city: clean(r.City), state: clean(r.State), zipcode: clean(r.ZipCode) },
        award: awardee || awardNumber ? {
            number: awardNumber, date: clean(r.AwardDate)?.slice(0, 10) ?? null, amount: clean(r.Award$)?.replace(/[$,]/g, '') ?? null, awardee: { name: awardee },
        } : null,
        additionalInfoLink: clean(r.AdditionalInfoLink),
        contactNames: [contactName(r.PrimaryContactFullname), contactName(r.SecondaryContactFullname)].filter(Boolean),
        descriptionText: clean(r.Description),
    };
}

async function* decodeChunks(body) {
    const decoder = new TextDecoder('windows-1252');
    for await (const chunk of body) yield decoder.decode(chunk, { stream: true });
}

// Yields the notices posted on or after `from`, newest first. A dropped connection restarts the file and skips the rows already read.
export async function* readExtract({ from, log, url = EXTRACT_URL, maxRetries = 3 }) {
    let done = 0;
    for (let attempt = 0; ; attempt++) {
        const controller = new AbortController();
        try {
            const res = await fetch(url, { signal: controller.signal, headers: { 'user-agent': 'apify-actor (sam.gov public extract client)' } });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const updated = res.headers.get('last-modified');
            if (attempt === 0 && updated) log?.info(`SAM.gov public extract last updated: ${updated}.`);
            const parser = parse({ columns: true, bom: true, relax_quotes: true, relax_column_count: true, skip_empty_lines: true });
            pipeline(Readable.from(decodeChunks(res.body)), parser, () => {}); // errors surface in the loop below
            let n = 0;
            for await (const row of parser) {
                if (++n <= done) continue;
                done = n;
                if (n === 1 && (!('NoticeId' in row) || !('PostedDate' in row))) throw Object.assign(new Error('Unexpected SAM.gov extract format'), { fatal: true });
                const notice = rowToNotice(row);
                if (notice.postedDate && notice.postedDate < from) return;
                yield notice;
            }
            return;
        } catch (err) {
            if (err.fatal || attempt >= maxRetries) throw new Error(`SAM.gov public extract not available: ${err.message}`);
            log?.warning(`SAM.gov public extract interrupted (${err.message}), retrying.`);
            await sleep(2000 * 2 ** attempt);
        } finally {
            controller.abort();
        }
    }
}

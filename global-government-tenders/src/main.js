import { Actor, log } from 'apify';
import { createClient } from './http.js';
import { list, day } from './util.js';
import ted from './sources/ted.js';
import uk from './sources/uk.js';
import boamp from './sources/boamp.js';
import canada from './sources/canada.js';
import worldbank from './sources/worldbank.js';
import pncp from './sources/pncp.js';

// One Actor, several official open-data procurement sources, one common output format.
// Every source is an official API or open-data feed whose licence allows reuse (see README).
const SOURCES = [ted, uk, boamp, canada, worldbank, pncp];
const EVENT = 'tender';
const MAX_PAGES_PER_SOURCE = 40;

await Actor.init();
try {
    const input = (await Actor.getInput()) || {};
    const maxResults = Math.max(1, Number(input.maxResults) || 100);
    const wanted = list(input.sources).map((s) => s.toLowerCase());
    const sources = wanted.length ? SOURCES.filter((s) => wanted.includes(s.key)) : SOURCES;
    if (!sources.length) throw new Error(`No valid source. Use any of: ${SOURCES.map((s) => s.key).join(', ')}`);
    const days = Math.min(90, Math.max(1, Number(input.publishedLastDays) || 7));
    const ctx = {
        keywords: list(input.keywords),
        countries: list(input.tedCountries),
        since: day(Date.now() - days * 86400000),
        today: day(Date.now()),
        onlyOpen: input.onlyOpen !== false,
        log,
        maxPages: MAX_PAGES_PER_SOURCE,
    };
    log.info(`Sources: ${sources.map((s) => s.key).join(', ')} | published since ${ctx.since} | only open: ${ctx.onlyOpen} | keywords: ${ctx.keywords.join(', ') || '(none)'}`);
    const perSource = {};
    const failed = [];
    let pushed = 0;
    let stop = false;
    for (const [idx, src] of sources.entries()) {
        if (stop) break;
        // Share the quota so that every selected source is represented; unused quota rolls over.
        const quota = pushed + Math.ceil((maxResults - pushed) / (sources.length - idx));
        let count = 0;
        try {
            const call = createClient({ minIntervalMs: 400, log });
            for await (const item of src.fetch({ ...ctx, call })) {
                const res = await Actor.pushData(item, EVENT);
                pushed++;
                count++;
                if (res?.eventChargeLimitReached) { log.info('Max charge reached, stopping.'); stop = true; break; }
                if (pushed >= maxResults) { stop = true; break; }
                if (pushed >= quota) break;
            }
        } catch (err) {
            failed.push(src.key);
            log.warning(`${src.label}: source unavailable this run (${String(err.message || err).slice(0, 200)}). Other sources continue.`);
        }
        perSource[src.key] = count;
        log.info(`${src.label}: ${count} tenders.`);
    }
    await Actor.setValue('SUMMARY', { totalTenders: pushed, perSource, failedSources: failed, since: ctx.since, onlyOpen: ctx.onlyOpen });
    log.info(`Done. Tenders saved: ${pushed}.`);
    if (failed.length === sources.length) throw new Error('All selected sources failed. Please retry later.');
    if (pushed === 0) log.warning('No tender matched. Remove keywords, add sources or widen the period.');
} catch (err) {
    log.exception(err, 'Run failed');
    await Actor.fail(String(err.message || err));
}
await Actor.exit();

// Polite HTTP helper for the SAM.gov API: throttling + retries with backoff on 5xx / network errors.
// The API key is never logged: every URL is redacted before it reaches a message.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export class QuotaError extends Error {}
export class KeyError extends Error {}

export const redact = (s) => String(s).replace(/api_key=[^&\s"]+/gi, 'api_key=***');

export function createClient({ minIntervalMs = 500, maxRetries = 4, log, onRequest } = {}) {
    let last = 0;
    return async function get(url, { json = true } = {}) {
        for (let attempt = 0; ; attempt++) {
            const wait = last + minIntervalMs - Date.now();
            if (wait > 0) await sleep(wait);
            last = Date.now();
            onRequest?.();
            let res;
            try {
                res = await fetch(url, { headers: { accept: json ? 'application/json' : '*/*', 'user-agent': 'apify-actor (sam.gov public API client)' } });
            } catch (err) {
                if (attempt >= maxRetries) throw new Error(redact(err.message || err));
                await sleep(1000 * 2 ** attempt);
                continue;
            }
            if (res.ok) return json ? res.json() : res.text();
            const text = redact(await res.text().catch(() => '')).slice(0, 300);
            // 429 on SAM.gov = daily quota of the API key reached: retrying only burns more quota.
            if (res.status === 429) throw new QuotaError(text);
            if (res.status === 401 || res.status === 403) throw new KeyError(text);
            if (res.status >= 500 && attempt < maxRetries) {
                const delay = 1000 * 2 ** attempt;
                log?.warning?.(`HTTP ${res.status}, retry in ${delay} ms`);
                await sleep(delay);
                continue;
            }
            throw new Error(`HTTP ${res.status}: ${text}`);
        }
    };
}

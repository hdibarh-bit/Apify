// Shared polite HTTP helper: throttling + retries with backoff (429/5xx).
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function createClient({ minIntervalMs = 200, maxRetries = 5, log } = {}) {
    let last = 0;
    return async function getJson(url, body) {
        for (let attempt = 0; ; attempt++) {
            const wait = last + minIntervalMs - Date.now();
            if (wait > 0) await sleep(wait);
            last = Date.now();
            let res;
            try {
                res = await fetch(url, body === undefined
                    ? { headers: { accept: 'application/json', 'user-agent': 'apify-actor (open-data client)' } }
                    : { method: 'POST', body: JSON.stringify(body), headers: { accept: 'application/json', 'content-type': 'application/json', 'user-agent': 'apify-actor (open-data client)' } });
            } catch (err) {
                if (attempt >= maxRetries) throw err;
                await sleep(1000 * 2 ** attempt);
                continue;
            }
            if (res.ok) {
                const text = await res.text();
                return text ? JSON.parse(text) : null; // PNCP answers 204 No Content when nothing matches
            }
            if ((res.status === 429 || res.status >= 500) && attempt < maxRetries) {
                const ra = Number(res.headers.get('retry-after'));
                const delay = Number.isFinite(ra) && ra > 0 ? ra * 1000 : 1000 * 2 ** attempt;
                log?.warning?.(`HTTP ${res.status}, retry in ${delay} ms`);
                await sleep(delay);
                continue;
            }
            const text = await res.text().catch(() => '');
            throw new Error(`HTTP ${res.status} for ${url}: ${text.slice(0, 300)}`);
        }
    };
}

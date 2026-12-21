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
            if (res.ok) return res.json();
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

// Download a (large) file with retries on network errors, 429 and 5xx. Returns the fetch Response.
export async function download(url, { log, maxRetries = 4 } = {}) {
    for (let attempt = 0; ; attempt++) {
        const res = await fetch(url, { headers: { 'user-agent': 'apify-actor (open-data client)' } }).catch(() => null);
        if (res?.ok) return res;
        const status = res?.status ?? 0;
        if (attempt < maxRetries && (status === 0 || status === 429 || status >= 500)) {
            log?.warning?.(`Download failed (HTTP ${status}), retrying.`);
            await sleep(2000 * 2 ** attempt);
            continue;
        }
        throw new Error(`HTTP ${status} for ${url}`);
    }
}

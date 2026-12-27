// Sole traders (entrepreneurs individuels) are natural persons: their name, address and SIRET are personal data.
// ADEME's list does not say who they are, so the legal form is read from the official SIRENE register:
// - Opendatasoft mirror of SIRENE (INSEE, Licence Ouverte), 100 SIREN per request;
// - then the government API recherche-entreprises.api.gouv.fr for companies missing from the mirror.
const MIRROR = 'https://public.opendatasoft.com/api/explore/v2.1/catalog/datasets/economicref-france-sirene-v3/records';
const SEARCH = 'https://recherche-entreprises.api.gouv.fr/search';
const BATCH = 100;

export function createLegalForms({ getMirror, getSearch, log }) {
    const forms = new Map(); // SIREN -> INSEE legal form code ('1000' = sole trader), or null when unknown
    let mirrorDown = false;

    async function fromMirror(sirens) {
        const p = new URLSearchParams({
            limit: '100',
            group_by: 'siren,categoriejuridiqueunitelegale',
            where: `siren in (${sirens.map((s) => `"${s}"`).join(',')})`,
        });
        const data = await getMirror(`${MIRROR}?${p}`);
        for (const r of data.results || []) if (r.categoriejuridiqueunitelegale) forms.set(r.siren, String(r.categoriejuridiqueunitelegale));
    }

    async function fromSearch(siren) {
        const data = await getSearch(`${SEARCH}?q=${siren}&per_page=1`);
        const hit = (data.results || []).find((c) => c.siren === siren);
        if (!hit) return null;
        return hit.complements?.est_entrepreneur_individuel === true ? '1000' : String(hit.nature_juridique || '') || null;
    }

    return {
        // `upcoming` are the next SIREN in the page: looked up together to save requests.
        async isLegalEntity(siren, upcoming = []) {
            if (!forms.has(siren) && !mirrorDown) {
                const batch = [...new Set([siren, ...upcoming])].filter((s) => /^\d{9}$/.test(s) && !forms.has(s)).slice(0, BATCH);
                try {
                    await fromMirror(batch);
                } catch (err) {
                    mirrorDown = true;
                    log.warning(`SIRENE mirror unavailable, using the search API: ${err.message}`);
                }
            }
            if (!forms.has(siren)) forms.set(siren, await fromSearch(siren));
            const form = forms.get(siren);
            return form !== null && !form.startsWith('1');
        },
    };
}

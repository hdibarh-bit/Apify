// Personal data filters: only organization- and company-level data may leave this Actor.

const scrubContacts = (s) => s
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[email removed]')
    .replace(/(?<!\d)(?:\+?1[ .-]?)?(?:\(\d{3}\) ?|\d{3}[ .-]?)\d{3}[ .-]?\d{4}(?!\d)/g, '[phone removed]')
    .replace(/\+\d[\d ().-]{8,}\d/g, '[phone removed]');

const NAME = String.raw`(?:(?:Mr|Mrs|Ms|Dr|Capt|Maj|Lt|Sgt)\.?\s+)?[A-Z][\w'’-]*\.?(?:\s+[A-Z]\.?)?(?:\s+[A-Z][\w'’-]+){1,2}`;
const LABELLED = new RegExp(String.raw`(\b(?:[Pp]oints? [Oo]f [Cc]ontact|POINTS? OF CONTACT|POCs?|[Cc]ontract(?:ing)? (?:[Oo]fficer|[Ss]pecialist|[Aa]dministrator)|CONTRACT(?:ING)? (?:OFFICER|SPECIALIST)|[Bb]uyer|ATTN|Attn|[Aa]ttention)\s*(?:\([A-Z]+\)\s*)?(?::|,|-|\bis\b)\s*)${NAME}`, 'g');

// Contact columns sometimes hold "Jane Doe, N1.2, PHONE ..." or "Jane Doe3125551234": keep the name part only.
export function contactName(raw) {
    const name = String(raw || '').split(/[,;(\d]/)[0].trim();
    const words = name.split(/\s+/).filter(Boolean);
    return words.length >= 2 && words.length <= 4 && name.length >= 6 ? name : null;
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Removes e-mails, phone numbers, the notice's own contact names and names introduced by a contact label.
export function scrub(text, names = []) {
    if (text == null) return text;
    let s = scrubContacts(String(text));
    for (const n of names) if (n) s = s.replace(new RegExp(escape(n).replace(/\s+/g, '\\s+'), 'gi'), '[name removed]');
    return s.replace(LABELLED, '$1[name removed]');
}

const LEGAL = /^.*?[\s,.](?:L\.?\s?L\.?\s?C|INC|INCORPORATED|CORP|CORPORATION|CO|COMPANY|LTD|LIMITED|L\.?P|L\.?L\.?P|P\.?L\.?L\.?C|P\.?C|GMBH|AG|S\.?A|S\.?A\.?S|S\.?R\.?L|S\.?P\.?A|B\.?V|N\.?V|PTY|PLC|KK|A\/S|AB|OY)\b\.?/i;
const BUSINESS = /\b(?:UNIVERSITY|COLLEGE|INSTITUTE|SCHOOL|HOSPITAL|CLINIC|CENTER|CENTRE|FOUNDATION|ASSOCIATION|SOCIETY|COUNCIL|AUTHORITY|DEPARTMENT|COUNTY|CITY OF|STATE OF|TRIBE|NATION|INDUSTRIES|FOR THE BLIND|GROUP|HOLDINGS?|PARTNERS|PARTNERSHIP|ASSOCIATES|JOINT VENTURE|JV|SERVICES?|SOLUTIONS?|SYSTEMS?|TECHNOLOG(?:Y|IES)|ENGINEERING|CONSULTING|CONSULTANTS|CONSTRUCTION|CONTRACTORS?|CONTRACTING|ENTERPRISES?|INTERNATIONAL|MANUFACTURING|SUPPLY|SUPPLIES|PRODUCTS|EQUIPMENT|LABORATOR(?:Y|IES)|LABS?|LOGISTICS|AEROSPACE|AVIATION|MARINE|MEDICAL|PHARMA\w*|SCIENTIFIC|RESEARCH|SOFTWARE|DESIGNS?|HOTELS?|TRANSPORT\w*|ELECTRIC\w*|INSTRUMENTS?|MACHINE|TOOLS?)\b/i;

// Company name without its address. Sole proprietors and names that cannot be recognized as an organization return null.
export function companyName(raw) {
    const full = String(raw || '').replace(/\s+/g, ' ').trim();
    if (!full) return null;
    const noTail = full.replace(/,?\s[A-Z]{2},?\s\d{5}(?:-\d{4})?(?:\s[A-Z]{3})?$/, '').replace(/\s[A-Z]{3}$/, (m, i, s) => (/\d/.test(s) ? '' : m));
    const head = noTail.replace(/(?<=\w.*)\s(?:P\.?\s?O\.?\s?BOX\s|\d+\w?\s).*$/i, '').replace(/[\s,]+$/, '');
    const legal = head.match(LEGAL);
    if (legal) return legal[0].trim();
    return BUSINESS.test(head) ? head : null;
}

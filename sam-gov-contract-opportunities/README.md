# SAM.gov Scraper: Federal Contract Opportunities, RFPs & Award Notices — official data, no API key needed

Get **U.S. federal contract opportunities** from official **SAM.gov** data (U.S. General Services Administration): **solicitations, RFPs, RFQs, combined synopsis/solicitations, presolicitations, sources sought, special notices and award notices**. Filter by **keywords, NAICS, PSC, small-business set-aside, state, agency, solicitation number, posting date and response deadline**.

**No SAM.gov account, no API key, no proxy**: click Start and get results. You pay only for the notices returned: **$2 per 1,000, no start fee**.

## Two official sources
| | Without API key (default) | With your own free SAM.gov key |
|---|---|---|
| Source | SAM.gov public daily extract | SAM.gov Opportunities API |
| Freshness | Updated once a day, covers notices up to the previous day | Live |
| Full description | Included at no extra cost (`includeDescription`) | 1 extra API request per notice |
| Keyword search in description | Yes (`keywordsInDescription`) | No |
| Attachment links | No | Yes |
| Awardee | Name and amount | Name, UEI, location and amount |

## What you get
Notice ID, title, solicitation number, notice type, active flag, **posted date and response deadline**, archive date, **department / sub-tier / office** (full organization path and code), **NAICS** and **PSC** codes, **set-aside** program (8(a), HUBZone, SDVOSB, WOSB…), place of performance (city, state, ZIP, country), contracting office city/state/ZIP, additional info link, links to **attachments** (with an API key), link to the SAM.gov notice. For **award notices**: award number, date, **amount** and **winning company** (plus UEI and location with an API key). Optional: full notice **description** text.

## Use cases
- **Bid pipeline**: every new RFP in your NAICS codes, set-aside and states, every morning, in a Google Sheet or Slack
- **Capture management**: sources sought and presolicitations to position early
- **Competitive intelligence**: award notices with winners and amounts
- **Lead generation** for teaming partners and subcontractors (company-level data)
- Feed a CRM or BI dashboard on a schedule

## How to use
1. Click **Try for free**. No key is needed.
2. Set your filters in the input form, or paste the JSON input example below.
3. Click **Start**. Results appear in the **Output** tab in seconds.
4. Download them as **JSON, CSV, Excel, XML or HTML**, or **schedule** the Actor to get new opportunities automatically.

## Input example
```json
{
  "keywords": ["software", "cloud", "cyber"],
  "naicsCodes": ["541511", "541512", "541519"],
  "setAside": "SBA",
  "noticeTypes": ["o", "k", "r"],
  "postedLastDays": 7,
  "openOnly": true,
  "maxResults": 200
}
```

## Output example (with an API key)
```json
{
  "noticeId": "f7a3acf7fa394826a93783b3a9e07bb9",
  "title": "Sole Source bioMérieux VITEK 2 Compact and Virtuo South Korea",
  "solicitationNumber": "HT941027N0022",
  "noticeType": "Special Notice",
  "baseType": "Special Notice",
  "active": true,
  "postedDate": "2026-12-15",
  "responseDeadline": "2026-12-29T10:00:00-08:00",
  "archiveDate": "2026-12-30",
  "department": "DEPT OF DEFENSE",
  "subTier": "DEFENSE HEALTH AGENCY (DHA)",
  "office": "DEFENSE HEALTH AGENCY HCD WEST",
  "organizationCode": "097.97DH.HT9410",
  "naicsCode": "325413",
  "pscCode": "6630",
  "setAside": null,
  "placeOfPerformanceCity": "Pyeongtaeg",
  "placeOfPerformanceCountry": "KOR",
  "officeCity": "CAMP PENDLETON",
  "officeState": "CA",
  "awardeeName": null,
  "awardAmount": null,
  "attachmentLinks": ["https://sam.gov/api/prod/opps/v3/opportunities/resources/files/8d480ce162294dfcb3b2176ae30a6280/download"],
  "url": "https://sam.gov/opp/f7a3acf7fa394826a93783b3a9e07bb9/view"
}
```

## Tips
- Schedule it **daily** with `postedLastDays: 1` to get only new notices. The public extract is refreshed overnight (US time), so a morning run gives you the previous day's notices.
- Short periods run faster: the Actor stops reading as soon as the period is covered.
- Choose **Award Notice** (`"noticeTypes": ["a"]`) to see who won and for how much.
- Set `includeDescription` to true to feed an AI agent or a scoring model with the full text of each notice.

## Optional: use your own free SAM.gov API key
Only useful for same-day notices and attachment links. Sign in at **sam.gov** > **Profile** > **Account Details** > **Public API Key**, then paste it in the **SAM.gov API key** field. It is stored encrypted and only sent to api.sam.gov. Personal keys without a SAM.gov role allow 10 requests per day (one request returns up to 1,000 notices) and expire after 90 days. `maxApiRequests` (default 5) protects your quota.

## Pricing
**$2.00 per 1,000 notices** ($0.002 each), pay per result, **no start fee**, no subscription. Example: 100 notices cost $0.20. You only pay for results returned, and you can cap spending with `maxResults`.

## Integrations & API
- Run it from the **Apify API**, the JavaScript or Python client, or as a tool for AI agents through the **Apify MCP server**.
- Send results to **Google Sheets, Slack, email, Zapier, Make or n8n** with Apify integrations and webhooks.
- Use **Schedules** to run it every day and get a fresh bid feed without any code.

## FAQ
**Is it legal to use this data?** Yes. The Actor only reads the public extract and the public API that SAM.gov provides for reuse. U.S. federal government data is in the public domain.

**Do I need a SAM.gov API key?** No. A key is optional and only adds live data and attachment links.

**Are contracting officer names, e-mails or phone numbers included?** No contact field is ever returned. In descriptions, e-mails, phone numbers and the names of the listed contacts are removed automatically; a name written elsewhere in the free text may remain.

**Why is an awardee name sometimes empty?** Awards to sole proprietors (or names that cannot be recognized as an organization) are personal data: the name is withheld and `awardeeWithheld` is true. The award number and amount are still returned.

**How fresh is the data?** Without a key: SAM.gov refreshes the public extract once a day, with notices up to the previous day. With a key: live.

**What if my key hits its limit?** The run stops with a clear message; remove the key to use the public extract. A 429 error is never retried, so no quota is wasted.

**Something is missing or not working?** Open an issue in the **Issues** tab and describe your input.

## Data source & licence
SAM.gov Contract Opportunities public extract (Data Services) and Get Opportunities Public API, U.S. General Services Administration. U.S. federal government data is in the public domain. This Actor is independent and not affiliated with or endorsed by GSA, SAM.gov or the U.S. Government.

---

# 🇫🇷 Appels d'offres fédéraux américains (SAM.gov)

Récupérez les **avis de marchés publics fédéraux américains** depuis les **données officielles SAM.gov** (GSA), **sans clé API** : appels d'offres, RFP, avis de pré-information, appels à manifestation d'intérêt (*sources sought*), avis d'attribution avec titulaire et montant. Filtres : mots-clés, codes **NAICS** et **PSC**, marchés réservés aux PME (*set-aside*), État, administration, numéro de consultation, date de publication, date limite de réponse.

**Aucune clé API nécessaire** : l'Actor lit l'extrait public quotidien de SAM.gov (avis jusqu'à la veille, texte intégral disponible). Facultatif : avec votre propre clé gratuite (sam.gov > Profil > *Account Details* > *Public API Key*), vous obtenez les avis en direct et les liens vers les pièces jointes.

**Exemple d'entrée** : `{"naicsCodes": ["541512"], "setAside": "SBA", "postedLastDays": 7}`

**Tarif** : **2 $ pour 1 000 avis**, sans frais de lancement ni abonnement. Le paramètre `maxResults` plafonne le coût de chaque exécution.

**Mode d'emploi** : cliquez sur *Try for free*, réglez les filtres, lancez avec *Start*, puis exportez en JSON, CSV ou Excel. Avec *Schedules*, l'Actor tourne chaque jour tout seul et les résultats peuvent partir vers Google Sheets, Slack, e-mail, Zapier, Make ou n8n.

Source : extrait public et API publique SAM.gov (GSA), données du gouvernement fédéral dans le domaine public. Aucune donnée de contact nominative (acheteurs, e-mails, téléphones). Actor indépendant, non affilié au gouvernement américain.

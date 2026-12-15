# SAM.gov Scraper: Federal Contract Opportunities, RFPs & Award Notices — official API

Get **U.S. federal contract opportunities** straight from the official **SAM.gov Opportunities API** (U.S. General Services Administration): **solicitations, RFPs, RFQs, combined synopsis/solicitations, presolicitations, sources sought, special notices and award notices**. Filter by **keywords, NAICS, PSC, small-business set-aside, state, agency, solicitation number, posting date and response deadline**.

Official API, no browser, no proxy, no fragile HTML parsing: fast, cheap and stable. You bring your own **free SAM.gov API key** (2 minutes to get, see below), you pay only for the notices returned.

## What you get
Notice ID, title, solicitation number, notice type, active flag, **posted date and response deadline**, archive date, **department / sub-tier / office** (full organization path and code), **NAICS** and **PSC** codes, **set-aside** program (8(a), HUBZone, SDVOSB, WOSB…), place of performance (city, state, ZIP, country), contracting office city/state/ZIP, links to **attachments**, additional info link, link to the SAM.gov notice. For **award notices**: award number, date, **amount** and **winning company** (name, UEI, city, state, country). Optional: full notice **description** text.

## Use cases
- **Bid pipeline**: every new RFP in your NAICS codes, set-aside and states, every morning, in a Google Sheet or Slack
- **Capture management**: sources sought and presolicitations to position early
- **Competitive intelligence**: award notices with winners and amounts
- **Lead generation** for teaming partners and subcontractors (company-level data)
- Feed a CRM or BI dashboard on a schedule

## How to get your free SAM.gov API key (2 minutes)
1. Go to **sam.gov** and sign in (free account through login.gov).
2. Click your name > **Profile** > **Account Details**.
3. Under **Public API Key**, click to generate it, then copy it.
4. Paste it in the **SAM.gov API key** field of this Actor. It is stored encrypted and only sent to api.sam.gov.

Personal keys without a SAM.gov role allow **10 requests per day**; keys of users with a role in an entity registration allow 1,000. This Actor fetches **up to 1,000 notices per request**, so a typical daily run uses 1 request. Keys expire after 90 days: SAM.gov e-mails you a reminder.

## How to use
1. Click **Try for free**, paste your SAM.gov API key.
2. Set your filters in the input form, or paste the JSON input example below.
3. Click **Start**. Results appear in the **Output** tab in seconds.
4. Download them as **JSON, CSV, Excel, XML or HTML**, or **schedule** the Actor to get new opportunities automatically.

## Input example
```json
{
  "apiKey": "YOUR_SAM_GOV_API_KEY",
  "keywords": ["software", "cloud", "cyber"],
  "naicsCodes": ["541511", "541512", "541519"],
  "setAside": "SBA",
  "noticeTypes": ["o", "k", "r"],
  "postedLastDays": 7,
  "openOnly": true,
  "maxResults": 200
}
```

## Output example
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
- Schedule it **daily** with `postedLastDays: 1` to get only new notices: 1 API request per day.
- `keywords`, several NAICS / PSC codes and several states are filtered after download: they cost no extra API request.
- Choose **Award Notice** (`"noticeTypes": ["a"]`) to see who won and for how much.
- `includeDescription` costs 1 API request per notice: use it with small result sets or a high-limit key.
- `maxApiRequests` (default 5) protects your daily quota.

## Pricing
**$2.00 per 1,000 notices** ($0.002 each), pay per result, **no start fee**, no subscription. Example: 100 notices cost $0.20. You only pay for results returned, and you can cap spending with `maxResults`.

## Integrations & API
- Run it from the **Apify API**, the JavaScript or Python client, or as a tool for AI agents through the **Apify MCP server**.
- Send results to **Google Sheets, Slack, email, Zapier, Make or n8n** with Apify integrations and webhooks.
- Use **Schedules** to run it every day and get a fresh bid feed without any code.

## FAQ
**Is it legal to use this data?** Yes. The Actor only calls the official public SAM.gov API with your own key. U.S. federal government data is in the public domain.

**Why do I need my own API key?** SAM.gov requires a key for its official API. Using your own free key keeps the Actor on the official, stable channel instead of scraping the website.

**Are contracting officer names, e-mails or phone numbers included?** No. Point-of-contact data is personal data and is never returned; e-mails and phone numbers are removed from descriptions. Only organization- and company-level data is returned.

**How fresh is the data?** Each run queries SAM.gov live.

**What if my key hits its limit?** The run stops with a clear message; try again the next day. A 429 error is never retried, so no quota is wasted.

**Something is missing or not working?** Open an issue in the **Issues** tab and describe your input.

## Data source & licence
SAM.gov Get Opportunities Public API, U.S. General Services Administration. U.S. federal government data is in the public domain. This Actor is independent and not affiliated with or endorsed by GSA, SAM.gov or the U.S. Government.

---

# 🇫🇷 Appels d'offres fédéraux américains (SAM.gov)

Récupérez les **avis de marchés publics fédéraux américains** depuis l'**API officielle SAM.gov** (GSA) : appels d'offres, RFP, avis de pré-information, appels à manifestation d'intérêt (*sources sought*), avis d'attribution avec titulaire et montant. Filtres : mots-clés, codes **NAICS** et **PSC**, marchés réservés aux PME (*set-aside*), État, administration, numéro de consultation, date de publication, date limite de réponse.

**Clé API gratuite obligatoire** : sur sam.gov, connectez-vous > Profil > *Account Details* > *Public API Key*. Une clé personnelle permet 10 requêtes par jour ; l'Actor récupère jusqu'à 1 000 avis par requête.

**Exemple d'entrée** : `{"apiKey": "VOTRE_CLE", "naicsCodes": ["541512"], "setAside": "SBA", "postedLastDays": 7}`

**Tarif** : **2 $ pour 1 000 avis**, sans frais de lancement ni abonnement. Le paramètre `maxResults` plafonne le coût de chaque exécution.

**Mode d'emploi** : cliquez sur *Try for free*, collez votre clé, réglez les filtres, lancez avec *Start*, puis exportez en JSON, CSV ou Excel. Avec *Schedules*, l'Actor tourne chaque jour tout seul et les résultats peuvent partir vers Google Sheets, Slack, e-mail, Zapier, Make ou n8n.

Source : API publique SAM.gov (GSA), données du gouvernement fédéral dans le domaine public. Aucune donnée de contact nominative (acheteurs, e-mails, téléphones). Actor indépendant, non affilié au gouvernement américain.

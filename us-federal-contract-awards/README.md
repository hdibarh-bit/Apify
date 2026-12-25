# USAspending Scraper: US Federal Contract Awards & Winners — official API

Get **U.S. federal government contract awards** straight from the official **USAspending.gov API** (U.S. Department of the Treasury). Search by **keywords, awarding agency, sub-agency, NAICS, PSC, state, contractor name or UEI, amount range and date range**. Covers **contracts** (definitive contracts, purchase orders, delivery orders, BPA calls) and **IDVs** (IDIQ, GWAC, BPA, FSS).

No scraping, no login, no API key, no proxy: fast, cheap and reliable. You pay only for the awards returned.

## What you get
Award ID, award type, **winning contractor** (name, UEI, city, state, country), description, **award amount** and total outlays, awarding agency and sub-agency, funding agency, **NAICS** and **PSC** codes with descriptions, place of performance (state, country, ZIP), base obligation date, period of performance (start / end), last modified date, disaster emergency codes, link to the official USAspending award page.

## Use cases
- **Competitive intelligence**: which companies win which federal contracts, at what value, with which agencies
- **Recompete pipeline**: find contracts ending soon in your NAICS / PSC to prepare the next bid
- **Lead generation** for B2B sellers targeting federal contractors (company-level data)
- **Market sizing** for a NAICS code, an agency or a state
- Feed a CRM, Google Sheet or BI dashboard on a schedule

## How to use
1. Click **Try for free** (an Apify account is all you need, no API key, no proxy).
2. Set your filters in the input form, or paste the JSON input example below.
3. Click **Start**. Results appear in the **Output** tab in seconds to a few minutes.
4. Download them as **JSON, CSV, Excel, XML or HTML**, or **schedule** the Actor to get new results automatically.

## Input example
```json
{
  "keywords": ["cybersecurity"],
  "awardingAgencies": ["Department of Defense"],
  "naicsCodes": ["541512"],
  "states": ["VA"],
  "minAmount": 100000,
  "awardTypes": ["contracts"],
  "dateType": "new_awards_only",
  "lastDays": 30,
  "sortBy": "amount",
  "maxResults": 100
}
```

## Output example
```json
{
  "awardId": "75FCMC26D0006",
  "awardCategory": "IDV",
  "awardType": "INDEFINITE DELIVERY / INDEFINITE QUANTITY",
  "recipientName": "BOOZ ALLEN HAMILTON INC",
  "recipientWithheld": false,
  "recipientUei": "JCBMLGPE6Z71",
  "recipientCity": "MCLEAN",
  "recipientState": "VA",
  "recipientCountry": "USA",
  "description": "THE RESEARCH, MEASUREMENT, ASSESSMENT, DESIGN, AND ANALYSIS (RMADA) 3 INDEFINITE DELIVERY INDEFINITE QUANTITY (IDIQ) PROVIDES ANALYTIC SUPPORT AND TECHNICAL ASSISTANCE...",
  "awardAmount": 1500,
  "totalOutlays": null,
  "currency": "USD",
  "awardingAgency": "Department of Health and Human Services",
  "awardingSubAgency": "Centers for Medicare and Medicaid Services",
  "fundingAgency": "Department of Health and Human Services",
  "naicsCode": "541720",
  "naicsDescription": "RESEARCH AND DEVELOPMENT IN THE SOCIAL SCIENCES AND HUMANITIES",
  "pscCode": "AN42",
  "pscDescription": "HEALTH R&D SERVICES; HEALTH CARE - OTHER; APPLIED RESEARCH",
  "placeOfPerformanceCountry": "USA",
  "baseObligationDate": "2026-07-08",
  "startDate": "2026-07-09",
  "endDate": null,
  "lastModified": "2026-11-19 06:26:07",
  "url": "https://www.usaspending.gov/award/CONT_IDV_75FCMC26D0006_7530"
}
```

## Tips
- Use `dateType: "new_awards_only"` and `lastDays: 1` on a daily schedule to get only fresh contract wins.
- Agency names must match USAspending exactly (e.g. "Department of Defense", "Department of Veterans Affairs").
- Shorter NAICS codes (e.g. `5415`) include all sub-codes.
- Search starts at 2007-10-01 (USAspending limit).

## Pricing
**$1.80 per 1,000 awards** ($0.0018 each), pay per result, no subscription. Example: 100 awards cost about $0.18. You only pay for results returned, and you can cap spending with `maxResults`.

## Integrations & API
- Run it from the **Apify API**, the JavaScript or Python client, or as a tool for AI agents through the **Apify MCP server**.
- Send results to **Google Sheets, Slack, email, Zapier, Make or n8n** with Apify integrations and webhooks.
- Use **Schedules** to run it every day or every hour and get a fresh feed without any code.

## FAQ
**Is it legal to use this data?** The Actor only reads an official open-data source published for reuse. The source and its licence are listed in the section below.

**Do I need an API key, a login or proxies?** No. The Actor calls the official source directly. You only need an Apify account.

**How fresh is the data?** Each run queries the official source live, so you get what is published at the time of the run.

**How much does a run cost?** $1.80 per 1,000 awards. Set `maxResults` to control the cost of each run.

**Why is a contractor name sometimes empty?** Awards to individuals (or names that cannot be recognized as an organization) are personal data: name, UEI and location are withheld and `recipientWithheld` is true. The award itself (number, amount, agency, dates, link) is still returned.

**Something is missing or not working?** Open an issue in the **Issues** tab and describe your input.

## Data source & licence
USAspending.gov, U.S. Department of the Treasury. U.S. federal government data is in the public domain. Only company-level data is returned (no contact persons, no street addresses). This Actor is independent and not affiliated with or endorsed by the U.S. Government.

---

# 🇫🇷 Marchés publics fédéraux américains attribués (USAspending)

Récupérez les **contrats attribués par l'administration fédérale américaine** depuis l'**API officielle USAspending.gov** (Trésor américain). Filtres : mots-clés, agence et sous-agence, codes **NAICS** et **PSC**, État, nom ou UEI du titulaire, fourchette de montant, période. Contrats et véhicules IDV (IDIQ, GWAC, BPA).

**Données obtenues** : identifiant, type, **titulaire** (nom, UEI, ville, État, pays), description, **montant** et décaissements, agence acheteuse, codes NAICS/PSC, lieu d'exécution, dates (attribution, début, fin, dernière modification), lien vers la fiche officielle.

**Exemples d'usage** : veille concurrentielle (qui gagne quoi, pour combien), repérage des contrats arrivant à échéance, prospection B2B des titulaires, dimensionnement de marché.

**Exemple d'entrée** : `{"keywords": ["cybersecurity"], "awardingAgencies": ["Department of Defense"], "minAmount": 100000, "dateType": "new_awards_only", "lastDays": 30}`

**Tarif** : **1.80 $ pour 1 000 attributions**, paiement au résultat, sans abonnement. Le paramètre `maxResults` plafonne le coût de chaque exécution.

**Mode d'emploi** : cliquez sur *Try for free*, réglez les filtres, lancez avec *Start*, puis exportez en JSON, CSV ou Excel. Avec *Schedules*, l'Actor tourne chaque jour tout seul et les résultats peuvent partir vers Google Sheets, Slack, e-mail, Zapier, Make ou n8n. Aucune clé d'API ni proxy nécessaire.

Source : USAspending.gov (Trésor américain), données du gouvernement fédéral dans le domaine public. Aucune donnée de contact nominative ni adresse postale ; les titulaires personnes physiques sont masqués (`recipientWithheld`). Actor indépendant, non affilié au gouvernement américain.

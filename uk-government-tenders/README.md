# UK Tenders Scraper: Contracts Finder + Find a Tender — official UK government APIs

Get **UK public sector tenders and contract awards** from **both official government services in one run**: **Contracts Finder** (England, including lower-value contracts) and **Find a Tender** (UK-wide, above-threshold). Filter by keywords, **CPV codes**, region, value range, notice stage, **open tenders only** and **SME-suitable** opportunities.

Data comes from the official OCDS APIs (no scraping, no login, no CAPTCHA): fast, cheap and reliable. You pay only for notices that match your filters, not for those scanned.

## What you get
Source, notice ID and OCID, notice stage (tender / award / planning), title, description, buyer, buyer city and postcode, delivery regions, status, procurement method, category (goods / services / works), main CPV code and description, all CPV codes, **estimated value** and currency, publication date, **tender deadline**, contract start and end, number of lots, **SME / VCSE suitability**, award date, awarded value, **winning suppliers**, link to the official notice.

## Use cases
- Daily UK tender alerts for your sector and region (schedule + webhook / email / Slack)
- Bid pipeline for SMEs, consultancies, IT, construction and facilities companies
- Competitive intelligence: who wins which public contracts, at what value
- Feed a CRM, Google Sheet or BI dashboard automatically

## How to use
1. Click **Try for free** (an Apify account is all you need, no API key, no proxy).
2. Set your filters in the input form, or paste the JSON input example below.
3. Click **Start**. Results appear in the **Output** tab in seconds to a few minutes.
4. Download them as **JSON, CSV, Excel, XML or HTML**, or **schedule** the Actor to get new results automatically.

## Input example
```json
{
  "sources": ["contractsFinder", "findATender"],
  "stages": ["tender"],
  "keywords": ["cleaning", "facilities"],
  "regions": ["London"],
  "minValue": 50000,
  "onlyOpen": true,
  "smeSuitableOnly": true,
  "publishedLastDays": 7,
  "maxResults": 100
}
```

## Output example
```json
{
  "source": "Contracts Finder",
  "id": "90454d77-5128-43a8-8e53-2a10c727c0df-923758",
  "noticeType": "tender",
  "title": "DSP1 1469 Tree Works - Monkridge Frontage, Crouch End Hill N8",
  "buyer": "London Borough of Haringey",
  "buyerCity": "London",
  "regions": ["London"],
  "status": "active",
  "procurementMethod": "Call-off from a dynamic purchasing system",
  "category": "services",
  "cpvCode": "71000000",
  "cpvDescription": "Architectural, construction, engineering and inspection services",
  "value": 90000,
  "currency": "GBP",
  "publishedAt": "2026-12-07T15:13:45Z",
  "deadline": "2026-12-13T15:06:40Z",
  "suitableForSme": true,
  "suppliers": null,
  "url": "https://www.contractsfinder.service.gov.uk/Notice/90454d77-5128-43a8-8e53-2a10c727c0df"
}
```

## Tips
- Schedule it daily with `publishedLastDays: 1` to receive only new notices.
- Use stage "award" to see winners and awarded values.
- Find a Tender filters on the notice update date, so updated older notices can appear.

## Pricing
**$4 per 1,000 notices** ($0.004 each), pay per result, no subscription. Example: 100 notices cost about $0.40. You only pay for results returned, and you can cap spending with `maxResults`.

## Integrations & API
- Run it from the **Apify API**, the JavaScript or Python client, or as a tool for AI agents through the **Apify MCP server**.
- Send results to **Google Sheets, Slack, email, Zapier, Make or n8n** with Apify integrations and webhooks.
- Use **Schedules** to run it every day or every hour and get a fresh feed without any code.

## FAQ
**Is it legal to use this data?** The Actor only reads an official open-data source published for reuse. The source and its licence are listed in the section below.

**Do I need an API key, a login or proxies?** No. The Actor calls the official source directly. You only need an Apify account.

**How fresh is the data?** Each run queries the official source live, so you get what is published at the time of the run.

**How much does a run cost?** $4 per 1,000 notices. Set `maxResults` to control the cost of each run.

**Why is a supplier name sometimes missing?** Contracts with individuals and sole traders (or names that cannot be recognized as an organization) are personal data: the name is withheld and `suppliersWithheld` is true. The rest of the notice is always returned.

**Something is missing or not working?** Open an issue in the **Issues** tab and describe your input.

## Data source & licence
Contracts Finder and Find a Tender (Cabinet Office), published under the Open Government Licence v3.0: "Contains public sector information licensed under the Open Government Licence v3.0." Only organisation-level data is returned (no contact persons, emails or phone numbers). Not affiliated with the UK Government.

---

# 🇫🇷 Appels d'offres publics britanniques — Contracts Finder + Find a Tender

Récupérez les **appels d'offres et attributions du secteur public britannique** depuis les **deux services officiels** en une seule exécution : Contracts Finder (Angleterre, y compris petits marchés) et Find a Tender (tout le Royaume-Uni, au-dessus des seuils). Filtres : mots-clés, codes CPV, région, fourchette de montant, étape (appel d'offres, attribution, programmation), **uniquement les marchés ouverts**, **adaptés aux PME**.

**Données obtenues** : source, identifiant, étape, objet, description, acheteur, ville, régions, procédure, catégorie, codes CPV, **montant estimé**, dates de publication et **date limite**, durée du contrat, lots, adaptation PME, date et montant d'attribution, **attributaires**, lien vers l'avis officiel.

**Exemples d'usage** : veille quotidienne des marchés publics britanniques (planification + alerte email/Slack), pipeline commercial, analyse des attributaires.

**Tarif** : **4 $ pour 1 000 avis**, paiement au résultat, sans abonnement. Le paramètre `maxResults` plafonne le coût de chaque exécution.

**Mode d'emploi** : cliquez sur *Try for free*, réglez les filtres, lancez avec *Start*, puis exportez en JSON, CSV ou Excel. Avec *Schedules*, l'Actor tourne chaque jour tout seul et les résultats peuvent partir vers Google Sheets, Slack, e-mail, Zapier, Make ou n8n. Aucune clé d'API ni proxy nécessaire.

Source : Contracts Finder et Find a Tender (Cabinet Office), Open Government Licence v3.0. Aucune donnée de contact nominative. Actor indépendant, non affilié au gouvernement britannique.

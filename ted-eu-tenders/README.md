# TED Scraper: EU Public Tenders & Contract Awards — official TED API

Get **European public procurement notices** from **TED (Tenders Electronic Daily)**, the official EU journal for public tenders, as clean structured data. One Actor covers all 27 EU countries plus EEA countries: filter by keywords (any language), buyer country, **CPV codes**, works / services / supplies, notice category and publication date, and keep **only tenders still open**.

Data comes from the official TED Search API (no scraping, no login, no CAPTCHA), so runs are fast, cheap and reliable.

## What you get
TED publication number, title, first lot description, number of lots, buyer, buyer city and country, notice type, procedure, contract nature, places of performance (NUTS), publication date, **submission deadline**, **CPV codes**, **estimated value** and currency, total awarded value, framework agreement flag, **award winners** (award notices), link to the official notice and PDF.

Texts are returned in your preferred language when TED has a translation (English by default), otherwise in the original language.

## Use cases
- Daily EU tender alerts for your trade and countries (schedule + webhook / email / Slack)
- Bid pipeline for consultancies, IT services, construction, medical suppliers
- Competitive intelligence: who wins which contracts, at what value
- Feed a CRM, Google Sheet or BI dashboard automatically

## How to use
1. Click **Try for free** (an Apify account is all you need, no API key, no proxy).
2. Set your filters in the input form, or paste the JSON input example below.
3. Click **Start**. Results appear in the **Output** tab in seconds to a few minutes.
4. Download them as **JSON, CSV, Excel, XML or HTML**, or **schedule** the Actor to get new results automatically.

## Input example
```json
{
  "keywords": ["cybersecurity", "cloud"],
  "countries": ["FRA", "BEL", "LUX"],
  "cpvCodes": ["72*"],
  "contractNatures": ["services"],
  "noticeCategories": ["competition"],
  "onlyOpen": true,
  "publishedLastDays": 7,
  "language": "eng",
  "maxResults": 100
}
```

## Output example
```json
{
  "id": "831850-2026",
  "title": "St-Jacques-de-la-Lande_Quartier Lyautey_rénovation des deuxièmes étages des bâtiments 009 et 012",
  "description": "4 sections techniques : Démolition - Déplombage - Désamiantage - Gros oeuvre",
  "lotsCount": 3,
  "buyer": "SID Nord-Ouest",
  "buyerCountry": "FRA",
  "noticeType": "cn-standard",
  "procedure": "open",
  "contractNature": "works",
  "placeOfPerformance": ["FRH03", "FRA"],
  "publishedAt": "2026-12-01",
  "deadline": "2027-01-27",
  "cpvCodes": ["45454100"],
  "estimatedValue": null,
  "winners": null,
  "url": "https://ted.europa.eu/en/notice/-/detail/831850-2026",
  "pdfUrl": "https://ted.europa.eu/en/notice/831850-2026/pdf"
}
```

## Tips
- Schedule it daily with `publishedLastDays: 1` to receive only new notices.
- CPV families: `72*` IT services, `45*` construction works, `33*` medical equipment, `79*` business services, `90*` cleaning & environment.
- Choose "Contract award notices" to get winners and awarded values (market intelligence).
- Power users can write a raw TED expert query in `expertQuery`.

## Pricing
**$2 per 1,000 notices** ($0.002 each), pay per result, no subscription. Example: 100 notices cost about $0.20. You only pay for results returned, and you can cap spending with `maxResults`.

## Integrations & API
- Run it from the **Apify API**, the JavaScript or Python client, or as a tool for AI agents through the **Apify MCP server**.
- Send results to **Google Sheets, Slack, email, Zapier, Make or n8n** with Apify integrations and webhooks.
- Use **Schedules** to run it every day or every hour and get a fresh feed without any code.

## FAQ
**Is it legal to use this data?** The Actor only reads an official open-data source published for reuse. The source and its licence are listed in the section below.

**Do I need an API key, a login or proxies?** No. The Actor calls the official source directly. You only need an Apify account.

**How fresh is the data?** Each run queries the official source live, so you get what is published at the time of the run.

**How much does a run cost?** $2 per 1,000 notices. Set `maxResults` to control the cost of each run.

**Why is a winner name sometimes missing?** Some contracts are won by self-employed individuals, whose names are personal data: they are withheld and `winnersWithheld` is true. Some companies named after a person, without a legal form in their name, are withheld too. The rest of the notice is always returned.

**Something is missing or not working?** Open an issue in the **Issues** tab and describe your input.

## Data source & licence
Official TED Search API (Publications Office of the European Union). Reuse of TED data is authorised, including for commercial purposes, under Commission Decision 2011/833/EU, provided the source is acknowledged: © European Union, https://ted.europa.eu. Only organisation-level data is returned (no contact persons). Not affiliated with the Publications Office of the EU.

---

# 🇫🇷 Appels d'offres européens TED — API officielle

Récupérez les **avis de marchés publics européens** publiés au **TED** (Journal officiel de l'UE, 27 pays de l'UE + EEE) en données structurées. Filtres : mots-clés (toutes langues), pays de l'acheteur, **codes CPV**, travaux / services / fournitures, catégorie d'avis, date de publication, et **uniquement les marchés encore ouverts**.

**Données obtenues** : numéro de publication TED, objet, description du premier lot, nombre de lots, acheteur, ville et pays, type d'avis, procédure, nature du marché, lieux d'exécution (NUTS), date de publication, **date limite de dépôt**, **codes CPV**, **montant estimé**, montant attribué, accord-cadre, **attributaires** (avis d'attribution), lien vers l'avis officiel et le PDF. Textes dans la langue choisie quand TED la fournit (français : `"language": "fra"`).

**Exemple d'entrée** :
```json
{ "keywords": ["nettoyage"], "countries": ["FRA", "BEL"], "noticeCategories": ["competition"], "onlyOpen": true, "language": "fra", "maxResults": 50 }
```

**Exemples d'usage** : veille quotidienne des appels d'offres européens de votre métier (planification + alerte email/Slack), pipeline commercial, analyse des attributaires et des montants, alimentation d'un CRM ou d'un Google Sheet.

**Tarif** : **2 $ pour 1 000 avis**, paiement au résultat, sans abonnement. Le paramètre `maxResults` plafonne le coût de chaque exécution.

**Mode d'emploi** : cliquez sur *Try for free*, réglez les filtres, lancez avec *Start*, puis exportez en JSON, CSV ou Excel. Avec *Schedules*, l'Actor tourne chaque jour tout seul et les résultats peuvent partir vers Google Sheets, Slack, e-mail, Zapier, Make ou n8n. Aucune clé d'API ni proxy nécessaire.

Source : API officielle TED (Office des publications de l'UE). Réutilisation autorisée, y compris commerciale, par la décision 2011/833/UE, avec mention de la source (© Union européenne, https://ted.europa.eu). Aucune donnée de contact nominative. Actor indépendant, non affilié à l'Office des publications.

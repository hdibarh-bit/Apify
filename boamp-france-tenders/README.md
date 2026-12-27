# BOAMP Scraper: French Public Tenders & Appels d'Offres — official open data

Get **French public procurement notices** (appels d'offres) from BOAMP, the official bulletin, as clean structured data. Filter by keywords, departments, works / services / supplies, notice type, buyer and publication date, and keep **only tenders still open**.

## What you get
Notice ID, title, description, buyer, notice type (call for tenders, award, correction…), procedure, contract types, departments, publication date, **response deadline**, categories, **CPV codes**, **estimated value** (when published), number of lots, awardee (award notices), link to the official notice.

## Use cases
- Daily tender alerts for your trade and region (schedule the Actor + webhook / email / Slack)
- Pipeline for bid teams and consultants
- Market intelligence: who buys what, where, for how much
- Feed a CRM or a Google Sheet automatically

## How to use
1. Click **Try for free** (an Apify account is all you need, no API key, no proxy).
2. Set your filters in the input form, or paste the JSON input example below.
3. Click **Start**. Results appear in the **Output** tab in seconds to a few minutes.
4. Download them as **JSON, CSV, Excel, XML or HTML**, or **schedule** the Actor to get new results automatically.

## Input example
```json
{
  "keywords": ["nettoyage", "propreté"],
  "departments": ["69", "01"],
  "contractTypes": ["SERVICES"],
  "noticeTypes": ["APPEL_OFFRE"],
  "onlyOpen": true,
  "maxResults": 100
}
```

## Output example
```json
{
  "id": "26-117932",
  "title": "Missions de commissaire aux comptes",
  "buyer": "Bpifrance Assurance Export",
  "noticeType": "Avis de marché",
  "procedure": "Procédure Ouverte",
  "contractTypes": ["SERVICES"],
  "departments": ["75", "94"],
  "publishedAt": "2026-12-07",
  "deadline": "2027-03-01T10:00:00+00:00",
  "cpvCodes": ["79200000"],
  "estimatedValue": 282000000,
  "currency": "EUR",
  "url": "https://www.boamp.fr/pages/avis/?q=idweb:26-117932"
}
```

## Tips
- Schedule it daily with `publishedLastDays: 1` to receive only new notices.
- Uncheck "title only" to search the full notice text.

## Pricing
**$3 per 1,000 notices** ($0.003 each), pay per result, no subscription. Example: 100 notices cost about $0.30. You only pay for results returned, and you can cap spending with `maxResults`.

## Integrations & API
- Run it from the **Apify API**, the JavaScript or Python client, or as a tool for AI agents through the **Apify MCP server**.
- Send results to **Google Sheets, Slack, email, Zapier, Make or n8n** with Apify integrations and webhooks.
- Use **Schedules** to run it every day or every hour and get a fresh feed without any code.

## FAQ
**Is it legal to use this data?** The Actor only reads an official open-data source published for reuse. The source and its licence are listed in the section below.

**Do I need an API key, a login or proxies?** No. The Actor calls the official source directly. You only need an Apify account.

**How fresh is the data?** Each run queries the official source live, so you get what is published at the time of the run.

**How much does a run cost?** $3 per 1,000 notices. Set `maxResults` to control the cost of each run.

**Why is an awardee name sometimes missing?** Some contracts are won by sole traders, whose names are personal data: they are withheld and `awardeeWithheld` is true. The rest of the notice is always returned.

**Something is missing or not working?** Open an issue in the **Issues** tab and describe your input.

## Data source & licence
BOAMP open data published by DILA on data.gouv.fr / opendatasoft, Licence Ouverte / Etalab 2.0. Not affiliated with DILA or BOAMP.

---

# 🇫🇷 Appels d'offres publics BOAMP — données ouvertes officielles

Récupérez les **avis de marchés publics** du BOAMP en données structurées. Filtres : mots-clés, départements, travaux / services / fournitures, type d'avis, acheteur, date de parution, et **uniquement les marchés encore ouverts**.

**Données obtenues** : identifiant, objet, description, acheteur, type d'avis, procédure, type de marché, départements, date de parution, **date limite de réponse**, descripteurs, **codes CPV**, **montant estimé** (si publié), nombre de lots, titulaire (avis d'attribution), lien vers l'avis officiel.

**Exemples d'usage** : veille quotidienne des appels d'offres de votre métier et de votre région (planification + alerte email/Slack), alimentation d'un CRM ou d'un Google Sheet, analyse des achats publics.

**Tarif** : **3 $ pour 1 000 avis**, paiement au résultat, sans abonnement. Le paramètre `maxResults` plafonne le coût de chaque exécution.

**Mode d'emploi** : cliquez sur *Try for free*, réglez les filtres, lancez avec *Start*, puis exportez en JSON, CSV ou Excel. Avec *Schedules*, l'Actor tourne chaque jour tout seul et les résultats peuvent partir vers Google Sheets, Slack, e-mail, Zapier, Make ou n8n. Aucune clé d'API ni proxy nécessaire.

Source : open data BOAMP (DILA), Licence Ouverte Etalab 2.0. Actor indépendant, non affilié à la DILA.

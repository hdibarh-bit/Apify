# Government Tenders Scraper: Global Public Procurement from official sources

Search **government tenders** and **public procurement** notices from several countries **in one run**, with **one common output format**: European Union (**TED**, 27 countries + EEA), **United Kingdom** (Find a Tender + Contracts Finder), **France** (BOAMP), **Canada** (CanadaBuys), **Brazil** (PNCP) and the **World Bank** (projects in developing countries).

Only **official APIs and open-data feeds** are used (no scraping of HTML pages, no login, no CAPTCHA, no proxy), so runs are fast, cheap and reliable. By default you get **tenders still open** (submission deadline today or later) published in the last 7 days.

## What you get
For every tender, the same fields whatever the country: source, country and ISO code, notice ID, **title**, short description, **buyer** (public body), buyer city, region, notice type, procedure, category (works / goods / services), status, **publication date**, **submission deadline**, **estimated value** and currency (when published), classification codes (CPV or UNSPSC) and the **link to the official notice**.

A `SUMMARY` record in the key-value store gives the number of tenders per source.

## Use cases
- One daily tender feed for your trade across Europe, the UK, Canada, Brazil and World Bank projects (schedule + webhook / email / Slack)
- Bid pipeline for consultancies, IT services, engineering, construction, medical suppliers
- Market research on public procurement demand by country
- Feed a CRM, Google Sheet, Airtable or BI dashboard automatically

## How to use
1. Click **Try for free** (an Apify account is all you need, no API key).
2. Type your keywords (any of them must match) and pick the sources, or leave the sources empty to search all of them.
3. Click **Start**. Results appear in the **Output** tab.
4. Export them as **JSON, CSV, Excel, XML or HTML**, or **schedule** the Actor to receive new tenders every day.

## Input example
```json
{
  "keywords": ["software", "cloud", "cybersecurity", "logiciel"],
  "sources": ["ted", "uk", "boamp", "canada", "worldbank", "pncp"],
  "onlyOpen": true,
  "publishedLastDays": 7,
  "tedCountries": ["FRA", "DEU", "BEL"],
  "maxResults": 200
}
```
Tip: keywords are matched in each source's language. Add translations (software / logiciel / Software / programa) to cover every country.

## Output example
```json
{
  "source": "TED (EU)",
  "country": null,
  "countryCode": "DEU",
  "noticeId": "885500-2026",
  "title": "Bereitstellung eines KI-Inferenz-Service",
  "description": "Vergabe einer Rahmenvereinbarung über Hochsichere KI-Inferenz als Cloud-Serviceleistung.",
  "buyer": "Landesbetrieb Information und Technik NRW",
  "buyerCity": "Düsseldorf",
  "region": null,
  "noticeType": "cn-standard",
  "procedure": "open",
  "category": "supplies",
  "status": "open",
  "publishedAt": "2026-12-21",
  "deadline": "2027-01-25",
  "estimatedValue": 4200000,
  "currency": "EUR",
  "classificationCodes": ["48000000", "48218000", "72416000"],
  "classificationScheme": "CPV",
  "url": "https://ted.europa.eu/en/notice/-/detail/885500-2026"
}
```
Same format for the other sources, e.g. `"source": "PNCP (Brazil)", "countryCode": "BRA", "buyer": "MUNICIPIO DE CAMPANHA", "region": "MG", "procedure": "Pregão - Eletrônico", "estimatedValue": 141545.25, "currency": "BRL"`.

## Pricing
Pay per result: **$3 per 1,000 tenders** ($0.003 per tender), plus the small Apify platform usage. Set **Max results** to control your cost.

## Sources and licences
| Source | Coverage | Licence |
|---|---|---|
| TED Search API v3 (EU Publications Office) | EU 27 + EEA, calls for competition | Reuse allowed, Commission Decision 2011/833/EU |
| Find a Tender + Contracts Finder (OCDS APIs) | United Kingdom | Open Government Licence v3.0 |
| BOAMP open data (DILA) | France | Licence Ouverte 2.0 |
| CanadaBuys open tender notices | Canada (federal) | Open Government Licence - Canada |
| World Bank procurement notices API | World Bank financed projects | CC BY 4.0 |
| PNCP public consultation API | Brazil (federal, state, municipal) | Public data published for reuse (Law 14.133/2021) |

Personal data: e-mail addresses and phone numbers are removed from free-text fields; no contact person is returned.

## Need more detail for one country?
Use our dedicated Actors with every filter of each source: EU TED, UK Government Tenders, BOAMP France, Canada Government Tenders, World Bank Procurement Notices, Brazil PNCP, SAM.gov Contract Opportunities (USA), US Federal Contract Awards, Australian Government Contracts — all by `hamidox_autofast` on the Apify Store.

## Integrations
Works with Make, Zapier, n8n, Google Sheets, Slack, webhooks and the Apify API (JavaScript / Python clients).

## FAQ
**Do I need an API key?** No.
**Why do some tenders have no value?** Many buyers do not publish an estimated value.
**Can I get awarded contracts?** This Actor focuses on open tenders. For contract awards, use our TED, UK, US or Australian Actors.

---

# Version française

**Appels d'offres publics du monde entier en une seule exécution**, au même format : Union européenne (TED), Royaume-Uni, France (BOAMP), Canada, Brésil (PNCP) et Banque mondiale. Sources officielles uniquement (API et open data), sans connexion ni CAPTCHA. Par défaut : appels d'offres encore ouverts publiés dans les 7 derniers jours.

**Champs** : source, pays, identifiant, titre, description courte, acheteur public, ville, région, type d'avis, procédure, catégorie, statut, date de publication, date limite de réponse, montant estimé et devise, codes CPV/UNSPSC, lien vers l'avis officiel.

**Utilisation** : saisir des mots-clés (dans la langue de chaque pays, ex. « logiciel » et « software »), choisir les sources (ou aucune = toutes), lancer, exporter en CSV/Excel/JSON ou programmer une exécution quotidienne.

**Prix** : 3 $ pour 1 000 appels d'offres. Les e-mails et numéros de téléphone sont retirés des textes.

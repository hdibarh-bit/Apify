# BODACC Scraper: New French Companies, Insolvencies & Business Sales — official open data

Monitor **French company legal announcements** from BODACC, the official bulletin: **new companies**, **sales and transfers of businesses**, **insolvency proceedings** (liquidations, receiverships), changes, deregistrations and annual accounts filings. Filter by type, department, postal code, SIREN list, keywords and date.

**Legal entities only.** Announcements about natural persons (sole traders) are excluded and director names are never returned: the output contains no personal data.

## What you get
Announcement ID, publication date, type, company name, acronym, **SIREN**, registry, legal form, share capital, activity, head-office address, city, department, region, court, **judgment** (nature, date, details) for insolvencies, registration and activity start dates, sale category, change description, deregistration, accounts filing details, link to the official notice.

## Use cases
- **Credit risk**: watch your customers' and suppliers' SIRENs for insolvency proceedings
- **Lead generation**: newly created companies in your area, every day
- **M&A / business brokers**: sales of businesses (fonds de commerce) by region
- Market and economic studies (failures by sector and department)

## How to use
1. Click **Try for free** (an Apify account is all you need, no API key, no proxy).
2. Set your filters in the input form, or paste the JSON input example below.
3. Click **Start**. Results appear in the **Output** tab in seconds to a few minutes.
4. Download them as **JSON, CSV, Excel, XML or HTML**, or **schedule** the Actor to get new results automatically.

## Input example
```json
{
  "announcementTypes": ["collective"],
  "departments": ["69"],
  "publishedLastDays": 30,
  "maxResults": 200
}
```

## Output example
```json
{
  "id": "A202602342035",
  "publishedAt": "2026-12-06",
  "type": "collective",
  "typeLabel": "Procédures collectives",
  "companyName": "SARL ENTREPRISE DEMIRAY",
  "siren": "900124678",
  "legalForm": "Société à responsabilité limitée",
  "activity": "entreprise générale de bâtiment, maçonnerie générale…",
  "headOfficeAddress": "26 bis Rue Dabray 06000 Nice",
  "city": "Nice",
  "department": "06",
  "court": "Greffe du Tribunal de Commerce de Nice",
  "judgment": { "family": "Jugement de clôture", "nature": "Jugement de clôture pour insuffisance d'actif", "date": "2026-11-24" },
  "url": "https://www.bodacc.fr/pages/annonces-commerciales-detail/?q.id=id:A202602342035"
}
```

## Pricing
**$2 per 1,000 announcements** ($0.002 each), pay per result, no subscription. Example: 100 announcements cost about $0.20. You only pay for results returned, and you can cap spending with `maxResults`.

## Limits
Up to 10,000 announcements scanned per run (API ceiling): narrow by date or department for larger exports.

## Integrations & API
- Run it from the **Apify API**, the JavaScript or Python client, or as a tool for AI agents through the **Apify MCP server**.
- Send results to **Google Sheets, Slack, email, Zapier, Make or n8n** with Apify integrations and webhooks.
- Use **Schedules** to run it every day or every hour and get a fresh feed without any code.

## FAQ
**Is it legal to use this data?** The Actor only reads an official open-data source published for reuse. The source and its licence are listed in the section below.

**Do I need an API key, a login or proxies?** No. The Actor calls the official source directly. You only need an Apify account.

**How fresh is the data?** Each run queries the official source live, so you get what is published at the time of the run.

**How much does a run cost?** $2 per 1,000 announcements. Set `maxResults` to control the cost of each run.

**Something is missing or not working?** Open an issue in the **Issues** tab and describe your input.

## Data source & licence
BODACC open data published by DILA, Licence Ouverte / Etalab 2.0. Not affiliated with DILA or BODACC.

---

# 🇫🇷 Annonces BODACC des entreprises — données ouvertes officielles

Surveillez les **annonces légales des entreprises françaises** publiées au BODACC : **créations**, **ventes et cessions de fonds**, **procédures collectives** (liquidations, redressements), modifications, radiations, dépôts des comptes. Filtres : type, département, code postal, liste de SIREN, mots-clés, date.

**Personnes morales uniquement** : les annonces concernant des personnes physiques sont exclues et aucun nom de dirigeant n'est renvoyé.

**Exemples d'usage** : surveillance du risque client/fournisseur (procédures collectives), prospection des entreprises nouvellement créées, repérage des cessions de fonds de commerce, études économiques.

**Tarif** : **2 $ pour 1 000 annonces**, paiement au résultat, sans abonnement. Le paramètre `maxResults` plafonne le coût de chaque exécution.

**Mode d'emploi** : cliquez sur *Try for free*, réglez les filtres, lancez avec *Start*, puis exportez en JSON, CSV ou Excel. Avec *Schedules*, l'Actor tourne chaque jour tout seul et les résultats peuvent partir vers Google Sheets, Slack, e-mail, Zapier, Make ou n8n. Aucune clé d'API ni proxy nécessaire.

Source : open data BODACC (DILA), Licence Ouverte Etalab 2.0. Actor indépendant, non affilié à la DILA.

# AusTender Scraper: Australian Government Contracts — official AusTender OCDS API

Get **Australian Government contract notices** from the official **AusTender OCDS API** (Department of Finance). Every Commonwealth contract of AUD 10,000 or more is published here: who bought what, from which supplier, for how much, for how long.

Filter by **keywords, agency, supplier name or ABN, UNSPSC category, procurement method, value range** and **date range** (published, modified, start or **end date** to find expiring contracts). No scraping, no login, no proxy. You pay only for the contracts that match your filters, not for those scanned.

## What you get
Contract notice ID (CN), agency reference, description, **agency** and its ABN, **supplier** name, **ABN**, city, state, postcode and country, other suppliers, **contract value** (AUD), UNSPSC code, procurement method (open / limited / prequalified tender), status, publication date, **contract start and end dates**, number of amendments and last amendment date, OCID, link to the official AusTender notice.

## Use cases
- **Competitive intelligence**: which suppliers win Australian Government work, with which agencies, at what value
- **Expiring contracts**: filter on contract end date to prepare the next bid before it is re-tendered
- **B2B lead generation**: companies (with ABN) that just won public contracts
- **Market sizing** by UNSPSC category, agency or supplier
- Daily feed into a CRM, Google Sheet or BI dashboard

## How to use
1. Click **Try for free** (an Apify account is all you need, no API key, no proxy).
2. Set your filters in the input form, or paste the JSON input example below.
3. Click **Start**. Results appear in the **Output** tab in seconds to a few minutes.
4. Download them as **JSON, CSV, Excel, XML or HTML**, or **schedule** the Actor to get new results automatically.

## Input example
```json
{
  "keywords": ["software", "licence"],
  "agencies": ["Defence"],
  "unspscCodes": ["43"],
  "minValue": 50000,
  "dateType": "contractPublished",
  "lastDays": 7,
  "maxResults": 100
}
```

## Output example
```json
{
  "contractId": "CN4293850",
  "agencyReference": "F26/451",
  "description": "Provision of Financial Management Advisory Services in 2027",
  "agency": "Cancer Australia",
  "agencyAbn": "21075951918",
  "supplierName": "Deloitte Touche Tohmatsu",
  "supplierWithheld": false,
  "supplierAbn": "74490121060",
  "supplierCity": "CANBERRA",
  "supplierState": "ACT",
  "supplierPostcode": "2609",
  "supplierCountry": "AUSTRALIA",
  "otherSuppliers": null,
  "value": 30000,
  "currency": "AUD",
  "unspscCode": "80161500",
  "procurementMethod": "Open tender",
  "status": "active",
  "publishedAt": "2026-12-08",
  "startDate": "2026-12-07",
  "endDate": "2027-12-30",
  "amendmentsCount": null,
  "ocid": "prod-b00b2d43ad2743cba9fa13138d5ddd6a",
  "url": "https://www.tenders.gov.au/Cn/Show/b00b2d43-ad27-43cb-a9fa-13138d5ddd6a"
}
```

## Tips
- Schedule daily with `lastDays: 1` to receive only new contract notices.
- Expiring contracts: `dateType: "contractEnd"`, `dateFrom` = today, `dateTo` = in 6 months.
- Keyword and agency filters are applied after download, so you pay only for matches.

## Pricing
**$2 per 1,000 contract notices** ($0.002 each), pay per result, no subscription. Example: 100 contract notices cost about $0.20. You only pay for results returned, and you can cap spending with `maxResults`.

## Integrations & API
- Run it from the **Apify API**, the JavaScript or Python client, or as a tool for AI agents through the **Apify MCP server**.
- Send results to **Google Sheets, Slack, email, Zapier, Make or n8n** with Apify integrations and webhooks.
- Use **Schedules** to run it every day or every hour and get a fresh feed without any code.

## FAQ
**Is it legal to use this data?** The Actor only reads an official open-data source published for reuse. The source and its licence are listed in the section below.

**Do I need an API key, a login or proxies?** No. The Actor calls the official source directly. You only need an Apify account.

**How fresh is the data?** Each run queries the official source live, so you get what is published at the time of the run.

**How much does a run cost?** $2 per 1,000 contract notices. Set `maxResults` to control the cost of each run.

**Why is a supplier name sometimes empty?** Contracts with individuals and sole traders (or names that cannot be recognized as an organization) are personal data: name, ABN and location are withheld and `supplierWithheld` is true. The contract itself (number, value, agency, dates, link) is still returned.

**Something is missing or not working?** Open an issue in the **Issues** tab and describe your input.

## Data source & licence
AusTender contract notices, Australian Government Department of Finance, licensed under Creative Commons Attribution 3.0 Australia (CC BY 3.0 AU). Source: AusTender (www.tenders.gov.au). Approach to Market (open tender) documents are not included. Only organisation-level data is returned: contact persons, emails, phone numbers and street addresses are removed. This Actor is independent and not affiliated with the Australian Government.

---

# 🇫🇷 Contrats publics du gouvernement australien (AusTender)

Récupérez les **avis de contrats attribués par le gouvernement fédéral australien** depuis l'**API officielle AusTender** (ministère des Finances). Tous les contrats de 10 000 AUD ou plus y sont publiés.

**Filtres** : mots-clés, agence, fournisseur (nom ou ABN), catégorie UNSPSC, mode de passation, fourchette de montant, période (publication, modification, début ou **fin de contrat** pour repérer les contrats qui expirent).

**Données obtenues** : numéro d'avis, objet, agence acheteuse, **titulaire** (nom, ABN, ville, État, code postal), **montant**, code UNSPSC, procédure, dates de début et de fin, avenants, lien vers l'avis officiel.

**Exemple d'entrée** : `{"keywords": ["software"], "agencies": ["Defence"], "minValue": 50000, "lastDays": 7}`

**Tarif** : **2 $ pour 1 000 contrats**, paiement au résultat, sans abonnement. Le paramètre `maxResults` plafonne le coût de chaque exécution.

**Mode d'emploi** : cliquez sur *Try for free*, réglez les filtres, lancez avec *Start*, puis exportez en JSON, CSV ou Excel. Avec *Schedules*, l'Actor tourne chaque jour tout seul et les résultats peuvent partir vers Google Sheets, Slack, e-mail, Zapier, Make ou n8n. Aucune clé d'API ni proxy nécessaire.

Source : AusTender, ministère des Finances australien, licence CC BY 3.0 AU. Les documents d'appel d'offres (ATM) ne sont pas inclus. Aucune donnée de contact nominative ni adresse postale ; les fournisseurs personnes physiques sont masqués (`supplierWithheld`). Actor indépendant, non affilié au gouvernement australien.

# World Bank Tenders Scraper: Procurement Notices & Contract Awards — official API

Get **procurement notices for World Bank-financed projects** straight from the **official World Bank API**: invitations for bids, requests for expression of interest, general procurement notices, prequalification notices and **contract awards with the winning companies and signed contract prices**. More than 400,000 notices across 140+ countries, updated daily.

No scraping, no login, no API key, no proxy: fast, cheap and reliable. You pay only for the notices returned.

## What you get
Notice ID, type and status, publication date, **submission deadline** (date and time), title, bid reference, **country** and region, World Bank project ID and name, **procurement group** (goods, civil works, consulting, non-consulting services), procurement method, sectors, **buyer organisation** (implementing agency) and its country, language, full notice text (plain text, contact data removed), link to the official notice page.

For **contract awards**: award date, contract duration and **awarded bidders** (company name, World Bank bidder ID, country, evaluated bid price, **signed contract price**, currency).

## Use cases
- **Bid pipeline**: daily feed of new World Bank tenders in your sector and countries
- **Consulting firms**: catch every Request for Expression of Interest (REOI) early
- **Competitive intelligence**: who wins World Bank contracts, where, and at what price
- **Market sizing** of donor-funded procurement by country, sector or procurement group
- Feed a CRM, Google Sheet, Slack alert or BI dashboard on a schedule

## How to use
1. Click **Try for free** (an Apify account is all you need, no API key, no proxy).
2. Set your filters in the input form, or paste the JSON input example below.
3. Click **Start**. Results appear in the **Output** tab in seconds to a few minutes.
4. Download them as **JSON, CSV, Excel, XML or HTML**, or **schedule** the Actor to get new results automatically.

## Input example
```json
{
  "keywords": ["solar"],
  "countries": ["Kenya", "Nigeria"],
  "noticeTypes": ["ifb", "reoi"],
  "procurementGroups": ["GO", "CW"],
  "lastDays": 30,
  "maxResults": 100
}
```

## Output example
```json
{
  "noticeId": "OP00487062",
  "noticeType": "Contract Award",
  "noticeStatus": "Published",
  "noticeDate": "2026-12-11",
  "submissionDeadline": null,
  "title": "Implementation of Riverbank and Wetland restoration measures in Lake Okolitorom Sub catchment (Awoja Catchment)",
  "bidReference": "UG-MWE-552768-NC-RFB",
  "country": "Uganda",
  "region": "Eastern And Southern Africa",
  "projectId": "P163782",
  "projectName": "Integrated Water Management and Development Project",
  "procurementGroup": "Non-consulting Services",
  "procurementMethod": "Request for Bids",
  "procurementMethodCode": "RFB",
  "sectors": ["Sanitation", "Water Supply", "Public Administration - Water, Sanitation and Waste Management"],
  "buyerOrganization": null,
  "language": "English",
  "awardDate": "2026-10-16",
  "contractDuration": "6 Month(s)",
  "awardedBidders": [
    { "name": "STICHTING AIDENVIRONMENT", "bidderId": "937318", "country": "Uganda", "evaluatedBidPrice": 890429000, "signedContractPrice": 890429000, "currency": "UGX" }
  ],
  "noticeText": null,
  "url": "https://projects.worldbank.org/en/projects-operations/procurement-detail/OP00487062"
}
```

## Tips
- Schedule daily with `lastDays: 1` to receive only new notices.
- Country names follow the World Bank spelling (e.g. `Congo, Democratic Republic of`, `Egypt, Arab Republic of`, `Yemen, Republic of`).
- Use `noticeTypes: ["award"]` for winners and prices only.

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

**Something is missing or not working?** Open an issue in the **Issues** tab and describe your input.

## Data source & licence
World Bank "Procurement Notice" dataset (World Bank Data Catalog), licensed under Creative Commons Attribution 4.0 (CC BY 4.0). Source: The World Bank. Only organisation-level data is returned: contact persons, e-mails, phone numbers and postal addresses are removed, beneficial-ownership details are never read, and awardee names are withheld for individual-consultant contracts. This Actor is independent and not affiliated with or endorsed by the World Bank.

---

# 🇫🇷 Appels d'offres et marchés attribués de la Banque mondiale

Récupérez les **avis de passation de marchés des projets financés par la Banque mondiale** depuis l'**API officielle de la Banque mondiale** : appels d'offres, appels à manifestation d'intérêt, avis généraux, préqualifications et **attributions de contrats avec les entreprises titulaires et les montants signés**. Plus de 400 000 avis dans plus de 140 pays, mis à jour chaque jour.

**Filtres** : mots-clés, pays, type d'avis, catégorie (fournitures, travaux, services de conseil, autres services), période de publication, projet, langue.

**Données obtenues** : identifiant, type, date de publication, **date limite de dépôt**, objet, pays, projet, catégorie, mode de passation, secteurs, **organisme acheteur**, texte de l'avis (sans données de contact), lien officiel ; pour les attributions : date, durée, **titulaires** (entreprise, pays, prix évalué et **prix signé**, devise).

**Exemple d'entrée** : `{"keywords": ["solaire"], "countries": ["Senegal"], "language": "French", "lastDays": 30}`

**Tarif** : **2 $ pour 1 000 avis**, paiement au résultat, sans abonnement. Le paramètre `maxResults` plafonne le coût de chaque exécution.

**Mode d'emploi** : cliquez sur *Try for free*, réglez les filtres, lancez avec *Start*, puis exportez en JSON, CSV ou Excel. Avec *Schedules*, l'Actor tourne chaque jour tout seul et les résultats peuvent partir vers Google Sheets, Slack, e-mail, Zapier, Make ou n8n. Aucune clé d'API ni proxy nécessaire.

Source : Banque mondiale, jeu de données « Procurement Notice », licence CC BY 4.0. Aucune donnée personnelle : contacts nominatifs, e-mails, téléphones et adresses retirés ; bénéficiaires effectifs jamais lus ; noms des consultants individuels masqués. Actor indépendant, non affilié à la Banque mondiale.

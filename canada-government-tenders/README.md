# CanadaBuys Scraper: Canada Government Tenders — official open data feed

Get **Canadian federal government tenders** straight from the **official CanadaBuys open data feed** (Public Services and Procurement Canada). Search the **currently open tenders**, the **new tenders of the day**, or every notice of a **fiscal year** (open, closed, cancelled, awarded). Filter by **keywords, category, UNSPSC code, region of delivery, buying department, notice type, publication date and closing date**.

No scraping, no login, no API key, no proxy: fast, cheap and reliable. You pay only for the tenders returned, not for the rows scanned.

## What you get
Reference and solicitation numbers, amendment number, title (English, optional French), status, notice type, procurement method, selection criteria, limited-tendering reason, **procurement category**, **UNSPSC** and **GSIN** codes with descriptions, **trade agreements** (CFTA, CUSMA, WTO-AGP, CETA...), regions of opportunity and **delivery**, **contracting entity** (department, city, province), end-user entities, **publication date, closing date**, amendment date, expected contract start and end, description, attachment links, official notice links (English and French).

Each notice is returned once, in its latest amendment.

## Use cases
- **Bid monitoring**: daily feed of new federal tenders in your field and province
- **Bid-writing agencies**: track opportunities for several clients at once
- **Market research** on federal buying by category, department or region
- Feed a CRM, Google Sheet, Slack alert or AI agent on a schedule

## How to use
1. Click **Try for free** (an Apify account is all you need, no API key, no proxy).
2. Set your filters in the input form, or paste the JSON input example below.
3. Click **Start**. Results appear in the **Output** tab in seconds to a few minutes.
4. Download them as **JSON, CSV, Excel, XML or HTML**, or **schedule** the Actor to get new results automatically.

## Input example
```json
{
  "source": "open",
  "keywords": ["software", "cloud"],
  "procurementCategories": ["SRV"],
  "regionsOfDelivery": ["Ontario"],
  "closingAfter": "2026-12-20",
  "maxResults": 100
}
```

## Output example
```json
{
  "referenceNumber": "cb-63-95818813",
  "solicitationNumber": "W8485-279768/A",
  "amendmentNumber": "000",
  "title": "COMMUNICATIONS EAR PLUG",
  "status": "Open",
  "noticeType": "Request for Proposal",
  "procurementMethod": "Competitive - Open bidding",
  "selectionCriteria": "Lowest Price",
  "procurementCategories": ["Goods"],
  "unspsc": [{ "code": "43191607", "description": "Phone headset ear or speaker cushions" }],
  "tradeAgreements": ["North American Free Trade Agreement (NAFTA)", "Canadian Free Trade Agreement (CFTA)"],
  "regionsOfOpportunity": ["North America"],
  "regionsOfDelivery": ["Canada"],
  "contractingEntity": "Department of National Defence (DND)",
  "contractingEntityCity": "Ottawa",
  "contractingEntityProvince": "ON",
  "contractingEntityCountry": "CANADA",
  "publicationDate": "2026-12-12",
  "closingDate": "2027-01-12T14:00:00",
  "description": "...",
  "url": "https://canadabuys.canada.ca/en/tender-opportunities/tender-notice/..."
}
```

## Tips
- Schedule daily with `source: "new"` to receive only the tenders published that day.
- Use `closingAfter` to skip tenders closing too soon to prepare a bid.
- Use a fiscal-year source with `noticeTypes: ["Advance Contract Award Notice"]` to research sole-source contracts.

## Pricing
**$3 per 1,000 tenders** ($0.003 each), pay per result, no subscription. Example: 100 tenders cost about $0.30. You only pay for results returned, and you can cap spending with `maxResults`.

## Integrations & API
- Run it from the **Apify API**, the JavaScript or Python client, or as a tool for AI agents through the **Apify MCP server**.
- Send results to **Google Sheets, Slack, email, Zapier, Make or n8n** with Apify integrations and webhooks.
- Use **Schedules** to run it every day or every hour and get a fresh feed without any code.

## FAQ
**Is it legal to use this data?** The Actor only reads an official open-data source published for reuse. The source and its licence are listed in the section below.

**Do I need an API key, a login or proxies?** No. The Actor calls the official source directly. You only need an Apify account.

**How fresh is the data?** Each run queries the official source live, so you get what is published at the time of the run.

**How much does a run cost?** $3 per 1,000 tenders. Set `maxResults` to control the cost of each run.

**Something is missing or not working?** Open an issue in the **Issues** tab and describe your input.

## Data source & licence
CanadaBuys tender notices, Public Services and Procurement Canada, published on open.canada.ca under the Open Government Licence - Canada. Contains information licensed under the Open Government Licence - Canada. Only organisation-level data is returned: contact persons, e-mails, phone and fax numbers and contact addresses are removed. This Actor is independent and not affiliated with or endorsed by the Government of Canada.

---

# 🇫🇷 Appels d'offres du gouvernement du Canada (AchatsCanada)

Récupérez les **appels d'offres du gouvernement fédéral canadien** depuis le **flux officiel de données ouvertes AchatsCanada** (Services publics et Approvisionnement Canada) : appels d'offres **ouverts**, **nouveaux du jour**, ou tous les avis d'un **exercice financier**.

**Filtres** : mots-clés (anglais ou français, accents ignorés), catégorie (construction, biens, services), code UNSPSC, région de livraison, ministère acheteur, type d'avis, date de publication, date de clôture.

**Données obtenues** : numéros de référence et de sollicitation, titre (anglais, et français en option), statut, type d'avis, méthode, critères de sélection, catégorie, codes UNSPSC et NIBS, accords commerciaux, régions, **entité contractante**, **dates de publication et de clôture**, durée prévue du contrat, description, pièces jointes, liens officiels. Chaque avis est renvoyé une seule fois, dans sa dernière modification.

**Exemple d'entrée** : `{"source": "open", "keywords": ["logiciel"], "regionsOfDelivery": ["Quebec"], "includeFrench": true}`

**Tarif** : **3 $ pour 1 000 appels d'offres**, paiement au résultat, sans abonnement. Le paramètre `maxResults` plafonne le coût de chaque exécution.

**Mode d'emploi** : cliquez sur *Try for free*, réglez les filtres, lancez avec *Start*, puis exportez en JSON, CSV ou Excel. Avec *Schedules*, l'Actor tourne chaque jour tout seul et les résultats peuvent partir vers Google Sheets, Slack, e-mail, Zapier, Make ou n8n. Aucune clé d'API ni proxy nécessaire.

Source : AchatsCanada, Services publics et Approvisionnement Canada, Licence du gouvernement ouvert – Canada. Aucune donnée de contact nominative (noms, e-mails, téléphones, adresses de contact retirés). Actor indépendant, non affilié au gouvernement du Canada.

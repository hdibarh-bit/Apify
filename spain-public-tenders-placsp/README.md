# Spain Tenders Scraper: Licitaciones PLACSP & Contract Awards — official open data

Get **Spanish public tenders (licitaciones públicas)** from the **official open-data feeds of the Plataforma de Contratación del Sector Público (PLACSP)**, the national procurement platform of the Spanish Ministry of Finance, **plus the aggregated regional platforms** (Catalonia, Madrid, Basque Country, Andalusia, Galicia and more). Open tenders, deadlines, budgets, CPV codes, buyers, tender documents and **awards with the winning companies and amounts**.

No scraping of web pages, no login, no API key, no proxy: fast, cheap and reliable. You pay only for the tenders returned.

## What you get
Tender ID and file number (expediente), title, **status** (open, under evaluation, awarded, resolved, cancelled), **contract type** (supplies, services, works, concessions), **procedure** (open, simplified, negotiated, framework...), **estimated value and budget** (with and without VAT), **CPV codes**, place of performance (province and NUTS code), **submission deadline** (date and time), duration, **contracting authority** (name, tax ID, DIR3 code, city, website, administrative hierarchy), EU funding flag, lots, **links to the tender documents** (pliegos), official page link.

For awarded tenders: result, award date, number of bids received, SME flag, **winning company (name and tax ID), awarded amount** with and without VAT, contract date.

## Use cases
- **Bidders and sales teams**: daily list of new open tenders in your sector (CPV), region and budget range
- **Tender-alert services and consultancies**: feed your platform with every new licitación
- **Competitive intelligence**: who wins which contracts, where and for how much
- **Market sizing** of public spending by region, buyer or CPV
- Feed a CRM, Google Sheet, Slack alert or BI dashboard on a schedule

## How to use
1. Click **Try for free** (an Apify account is all you need, no API key, no proxy).
2. Set your filters in the input form, or paste the JSON input example below.
3. Click **Start**. Results appear in the **Output** tab in seconds to a few minutes.
4. Download them as **JSON, CSV, Excel, XML or HTML**, or **schedule** the Actor to get new results automatically.

## Input example
```json
{
  "keywords": ["software", "informático"],
  "statuses": ["PUB"],
  "contractTypes": ["2"],
  "cpvPrefixes": ["72", "48"],
  "regions": ["Madrid", "Cataluña"],
  "minValue": 50000,
  "lastDays": 3,
  "maxResults": 100
}
```

## Output example
```json
{
  "id": "https://contrataciondelestado.es/sindicacion/licitacionesPerfilContratante/20232762",
  "folderId": "7547/2026",
  "title": "Suministro e Instalación de pavimento deportivo en el pabellón San Francisco de Asís de Torremolinos",
  "status": "Resolved (contract signed)",
  "statusCode": "RES",
  "contractType": "Supplies",
  "procedure": "Open",
  "estimatedValue": 102340,
  "budgetExclTax": 102340,
  "budgetInclTax": 123831.4,
  "currency": "EUR",
  "cpvCodes": ["44112240", "45432113"],
  "region": "Málaga",
  "nutsCode": "ES617",
  "submissionDeadline": null,
  "durationValue": 60,
  "durationUnit": "DAY",
  "buyerName": "Concejalía Delegada en Materia de Contratación del Ayuntamiento de Torremolinos",
  "buyerTaxId": "P2910300I",
  "buyerDir3": "L01299018",
  "buyerCity": "Torremolinos",
  "buyerHierarchy": ["Sector Público", "ENTIDADES LOCALES", "Andalucía", "Málaga", "Ayuntamientos", "Torremolinos"],
  "awards": [
    {
      "result": "Contract signed",
      "awardDate": "2026-11-16",
      "receivedTenders": 7,
      "smeAwarded": false,
      "winners": [{ "name": "IBEROSPORT INNOVACIÓN Y EQUIPAMIENTOS S.L.", "taxId": "B91935098", "isCompany": true, "regionCode": "ES618", "country": "ES" }],
      "amountExclTax": 81963.53,
      "amountInclTax": 99175.87,
      "contractDate": "2026-12-11"
    }
  ],
  "updatedAt": "2026-12-14T20:06:34.421+01:00",
  "feed": "placsp",
  "url": "https://contrataciondelestado.es/wps/poc?uri=deeplink:detalle_licitacion&idEvl=ONYk6r5m8%2F9eKgd8LfVV9g%3D%3D"
}
```

## Tips
- Schedule daily with `lastDays: 1` and `statuses: ["PUB"]` to receive every new open tender.
- The official feeds list **every update** of a tender; the Actor keeps only the latest version of each tender in a run.
- Use `awardedOnly: true` with `statuses: ["ADJ", "RES"]` for a feed of awards and winners.
- Minor contracts (contratos menores) are not included.

## Pricing
**$2 per 1,000 tenders** ($0.002 each), pay per result, no subscription, **no start fee**. Example: 100 tenders cost $0.20. You only pay for results returned, and you can cap spending with `maxResults`.

## Integrations & API
- Run it from the **Apify API**, the JavaScript or Python client, or as a tool for AI agents through the **Apify MCP server**.
- Send results to **Google Sheets, Slack, email, Zapier, Make or n8n** with Apify integrations and webhooks.
- Use **Schedules** to run it every day or every hour and get a fresh feed without any code.

## FAQ
**Is it legal to use this data?** Yes. The Ministry of Finance publishes these feeds as open data and authorises their reuse for commercial and non-commercial purposes (Law 37/2007 on the reuse of public-sector information), provided the source is cited.

**Do I need an API key, a login or proxies?** No. You only need an Apify account.

**How fresh is the data?** Each run reads the official feeds live; they are updated several times a day.

**Why are some winners shown without a name?** When the winner is a self-employed individual (personal tax ID), the name and tax ID are withheld to protect personal data. Companies are always shown.

**Something is missing or not working?** Open an issue in the **Issues** tab and describe your input.

## Data source & licence
Origen de los datos: Ministerio de Hacienda — Plataforma de Contratación del Sector Público, open-data syndication feeds (licitacionesPerfilesContratanteCompleto3 and PlataformasAgregadasSinMenores), reused under the general reuse conditions of the Ministry (Ley 37/2007). Each item carries its last update date (`updatedAt`). Only organisation-level data is returned: contact names, e-mails and phone numbers are never output, and winners who are natural persons are anonymised. This Actor is independent and not affiliated with, sponsored or endorsed by the Ministerio de Hacienda.

---

# 🇪🇸 Licitaciones públicas de España (PLACSP)

Obtén las **licitaciones públicas españolas** desde los **datos abiertos oficiales de la Plataforma de Contratación del Sector Público** y de las **plataformas autonómicas agregadas**: licitaciones en plazo, fechas límite, presupuestos, CPV, órganos de contratación, pliegos y **adjudicaciones con empresa adjudicataria e importe**.

**Filtros**: palabras clave (sin acentos), estado, tipo de contrato, prefijo CPV, comunidad/provincia, órgano de contratación, presupuesto mínimo, solo adjudicadas.

**Precio**: **2 US$ por 1.000 licitaciones**, sin suscripción ni coste de arranque.

Origen de los datos: Ministerio de Hacienda. Actor independiente, sin vínculo con el Ministerio.

---

# 🇫🇷 Appels d'offres publics espagnols (PLACSP)

Récupérez les **appels d'offres publics espagnols** depuis les **flux open data officiels de la Plataforma de Contratación del Sector Público** (ministère des Finances) et des **plateformes régionales agrégées** : appels d'offres ouverts, dates limites, budgets, codes CPV, acheteurs, pièces du marché et **attributions avec l'entreprise titulaire et le montant**.

**Filtres** : mots-clés (accents ignorés), statut, type de marché, préfixe CPV, région/province, acheteur, budget minimum, uniquement les marchés attribués.

**Tarif** : **2 $ pour 1 000 appels d'offres**, paiement au résultat, sans abonnement ni frais de lancement. `maxResults` plafonne le coût.

**Mode d'emploi** : *Try for free*, réglez les filtres, *Start*, puis exportez en JSON, CSV ou Excel ; avec *Schedules*, l'Actor tourne chaque jour tout seul. Aucune clé d'API ni proxy.

Source : ministère des Finances espagnol (réutilisation commerciale autorisée, loi 37/2007, source citée). Aucune donnée personnelle : contacts jamais extraits, titulaires personnes physiques anonymisés. Actor indépendant, non affilié au ministère.

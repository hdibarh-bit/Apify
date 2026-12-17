# PNCP Scraper: Brazil Public Tenders (Licitações) — official API

Get **Brazilian public tenders (licitações)** straight from the **official PNCP API** (Portal Nacional de Contratações Públicas), the national portal where every federal, state and municipal buyer must publish its procurement under Law 14.133/2021: **pregão eletrônico, concorrência, dispensa, inexigibilidade, credenciamento, leilão** and more. Thousands of new processes every day.

No scraping, no login, no API key, no proxy: fast, cheap and reliable. You pay only for the tenders returned.

## What you get
PNCP control number, **object of the purchase** (objeto), **modality** and dispute mode, status, legal basis, purchase and process numbers, price-registration flag (SRP), **estimated total value** and awarded value (BRL), publication date, **proposal opening and closing dates**, **buyer** (name, CNPJ, federal/state/municipal sphere, branch), buying unit, **city, IBGE code and state**, additional information, links to the electronic bidding system and to the **official PNCP page** of the tender.

## Two modes
- **`open`** (default): tenders **still accepting proposals**, with a proposal deadline in the next N days. The best way to find business opportunities.
- **`published`**: **every process published** on PNCP in the last N days, including direct purchases (dispensa, inexigibilidade). Ideal for market monitoring and competitive intelligence.

## Use cases
- **Sales teams and bidders**: daily list of new open tenders in your states and product categories
- **Consultancies and tender-alert services**: feed your platform with every new licitação
- **Market sizing**: how much each state, city or agency buys, by modality
- **Public-spending research and journalism**
- Feed a CRM, Google Sheet, Slack alert or BI dashboard on a schedule

## How to use
1. Click **Try for free** (an Apify account is all you need, no API key, no proxy).
2. Set your filters in the input form, or paste the JSON input example below.
3. Click **Start**. Results appear in the **Output** tab in seconds to a few minutes.
4. Download them as **JSON, CSV, Excel, XML or HTML**, or **schedule** the Actor to get new results automatically.

## Input example
```json
{
  "mode": "open",
  "keywords": ["software", "licença"],
  "states": ["SP", "MG"],
  "modalities": ["6", "4"],
  "closingWithinDays": 30,
  "minValue": 50000,
  "maxResults": 100
}
```
Modality codes: 6 Pregão eletrônico, 7 Pregão presencial, 4 Concorrência eletrônica, 5 Concorrência presencial, 8 Dispensa, 9 Inexigibilidade, 12 Credenciamento, 1 Leilão eletrônico, 13 Leilão presencial, 2 Diálogo competitivo, 3 Concurso, 10 Manifestação de interesse, 11 Pré-qualificação.

## Output example
```json
{
  "pncpId": "95595120000195-1-000098/2026",
  "object": "contratação de emissora de rádio FM, com disponibilização simultânea de sua programação por meio de plataforma on-line, para prestação de serviços de veiculação radiofônica (...) no Município de Diamante do Sul/PR",
  "modality": "Pregão - Eletrônico",
  "modalityId": 6,
  "disputeMode": "Aberto",
  "instrumentType": "Edital",
  "status": "Divulgada no PNCP",
  "legalBasis": "Lei 14.133/2021, Art. 28, I",
  "purchaseNumber": "PR26",
  "processNumber": "PR26/2026",
  "year": 2026,
  "sequence": 98,
  "priceRegistration": false,
  "estimatedValue": 129526.8,
  "awardedValue": null,
  "currency": "BRL",
  "publishedAt": "2026-12-15T00:00:02",
  "proposalOpening": "2026-12-14T08:00:01",
  "proposalDeadline": "2026-12-28T08:00:01",
  "buyerName": "MUNICIPIO DE DIAMANTE DO SUL",
  "buyerCnpj": "95595120000195",
  "buyerSphere": "Municipal",
  "buyerPower": "Not applicable",
  "unitName": "PREFEITURA MUNICIPAL DE DIAMANTE DO SUL - PR",
  "city": "Diamante do Sul",
  "cityIbgeCode": "4107124",
  "state": "PR",
  "stateName": "Paraná",
  "url": "https://pncp.gov.br/app/editais/95595120000195/2026/98"
}
```

## Tips
- Schedule daily with `mode: "published"` and `lastDays: 1` to receive every new process of the day.
- Keywords ignore accents and case: `licenca` also matches `licença`.
- Use `buyerCnpj` to follow one agency, or `cityIbgeCode` for one municipality.

## Pricing
**$1 per 1,000 tenders** ($0.001 each), pay per result, no subscription, no start fee. Example: 500 tenders cost $0.50. You only pay for results returned, and you can cap spending with `maxResults`.

## Integrations & API
- Run it from the **Apify API**, the JavaScript or Python client, or as a tool for AI agents through the **Apify MCP server**.
- Send results to **Google Sheets, Slack, email, Zapier, Make or n8n** with Apify integrations and webhooks.
- Use **Schedules** to run it every day or every hour and get a fresh feed without any code.

## FAQ
**Is it legal to use this data?** Yes. PNCP information is public and freely accessible, and the portal publishes it for consultation and reuse through open-data resources. The Actor only reads the official public consultation API.

**Do I need an API key, a login or proxies?** No. You only need an Apify account.

**How fresh is the data?** Each run queries PNCP live, so you get what is published at the time of the run.

**Why are some values empty?** Some buyers keep the estimated value confidential (orçamento sigiloso) or do not fill optional fields.

**Something is missing or not working?** Open an issue in the **Issues** tab and describe your input.

## Data source
Portal Nacional de Contratações Públicas (PNCP), Brazilian federal government, public consultation API (`pncp.gov.br/api/consulta`). Only data about public buyers and procurement processes is returned; e-mails, phone numbers and CPF numbers found in free-text fields are removed. This Actor is independent and not affiliated with or endorsed by the Brazilian government.

---

# 🇧🇷 Licitações do PNCP (Brasil)

Obtenha as **licitações públicas brasileiras** diretamente da **API oficial do PNCP**: pregão, concorrência, dispensa, inexigibilidade, credenciamento, leilão… de órgãos federais, estaduais e municipais.

**Modos**: `open` = licitações com propostas abertas (prazo nos próximos N dias) ; `published` = todos os processos publicados nos últimos N dias.

**Filtros**: palavras-chave (sem acento), UF, modalidade, município (código IBGE), CNPJ do órgão, valor estimado mínimo.

**Preço**: **US$ 1 por 1.000 licitações**, sem assinatura nem taxa de início.

---

# 🇫🇷 Appels d'offres publics du Brésil (PNCP)

Récupérez les **appels d'offres publics brésiliens** depuis l'**API officielle du PNCP** (portail national obligatoire depuis la loi 14.133/2021) : pregão, concorrência, dispensa, etc., des acheteurs fédéraux, des États et des communes.

**Modes** : `open` = appels d'offres encore ouverts (date limite dans les N prochains jours) ; `published` = tous les marchés publiés sur les N derniers jours.

**Filtres** : mots-clés (accents ignorés), État (UF), modalité, commune (code IBGE), CNPJ de l'acheteur, montant estimé minimum.

**Tarif** : **1 $ pour 1 000 appels d'offres**, paiement au résultat, sans abonnement ni frais de lancement. `maxResults` plafonne le coût.

**Mode d'emploi** : *Try for free*, réglez les filtres, *Start*, puis exportez en JSON, CSV ou Excel ; avec *Schedules*, l'Actor tourne chaque jour tout seul. Aucune clé d'API ni proxy.

Source : PNCP, gouvernement fédéral brésilien, API publique de consultation. Aucune donnée personnelle (e-mails, téléphones, CPF retirés des textes libres). Actor indépendant, non affilié au gouvernement brésilien.

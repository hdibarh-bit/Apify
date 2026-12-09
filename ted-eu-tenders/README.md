# EU Public Tenders (TED) Search — official TED API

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
Pay per notice returned (see the Pricing tab). No subscription, no proxy cost.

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

**Tarif** : paiement à l'avis, sans abonnement.

Source : API officielle TED (Office des publications de l'UE). Réutilisation autorisée, y compris commerciale, par la décision 2011/833/UE, avec mention de la source (© Union européenne, https://ted.europa.eu). Aucune donnée de contact nominative. Actor indépendant, non affilié à l'Office des publications.

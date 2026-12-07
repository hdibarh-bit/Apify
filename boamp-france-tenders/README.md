# BOAMP French Public Tenders — official open data

Get **French public procurement notices** (appels d'offres) from BOAMP, the official bulletin, as clean structured data. Filter by keywords, departments, works / services / supplies, notice type, buyer and publication date, and keep **only tenders still open**.

## What you get
Notice ID, title, description, buyer, notice type (call for tenders, award, correction…), procedure, contract types, departments, publication date, **response deadline**, categories, **CPV codes**, **estimated value** (when published), number of lots, awardee (award notices), link to the official notice.

## Use cases
- Daily tender alerts for your trade and region (schedule the Actor + webhook / email / Slack)
- Pipeline for bid teams and consultants
- Market intelligence: who buys what, where, for how much
- Feed a CRM or a Google Sheet automatically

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
Pay per notice returned (see the Pricing tab). No subscription.

## Data source & licence
BOAMP open data published by DILA on data.gouv.fr / opendatasoft, Licence Ouverte / Etalab 2.0. Not affiliated with DILA or BOAMP.

---

# 🇫🇷 Appels d'offres publics BOAMP — données ouvertes officielles

Récupérez les **avis de marchés publics** du BOAMP en données structurées. Filtres : mots-clés, départements, travaux / services / fournitures, type d'avis, acheteur, date de parution, et **uniquement les marchés encore ouverts**.

**Données obtenues** : identifiant, objet, description, acheteur, type d'avis, procédure, type de marché, départements, date de parution, **date limite de réponse**, descripteurs, **codes CPV**, **montant estimé** (si publié), nombre de lots, titulaire (avis d'attribution), lien vers l'avis officiel.

**Exemples d'usage** : veille quotidienne des appels d'offres de votre métier et de votre région (planification + alerte email/Slack), alimentation d'un CRM ou d'un Google Sheet, analyse des achats publics.

**Tarif** : paiement à l'avis, sans abonnement.

Source : open data BOAMP (DILA), Licence Ouverte Etalab 2.0. Actor indépendant, non affilié à la DILA.

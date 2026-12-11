# US Federal Contract Awards (USAspending)

Get **U.S. federal government contract awards** straight from the official **USAspending.gov API** (U.S. Department of the Treasury). Search by **keywords, awarding agency, sub-agency, NAICS, PSC, state, contractor name or UEI, amount range and date range**. Covers **contracts** (definitive contracts, purchase orders, delivery orders, BPA calls) and **IDVs** (IDIQ, GWAC, BPA, FSS).

No scraping, no login, no API key, no proxy: fast, cheap and reliable. You pay only for the awards returned.

## What you get
Award ID, award type, **winning contractor** (name, UEI, city, state, country), description, **award amount** and total outlays, awarding agency and sub-agency, funding agency, **NAICS** and **PSC** codes with descriptions, place of performance (state, country, ZIP), base obligation date, period of performance (start / end), last modified date, disaster emergency codes, link to the official USAspending award page.

## Use cases
- **Competitive intelligence**: which companies win which federal contracts, at what value, with which agencies
- **Recompete pipeline**: find contracts ending soon in your NAICS / PSC to prepare the next bid
- **Lead generation** for B2B sellers targeting federal contractors (company-level data)
- **Market sizing** for a NAICS code, an agency or a state
- Feed a CRM, Google Sheet or BI dashboard on a schedule

## Input example
```json
{
  "keywords": ["cybersecurity"],
  "awardingAgencies": ["Department of Defense"],
  "naicsCodes": ["541512"],
  "states": ["VA"],
  "minAmount": 100000,
  "awardTypes": ["contracts"],
  "dateType": "new_awards_only",
  "lastDays": 30,
  "sortBy": "amount",
  "maxResults": 100
}
```

## Output example
```json
{
  "awardId": "75FCMC26D0006",
  "awardCategory": "IDV",
  "awardType": "INDEFINITE DELIVERY / INDEFINITE QUANTITY",
  "recipientName": "BOOZ ALLEN HAMILTON INC",
  "recipientUei": "JCBMLGPE6Z71",
  "recipientCity": "MCLEAN",
  "recipientState": "VA",
  "recipientCountry": "USA",
  "description": "THE RESEARCH, MEASUREMENT, ASSESSMENT, DESIGN, AND ANALYSIS (RMADA) 3 INDEFINITE DELIVERY INDEFINITE QUANTITY (IDIQ) PROVIDES ANALYTIC SUPPORT AND TECHNICAL ASSISTANCE...",
  "awardAmount": 1500,
  "totalOutlays": null,
  "currency": "USD",
  "awardingAgency": "Department of Health and Human Services",
  "awardingSubAgency": "Centers for Medicare and Medicaid Services",
  "fundingAgency": "Department of Health and Human Services",
  "naicsCode": "541720",
  "naicsDescription": "RESEARCH AND DEVELOPMENT IN THE SOCIAL SCIENCES AND HUMANITIES",
  "pscCode": "AN42",
  "pscDescription": "HEALTH R&D SERVICES; HEALTH CARE - OTHER; APPLIED RESEARCH",
  "placeOfPerformanceCountry": "USA",
  "baseObligationDate": "2026-07-08",
  "startDate": "2026-07-09",
  "endDate": null,
  "lastModified": "2026-11-19 06:26:07",
  "url": "https://www.usaspending.gov/award/CONT_IDV_75FCMC26D0006_7530"
}
```

## Tips
- Use `dateType: "new_awards_only"` and `lastDays: 1` on a daily schedule to get only fresh contract wins.
- Agency names must match USAspending exactly (e.g. "Department of Defense", "Department of Veterans Affairs").
- Shorter NAICS codes (e.g. `5415`) include all sub-codes.
- Search starts at 2007-10-01 (USAspending limit).

## Pricing
Pay per award returned (see the Pricing tab). No subscription, no start fee.

## Data source & licence
USAspending.gov, U.S. Department of the Treasury. U.S. federal government data is in the public domain. Only company-level data is returned (no contact persons, no street addresses). This Actor is independent and not affiliated with or endorsed by the U.S. Government.

---

# 🇫🇷 Marchés publics fédéraux américains attribués (USAspending)

Récupérez les **contrats attribués par l'administration fédérale américaine** depuis l'**API officielle USAspending.gov** (Trésor américain). Filtres : mots-clés, agence et sous-agence, codes **NAICS** et **PSC**, État, nom ou UEI du titulaire, fourchette de montant, période. Contrats et véhicules IDV (IDIQ, GWAC, BPA).

**Données obtenues** : identifiant, type, **titulaire** (nom, UEI, ville, État, pays), description, **montant** et décaissements, agence acheteuse, codes NAICS/PSC, lieu d'exécution, dates (attribution, début, fin, dernière modification), lien vers la fiche officielle.

**Exemples d'usage** : veille concurrentielle (qui gagne quoi, pour combien), repérage des contrats arrivant à échéance, prospection B2B des titulaires, dimensionnement de marché.

**Exemple d'entrée** : `{"keywords": ["cybersecurity"], "awardingAgencies": ["Department of Defense"], "minAmount": 100000, "dateType": "new_awards_only", "lastDays": 30}`

**Tarif** : paiement au contrat renvoyé, sans abonnement ni frais de lancement.

Source : USAspending.gov (Trésor américain), données du gouvernement fédéral dans le domaine public. Aucune donnée de contact nominative ni adresse postale. Actor indépendant, non affilié au gouvernement américain.

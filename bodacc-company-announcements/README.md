# BODACC Company Announcements France — official open data

Monitor **French company legal announcements** from BODACC, the official bulletin: **new companies**, **sales and transfers of businesses**, **insolvency proceedings** (liquidations, receiverships), changes, deregistrations and annual accounts filings. Filter by type, department, postal code, SIREN list, keywords and date.

**Legal entities only.** Announcements about natural persons (sole traders) are excluded and director names are never returned: the output contains no personal data.

## What you get
Announcement ID, publication date, type, company name, acronym, **SIREN**, registry, legal form, share capital, activity, head-office address, city, department, region, court, **judgment** (nature, date, details) for insolvencies, registration and activity start dates, sale category, change description, deregistration, accounts filing details, link to the official notice.

## Use cases
- **Credit risk**: watch your customers' and suppliers' SIRENs for insolvency proceedings
- **Lead generation**: newly created companies in your area, every day
- **M&A / business brokers**: sales of businesses (fonds de commerce) by region
- Market and economic studies (failures by sector and department)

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
Pay per announcement returned (see the Pricing tab). No subscription.

## Limits
Up to 10,000 announcements scanned per run (API ceiling): narrow by date or department for larger exports.

## Data source & licence
BODACC open data published by DILA, Licence Ouverte / Etalab 2.0. Not affiliated with DILA or BODACC.

---

# 🇫🇷 Annonces BODACC des entreprises — données ouvertes officielles

Surveillez les **annonces légales des entreprises françaises** publiées au BODACC : **créations**, **ventes et cessions de fonds**, **procédures collectives** (liquidations, redressements), modifications, radiations, dépôts des comptes. Filtres : type, département, code postal, liste de SIREN, mots-clés, date.

**Personnes morales uniquement** : les annonces concernant des personnes physiques sont exclues et aucun nom de dirigeant n'est renvoyé.

**Exemples d'usage** : surveillance du risque client/fournisseur (procédures collectives), prospection des entreprises nouvellement créées, repérage des cessions de fonds de commerce, études économiques.

**Tarif** : paiement à l'annonce, sans abonnement. **Limite** : 10 000 annonces par exécution.

Source : open data BODACC (DILA), Licence Ouverte Etalab 2.0. Actor indépendant, non affilié à la DILA.

# Australian Government Contracts (AusTender)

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
Pay per contract returned (see the Pricing tab). No subscription, no start fee.

## Data source & licence
AusTender contract notices, Australian Government Department of Finance, licensed under Creative Commons Attribution 3.0 Australia (CC BY 3.0 AU). Source: AusTender (www.tenders.gov.au). Approach to Market (open tender) documents are not included. Only organisation-level data is returned: contact persons, emails, phone numbers and street addresses are removed. This Actor is independent and not affiliated with the Australian Government.

---

# 🇫🇷 Contrats publics du gouvernement australien (AusTender)

Récupérez les **avis de contrats attribués par le gouvernement fédéral australien** depuis l'**API officielle AusTender** (ministère des Finances). Tous les contrats de 10 000 AUD ou plus y sont publiés.

**Filtres** : mots-clés, agence, fournisseur (nom ou ABN), catégorie UNSPSC, mode de passation, fourchette de montant, période (publication, modification, début ou **fin de contrat** pour repérer les contrats qui expirent).

**Données obtenues** : numéro d'avis, objet, agence acheteuse, **titulaire** (nom, ABN, ville, État, code postal), **montant**, code UNSPSC, procédure, dates de début et de fin, avenants, lien vers l'avis officiel.

**Exemple d'entrée** : `{"keywords": ["software"], "agencies": ["Defence"], "minValue": 50000, "lastDays": 7}`

**Tarif** : paiement au contrat retenu (pas aux contrats parcourus), sans abonnement ni frais de lancement.

Source : AusTender, ministère des Finances australien, licence CC BY 3.0 AU. Les documents d'appel d'offres (ATM) ne sont pas inclus. Aucune donnée de contact nominative ni adresse postale. Actor indépendant, non affilié au gouvernement australien.

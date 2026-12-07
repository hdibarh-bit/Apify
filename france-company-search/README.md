# France Company Search — official SIRENE data (no API key)

Find and export **French companies** from the official government register (SIRENE / Annuaire des Entreprises, data.gouv.fr). Filter by activity (NAF/APE code), department, postal code, headcount, size category, revenue, and certifications (RGE, Qualiopi, ESS, organic). Or paste a list of SIREN/SIRET numbers for **bulk enrichment**.

**Legal entities only.** Sole proprietors (entrepreneurs individuels), natural-person directors and companies that opted out of commercial prospecting are excluded, so the output contains no personal data.

## What you get
SIREN, head-office SIRET, name, acronym, trade names, status, legal form code, NAF code, size category (PME/ETI/GE), headcount range, creation date, full address + GPS, number of establishments, VAT number, **latest revenue and net income** (plus history), collective agreements (IDCC), RGE / Qualiopi / ESS / organic flags, corporate officers that are companies (holdings), link to the official page.

## Use cases
- B2B lead lists by sector and area (e.g. every active bakery in Paris 11e)
- Market sizing per NAF code / department
- Enrich a CRM from SIREN numbers (VAT, address, headcount, revenue)
- Find certified suppliers (RGE installers, Qualiopi training bodies)

## Input example
```json
{
  "query": "boulangerie",
  "departments": ["75"],
  "employeeRanges": ["11", "12"],
  "status": "A",
  "maxResults": 200
}
```
Bulk lookup: `{ "sirenList": ["552032534", "812809234"] }`

## Output example
```json
{
  "siren": "812809234",
  "siret": "81280923400014",
  "name": "BOULANGERIE DU NIL",
  "status": "active",
  "legalFormCode": "5499",
  "nafCode": "10.71C",
  "companyCategory": "PME",
  "employeeRange": "20 à 49",
  "creationDate": "2015-07-02",
  "address": "7 RUE DU NIL 75002 PARIS",
  "postalCode": "75002",
  "city": "PARIS",
  "latitude": 48.8677,
  "longitude": 2.3478,
  "vatNumbers": ["FR04812809234"],
  "financesYear": 2023,
  "netIncome": 437133,
  "sourceUrl": "https://annuaire-entreprises.data.gouv.fr/entreprise/812809234"
}
```

## Pricing
Pay per result: you pay only for companies returned (see the Pricing tab). No subscription.

## Limits
- Up to 10,000 companies per search (ceiling of the official API). Split by department or NAF code for more.
- Data is refreshed daily by the administration; financial data is only available for companies that publish their accounts.

## Data source & licence
[API Recherche d'entreprises](https://recherche-entreprises.api.gouv.fr) (DINUM), open data under the Licence Ouverte / Etalab 2.0. This Actor is not affiliated with the French administration.

---

# 🇫🇷 Recherche d'entreprises françaises — données SIRENE officielles

Trouvez et exportez des **entreprises françaises** depuis le registre officiel (SIRENE / Annuaire des Entreprises). Filtres : code NAF/APE, département, code postal, tranche d'effectif, catégorie (PME/ETI/GE), chiffre d'affaires, labels RGE, Qualiopi, ESS, bio. Ou collez une liste de SIREN/SIRET pour un **enrichissement en masse**.

**Personnes morales uniquement** : les entrepreneurs individuels, les dirigeants personnes physiques et les entreprises opposées à la prospection commerciale sont exclus. Aucune donnée personnelle.

**Données obtenues** : SIREN, SIRET du siège, raison sociale, sigle, enseignes, statut, forme juridique, code NAF, catégorie, tranche d'effectif, date de création, adresse + GPS, nombre d'établissements, TVA intracommunautaire, **dernier CA et résultat net**, conventions collectives, labels, lien vers la fiche officielle.

**Exemples d'usage** : fichiers de prospection B2B par secteur et zone, étude de marché par code NAF, enrichissement de CRM à partir de SIREN, recherche de fournisseurs certifiés.

**Tarif** : paiement au résultat, sans abonnement. **Limite** : 10 000 entreprises par recherche (plafond de l'API officielle).

Source : API Recherche d'entreprises (DINUM), Licence Ouverte Etalab 2.0. Actor indépendant, non affilié à l'administration.

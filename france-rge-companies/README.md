# RGE Scraper: French Certified Energy Renovation Companies (ADEME) — official open data

Get the **French RGE-certified companies** ("Reconnu Garant de l'Environnement") from the **official ADEME open data** list: installers of **heat pumps, solar panels, wood stoves, insulation, windows**, **energy auditors** and **architects** qualified for MaPrimeRénov' and energy saving certificates (CEE). Filter by **département, postal code, city, work category, domain, certifying body, SIRET / SIREN** or full-text search.

Unlike the raw file (one line per qualification), this Actor returns **one row per company with all its qualifications**, certifying bodies and the **next expiry date**. No scraping, no proxy, no login: fast and reliable.

## What you get
SIRET, SIREN (empty for foreign firms, flagged `foreignCompany`), company name, establishment address, postal code, city, département, latitude / longitude, website, **work categories**, **domains** (e.g. "Pompe à chaleur : chauffage", "Isolation des murs par l'extérieur"), **certifying bodies** (Qualibat, Qualit'EnR, Qualifelec, OPQIBI, CNOA…), whether the company works for private homeowners, number of qualifications, **next expiry date**, and the detailed list of qualifications (code, name, certificate, domain, body, valid from / to, certificate URL).

## Use cases
- **B2B prospecting**: heat pump, solar or insulation installers in a region for manufacturers and distributors
- **Partner networks**: build a list of certified installers for an energy retrofit platform
- **Compliance check**: verify a contractor's RGE status and expiry before a MaPrimeRénov' or CEE file
- **Expiry monitoring**: find qualifications expiring soon (certifying bodies, training centres, insurers)
- **Market sizing**: count certified firms per département and domain

## How to use
1. Click **Try for free** (an Apify account is all you need).
2. Set your filters in the input form, or paste the JSON input example below.
3. Click **Start**. Results appear in the **Output** tab in seconds.
4. Download them as **JSON, CSV, Excel, XML or HTML**, or **schedule** the Actor to track new and expiring certifications.

## Input example
```json
{
  "search": "pompe à chaleur",
  "departments": ["69", "01", "38"],
  "workCategories": ["renewables"],
  "individualCustomersOnly": true,
  "validOnly": true,
  "maxResults": 200
}
```

## Output example
```json
{
  "siret": "84875395000049",
  "siren": "848753950",
  "ademeId": "84875395000049",
  "foreignCompany": false,
  "companyName": "SOCIETE NATIONALE D'ISOLATION THERMIQUE",
  "address": "138 Boulevard Haussmann",
  "postalCode": "75008",
  "city": "PARIS",
  "department": "75",
  "latitude": 48.875369,
  "longitude": 2.313598,
  "website": "https://www.qualit-enr.org/entreprises/societe-nationale-disolation-thermique",
  "worksForIndividuals": true,
  "workCategories": ["Installations d'énergies renouvelables"],
  "domains": ["Pompe à chaleur : chauffage"],
  "qualificationBodies": ["qualitenr"],
  "qualificationsCount": 1,
  "nextExpiry": "2027-03-21",
  "qualifications": [
    {
      "code": "41",
      "name": "QualiPAC Chauffage - Pose de pompe à chaleur (PAC aérothermique ou géothermique et chauffe-eau thermodynamique) (41)",
      "certificate": "QualiPAC module Chauffage et ECS",
      "domain": "Pompe à chaleur : chauffage",
      "workCategory": "Installations d'énergies renouvelables",
      "body": "qualitenr",
      "validFrom": "2025-03-21",
      "validTo": "2027-03-21",
      "certificateUrl": "https://www.qualypso.fr/download_file.php?id=6d11ab1a-385b-40d4-9472-684e9618c06c"
    }
  ]
}
```

## Tips
- Use **full-text search** (`search`) when you do not know the exact ADEME domain label.
- Combine with our **France Company Search (SIRENE)** Actor to add legal form, NAF code, headcount and creation date from the SIREN.
- `nextExpiry` is empty when the qualification has no end date (architects registered with the Order).

## Pricing
**$2.00 per 1,000 companies** ($0.002 each, all qualifications of the company included), pay per result, no subscription. Example: 500 installers cost $1.00. Cap spending with `maxResults`.

## Integrations & API
- Run it from the **Apify API**, the JavaScript or Python client, or as a tool for AI agents through the **Apify MCP server**.
- Send results to **Google Sheets, Slack, email, Zapier, Make or n8n** with Apify integrations and webhooks.
- Use **Schedules** to refresh your list every week without any code.

## FAQ
**Is it legal to use this data?** Yes. ADEME publishes this list as open data under the **Licence Ouverte / Etalab 2.0**, which allows free reuse, including commercial, with attribution of the source.

**Are phone numbers and e-mails included?** No. This Actor does not collect them. You get company-level data and the website.

**Are sole traders included?** No. For sole traders (entrepreneurs individuels), the company name is a person's name and the address is often a home address: this is personal data under GDPR. Their legal form is checked in the official SIRENE register and they are left out, at no charge. Companies whose legal form cannot be confirmed are left out too.

**How fresh is the data?** ADEME updates the list daily; each run reads it live.

**Something is missing or not working?** Open an issue in the **Issues** tab and describe your input.

## Data source & licence
"Liste des entreprises RGE", ADEME (data.ademe.fr), Licence Ouverte / Open Licence (Etalab). This Actor is independent and not affiliated with or endorsed by ADEME or France Rénov'.

---

# 🇫🇷 Entreprises RGE (ADEME)

Récupérez la **liste officielle des entreprises RGE** publiée par l'**ADEME** en open data : installateurs de **pompes à chaleur, panneaux solaires, poêles à bois, isolation, menuiseries**, **bureaux d'études et auditeurs énergétiques**, **architectes**. Filtres : département, code postal, commune, catégorie de travaux, domaine, organisme qualificateur, SIRET / SIREN, recherche plein texte.

**Une ligne par entreprise** avec toutes ses qualifications, ses organismes et la **prochaine date d'expiration** (le fichier brut contient une ligne par qualification).

**Exemples d'usage** : prospection d'installateurs pour fabricants et distributeurs, constitution d'un réseau de partenaires, vérification RGE d'un artisan avant un dossier MaPrimeRénov' ou CEE, suivi des qualifications qui expirent.

**Exemple d'entrée** : `{"search": "pompe à chaleur", "departments": ["69"], "workCategories": ["renewables"], "maxResults": 200}`

**Tarif** : **2 $ pour 1 000 entreprises**, paiement au résultat, sans abonnement. Le paramètre `maxResults` plafonne le coût.

**Mode d'emploi** : cliquez sur *Try for free*, réglez les filtres, lancez avec *Start*, puis exportez en JSON, CSV ou Excel. Avec *Schedules*, l'Actor tourne tout seul et les résultats peuvent partir vers Google Sheets, Slack, e-mail, Zapier, Make ou n8n.

Source : « Liste des entreprises RGE », ADEME, Licence Ouverte (Etalab). Téléphones et e-mails non collectés (données personnelles des entrepreneurs individuels). Actor indépendant, non affilié à l'ADEME ni à France Rénov'.

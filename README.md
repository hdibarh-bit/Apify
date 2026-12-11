# Apify Actors — portefeuille Hamid

Un dossier par Actor. Chaque dossier est un Actor Apify autonome (SDK Apify JS, Node 22), construit par Apify directement depuis ce dépôt (source Git : `https://github.com/hdibarh-bit/Apify#main:<dossier>`).

| Dossier | Actor | Source | Licence source |
|---|---|---|---|
| `france-company-search` | France Company Search | API Recherche d'entreprises (SIRENE) | Licence Ouverte 2.0 |
| `boamp-france-tenders` | BOAMP French Public Tenders | Open data BOAMP (DILA) | Licence Ouverte 2.0 |
| `bodacc-company-announcements` | BODACC Company Announcements | Open data BODACC (DILA) | Licence Ouverte 2.0 |
| `ted-eu-tenders` | EU Public Tenders (TED) Search | API officielle TED v3 (Office des publications UE) | Décision 2011/833/UE (réutilisation libre, source citée) |
| `uk-government-tenders` | UK Government Tenders | API OCDS Contracts Finder + Find a Tender (Cabinet Office) | Open Government Licence v3.0 |
| `us-federal-contract-awards` | US Federal Contract Awards (USAspending) | API officielle USAspending.gov (Trésor US) | Domaine public (données fédérales US) |
| `australia-government-contracts` | Australian Government Contracts (AusTender) | API OCDS AusTender (Department of Finance) | CC BY 3.0 AU |

Règles : données non personnelles uniquement, aucun contournement (login, paywall, CAPTCHA), aucun secret dans ce dépôt. Monétisation pay-per-event : un événement par résultat (`apify-default-dataset-item` pour france-company-search, `tender` pour BOAMP, TED et UK, `announcement` pour BODACC, `award` pour USAspending, `contract` pour AusTender), facturé via `Actor.pushData(item, eventName)`.

Test local : `cd <dossier> && npm install && ACTOR_TEST_PAY_PER_EVENT=true npm start` (entrée dans `storage/key_value_stores/default/INPUT.json`).

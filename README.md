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
| `world-bank-procurement-notices` | World Bank Procurement Notices & Contract Awards | API de recherche Banque mondiale (jeu « Procurement Notice ») | CC BY 4.0 |
| `canada-government-tenders` | Canada Government Tenders (CanadaBuys) | Flux open data CanadaBuys (SPAC) | Licence du gouvernement ouvert – Canada |
| `sam-gov-contract-opportunities` | SAM.gov Contract Opportunities | Extrait public quotidien SAM.gov (GSA) sans clé ; API publique avec la clé du client en option | Domaine public (données fédérales US) |
| `france-rge-companies` | France RGE Certified Companies | Liste des entreprises RGE (ADEME) | Licence Ouverte 2.0 |
| `brazil-public-tenders-pncp` | Brazil Public Tenders (PNCP) | API publique de consultation PNCP (gouvernement fédéral brésilien) | Données publiques publiées pour réutilisation (PNCP, loi 14.133/2021) |
| `spain-public-tenders-placsp` | Spain Public Tenders (PLACSP) | Flux open data de la Plataforma de Contratación del Sector Público (ministère des Finances) | Réutilisation commerciale autorisée (Ley 37/2007), source citée |
| `global-government-tenders` | Global Government Tenders (agrégateur) | TED, Find a Tender + Contracts Finder, BOAMP, CanadaBuys, Banque mondiale, PNCP (mêmes API que les Actors ci-dessus) | Licences de chaque source (voir lignes ci-dessus) |

Règles : données non personnelles uniquement, aucun contournement (login, paywall, CAPTCHA), aucun secret dans ce dépôt. Monétisation pay-per-event : un événement par résultat (`apify-default-dataset-item` pour france-company-search, `tender` pour BOAMP, TED et UK, `announcement` pour BODACC, `award` pour USAspending, `contract` pour AusTender, `notice` pour la Banque mondiale, `tender` pour CanadaBuys, `opportunity` pour SAM.gov, `company` pour RGE, `tender` pour PNCP, PLACSP et l'agrégateur global-government-tenders), facturé via `Actor.pushData(item, eventName)`.

Test local : `cd <dossier> && npm install && ACTOR_TEST_PAY_PER_EVENT=true npm start` (entrée dans `storage/key_value_stores/default/INPUT.json`).

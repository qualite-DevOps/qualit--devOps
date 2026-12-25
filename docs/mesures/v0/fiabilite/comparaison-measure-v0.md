# Comparaison V0 — campagne O1 vs feature/oumayma-measure-v0

- Date : 2026-12-25
- Référence mesurée : `v0-baseline` = `df92883b4dcda14fa0e98e04ef31ef2eedebcd87`
- Campagne O1 : branche `feature/oumayma-control-o1-o3`, fichiers dans `docs/mesures/v0/fiabilite/` (`rapport-o1-v0.md`).
- Campagne antérieure : branche `feature/oumayma-measure-v0`, **non fusionnée** dans `develop` (25 commits, 133 fichiers), campagne du 2026-12-06.

## Décision : une seule référence V0

La **référence V0 unique** est la campagne O1 de ce dossier (`rapport-o1-v0.md` et ses fichiers bruts). Les valeurs de `feature/oumayma-measure-v0` sont conservées comme campagne antérieure historique. Elles ne doivent pas être fusionnées dans `develop` ni mélangées avec les valeurs O1. Toute valeur V0 reprise dans le rapport doit citer un fichier du dossier O1.

## 1. Écarts par indicateur

### REL-MAT-02 — démarrages sous Linux

| Élément | O1 (référence) | feature/oumayma-measure-v0 | Écart / cause |
|---|---|---|---|
| Sans patch | 0/10 | 0/10 | Aucun |
| Avec patch | 10/10 | 10/10 | Aucun |
| Critère de succès | `GET /` = 200 **et** connexion MongoDB vérifiée (journal `Successfully connected to Database!` ou `GET /health` = 200) | `GET /` = 200 dans les 10 s | Critère O1 plus strict ; résultat identique |
| Environnement | Node v22.19.0, npm 10.9.3 | Node v22.23.5, npm 10.9.9 | Versions différentes, même comportement observé |
| Preuves | `demarrages-v0-sans-patch-*` / `demarrages-v0-avec-patch-*` | `demarrage-sans-patch-*` / `demarrage-avec-patch-*` | Nommage différent, contenu équivalent |
| Contrôle de reproductibilité | Non refait | Un deuxième passage le 2026-12-06 (`controle-20261206-170412`) donne les mêmes taux | La valeur O1 suffit pour la référence |

### REL-MAT-01 — créer puis relire avec persistance

| Élément | O1 (référence) | feature/oumayma-measure-v0 | Écart / cause |
|---|---|---|---|
| Étapes conformes | 14/14 | 12/12 | O1 ajoute 2 contrôles : identifiant du projet retourné, projet visible par l'encadrant après redémarrage |
| Scénario métier | Inscription ×3 → connexion ×3 → création projet → lecture → redémarrage → lecture | Même scénario | Aucun écart de scénario |
| Persistance vérifiée | Oui (id + titre identiques) | Oui (id + titre identiques) | Aucun |
| Redémarrage serveur | **666 ms** | **421 ms** | Écart de mesure : O1 mesure arrêt + relance avec attente par pas de 50 ms et Node v22.19.0 ; ancienne campagne Node v22.23.5 et autre helper. Un premier passage O1 avait donné 4 945 ms à cause d'un défaut de script (`exitCode` nul pour un processus tué par signal), corrigé avant la valeur 666 ms |
| Scénarios SC-01 à SC-07 | Rejoués le 2026-12-25 : 6/7 réussis, 135/136 étapes, anomalie SC-04 (`totalTasks = 0` sur le tableau de bord) | 6/7 réussis, 135/136 étapes, même anomalie SC-04 | Aucun écart de résultat. SC-04 entre dans le périmètre REL-MAT-01 : **7/8 scénarios valides réussis (87,5 %), 149/150 étapes (99,3 %)**, seuil 100 % non atteint. Aucune correction du code |

### REL-TF-01 — erreurs fonctionnelles

| Élément | O1 (référence) | feature/oumayma-measure-v0 | Écart / cause |
|---|---|---|---|
| Cas conformes | 10/10 | 10/10 | Aucun |
| Réponses 500 évitables | 0 | 0 | Aucun |
| Serveur opérationnel après chaque cas | Oui | Oui | Aucun |
| Liste des 10 cas | Identique (voir §2) | Identique | Aucun |
| Cas informatifs | Non exécutés | JWT expiré (HTTP 500) et JWT malformé, hors comptage, signalés comme relevant de SEC-A1 | O1 ne rejoue pas ces cas informatifs ; ils ne changent pas la métrique REL-TF-01 |

### PERF-1 — k6 (5 endpoints du contrat)

| Élément | O1 (référence) | feature/oumayma-measure-v0 | Écart / cause |
|---|---|---|---|
| Profils exécutés | `load` uniquement | `load` **et** `sequential` | Le contrat n'exige aucun profil (`p95 sur 5 endpoints`). Le profil `sequential` n'est donc pas rejoué en O1 |
| Nombre de runs | 1 | 1 run de référence + 3 runs par profil + 3 runs en réseau de conteneurs | O1 est une seule campagne |
| Requêtes par endpoint (`load`) | 10 937 | 14 930 | Débit plus faible dans O1 (serveur plus lent ou chemin différent) |
| p95 `load` (ms) | `/` 3,31 ; `/meetings` 8,44 ; `/tasks` 9,37 ; `/api/dashboard` 13,49 ; `/api/project/supervisor/all` 9,18 | `/` 2,77 ; `/meetings` 6,02 ; `/tasks` 6,22 ; `/api/dashboard` 8,57 ; `/api/project/supervisor/all` 6,17 | Valeurs proches, mais environnements différents : O1 sous WSL2 (Node v22.19.0, k6 v2.4.0 linux/amd64, serveur WSL), ancienne campagne avec Node v22.23.5 et k6 v2.4.0 windows/amd64 via Docker Desktop |
| p95 `sequential` (ms) | Non mesuré | 2,10 à 6,34 | Profil non exigé par le contrat ; valeur historique seulement |
| Runs réseau conteneur → conteneur | Non mesuré | p95 médiane 31,58 à 37,43 | Autre chemin réseau, campagne distincte |
| Erreurs | 0 sur 54 685 requêtes mesurées | 0 | Aucun |

Cause générale des écarts k6 : profils et nombre de runs différents, versions de Node et chemin réseau différents. Les valeurs absolues ne sont pas comparables entre campagnes ; la référence O1 ne reprend que le run `load` du 2026-12-25 (`k6-v0-20261225-162001-load.json`).

### DORA-LT — Lead Time

| Élément | O1 (référence) | feature/oumayma-measure-v0 | Écart / cause |
|---|---|---|---|
| Source | Clone réel de `inesCherif/pfe-backend-2026` | Fichier texte `docs/mesures/v0/maintenabilite/historique-origine.txt` | O1 utilise l'historique Git complet et calcule réellement premier commit → fusion |
| Nombre de fusions | 23 (19 PR + 4 fusions de branche) | 20 PR annoncées dans le texte, délai « non disponible » | Le clone montre 19 fusions de PR (#1, #2, #4 à #20) ; la PR #3 est absente. L'ancien texte ne permettait pas le calcul |
| Médiane | 0,04 h | Non disponible | O1 apporte la valeur calculée |

## 2. Les 10 cas REL-TF-01 (identiques dans les deux campagnes)

| # | Catégorie | Route | Attendu |
|---:|---|---|---:|
| 1 | Corps invalide (Zod) | `POST /api/auth/signup` | 400 |
| 2 | Corps invalide (Zod) | `POST /api/project` | 400 |
| 3 | Corps invalide (Zod, cohérence des dates) | `POST /api/project` | 400 |
| 4 | Identifiant inexistant | `GET /api/project/64b000000000000000000000` | 404 |
| 5 | Identifiant mal formé | `GET /api/project/pas-un-id` | 400 |
| 6 | JSON incorrect | `POST /api/auth/signin` | 400 |
| 7 | Identifiant mal formé | `GET /tasks/pas-un-id` | 400 |
| 8 | Identifiant inexistant | `GET /tasks/64b000000000000000000000` | 404 |
| 9 | Corps invalide (Zod, statut) | `PATCH /tasks/64b000000000000000000000/status` | 400 |
| 10 | Corps invalide (Mongoose, route sans Zod) | `POST /meetings` avec corps `{}` | 400 |

Cas 10 : le corps vide ne contient pas `title` (ni `agenda`, ni `datePlanned`). Le test vérifie donc bien l'absence de `title`, mais dans un corps entièrement vide, pas dans un cas dédié « sans title, autres champs valides ».

## 3. Actions de consolidation

- Référence V0 unique = campagne O1, documentée dans `rapport-o1-v0.md`.
- `feature/oumayma-measure-v0` reste non fusionnée ; ses fichiers V0 ne doivent pas être fusionnés dans `develop`.
- SC-01 à SC-07 sont rejoués en O1 : 6/7, 135/136 étapes, anomalie SC-04 conservée. SC-04 entre dans REL-MAT-01 : 7/8 scénarios valides (87,5 %), seuil 100 % non atteint.
- Le profil k6 `sequential` n'est pas exigé par le contrat : non rejoué, valeurs de l'ancienne campagne classées historiques.

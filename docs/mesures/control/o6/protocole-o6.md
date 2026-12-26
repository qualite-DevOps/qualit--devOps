# Protocole O6 — Qualité en utilisation (UTI-1 et UTI-2)

**Responsable :** Oumayma Jouini
**Phase :** Control — préparation de la mesure V1
**Référence qualité :** `docs/contrat-qualite.md` §5
**Protocole source :** `docs/qualite-utilisation/protocole.md`

> **Note de traçabilité.** Le fichier `docs/mesures/control/o6/protocole-o6.md` demandé était absent du dépôt le 25/12/2026. Le protocole existant est `docs/qualite-utilisation/protocole.md`. Ce document reprend ses éléments et corrige les écarts des définitions UTI-1 et UTI-2 par rapport au contrat qualité. Il ne contient aucune valeur mesurée.

## 1. Objet

Définir la mesure de deux indicateurs de qualité en utilisation :

- **UTI-1** — Efficacité : taux de réussite des tâches.
- **UTI-2** — Efficience : durée des tâches et nombre de requêtes par scénario.

Les scénarios SC-01 à SC-07, les profils, le déroulement et la fiche de collecte sont dans `docs/qualite-utilisation/protocole.md`.

## 2. Terrain, participants, seuils et conditions

- Terrain : environnement de *staging* de la phase 4.
- Participants : au moins 5, profils étudiant, encadrant universitaire et encadrant en entreprise (`docs/contrat-qualite.md` §5, UTI-5).
- Aucune valeur n'est écrite avant l'exécution réelle. Un scénario non exécutable est noté N/A avec une justification ; ce n'est pas un échec.
- Limite à écrire dans le rapport : les participants utilisent l'API via Swagger UI ou Postman, sans interface finale. Le SUS mesure donc surtout la documentation et les messages d'erreur.

**Rappel des seuils et conditions du contrat (`docs/contrat-qualite.md` §5) :**

| Indicateur | Seuil ou condition V1 | Statut |
|---|---|---|
| UTI-1 | ≥ 90 % | proposé † Oumayma |
| UTI-2 | ≤ valeur V0 | proposé † Oumayma |
| UTI-3 | **SUS ≥ 68** ; clarté des messages d'erreur **≥ 4/5** | proposé † Oumayma |
| UTI-4 | 0 accès non autorisé, 0 perte de données | proposé † Oumayma |
| UTI-5 | **≥ 5 participants**, les 3 profils représentés (condition d'interprétation, non bloquante) | proposé † Oumayma |

Valeurs V0 de UTI-1 à UTI-5 : **à mesurer** (aucune session réalisée). Le questionnaire SUS de 10 affirmations et le calcul du score sont décrits dans `docs/qualite-utilisation/protocole.md` §6.3.

## 3. Absence d'interface utilisateur et suivi des scénarios

Le dépôt contient une API REST. Il n'y a **pas d'interface utilisateur** : pas de dossier `public/`, `views/`, `front/` ni `templates/`, et aucune route ne rend de page HTML.

Deux outils permettent de suivre les scénarios :

1. **Swagger UI (outil principal).** L'application expose la documentation sur `http://localhost:5000/api-docs` et le schéma JSON sur `/api-docs.json` (`swagger.js` lignes 98 à 108, appel dans `app.js` ligne 44). Les routes annotées `@swagger` sont dans `routes/` : `auth.js`, `dashboard.js`, `meetingRoutes.js`, `project.js`, `reports.routes.js`, `sprint.js`, `task.js`, `userStory.js`, `validations.js`. Le schéma de sécurité `bearerAuth` est défini dans `swagger.js`. Un participant se connecte avec `POST /api/auth/signin`, copie le jeton JWT, clique sur **Authorize** puis saisit `Bearer <jeton>`. Il peut ensuite exécuter les opérations de chaque scénario.
2. **Postman (outil secondaire).** La collection `tests/api/fiabilite.postman_collection.json` existe. Elle contient 5 requêtes GET de fiabilité (sans JWT, JWT malformé, JWT étudiant valide, tableau de bord entreprise, projets superviseur). Elle ne couvre pas SC-01 à SC-07. Pour les scénarios, un participant peut créer ses propres requêtes Postman à partir des routes Swagger et placer le jeton JWT dans l'en-tête `Authorization: Bearer <jeton>`.

## 4. UTI-1 — Efficacité

**Définition corrigée, alignée sur `docs/contrat-qualite.md` §5 :**

- Métrique : taux de réussite des tâches **sans assistance directe**.
- Formule : taux (%) = (tâches réussies / tâches tentées) × 100.
- Une tâche est réussie si le participant atteint le résultat attendu **sans aide directe**.
- Une tâche avec aide directe n'est **pas** comptée comme réussie.
- Une tâche notée N/A (scénario non exécutable, justification obligatoire) est **exclue** du numérateur et du dénominateur.
- Résultats ventilés par scénario et par profil.
- Seuil V1 : **≥ 90 %** (proposé † Oumayma, à confirmer au titre de D2).
- Valeur V0 : **à mesurer** (aucune session réalisée).

**Écart corrigé.** Le protocole source (§6.1) définit la formule et la notion de réussite sans assistance directe, mais ne fixe pas le seuil de 90 %. Ce seuil est ajouté ici depuis le contrat §5.

## 5. UTI-2 — Efficience

**Définition corrigée, alignée sur `docs/contrat-qualite.md` §5 :**

- Métrique 1 : durée moyenne des tâches **réussies**, en secondes.
- Formule : durée moyenne (s) = somme des durées des tâches réussies / nombre de tâches réussies.
- Les tâches échouées ou N/A ne sont **pas** intégrées à la moyenne.
- Métrique 2 : **nombre de requêtes par scénario**.
- Seuil V1 : **≤ valeur V0** (aucune dégradation). La valeur V0 est **à mesurer** : aucune session réelle n'a été réalisée (`docs/contrat-qualite.md` §5).
- Limite d'interprétation : les durées et nombres de requêtes obtenus par script sont des mesures techniques, pas des temps d'exécution de tâches par des participants (`docs/fiabilite/plan-tests.md` §4.1).

**Écarts corrigés.**

| Point | Protocole source (§6.2) | Contrat qualité §5 | Définition O6 |
|---|---|---|---|
| Base de la moyenne | « tâches réalisées » (le texte parle ensuite de « durées réussies ») | « tâches réussies » | tâches réussies uniquement |
| Nombre de requêtes par scénario | absent | présent | ajouté comme seconde métrique |
| Seuil | absent | « ≤ valeur V0 » | ajouté ; V0 à mesurer |

**Règle de comptage des requêtes par scénario.**

- L'animateur compte chaque requête HTTP envoyée pendant le scénario, y compris les requêtes en erreur.
- La requête de connexion (`POST /api/auth/signin`) **est comptée**.
- La même règle s'applique à tous les participants.
- Le nombre de requêtes est noté pour chaque scénario exécuté, dans la fiche de collecte.

La valeur V0 de UTI-2 reste **à mesurer** : l'équipe doit décider de la référence V0 avant de conclure sur le seuil « ≤ valeur V0 ».

## 6. Preuves attendues

- Fiches de collecte remplies (identifiant anonyme, profil, scénario, résultat, durée, assistance, difficultés, anomalies, satisfaction).
- Aucune donnée personnelle, aucun jeton ni mot de passe dans les preuves.
- Les sorties provisoires restent hors de `docs/mesures/v1/`. Les résultats V1 définitifs ne seront archivés dans `docs/mesures/v1/` qu'après la mesure réelle sur le tag `v1-final`.

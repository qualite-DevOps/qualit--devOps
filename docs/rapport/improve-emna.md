# Contribution IMPROVE — Emna (Sécurité / DevSecOps)

> **Phase DMAIC :** IMPROVE
> **Responsable :** Emna Jouini
> **Référence du plan :** `docs/analyse/plan-action.csv` (actions P01, P07, P08, P09, P17, P18)
> **Date de rédaction :** 25/12/2026
> **Statut :** contribution documentaire ; aucune valeur V1 mesurée

## 1. Périmètre

Ce document couvre les actions de sécurité dont Emna est responsable dans le plan
d'action. Il décrit l'état vérifiable dans le dépôt sur `origin/develop` (`5d32a89`, merge PR #54 du 25/12/2026 ; dernier commit local `02cec1c` non fusionné)
et les preuves V1 encore manquantes. Aucune mesure n'est inventée.

## 2. Actions et statut

| Action | Cible V1 | État vérifié dans le dépôt | Mesure V1 | Statut | Où récupérer la preuve manquante |
|---|---|---|---|---|---|
| P01 — Contrôle d'accès et rôles | SEC-A1, SEC-C1, SEC-I1 = 100 % ; SEC-A2 = 0 | Commits `c4f1965` et `7f50c39` dans l'historique ; `validations/userValidation.js` n'accepte que `student` ; `controllers/auth.js` force `role: "student"` ; `utils/accessControl.js` et tests d'autorisation présents | non disponible | **incomplète** | Exécuter les tests d'autorisation sur le tag `v1-final` et archiver un résultat par route dans `docs/mesures/v1/securite/`. |
| P07 — Dépendances vulnérables | SEC-RS1 = 0 `high` + `critical` | Commit `bddaeee` présent (`mongoose` mis à jour, override `glob`) | non disponible | **incomplète** | Exécuter `npm audit --omit=dev --json` sur le tag V1 et archiver la sortie dans `docs/mesures/v1/securite/`. |
| P08 — Secrets et hygiène du dépôt | SEC-C4 = 0 ou faux positif justifié ; SEC-C5 = 0 | Job `secrets` dans `.github/workflows/ci.yml` (Gitleaks 8.30.1) ; commits `579934c`, `4191dd4`, `334fefd` présents ; `.gitleaksignore` et baseline présents ; `git ls-files storage` renvoie 1 fichier (`storage/uploads/.gitkeep`) | non disponible | **incomplète** | GitHub Actions → workflow `CI` → job `secrets` sur le commit V1 : archiver URL, numéro, date et journal. Pour SEC-C5, retirer ou justifier `.gitkeep` selon la règle du contrat. |
| P09 — Security Hotspots | SEC-A6 = 100 % (note A) | 3 hotspots, 0 % examinés (V0) ; aucun nouvel export dans le dépôt | non disponible | **incomplète** ; **validation humaine nécessaire** pour statuer chaque hotspot | Exporter les 3 hotspots depuis SonarQube (projet CI `pfe-tracker-backend`), remplir le tableau de `docs/securite/resultats-sec-a1-c1-i1-hotspots.md` §2 et archiver l'export dans `docs/mesures/v1/securite/`. |
| P17 — En-têtes HTTP de sécurité | SEC-RS3 = 0 ou exception justifiée | Commit `80d49da` présent ; `app.js` utilise `helmet` avec CSP et ajoute `Permissions-Policy` ; `tests/integration/securityHeaders.test.js` présent | non disponible | **incomplète** | Exécuter le scan ZAP baseline sur le tag V1 et archiver le rapport dans `docs/mesures/v1/securite/`. |
| P18 — Traçabilité de sécurité | SEC-R1 = 100 % | Commit `80d49da` présent ; `utils/securityLogger.js` et `requestIdMiddleware` présents ; `logRequestEvent` appelé dans `controllers/auth.js`, `middlewares/auth.js` et `middlewares/errorHandler.js` ; tests `securityLogger.test.js` et `securityLogging.test.js` présents | non disponible | **incomplète** | Dérouler les événements de sécurité listés au contrat sur le tag V1, vérifier les journaux produits et archiver la preuve dans `docs/mesures/v1/securite/`. |

Action liée (responsable Oumayma) : P02 — erreurs JWT. Le code vérifié dans
`middlewares/errorHandler.js` convertit les erreurs JWT en HTTP 401 ; le taux SEC-A1 par
route reste à mesurer.

## 3. Comparaison avant / après (constats vérifiés, non mesurés)

| Élément | Avant (V0 ou estimation) | État vérifié sur `develop` | Cible V1 |
|---|---|---|---|
| SEC-A2 — rôle à l'inscription | 2 rôles d'encadrant acceptés (estimation) | Inscription limitée au rôle `student` | 0 |
| SEC-A1 — erreurs JWT | JWT malformé → HTTP 500 | Erreurs JWT converties en 401 | 100 % par route |
| SEC-C1 / SEC-I1 — cloisonnement | non mesuré | `utils/accessControl.js` utilisé par les contrôleurs concernés | 100 % |
| SEC-A5 — mot de passe | 6 | Minimum toujours 6 | ≥ 8 |
| SEC-A3 — tentatives de connexion | illimité (estimation) | Aucune limitation ni réponse 429 trouvée | ≤ 10, puis 429 |
| SEC-A4 — secret JWT | non (estimation) | Aucun contrôle de `JWT_SECRET` au démarrage | oui |
| SEC-C4 — secrets | 82 détections historiques ; 0 sur `df92883` | Job CI `secrets` et exceptions présents ; run à archiver | 0 ou faux positif justifié |
| SEC-C5 — fichiers `storage` suivis | 10 PDF | 1 fichier : `storage/uploads/.gitkeep` | 0 |
| SEC-A6 — hotspots | 3 hotspots, 0 % examinés | Inchangé | 100 % |
| SEC-R1 — journalisation | 0 % (estimation) | Journalisation structurée présente | 100 % |
| SEC-RS1 — dépendances | 9 `high` + `critical`, 1 modérée | Commit P07 présent ; audit non refait | 0 |
| SEC-RS3 — en-têtes HTTP | 6 WARN, 0 FAIL | `helmet` + `Permissions-Policy` présents ; ZAP non refait | 0 ou exception justifiée |

Le détail par métrique figure dans `docs/mesures/v1/securite/rapport-securite-v1.md` §4.
Le tableau de suivi et les modalités de suivi après V1 figurent dans
`docs/rapport/control-emna.md` §3 et §4 ; la section prête pour le rapport
collectif est dans `docs/rapport/control-securite-emna.md`.

## 4. Limites

- Le tag `v1-final` n'existe pas ; aucune sortie brute V1 de sécurité n'est archivée.
- Les constats de code ne remplacent pas les mesures outillées.
- Le plan d'action et les seuils marqués † du contrat restent à valider par les trois membres.
- Aucun scénario UTI-4 réel n'est disponible (`docs/mesures/v1/securite/fiche-uti-4.md`).

## 5. Actions restantes

1. Confirmer le commit V1 et créer le tag `v1-final`.
2. Archiver les sorties brutes V1 (`npm audit`, Gitleaks, Semgrep, ZAP, SonarQube, tests d'autorisation).
3. Archiver le run CI du job `secrets` et le run CD (Trivy, smoke test, artefact `logs-staging-<tag>`).
4. Exporter et statuer les 3 hotspots SonarQube.
5. Corriger les écarts de code restants : SEC-A5 (minimum 8), SEC-A3 (limitation des tentatives), SEC-A4 (contrôle de `JWT_SECRET`), SEC-C5 (`.gitkeep`).
6. Réaliser les scénarios UTI-4 et calculer DF/CFR à partir des runs CD.

Sans ces éléments, la partie sécurité de la phase IMPROVE reste **incomplète**.

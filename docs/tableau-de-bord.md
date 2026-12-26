## Maintenabilité et DORA — Bilan V1 (M7)

| Métrique | V0 | V1 (`v1-final`) | Cible | Verdict | Explication | Preuve |
| --- | --- | --- | --- | --- | --- | --- |
| CCN maximale | 19 | 12 | ≤ 15 | **OK** | Les fonctions les plus complexes ont été découpées pour repasser nettement sous le seuil bloquant de 15 (`ccn>15=0`). | `docs/mesures/v1/maintenabilite/mesures-v1/synthese.txt` |
| Fonctions > 50 NLOC | à relire dans `lizard.csv` V0 | 3 / 153 (98,04 % ≤ 50 NLOC) | ≥ 90 % à ≤ 50 NLOC | **OK** | Seules 3 fonctions sur 153 dépassent 50 lignes de code non commentées, dépassant largement la cible des 90 %. | `docs/mesures/v1/maintenabilite/mesures-v1/synthese.txt` |
| Longueur maximale | 352 lignes | 68 lignes | à rapporter | **Info** | L'extraction des gabarits et le découpage des contrôleurs ont réduit la fonction la plus longue de 352 à 68 lignes (`len>50=5`). | `docs/mesures/v1/maintenabilite/mesures-v1/synthese.txt` |
| Duplication JS (jscpd) | 1,64 % | 1,27 % *(à confirmer dans le rapport jscpd)* | ≤ 3 % | **OK** | La mutualisation des validateurs et middlewares maintient la duplication bien sous le seuil de 3 %. | `docs/mesures/v1/maintenabilite/mesures-v1/jscpd-report.json` |
| MOD-4 | 4 | 1 *(provisoire, à confirmer)* | 1 | **OK** | Les modules ont été réorganisés pour atteindre l'objectif structurel. | `docs/mesures/v1/maintenabilite/mesures-v1/synthese.txt` |
| Cycles | 0 | 0 | 0 | **OK** | Aucune dépendance circulaire n'a été introduite entre V0 et V1 (50 modules analysés). | `docs/mesures/v1/maintenabilite/mesures-v1/synthese.txt` |
| Fan-out moyen / max | 1,91 / 11 | 2,12 / 13 (`app.js`) | à rapporter | **Info** | Le couplage sortant évolue légèrement suite à l'extraction des helpers partagés et au routage centralisé dans `app.js`. | `docs/mesures/v1/maintenabilite/mesures-v1/synthese.txt` |
| Fan-in max | 11 | 12 (`utils/appError.js`) | à rapporter | **Info** | Le fan-in max augmente légèrement avec la réutilisation généralisée du gestionnaire d'erreurs `utils/appError.js`. | `docs/mesures/v1/maintenabilite/mesures-v1/synthese.txt` |
| Classes / DIT | 1 / 1 (sans `Object`) | 1 classe / DIT 1 | à rapporter | **Info** | **Convention retenue : sans `Object`** (DIT = 1, aligné sur l'analyse V0 ; équivaut à 2 en incluant `Object` comme dans le contrat). | `docs/mesures/v1/maintenabilite/mesures-v1/synthese.txt` |
| Dette technique | 201 min, note A | 0 min (`sqale_index=0`, ratio 0.0 %), note A (`sqale_rating=1.0`) | ≤ 100 min, note A | **OK** | La dette technique SonarQube a été réduite à 0 minute sur `v1-final` avec la note A. | `docs/mesures/v1/maintenabilite/mesures-v1/sonar/sonar-mesures.json` |
| Smells | 67 | 0 (0 bloquant, 0 critique, 0 bug, 0 vulnérabilité) | < 67, 0 bloquant/critique | **OK** | Aucun code smell ni violation bloquante/critique n'est relevé par SonarQube sur `v1-final`. | `docs/mesures/v1/maintenabilite/mesures-v1/sonar/sonar-mesures.json` |
| Complexité cognitive | absente | 0 fonction > 15 (`total=0`, `effortTotal=0`) | aucune fonction > 15 | **OK** | Aucune issue de complexité cognitive supérieure à 15 n'est remontée par SonarQube. | `docs/mesures/v1/maintenabilite/mesures-v1/sonar/sonar-cognitive.json` |
| MTTR | N/A | N/A : aucun incident daté | N/A justifié | **N/A** | Aucun incident bloquant réel n'a été enregistré en staging (le run CD `51920755452` sur `main` est `success`). | `docs/dora/journal.md` |

*Écart méthodologique V0 vs V1 :* le script `scripts/mesures/m5-maintenabilite.sh` exclut `docs`, `tests`, `scripts` et `infra`, qui étaient absents de la base V0.

## Sécurité — Bilan V1 (Emna, 20 métriques SEC)

Section séparée ajoutée par Emna : seules les 20 lignes des métriques de sécurité du contrat (`docs/contrat-qualite.md` §4.1) figurent ici. Le bilan maintenabilité/DORA de Mahran ci-dessus est inchangé. Les lignes DORA-DF, DORA-CFR et UTI-4 restent dans `docs/rapport/control-emna.md` et `docs/rapport/control-securite-emna.md`.

Le tag `v1-final` existe (commit `1c0ce8a9d4716ba4feb5d8a1f41f679e1e9bd557`) et les jobs CI `secrets`, `audit-dependances` et `analyse-securite-statique` sont configurés sur ce tag. Aucun run daté et archivé dans `docs/mesures/v1/securite/` ne porte sur `v1-final` : les valeurs V1 restent « non disponible ». Aucune valeur absente n'est convertie en zéro.

| Métrique | V0 | V1 (`v1-final`) | Cible | Verdict | Explication | Preuve |
| --- | --- | --- | --- | --- | --- | --- |
| SEC-C1 Lectures cloisonnées (%) | non disponible (estimation revue < 50 %) | non disponible | 100 % | non validée | Code et tests présents ; taux par route non calculé | `docs/securite/resultats-sec-a1-c1-i1-hotspots.md` |
| SEC-C2 Alertes ZAP Application Error Disclosure | non disponible | non disponible | 0 | non validée | Aucun scan API authentifié archivé | `docs/mesures/v1/securite/rapport-securite-v1.md` |
| SEC-C3 Réponses 500 avec message interne (%) | non disponible | non disponible | 0 % | non validée | Aucun relevé de réponses 500 archivé | `docs/mesures/v1/securite/rapport-securite-v1.md` |
| SEC-C4 Secrets Gitleaks (historique) | 0 sur `df92883` ; 82 détections historiques | non disponible | 0 ou faux positif justifié | non validée | Job CI `secrets` configuré sur `v1-final` ; run non archivé | `docs/mesures/v0/securite/gitleaks-v0.json` ; `.github/workflows/ci.yml` |
| SEC-C5 Fichiers storage suivis par Git | 10 | non disponible | 0 (proposé † Emna) | non validée | 1 fichier suivi (`storage/uploads/.gitkeep`) ; mesure V1 absente | `docs/contrat-qualite.md` §4.1 |
| SEC-I1 Écritures cloisonnées (%) | non disponible (estimation revue : cloisonnement incomplet) | non disponible | 100 % | non validée | Code et tests présents ; taux par route non calculé | `docs/securite/resultats-sec-a1-c1-i1-hotspots.md` |
| SEC-I2 Champs protégés modifiables | non disponible (estimation revue ≥ 7) | non disponible | 0 | non validée | Tag `v1-final` présent ; campagne V1 non exécutée | `docs/mesures/v1/securite/rapport-securite-v1.md` |
| SEC-I3 Champs injectables (HTML) | non disponible (estimation revue ≥ 6 champs) | non disponible | 0 | non validée | Tag `v1-final` présent ; campagne V1 non exécutée | `docs/mesures/v1/securite/rapport-securite-v1.md` |
| SEC-A1 Rejet 401 des requêtes non authentifiées | non disponible ; observation : JWT malformé → 500 | non disponible | 100 %, 0 réponse 2xx, 0 réponse 500 | non validée | Erreurs JWT converties en 401 ; taux par route non mesuré | `docs/securite/resultats-sec-a1-c1-i1-hotspots.md` |
| SEC-A2 Rôles d'encadrant via signup | 2 (estimation revue) | non disponible | 0 | non validée | Inscription limitée à `student` ; V1 à mesurer | `docs/contrat-qualite.md` §4.1 |
| SEC-A3 Échecs de connexion avant 429 | illimité (estimation revue) | non disponible | ≤ 10, puis 429 | non validée | Aucune limitation 429 trouvée | `docs/contrat-qualite.md` §4.1 |
| SEC-A4 Démarrage refusé sans JWT_SECRET valide | non (estimation revue) | non disponible | oui | non validée | Aucun contrôle de `JWT_SECRET` trouvé | `docs/contrat-qualite.md` §4.1 |
| SEC-A5 Longueur minimale du mot de passe | 6 | non disponible | ≥ 8 | non validée | `.min(6)` toujours présent | `docs/contrat-qualite.md` §4.1 |
| SEC-A6 Hotspots Sonar examinés (%) | 0 % (3 hotspots, note E) | non disponible | 100 % (note A) (proposé † Emna) | non validée | Export détaillé des hotspots absent | `docs/mesures/v0/securite/sonar-summary-v0.json` |
| SEC-R1 Événements de sécurité journalisés (%) | 0 % (estimation revue) | non disponible | 100 % | non validée | Journalisation présente ; taux non mesuré | `docs/contrat-qualite.md` §4.1 |
| SEC-R2 Champs de traçabilité modifiables | non disponible (estimation revue ≥ 3) | non disponible | 0 | non validée | Tag `v1-final` présent ; campagne V1 non exécutée | `docs/mesures/v1/securite/rapport-securite-v1.md` |
| SEC-RS1 Vulnérabilités high+critical production | 9 (2 critiques, 7 hautes) + 1 modérée | non disponible | 0 | non validée | Job CI `audit-dependances` configuré sur `v1-final` ; run non archivé | `docs/mesures/v0/securite/npm-audit-v0.json` ; `.github/workflows/ci.yml` |
| SEC-RS2 Alertes Semgrep WARNING ou plus | 0 avec `p/security-audit` seul ; union non mesurée | non disponible | 0 ou faux positif justifié | non validée | Job CI `analyse-securite-statique` configuré sur `v1-final` ; run non archivé ; union non mesurée | `docs/mesures/v0/securite/semgrep-v0.json` ; `.github/workflows/ci.yml` |
| SEC-RS3 Avertissements ZAP baseline | 6 WARN, 0 FAIL | non disponible | 0 ou exception justifiée | non validée | `helmet` et `Permissions-Policy` présents ; ZAP à relancer | `docs/mesures/v0/securite/zap-baseline-v0.json` |
| SEC-RS4 Fichiers non conformes acceptés | non disponible (estimation revue ≥ 2) | non disponible | 0 | non validée | Tests Multer présents ; taux non archivé | `docs/mesures/v1/securite/rapport-securite-v1.md` |

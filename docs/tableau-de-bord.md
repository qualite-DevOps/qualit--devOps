Métrique / Indicateur |	V0 (avant)	|  V1 (P10)   |  Gain / Écart | Preuve
Taille image Docker (DISK USAGE)  | 1.88 GB (pfe-naive) | 305 MB (pfe-optimise)   | -83.8 %  | docker images pfe-naive / pfe-optimise
Taille image Docker (CONTENT SIZE) | 455 MB (pfe-naive) | 71.8 MB (pfe-optimise)  | -84.2 %	 | docker images pfe-naive / pfe-optimise
Temps de redémarrage stack (down → up -d)  | N/A (exécution locale + Atlas) | ~11.5 s (mongo healthy + app up) | Persistance mongo-data validée	 | docker compose up -d + POST /api/auth/signin
SEC-C1 Lectures cloisonnées (%)  | non disponible | non disponible   | attente V1 ; code : utils/accessControl.js et tests présents | docs/securite/resultats-sec-a1-c1-i1-hotspots.md
SEC-C2 Alertes ZAP Application Error Disclosure  | non disponible | non disponible   | attend v1-final | docs/mesures/v1/securite/rapport-securite-v1.md
SEC-C3 Réponses 500 avec message interne (%)  | non disponible | non disponible   | attend v1-final | docs/mesures/v1/securite/rapport-securite-v1.md
SEC-C4 Secrets Gitleaks (historique)  | 0 sur df92883 ; 82 détections historiques | non disponible   | attente V1 ; code : job CI secrets présent, run à archiver | docs/mesures/v0/securite/gitleaks-v0.json
SEC-C5 Fichiers storage suivis par Git  | 10 | non disponible   | attente V1 ; code : 1 fichier suivi (storage/uploads/.gitkeep) | docs/contrat-qualite.md §4.1
SEC-I1 Écritures cloisonnées (%)  | non disponible | non disponible   | attente V1 ; code : utils/accessControl.js et tests présents | docs/securite/resultats-sec-a1-c1-i1-hotspots.md
SEC-I2 Champs protégés modifiables  | non disponible | non disponible   | attend v1-final | docs/mesures/v1/securite/rapport-securite-v1.md
SEC-I3 Champs injectables (HTML)  | non disponible | non disponible   | attend v1-final | docs/mesures/v1/securite/rapport-securite-v1.md
SEC-A1 Rejet 401 des requêtes non authentifiées  | non disponible | non disponible   | attente V1 ; code : erreurs JWT en 401 | docs/securite/resultats-sec-a1-c1-i1-hotspots.md
SEC-A2 Rôles d'encadrant via signup  | 2 (estimation revue, non mesuré) | non disponible   | attente V1 ; code : signup limité au rôle student | docs/contrat-qualite.md §4.1
SEC-A3 Échecs de connexion avant 429  | illimité (estimation revue, non mesuré) | non disponible   | attente V1 ; code : aucune limitation 429 trouvée | docs/contrat-qualite.md §4.1
SEC-A4 Démarrage refusé sans JWT_SECRET valide  | non (estimation revue, non mesuré) | non disponible   | attente V1 ; code : aucun contrôle de JWT_SECRET trouvé | docs/contrat-qualite.md §4.1
SEC-A5 Longueur minimale du mot de passe  | 6 | non disponible   | attente V1 ; code : minimum toujours 6 | docs/contrat-qualite.md §4.1
SEC-A6 Hotspots Sonar examinés (%)  | 0 % (3 hotspots, note E) | non disponible   | attend v1-final | docs/mesures/v0/securite/sonar-summary-v0.json
SEC-R1 Événements de sécurité journalisés (%)  | 0 % (estimation revue, non mesuré) | non disponible   | attente V1 ; code : journalisation présente (utils/securityLogger.js) | docs/contrat-qualite.md §4.1
SEC-R2 Champs de traçabilité modifiables  | non disponible | non disponible   | attend v1-final | docs/mesures/v1/securite/rapport-securite-v1.md
SEC-RS1 Vulnérabilités high+critical production  | 9 (2 critiques, 7 hautes) + 1 modérée | non disponible   | attente V1 ; code : commit P07 bddaeee présent, audit à refaire | docs/mesures/v0/securite/npm-audit-v0.json
SEC-RS2 Alertes Semgrep WARNING ou plus  | 0 (p/security-audit seul) ; union non mesurée | non disponible   | attente V1 ; code : job Semgrep absent des workflows | docs/mesures/v0/securite/semgrep-v0.json
SEC-RS3 Avertissements ZAP baseline  | 6 WARN, 0 FAIL | non disponible   | attente V1 ; code : helmet + Permissions-Policy présents | docs/mesures/v0/securite/zap-baseline-v0.json
SEC-RS4 Fichiers non conformes acceptés  | non disponible | non disponible   | attend v1-final | docs/mesures/v1/securite/rapport-securite-v1.md
DORA-DF Fréquence de déploiement  | non mesurable (aucun déploiement tracé) | non disponible   | PDF p.3 : E3 registre des déploiements, E5 calcul DF/CFR ; aucun registre versionné ; outil CD présent (.github/workflows/cd.yml) | docs/mesures/v1/dora/rapport-dora-v1.md ; docs/mesures/v0/dora/deployment-frequency-v0.json
DORA-CFR Taux de déploiements problématiques  | non mesurable (aucun déploiement tracé) | non disponible   | PDF p.3 : E3 registre des déploiements, E5 calcul DF/CFR ; aucun registre versionné ; outil CD présent (.github/workflows/cd.yml) | docs/mesures/v1/dora/rapport-dora-v1.md ; docs/mesures/v0/dora/change-failure-rate-v0.json
UTI-4 Accès non autorisés et pertes de données  | non disponible | non disponible   | attend collecte réelle | docs/mesures/v1/securite/fiche-uti-4.md

## Lignes d'Oumayma — Fiabilité, Lead Time et utilisabilité

Format : Métrique / Indicateur | V0 | V1 | Cible | Preuve

REL-MAT-01 Scénarios API valides (inclut persistance) | 7/8 scénarios valides (87,5 %) ; 149/150 étapes (99,3 %) ; SC-04 en anomalie | à mesurer | 100 % | docs/mesures/v0/fiabilite/rapport-o1-v0.md ; docs/mesures/v0/fiabilite/scenarios-v0-resume.md ; docs/contrat-qualite.md §4.2
REL-MAT-02 Démarrages réussis sous Linux | 0/10 sans patch (0 %) ; 10/10 avec patch (100 %) | à mesurer | 100 % | docs/mesures/v0/fiabilite/rapport-o1-v0.md ; docs/mesures/v0/fiabilite/demarrages-v0-sans-patch-resume.md ; docs/mesures/v0/fiabilite/demarrages-v0-avec-patch-resume.md
REL-SQ-01 Bugs SonarQube et note de fiabilité | 0 bug, note A | à mesurer | 0 bug, note A (non-régression) | docs/mesures/v0/fiabilite/rel-sq-01-sonar-v0.md ; docs/mesures/v0/securite/sonar-summary-v0.json
REL-AV-01 Disponibilité observée (/health) | non mesurable (pas de /health en V0) | à mesurer | 100 % | docs/contrat-qualite.md §4.2 ; docs/fiabilite/plan-tests.md (M4)
REL-TF-01 Gestion des erreurs fonctionnelles | 10/10 cas (100 %) ; 0 réponse 500 évitable | à mesurer | 100 %, 0 réponse 500 évitable | docs/mesures/v0/fiabilite/rel-tf-01-v0-resume.md ; docs/mesures/v0/fiabilite/rel-tf-01-v0-resultats.json ; docs/contrat-qualite.md §4.2
REL-RC-01 Temps de reprise après arrêt du conteneur | N/A (aucun mécanisme de reprise en V0) | à mesurer | ≤ 60 s si `restart` Compose présent, sinon N/A justifiée | docs/contrat-qualite.md §4.2 ; docs/fiabilite/plan-tests.md (M5)
PERF-1 Latence p95 sur 5 endpoints (k6, profil load) | p95 de 3,31 ms à 13,49 ms selon l'endpoint | à mesurer | ≤ 120 % de la valeur V0 (non bloquant) | docs/mesures/v0/fiabilite/rapport-o1-v0.md ; docs/mesures/v0/fiabilite/k6-v0-20261225-162001-load.json ; docs/mesures/v0/fiabilite/k6-v0-20261225-162001-load-environnement.txt
DORA-LT Lead Time commit → fusion | médiane 0,04 h ; moyenne 60,23 h ; maximum 928,08 h sur 23 fusions du dépôt d'origine (information, faible volume) | à mesurer (tag v1-final absent ; sorties O5 provisoires hors docs/mesures/v1/) | médiane ≤ 24 h ; durée du pipeline ≤ 15 min | docs/mesures/v0/fiabilite/rapport-o1-v0.md §7 ; docs/mesures/v0/fiabilite/lead-time-origine-resultats.json ; docs/contrat-qualite.md §7
DORA-LT Lead Time commit → staging (cd.yml) | non mesurable (aucun staging en V0 : ni CI ni CD, aucun déploiement tracé) | à mesurer (tag v1-final absent ; sorties O5 provisoires hors docs/mesures/v1/) | médiane ≤ 24 h ; durée du pipeline ≤ 15 min | docs/contrat-qualite.md §1, §7 ; docs/mesures/v0/dora/rapport-dora-v0.md ; script scripts/mesures/o5-lead-time.py
UTI-1 Taux de réussite des tâches sans assistance directe | à mesurer (aucune session réalisée) | à mesurer | ≥ 90 % | docs/contrat-qualite.md §5 ; docs/mesures/control/o6/protocole-o6.md
UTI-2 Durée moyenne des tâches réussies et nombre de requêtes par scénario | à mesurer (aucune session réalisée ; V0 à décider par l'équipe) | à mesurer | ≤ valeur V0 | docs/contrat-qualite.md §5 ; docs/mesures/control/o6/protocole-o6.md
UTI-3 Score SUS et clarté des messages d'erreur | à mesurer (aucune session réalisée) | à mesurer | SUS ≥ 68 ; clarté des erreurs ≥ 4/5 | docs/contrat-qualite.md §5 ; docs/qualite-utilisation/protocole.md §6.3
UTI-5 Couverture du contexte (profils, scénarios) | à mesurer (aucune session réalisée) | à mesurer | ≥ 5 participants, les 3 profils représentés (non bloquant) | docs/contrat-qualite.md §5 ; docs/mesures/control/o6/protocole-o6.md

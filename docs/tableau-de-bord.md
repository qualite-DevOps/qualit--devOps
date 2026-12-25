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

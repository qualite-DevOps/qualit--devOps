# Contribution CONTROL — Emna (Sécurité / DevSecOps)

> **Phase DMAIC :** CONTROL
> **Responsable :** Emna Jouini
> **Périmètre :** tâches E1 à E8 du volet Sécurité
> **Date de rédaction :** 25/12/2026
> **Statut :** contribution documentaire ; aucune validation V1

## 1. Réalisations

- Consolidation des preuves des jobs de sécurité dans `docs/securite/preuves-jobs-securite.md`.
- Suivi unique de SEC-A1, SEC-C1, SEC-I1 et des hotspots Sonar dans
  `docs/securite/resultats-sec-a1-c1-i1-hotspots.md`.
- Bilan sécurité V0/V1 des 20 métriques dans `docs/mesures/v1/securite/rapport-securite-v1.md`.
- Fiche UTI-4 créée sans résultat inventé dans `docs/mesures/v1/securite/fiche-uti-4.md`.
- Analyse des données DF/CFR dans `docs/mesures/v1/dora/rapport-dora-v1.md` :
  indicateurs non calculables faute de registre de déploiements.
- Lignes sécurité, DF/CFR et UTI-4 ajoutées à `docs/tableau-de-bord.md`, sans modifier les lignes Docker.
- Section Sécurité ajoutée à la fin de `README.md`, avec liens vers les documents de preuve.

Travaux antérieurs du périmètre, archivés dans Git :
- P07 : correction des dépendances (`bddaeee`), rapport `npm audit` V0 dans `docs/mesures/v0/securite/`.
- P08 : Gitleaks en CI (`579934c`), assainissement et ignores (`.gitleaksignore`, `4191dd4`),
  baseline et vérifications locales documentées (`334fefd`, `docs/mesures/v0/securite/rapport-securite-v0.md` §2.2).
- P17/P18 : en-têtes HTTP et journalisation de sécurité (`0a89599`, `80d49da`) ;
  preuves de code dans `app.js`, `utils/securityLogger.js` et les middlewares.

## 2. Preuves disponibles

| Domaine | Preuve | Portée |
|---|---|---|
| Sécurité V0 | `docs/mesures/v0/securite/rapport-securite-v0.md` et fichiers `*-v0.json` | valeurs V0 de `npm audit`, Gitleaks, Semgrep, ZAP, SonarQube |
| Preuves CI | `docs/securite/preuves-jobs-securite.md` | jobs présents et preuves manquantes |
| Autorisations | `docs/securite/resultats-sec-a1-c1-i1-hotspots.md` | V0, intermédiaire 18/12/2026, V1 non disponible |
| Bilan sécurité | `docs/mesures/v1/securite/rapport-securite-v1.md` | 20 métriques, écarts et conditions de validation |
| DF/CFR | `docs/mesures/v1/dora/rapport-dora-v1.md` | données manquantes et outillage CD |
| UTI-4 | `docs/mesures/v1/securite/fiche-uti-4.md` | aucun résultat réel |
| Couverture intermédiaire | `docs/mesures/branche-travail/tests/bilan-couverture.md` | 267/267 tests réussis sur `develop` (`ad8489b`), 18/12/2026 |

## 3. Écarts constatés

1. Le tag `v1-final` n'existe pas ; seul `v0-baseline` existe. Aucune valeur V1 finale n'est mesurée.
2. Le job CI `secrets` et le scan image Trivy n'ont pas de run archivé (numéro, date, URL, résultat).
3. `npm audit` et Semgrep ne sont pas configurés comme jobs CI.
4. SEC-C1, SEC-C2, SEC-C3, SEC-I1, SEC-I2, SEC-I3, SEC-R2 et SEC-RS4 n'ont aucune valeur mesurée en V0.
5. SEC-A1, SEC-C1 et SEC-I1 n'ont pas de taux mesuré ; les 267 tests intermédiaires ne donnent pas ces taux par route.
6. Les hotspots SonarQube restent à 0 % examinés ; l'export détaillé a été supprimé du dépôt.
7. SEC-RS2 n'a été exécuté qu'avec `p/security-audit`, pas avec l'union des trois jeux de règles.
8. Aucun registre de déploiements n'existe ; DF et CFR restent non calculables.
9. Le rapport DORA V0 cite le commit `fc5653b` (objet tag) au lieu de `df92883` ; écart documentaire.
10. Aucune mesure UTI-4 réelle n'est disponible.
11. Les valeurs d'origine de secrets restent dans l'historique Git ; les rapports sont expurgés.

## 4. Actions restantes

| Action | Responsable | Condition de sortie |
|---|---|---|
| Créer le tag `v1-final` et une campagne V1 sur ce tag | Équipe / Mahran | tag et commit identifiés |
| Archiver les sorties brutes V1 : `npm audit`, Gitleaks, Semgrep, ZAP, Sonar, tests d'autorisation | Emna | fichiers dans `docs/mesures/v1/securite/` |
| Obtenir un export SonarQube des hotspots, examiner et statuer les 3 hotspots | Emna | 100 % examinés, preuve archivée |
| Calculer SEC-A1, SEC-C1 et SEC-I1 sur toutes les routes concernées | Emna / Oumayma | taux, nombre de routes, sortie de tests |
| Archiver les runs CI du job `secrets` et du scan Trivy | Mahran / Emna | numéro de run, date, URL, résultat |
| Décider de l'ajout de `npm audit` et Semgrep en CI | Équipe | décision écrite et workflows mis à jour |
| Mettre en place un registre de déploiements staging ou archiver les runs CD | Mahran | lignes réelles avec date, SHA, version, résultat, correctif |
| Corriger la référence de commit du rapport DORA V0 ou la déclarer dans un erratum | Équipe | référence alignée sur `df92883` |
| Réaliser les scénarios UTI-4 | Emna / Équipe | 0 accès non autorisé, 0 perte de données observés |

## 5. Conditions de validation

La sécurité V1 ne peut être déclarée validée que si :
1. le tag `v1-final` existe et la campagne porte sur ce tag ;
2. chaque métrique V1 a une valeur mesurée, un seuil, une preuve archivée et un statut ;
3. les 20 métriques du contrat sont renseignées sans valeur inventée ;
4. SEC-A1, SEC-C1 et SEC-I1 atteignent 100 % sur le périmètre défini ;
5. les hotspots Sonar sont examinés à 100 % ;
6. les preuves CI de Gitleaks et Trivy sont archivées ;
7. `npm audit` et Semgrep sont exécutés selon la configuration contractuelle ;
8. le registre de déploiements permet de calculer DF et CFR, ou l'absence de données est actée par l'équipe ;
9. la fiche UTI-4 contient des observations réelles.

Sans ces éléments, la V1 reste **non validée**.

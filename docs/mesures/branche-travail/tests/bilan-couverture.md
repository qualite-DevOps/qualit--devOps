
> **Note de lecture :** la campagne de référence actuelle est celle du 18/12/2026
> sur `develop`. La campagne du 05/12/2026 est conservée plus bas comme
> historique de la branche `feature/oumayma-measure`.

# Campagne actuelle — 18/12/2026 (develop, commit ad8489b)

## 1. Environnement

- Node.js : 22.19.0
- npm : 11.12.1
- Jest : 30.5.2 (coverageProvider v8)
- Supertest : 7.3.2
- MongoDB : non utilisé par les tests

## 2. Commande

```bash
npm test -- --coverage --coverageReporters=text-summary
```

## 3. Périmètre

Fichiers de `controllers/`, `middlewares/`, `utils/` et `validations/`
(`collectCoverageFrom` dans `jest.config.js`).

## 4. Résultats

- Suites : 27 (21 unitaires, 6 intégration)
- Tests : 267 réussis, 0 échec
- Statements : 72,01 % (2122/2947)
- Branches : 85,25 % (237/278)
- Functions : 76,92 % (40/52)
- Lines : 72,01 % (2122/2947)

Ces valeurs sont issues de `coverage/lcov.info` et correspondent à
`docs/reconstruction-environnement.md`.

## 5. Seuils du contrat qualité

- TST-1 (lignes ≥ 60 %) : atteint (72,01 %).
- TST-2 (branches ≥ 50 %) : atteint (85,25 %).

## 6. Isolation de la base

Les tests n'ouvrent aucune connexion MongoDB : ils utilisent des mocks et
Supertest. `tests/helpers/db.js` n'est importé par aucun test. Le job CI
`tests-integration` démarre un service Mongo qui n'est pas utilisé par la suite
(à signaler à Mahran, hors périmètre Oumayma).

## 7. Limites

- La couverture ne porte pas sur tout le backend.
- Elle ne prouve pas l'absence de défauts.
- Le contrat qualité cite `c8` ; la mesure actuelle utilise Jest v8. Les chiffres
  sont cohérents, mais l'outil doit être aligné avec Mahran.

## 8. Preuve CI

Artefact `couverture` du run `50329706856` (develop, ad8489b), disponible au
moment de l'audit.

---

# Campagne historique — 05/12/2026 (feature/oumayma-measure)

# Bilan de couverture des tests — Branche de travail

## 1. Objectif

Mesurer la couverture du code source par les tests automatisés dans le cadre de la phase MEASURE du projet PFE Tracker Backend.

Cette campagne a été exécutée sur la branche feature/oumayma-measure. Elle ne constitue pas la mesure de référence du baseline V0 (commit df92883).

## 2. Environnement de mesure

- Node.js : 22.19.0
- npm : 11.12.1
- Jest : 30.5.2
- Supertest : 7.3.2
- c8 : 12.0.0
- Base de données : MongoDB 7
- Suites exécutées : 10 (9 unitaires et 1 d'intégration)
- Tests exécutés : 107
- Tests réussis : 107
- Tests échoués : 0

## 3. Périmètre de mesure

La couverture mesurée concerne uniquement les fichiers des répertoires suivants :

- `utils/**/*.js`
- `validations/**/*.js`

Elle ne représente donc pas la couverture de l'ensemble du backend.

L'outil c8 mesure quatre indicateurs :

- Statements : proportion des instructions exécutées.
- Branches : proportion des branches conditionnelles exécutées.
- Functions : proportion des fonctions exécutées.
- Lines : proportion des lignes exécutées.

## 4. Résultats globaux

| Indicateur | Couverture |
|---|---:|
| Instructions (Statements) | 41,14 % |
| Branches | 97,87 % |
| Fonctions | 40,90 % |
| Lignes | 41,14 % |

## 5. Résultats par répertoire

| Répertoire | Instructions | Branches | Fonctions | Lignes |
|---|---:|---:|---:|---:|
| utils | 23,73 % | 97,05 % | 38,46 % | 23,73 % |
| validations | 99,29 % | 100 % | 44,44 % | 99,29 % |

## 6. Résultats par fichier

| Fichier | Instructions | Branches | Fonctions | Lignes |
|---|---:|---:|---:|---:|
| appError.js | 100 % | 100 % | 100 % | 100 % |
| catchAsync.js | 100 % | 100 % | 100 % | 100 % |
| report.js | 22,35 % | 96,55 % | 27,27 % | 22,35 % |
| projectValidation.js | 100 % | 100 % | 100 % | 100 % |
| reports.validation.js | 100 % | 100 % | 100 % | 100 % |
| sprintValidation.js | 100 % | 100 % | 42,85 % | 100 % |
| taskValidation.js | 100 % | 100 % | 100 % | 100 % |
| userStoryValidation.js | 100 % | 100 % | 100 % | 100 % |
| userValidation.js | 92,85 % | 100 % | 0 % | 92,85 % |

## 7. Analyse des résultats

### 7.1 Points satisfaisants

Les modules de validation présentent une couverture élevée, avec 99,29 % des instructions couvertes et 100 % des branches.

Les fichiers `appError.js` et `catchAsync.js` atteignent 100 % sur les quatre indicateurs.

### 7.2 Points nécessitant une attention particulière

Le fichier `report.js` présente une couverture limitée à 22,35 % des instructions et des lignes. Plusieurs blocs de code ne sont pas exécutés par les tests actuels.

Le fichier `userValidation.js` présente 92,85 % de couverture des instructions et des lignes. Les lignes 14–15 ne sont pas couvertes.

Le taux de couverture des fonctions de `userValidation.js` est de 0 %. Cet indicateur doit être interprété séparément de la couverture des instructions et des lignes.

Le fichier `sprintValidation.js` présente 100 % de couverture des instructions et des lignes, mais 42,85 % de couverture des fonctions.

### 7.3 Interprétation générale

La couverture des branches est élevée, mais elle ne signifie pas que toutes les fonctionnalités du backend sont testées.

De même, les résultats ne permettent pas à eux seuls de conclure à l'absence de défauts.

## 8. Conclusion de la campagne sur la branche de travail

Cette campagne démontre que les tests ajoutés sur la branche de travail s'exécutent correctement. Elle fournit une mesure de couverture limitée aux répertoires instrumentés.

Elle met en évidence une bonne couverture des modules de validation, ainsi que des zones moins couvertes, notamment le fichier `report.js`.

La référence baseline reste distincte : sur le commit df92883, le script npm test est un placeholder qui échoue et la couverture mesurée est de 0 %.

Aucune correction du code source n'est réalisée dans le cadre de cette mesure initiale.

## 9. Preuves et reproductibilité

Les rapports générés sont conservés dans :

- Rapport HTML : `coverage-global/index.html`
- Rapport LCOV : `coverage-global/lcov.info`

Commande utilisée :

```powershell
npx c8 --all --include="utils/**/*.js" --include="validations/**/*.js" --reporter=text --reporter=html --reporter=lcov --report-dir="docs/mesures/branche-travail/tests/coverage-global" npm test -- --runInBand --no-cache
```



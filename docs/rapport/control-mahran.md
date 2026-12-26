## 9.1 Objectifs de la phase Control
Maintenir les résultats d'Improve : chaque seuil du contrat est vérifié automatiquement
avant fusion, et V1 est mesurée sur le tag v1-final.

## 9.2 Quality Gate bloquant
Workflow : .github/workflows/ci.yml. Gate Sonar : scripts/configure-quality-gate.sh.
[tableau des seuils] [capture de la règle de branche]

## 9.4 Pipeline vert et pipeline rouge
Vert : PR [URL], SHA [..], fusion autorisée.
Rouge : PR [URL], SHA [..], CCN 17 > 15, fusion refusée.

## 9.3 Re-mesure (maintenabilité)
Tag v1-final [SHA, date]. Lizard 1.26.1, jscpd 5.4.3, Madge 8.0.0, SonarQube 9.9.8.
Écart de méthode : docs, tests, scripts et infra exclus, car absents de V0.

## 9.8 Répartition individuelle
Mahran : M1 à M9. PR [numéros], preuves [chemins].

## 9.9 Bilan de pérennisation
Ce qui est bloqué automatiquement, ce qui reste manuel, les cibles non atteintes et pourquoi.
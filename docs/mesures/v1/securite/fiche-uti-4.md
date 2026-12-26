# Fiche UTI-4 — Accès non autorisés et pertes de données

> **Phase DMAIC :** CONTROL — tâche E6
> **Responsable :** Emna Jouini (Sécurité / DevSecOps)
> **Seuil :** 0 accès non autorisé et 0 perte de données
> **Statut V1 :** non disponible — aucune campagne réelle enregistrée

## 1. Scénarios à observer

| # | Scénario | Date | Environnement | Résultat attendu | Accès non autorisé constaté | Perte de données constatée | Preuve |
|---|---|---|---|---|---|---|---|
| 1 | à compléter | | | 0 | non disponible | non disponible | |
| 2 | à compléter | | | 0 | non disponible | non disponible | |
| 3 | à compléter | | | 0 | non disponible | non disponible | |

## 2. Synthèse

| Indicateur | Seuil | Valeur observée | Statut |
|---|---|---|---|
| Accès non autorisés | 0 | non disponible | attend collecte réelle |
| Pertes de données | 0 | non disponible | attend collecte réelle |

## 3. Résultats déjà disponibles et limites

- Aucune mesure UTI-4 V1 n'est archivée.
- Le questionnaire V0 (`docs/mesures/v0/bilan-measure-v0.md` §2) comporte 5 réponses sur 6
  citant la « perte de données » comme difficulté perçue. Ce résultat est déclaratif et exploratoire :
  il ne prouve ni perte de données réelle, ni accès non autorisé.
- Les constats statiques SEC-01 à SEC-07 (`docs/mesures/v0/securite/rapport-securite-v0.md` §6)
  signalent des risques de contrôle d'accès. Ce sont des risques, pas des incidents observés.
- Aucun scénario réel, aucune date de campagne et aucune preuve d'incident ne sont inventés.

Aucune valeur n'est écrite avant les scénarios réels.

## 4. Où récupérer les preuves manquantes

- Environnement : staging éphémère décrit dans `docs/staging.md` (runner GitHub Actions).
  La date et la version du déploiement se relèvent dans le run `CD` et son artefact
  `logs-staging-<tag>`.
- Scénarios : exécuter les vérifications d'accès non autorisé et de perte de données sur
  données fictives, selon le protocole `docs/qualite-utilisation/protocole.md`.
- Consigner pour chaque scénario : date, environnement, résultat, preuve. Ne remplir la
  fiche qu'après exécution réelle.

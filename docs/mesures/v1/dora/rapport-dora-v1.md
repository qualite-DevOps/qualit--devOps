# Rapport DORA V1 — DF et CFR

> **Phase DMAIC :** CONTROL — tâches E3 et E5
> **Responsable :** Emna Jouini (Sécurité / DevSecOps)
> **Statut global :** non calculable — aucun déploiement archivé dans un registre
> **Date de rédaction :** 25/12/2026

## 1. Définitions et seuils (contrat §7)

| Indicateur | Définition | Seuil V1 |
|---|---|---|
| DORA-DF | Déploiements vers staging tracés par la CI ÷ durée | 1 déploiement par fusion vers `main` (100 % des fusions déployées) |
| DORA-CFR | Déploiements suivis d'un correctif (`fix:` ou `revert`) sur les mêmes fichiers sous 48 h ÷ total | ≤ 20 % (faible volume : 1 sur 5 toléré) |

Références : `docs/contrat-qualite.md` §7, `docs/analyse/plan-action.csv` (P11).

## 2. Données V0 existantes

- `docs/mesures/v0/dora/rapport-dora-v0.md` : DF et CFR déclarés **non mesurables**.
  Aucun déploiement applicatif vers un environnement cible n'est documenté.
- `docs/mesures/v0/dora/deployment-frequency-v0.json` :
  `measurement_status = not_measurable`, `documented_application_deployments = 0`,
  `deployment_frequency = null`, période 26/11/2026 → 05/12/2026.
- `docs/mesures/v0/dora/change-failure-rate-v0.json` :
  `measurement_status = not_measurable`, `documented_deployments = 0`,
  `change_failure_rate_percent = null`.
- Écart documentaire constaté : `rapport-dora-v0.md` cite le commit
  `fc5653b776e579f77dd64fb63be4e1c011672e47`, qui est l'objet tag `v0-baseline`,
  et non le commit `df92883` attendu par le contrat (§ E1). Le rapport V0 n'est pas modifié ici.

## 3. Éléments d'outillage retrouvés (sans preuve de déploiement)

| Élément | Contenu | Ce qui manque pour prouver un déploiement |
|---|---|---|
| `.github/workflows/cd.yml` | CD sur push `main`/`develop` et `workflow_dispatch` ; jobs `ci`, `livraison`, `staging` ; tag d'image `1.0.<run_number>` et `sha-<commit>` ; Trivy, smoke test, artefact `logs-staging-<tag>` (90 jours) | numéro de run, date, commit, URL, résultat du smoke test |
| `scripts/deploy.sh` | Déploiement staging sur runner éphémère, écriture locale de `.deployed-tag`, retour arrière si `/health` échoue | `.deployed-tag` n'est pas archivé dans le dépôt ; aucun journal de run |
| `docs/staging.md` | Staging éphémère sur runner GitHub Actions ; secrets éphémères ; versions `1.0.<run_number>` et `sha-<commit>` | aucun registre de déploiements |
| `.github/workflows/ci.yml` | Job `artefact` ; artefact `couverture` du run [`50329706856`](https://github.com/qualite-DevOps/qualit--devOps/actions/runs/50329706856) (18/12/2026, intermédiaire, pas une preuve V1) | ce run est une CI de tests, pas un déploiement |

Aucune URL de run de déploiement, aucun numéro de run de CD et aucun journal
d'incident lié à un déploiement ne sont archivés dans le dépôt.

## 4. Registre des déploiements

Le registre n'est pas créé : il n'existe aucune ligne réelle à consolider.
Colonnes minimales attendues : `date, sha, version, environnement, resultat, correctif, run_url, commentaire`.

Données manquantes pour chaque déploiement :
1. date et heure du déploiement ;
2. SHA du commit déployé ;
3. version d'image (`1.0.<run_number>` ou `sha-<commit>`) ;
4. environnement cible (`staging`) ;
5. résultat du smoke test (`succes` ou `echec`) ;
6. correctif ou incident associé s'il y a lieu ;
7. URL du run GitHub Actions et référence de l'artefact `logs-staging-<tag>` ;
8. commentaire éventuel (rollback, cause d'échec).

Où récupérer les preuves : GitHub Actions → workflow `CD` → runs déclenchés par `push`
sur `main` ou `develop` (ou `workflow_dispatch`). Dans chaque run, relever le commit
(`GITHUB_SHA`), l'image (`1.0.<run_number>` et `sha-<commit>`), le résultat du job `staging`
et l'artefact `logs-staging-1.0.<run_number>` (conservé 90 jours). Le fichier
`.deployed-tag` reste sur le runner éphémère et n'est pas archivé dans le dépôt.

## 5. Calcul DF et CFR

| Indicateur | Période | Déploiements totaux | Échecs liés | Valeur V1 | Statut |
|---|---|---:|---:|---|---|
| DORA-DF | non définie | 0 documenté | — | non calculable | registre vide |
| DORA-CFR | non définie | 0 documenté | non identifiable | non calculable | registre vide |

DF et CFR ne sont pas assimilés à zéro. Ils restent « non calculable » tant qu'aucun
déploiement réel n'est archivé. Pour calculer le CFR, il faut aussi relier chaque échec
à un déploiement et à un correctif dans les 48 h.

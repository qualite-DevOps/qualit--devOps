# Journal de démarrage Linux — REL-MAT-02 (P06)

## 1. Objectif

Vérifier que l'application démarre sous Linux après la correction de casse
d'import (`d06ce3d`) et mesurer 10 tentatives distinctes (V1).

## 2. Statut

- Procédure : exécutée le 18/12/2026 sous Ubuntu 24.04.3 LTS (WSL2).
- Résultat : 10 démarrages réussis sur 10 (100 %).
- Correction : `d06ce3d` (dans `develop`).
- Test de non-régression : `1bc314e` (`tests/integration/imports-casse.test.js`).

## 3. Environnement d'exécution

- Système : Ubuntu 24.04.3 LTS via WSL2 (`wsl -d Ubuntu`).
- Node.js : v22.19.0 (installé via nvm dans le home WSL, sans sudo).
- npm : 10.9.3 (npm fourni avec Node 22.19.0).
- MongoDB : 7, via Docker (`mongo:7`), port 27017. Ping vérifié avant les tentatives (`ok = 1`).
- Clone : `develop` au commit `ad8489b`, dans `~/p06-linux/qualit--devOps` (hors dossier Windows).
- Commande d'installation : `npm ci` réussi.
- Logs bruts : `~/p06-linux/logs/attempt-1.log` à `attempt-10.log` (hors dépôt).

## 4. Procédure reproductible

### 4.1 Procédure générale

Préparation de l'environnement :

```bash
# Dans WSL Ubuntu
mkdir -p ~/p06-linux && cd ~/p06-linux
git clone --branch develop https://github.com/qualite-DevOps/qualit--devOps.git
cd qualit--devOps
git checkout ad8489b
node -v && npm -v
npm ci
docker run -d --name pfe-p06-mongo -p 27017:27017 mongo:7
```

Pour chaque tentative : choisir un port libre, lancer un processus `node server.js`
séparé, attendre la réponse de `/health`, arrêter proprement le processus, puis
vérifier que le port est libéré avant la tentative suivante. Les 10 tentatives
historiques ont utilisé les ports 5001 à 5010.

Nettoyage :

```bash
docker rm -f pfe-p06-mongo
```

### 4.2 Exemple d'une tentative unique (port 5001)

Cet exemple illustre une seule tentative sur le port 5001. Il ne constitue pas le
script complet des dix tentatives.

> Les variables `PORT` et `DATABASE_URL` correspondent aux variables d'environnement effectivement utilisées par `server.js` pour démarrer le serveur et établir la connexion MongoDB. `JWT_SECRET` est fourni ici avec une valeur fictive réservée au test. Cette configuration est illustrative et ne doit pas être utilisée en production.

```bash
PORT=5001 DATABASE_URL="mongodb://127.0.0.1:27017/pfe_tracker" \
JWT_SECRET="p06-test-secret" node server.js > /tmp/p06-attempt-1.log 2>&1 &
PID=$!
BODY=""
for i in $(seq 1 30); do
  BODY=$(curl -s http://127.0.0.1:5001/health || true)
  [ -n "$BODY" ] && break
  sleep 1
done
echo "health=$BODY"
kill $PID; wait $PID 2>/dev/null
tail -5 /tmp/p06-attempt-1.log
```

### 4.3 Script historique

Le script complet utilisé pour les 10 tentatives n'a pas été conservé. Il n'est
pas reconstitué dans ce document. Les résultats des tentatives figurent dans le
tableau de la section 5.

## 5. Journal des 10 tentatives (exécutées le 18/12/2026)

Les colonnes `Réponse /health` et `Port après arrêt` proviennent des observations
de session de l'exécution du script. Elles ne sont pas écrites dans les fichiers
de logs, qui contiennent uniquement les lignes applicatives.

| # | Date/heure début | Durée | Résultat | Port | Réponse `/health` (session) | Log applicatif | Port après arrêt (session) |
|---|---|---|---|---|---|---|---|
| 1 | 2026-12-18T17:35:33+0100 | 1 s | succès | 5001 | `{"status":"ok"}` | `Successfully connected to Database!` ; `Server listening on port 5001` | libre |
| 2 | 2026-12-18T17:35:34+0100 | 1 s | succès | 5002 | `{"status":"ok"}` | `Successfully connected to Database!` ; `Server listening on port 5002` | libre |
| 3 | 2026-12-18T17:35:35+0100 | 1 s | succès | 5003 | `{"status":"ok"}` | `Successfully connected to Database!` ; `Server listening on port 5003` | libre |
| 4 | 2026-12-18T17:35:36+0100 | 1 s | succès | 5004 | `{"status":"ok"}` | `Successfully connected to Database!` ; `Server listening on port 5004` | libre |
| 5 | 2026-12-18T17:35:38+0100 | 1 s | succès | 5005 | `{"status":"ok"}` | `Successfully connected to Database!` ; `Server listening on port 5005` | libre |
| 6 | 2026-12-18T17:35:39+0100 | 1 s | succès | 5006 | `{"status":"ok"}` | `Successfully connected to Database!` ; `Server listening on port 5006` | libre |
| 7 | 2026-12-18T17:35:40+0100 | 1 s | succès | 5007 | `{"status":"ok"}` | `Successfully connected to Database!` ; `Server listening on port 5007` | libre |
| 8 | 2026-12-18T17:35:41+0100 | 1 s | succès | 5008 | `{"status":"ok"}` | `Successfully connected to Database!` ; `Server listening on port 5008` | libre |
| 9 | 2026-12-18T17:35:42+0100 | 1 s | succès | 5009 | `{"status":"ok"}` | `Successfully connected to Database!` ; `Server listening on port 5009` | libre |
| 10 | 2026-12-18T17:35:44+0100 | 1 s | succès | 5010 | `{"status":"ok"}` | `Successfully connected to Database!` ; `Server listening on port 5010` | libre |

Tentatives réussies : 10 / 10 (100 %). Aucun échec.

## 6. Résultat

### 6.1 Informations présentes dans les dix fichiers de logs

Les fichiers `~/p06-linux/logs/attempt-1.log` à `attempt-10.log` contiennent,
pour chaque tentative :

- `Successfully connected to Database!`
- `Server listening on port 500N` (N = 1 à 10, ports 5001 à 5010)

Ils ne contiennent pas la réponse HTTP `/health` ni la vérification de
libération du port.

### 6.2 Informations observées pendant les sessions, non archivées

- Réponse `/health` : `{"status":"ok"}` à chaque tentative (observée dans la
  sortie du script, non enregistrée dans les logs).
- Libération des ports : chaque port 5001 à 5010 était libre avant la tentative
  et libéré après l'arrêt du processus (observée dans la sortie du script, non
  archivée).

### 6.3 Bilan

10 démarrages réussis sur 10 (100 %) sur la base des logs et des observations
de session.

## 7. Limites des preuves conservées

- Cette mesure ne remplace pas la CI Linux : elle la complète.
- Les résultats portent sur le commit `ad8489b` de `develop`.
- Les logs bruts sont actuellement hors dépôt, dans `~/p06-linux/logs/`.
  Le tableau ci-dessus reprend les lignes applicatives utiles.
- La réponse `/health` et la libération des ports ne sont pas archivées dans des
  fichiers ; elles restent des observations de session.
- Le script complet des 10 tentatives n'a pas été conservé ; l'exemple de la
  section 4.2 n'est pas ce script.

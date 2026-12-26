# Test de reconstruction — P12

## 1. Objet

Ce document consigne la reconstruction de l'environnement de `develop` et
fournit une checklist pour une reconstruction indépendante par un autre membre.

## 2. Reconstruction personnelle — Oumayma (18/12/2026)

- Réalisée par l'auteure du document ; ce n'est pas une reconstruction
  indépendante.
- Environnement : Node v22.19.0, npm 11.12.1, MongoDB 7 sous Docker.
- Étapes réussies : clone de `develop`, `npm ci`, `.env` ignoré par Git,
  démarrage MongoDB, démarrage backend, `/health` = HTTP 200, `npm test` =
  27 suites / 267 tests.
- Couverture de la campagne P03 sur `develop` (`ad8489b`), distincte du clone
  `p12-validation/` : 72,01 % lignes, 85,25 % branches, 76,92 % fonctions.
- Couverture propre au clone `p12-validation/` (commit `2290e13`,
  `p12-validation/coverage/lcov.info`) : Lines 72,07 %, Branches 85,61 %,
  Functions 76,92 %.
- Preuve disponible : le clone `p12-validation/` (commit `2290e13`) contient `coverage/lcov.info`, qui permet de vérifier les mesures de couverture de ce clone. Cette preuve ne constitue pas une trace complète de la reconstruction personnelle.
- Limite : temps et incidents non consignés ; test Docker Compose poste vierge
  non documenté sous P12.

## 3. Checklist de reconstruction indépendante (Mahran ou Emna)

À remplir sans aide de l'auteure. Noter chaque commande, sa sortie et l'heure.

### 3.1 Identité et environnement

- [ ] Opérateur : ................................
- [ ] Date : ................................
- [ ] OS / version : ................................
- [ ] Node (`node -v`) : ................................
- [ ] npm (`npm -v`) : ................................
- [ ] Docker (`docker --version`) : ................................

### 3.2 Étapes

- [ ] 1. Cloner `develop` dans un dossier neuf :
  `git clone https://github.com/qualite-DevOps/qualit--devOps.git && cd qualit--devOps && git checkout develop`
- [ ] 2. Installer : `npm ci`
- [ ] 3. Créer `.env` : `cp .env.example .env` puis renseigner `MONGO_USER`,
  `MONGO_PASSWORD`, `MONGO_DB`, `JWT_SECRET` (ne pas partager les valeurs).
  Vérifier que `.env` n'apparaît pas dans `git status`.
- [ ] 4. Construire et démarrer : `docker compose up --build -d`
- [ ] 5. Vérifier les logs : `docker compose logs app` et `docker compose ps`
- [ ] 6. Vérifier `/health` : `curl -i http://localhost:5000/health`
  Résultat attendu : HTTP 200, `{"status":"ok"}`.
- [ ] 7. Créer une donnée de test :
  `curl -i -X POST http://localhost:5000/api/auth/signup -H "Content-Type: application/json" -d '{"email":"p12-test@example.com","password":"Test1234!","role":"student"}'`
  Résultat attendu : HTTP 201.
- [ ] 8. Redémarrer sans supprimer le volume :
  `docker compose down && docker compose up -d`
- [ ] 9. Vérifier la persistance :
  `curl -i -X POST http://localhost:5000/api/auth/signin -H "Content-Type: application/json" -d '{"email":"p12-test@example.com","password":"Test1234!"}'`
  Résultat attendu : HTTP 200 avec un jeton.
- [ ] 10. Arrêter : `docker compose down`

### 3.3 Journal

- Heure de début : ................
- Heure de fin : ................
- Temps total : ................
- Incidents rencontrés : ................
- Difficultés : ................
- Résultat global : succès / échec

### 3.4 Captures et preuves à joindre

- [ ] Sortie de `docker compose ps` et `docker compose logs app`
- [ ] Sortie de `curl -i http://localhost:5000/health`
- [ ] Sortie de la création de la donnée (étape 7)
- [ ] Sortie après redémarrage et persistance (étape 9)
- [ ] Signature de l'opérateur et date

## 4. Résultat

- [ ] Reconstruction indépendante réussie
- [ ] Reconstruction indépendante échouée (décrire l'incident)

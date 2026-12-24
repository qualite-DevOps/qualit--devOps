# Staging
- Emplacement : runner GitHub Actions, éphémère (recréé à chaque déploiement).
- Secrets : GITHUB_TOKEN (GHCR) ; MONGO_PASSWORD et JWT_SECRET générés à chaque run, masqués.
- Variables : IMAGE, IMAGE_TAG, APP_PORT, HEALTH_URL.
- Versions : 1.0.<run_number> et sha-<commit>.
- Limite : le retour arrière ne sert que sur un hôte persistant.
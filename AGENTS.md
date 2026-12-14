# AGENTS.md - consignes pour toute personne ou assistant IA qui travaille sur ce dépôt

## Projet
DSDO - Desktop Screen Divider Organiser. Rust (workspace) + Tauri 2 + interface HTML/CSS/JS sans framework ; DSDO Hub (`hub/`) : API axum + PostgreSQL 16 + site sans framework. Documentation complète dans `documents/` (commencer par `documents/README.md`).

## Avant toute intervention
1. Lire `BILAN_BASCULE_HORS_LIMITE.md` (état, prochaine action) et ce fichier.
2. `git fetch`, vérifier la branche, `git status`, les divergences avec le distant et le dernier résultat de la CI (GitHub Actions).
3. Ne jamais recommencer une fonctionnalité déjà faite : vérifier le code et le tableau agile (`documents/03-tableau-agile/data.js`).

## Règles
- Ne jamais pousser sur `main` ; fusion dans `main` uniquement par le propriétaire (JD-Dimitri). Pas de force push, pas de réécriture d'historique, pas de suppression de branche sans accord écrit.
- Une branche par sujet : `feat/…`, `fix/…`, `docs/…`. Messages de commit conventionnels en français.
- Aucune mention attribuant le travail à un assistant IA dans les fichiers ou l'historique.
- Aucun secret dans le dépôt (le `.env` de `docker compose` est ignoré par Git ; seul `hub/env.exemple`, aux valeurs factices, est versionné).
- Avant chaque push : `cargo fmt --all`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test --workspace` ; si `app/ui` change : `python tools/build_prototype.py` et `python tests/e2e/ui_smoke.py <chrome>` ; si `hub/` change : `cargo test -p dsdo-hub -- --include-ignored` (PostgreSQL local) et `python tests/e2e/hub_smoke.py <chrome>` ; tout nouveau fichier : le décrire dans `tools/code_map/descriptions.json` puis `python tools/build_code_map.py`.
- Ne jamais désactiver ou affaiblir un test pour rendre la CI verte. Ne jamais annoncer un test réussi sans l'avoir exécuté.
- Interface : jamais d'`innerHTML` avec des données ; garder la CSP de `tauri.conf.json` stricte.
- SQL : requêtes paramétrées uniquement ; toute modification du schéma = nouveau fichier `schema_vN.sql` + migration + test.
- Après chaque modification cohérente : mettre à jour `BILAN_BASCULE_HORS_LIMITE.md`, le tableau agile (`data.js`) et les documents concernés, puis committer et pousser sur la branche de travail.

# BILAN_BASCULE_HORS_LIMITE - DSDO

> Document de passation : permet à toute personne ou tout assistant de reprendre le travail sans l'historique des conversations. Mis à jour le **14/12/2026 à 17:39 (Europe/Paris)**.

## Projet
- **Nom** : DSDO - Desktop Screen Divider Organiser (découper les écrans en zones, ranger fenêtres et icônes, multi-écrans ; Windows d'abord, macOS/Linux si mise en vente).
- **Dépôt** : https://github.com/JD-Dimitri/desktop-screens-divider-organizer
- **Branches** (aucune fusionnée dans `main`, fusion réservée à JD-Dimitri) :
  - `feat/documents-et-socle` : documents 00-15 + application de bureau (base de `feat/hub-web`).
  - `feat/hub-web` : **branche de travail actuelle**, créée depuis `feat/documents-et-socle` (`903bdb8`) ; ajoute le DSDO Hub. Elle contient donc tout le travail : la fusionner suffit.
- **Dernier commit** : voir `git log -1 origin/feat/hub-web` (ce fichier est mis à jour dans le même commit que le travail qu'il décrit).
- **État Git à la rédaction** : arbre propre après push ; aucune divergence avec le distant.

## Environnement IA
| Environnement | Statut | Remarque |
|---|---|---|
| Claude (projet claude.ai, fil « plan de projet ») | ACTIF | A produit le contenu des deux branches |
| ChatGPT, Codex, Z.AI, Termux, PC | À VÉRIFIER | Aucune autre version de DSDO connue à ce jour |
REINIT. : aucune limite annoncée dans cette session (pas de date inventée).

## Décisions prises
- Identifiant d'application `fr.j3ds.dsdo` : **confirmé** par JD-Dimitri le 14/12/2026.
- Hub : Rust (axum) + PostgreSQL 16. PostgreSQL reste **provisoire** tant que JD-Dimitri ne l'a pas validé (raisons du choix : `documents/08-architecture-technique.md` §7.1).

## Fonctionnalités réalisées
1. **Cœur Rust** `crates/dsdo-core` : zones, dispositions, 6 préréglages, profils, règles de fenêtres, classement des icônes, persistance SQLite.
2. **Couche système** `crates/dsdo-platform` : Win32 (écrans/DPI, fenêtres, icônes du bureau) + bureau simulé.
3. **Application Tauri 2** `app/src-tauri` + **interface** `app/ui`.
4. **DSDO Hub** `hub/` (sprint 5 avancé, branche `feat/hub-web`) :
   - API REST `/api/v1` (contrat `hub/openapi.yaml`) : inscription sans énumération, connexion Argon2id avec limitation des tentatives (429), jetons HS256 de 15 min, licences et postes (409 au-delà du maximum), vérification d'une clé par l'application, profils synchronisés avec verrou optimiste (ETag / If-Match → 412), export et suppression RGPD, sonde `/sante`.
   - Site `hub/web` : vitrine (SEO), connexion/inscription avec consentement, espace client à onglets accessibles (licences, profils, compte), pages confidentialité et mentions légales, mobile d'abord.
   - Conteneurs : `hub/Dockerfile` (utilisateur non root), `compose.yaml` (PostgreSQL 16 + API), `hub/env.exemple`.
5. **Documentation** `documents/00` à `15` mise à jour pour le Hub (architecture §7, sécurité §8.1, tests, installation D, grille DWWM, synthèse anglaise, tableau agile 34 cartes, explorateur avec 2 nouveaux parcours).
6. **Outillage** : prototype, explorateur de code synchronisé, tests de bout en bout (application, Hub, tableau agile, explorateur).

## Tests exécutés (preuves locales, 14/12/2026)
- `cargo test --workspace` → **43 tests verts** (27 cœur + 3 plateforme + 3 application + 10 Hub) + 1 parcours ignoré par défaut.
- `cargo test -p dsdo-hub -- --include-ignored` sur PostgreSQL 16.15 local → **parcours complet vert** (≈ 70 vérifications, compte `hub_app`).
- `tests/e2e/hub_smoke.py` (Chrome, serveur et base réels) → OK ; `board_smoke.py` → OK (34 cartes) ; `explorer_smoke.py` → OK (parcours du Hub compris).
- `cargo clippy --workspace --all-targets -D warnings` (Linux) et `cargo clippy -p dsdo-hub --target x86_64-pc-windows-msvc` → sans avertissement ; `cargo fmt --check` OK ; `cargo audit` → code retour 0.
- `docker compose build` + `up` vérifiés localement (dépendances pré-téléchargées à cause du proxy de l'environnement) : `/sante` OK, inscription et connexion OK, processus exécuté sous l'uid 10001.
- **Non testé** : application de bureau sur un vrai PC Windows (recette R1-R12) ; Hub derrière HTTPS en hébergement réel (aucun serveur).

## Résultats CI (GitHub Actions, workflow « CI »)
- `feat/documents-et-socle` : commit `0e8ef42` → 6 jobs verts (https://github.com/JD-Dimitri/desktop-screens-divider-organizer/actions/runs/49263601666).
- `feat/hub-web` : commit `dd82674` → job interface ❌ (explorateur non régénéré après une modification de test, corrigé dans le commit suivant) ; commit `c0b8cfc` → **les 8 jobs sont verts** (Linux, Windows, interface + tableau + explorateur, SQL, Hub web, image Docker, audit, installateurs) : https://github.com/JD-Dimitri/desktop-screens-divider-organizer/actions/runs/49337712268

## Travaux restants
1. Recette manuelle de l'application sur Windows 11 (US-26) et test de l'installateur (US-25).
2. Hub : e-mail de vérification, jeton de rafraîchissement en cookie, purge du journal (US-55) ; application → Hub : connexion et synchronisation depuis Rust (US-57) ; paiement en ligne (US-56).
3. Sprint 3 : glisser-déposer avec surimpression, icône de notification, démarrage avec Windows.
4. Sprint 4 : icônes multi-écrans, import/export de profils, interface en anglais.
5. Sprint 6 : hébergement du Hub (recette + production, HTTPS), macOS / Linux, signature de code, mise en vente.

## Blocages
- Aucun PC Windows dans l'environnement de l'assistant : la validation réelle dépend de JD-Dimitri.
- Aucun hébergement choisi pour le Hub : rien ne peut être déployé.

## Décisions attendues (JD-Dimitri)
1. Relire les documents et le Hub (site : `docker compose up --build`, voir `hub/README.md`).
2. Valider PostgreSQL pour le Hub (provisoire).
3. Autoriser la fusion dans `main` (une pull request depuis `feat/hub-web` couvre les deux branches).
4. Plus tard : choix de l'hébergeur (France/UE), du prestataire de paiement et du service d'e-mail.

## Prochaine action concrète
Sur Windows 11 : télécharger l'artefact **dsdo-windows-installateurs** de la dernière CI verte, dérouler la recette R1-R12. En parallèle, côté code : US-57 (l'application se connecte au Hub et synchronise ses profils).

## JP - Jauge de l'intervention « Hub web »
| Chantier | Jauge | État |
|---|---|---|
| API REST (comptes, licences, profils, RGPD) | ██████████ 100 % | Fait, testé sur PostgreSQL |
| Site web (vitrine, espace client, légal) | ██████████ 100 % | Fait, testé dans Chrome (bureau et mobile) |
| Conteneurs + OpenAPI + CI | ██████████ 100 % | Faits ; 8 jobs verts sur `c0b8cfc` |
| Documents, tableau agile, explorateur, grille | ██████████ 100 % | À jour |
**Global intervention : 100 %** du périmètre prévu (revue du PO en attente)

## JPGLOB - Jauge globale du projet DSDO
| Domaine | Jauge | État vérifié |
|---|---|---|
| Conception et documentation | █████████░ 95 % | Faite et à jour |
| Application Windows v1 | ██████░░░░ 60 % | Codée, testée en CI ; recette réelle et sprint 3 à faire |
| Qualité / CI / sécurité | ████████░░ 85 % | 8 jobs ; signature et publication automatisée à faire |
| DSDO Hub web | ██████░░░░ 60 % | API + site + tests faits ; e-mail, rafraîchissement, paiement, appel depuis l'application à faire |
| macOS / Linux, vente | ░░░░░░░░░░ 0 % | Non commencé |
| Déploiement / production | ░░░░░░░░░░ 0 % | Rien en production |
**Global projet : ≈ 48 %** (implémenté ≠ validé ≠ déployé : rien n'est encore déployé).

# BILAN_BASCULE_HORS_LIMITE - DSDO

> Document de passation : permet à toute personne ou tout assistant de reprendre le travail sans l'historique des conversations. Mis à jour le **14/12/2026 à 11:05 (Europe/Paris)**.

## Projet
- **Nom** : DSDO - Desktop Screen Divider Organiser (découper les écrans en zones, ranger fenêtres et icônes, multi-écrans ; Windows d'abord, macOS/Linux si mise en vente).
- **Dépôt** : https://github.com/JD-Dimitri/desktop-screens-divider-organizer (privé ou public selon réglage du propriétaire).
- **Branche de travail** : `feat/documents-et-socle` (créée depuis `main` = `076e6d8 Initial commit`). **Non fusionnée** : la fusion dans `main` est réservée à JD-Dimitri.
- **Dernier commit** : voir `git log -1 origin/feat/documents-et-socle` (ce fichier est mis à jour dans le même commit que le travail qu'il décrit).
- **État Git à la rédaction** : arbre propre après push ; aucune divergence avec le distant ; aucune autre branche.

## Environnement IA
| Environnement | Statut | Remarque |
|---|---|---|
| Claude (projet claude.ai, fil « plan de projet ») | ACTIF | A produit tout le contenu de la branche |
| ChatGPT, Codex, Z.AI, Termux, PC | À VÉRIFIER | Aucune autre version de DSDO connue à ce jour |
REINIT. : aucune limite annoncée dans cette session (pas de date inventée).

## Fonctionnalités réalisées
1. **Cœur Rust** `crates/dsdo-core` : zones en fractions d'écran, dispositions, 6 préréglages, profils, règles de fenêtres (joker, titre, priorité, écran cible), classement des icônes par catégorie avec débordement, persistance SQLite (schéma v1, contraintes, transactions, instantanés).
2. **Couche système** `crates/dsdo-platform` : trait `Desktop`, implémentation **Win32** (écrans/DPI, fenêtres, déplacement avec compensation des bordures DWM, icônes du bureau via `SysListView32`), bureau simulé.
3. **Application Tauri 2** `app/src-tauri` : 15 commandes, raccourcis Ctrl+Alt+1…9 / Ctrl+Alt+0, CSP stricte, droits minimaux.
4. **Interface** `app/ui` : éditeur de zones souris + clavier, règles, aperçu/rangement/restauration des icônes, profils, accessible (RGAA), mode démo.
5. **Documentation** `documents/00` à `15` : méthode agile, analyse, cahier des charges, tableau agile Trello-like, wireframes, maquettes, prototype, MCD/MLD/MPD (SQLite + Hub PostgreSQL), architecture, sécurité, tests/recette, installation/déploiement, guide pédagogique, grille DWWM (RNCP37674), synthèse anglaise, **document explicatif interactif** (go_doc_exp_int).
6. **Outillage** : `tools/build_prototype.py`, `tools/build_code_map.py` (explorateur synchronisé avec le code), tests de bout en bout Playwright.

## Tests exécutés (preuves)
- Local (14/12/2026) : `cargo test --workspace` → **33 tests verts** ; `cargo clippy -D warnings` (Linux et cible Windows) sans avertissement ; `cargo audit` sans vulnérabilité ; `tests/e2e/ui_smoke.py` OK sur `app/ui` et sur le prototype ; `tests/e2e/explorer_smoke.py` OK ; scripts SQL exécutés sur SQLite 3 et PostgreSQL 16 (jeux d'essai, requêtes, 8 tests négatifs, sauvegarde/restauration).
- **Non testé** : fonctionnement réel sur un PC Windows (déplacement de vraies fenêtres et icônes) → recette R1-R12 de `documents/10-tests-et-recette.md` à dérouler.

## Résultats CI (GitHub Actions, workflow « CI »)
- Commit `34ff165` : qualité Linux ✅, tests Windows ✅ (le code Win32 compile et passe clippy sur Windows réel), interface ✅, audit ✅ ; installateurs annulés par un push suivant (annulation automatique des exécutions obsolètes).
- Commit `0206995` : audit ❌ (RUSTSEC-2026-0459, SQLite) → corrigé dans `34ff165`.
- Commit `e731c8c` : 6 jobs verts sur 7, dont **installateurs Windows ✅** (artefact `dsdo-windows-installateurs`, 6,5 Mo) ; le job SQL a échoué à l'étape sauvegarde/restauration (outils `pg_dump` 17 du runner incompatibles avec le serveur 16) → corrigé en utilisant les outils du conteneur (commit suivant).
- Commit `0e8ef42` : **les 6 jobs sont verts** (Linux, Windows, interface + explorateur, SQL SQLite/PostgreSQL avec sauvegarde-restauration, audit, installateurs MSI + NSIS) : https://github.com/JD-Dimitri/desktop-screens-divider-organizer/actions/runs/49263601666

## Travaux restants
1. Recette manuelle sur Windows 11 (US-26) et test de l'installateur sur machine propre (US-25).
2. Sprint 3 : glisser-déposer avec surimpression des zones, icône de notification, démarrage avec Windows, fuzzing du moteur de motifs.
3. Sprint 4 : icônes multi-écrans, import/export de profils, interface en anglais.
4. Sprint 5 : **DSDO Hub** web (API REST, comptes, licences, synchronisation) - nécessaire pour prouver la partie « web serveur » du DWWM.
5. Sprint 6 : macOS / Linux, signature de code, workflow de publication, mise en vente.

## Blocages
- Aucun PC Windows dans l'environnement de développement de l'assistant : la validation réelle dépend de JD-Dimitri.

## Décisions attendues (JD-Dimitri)
1. Valider les documents (lecture complète demandée).
2. Autoriser ou non la fusion de `feat/documents-et-socle` dans `main` (via une pull request).
3. Choisir la pile du Hub (Rust/axum ou Node.js) avant le sprint 5.
4. Confirmer l'identifiant d'application `fr.j3ds.dsdo` (utilisé pour le dossier de données).

## Prochaine action concrète
Télécharger l'artefact **dsdo-windows-installateurs** de la dernière exécution verte de la CI sur la branche, installer sur Windows 11, dérouler la recette R1-R12 et reporter OK/KO dans `documents/10-tests-et-recette.md`.

## JP - Jauge de l'intervention (documents + socle)
| Chantier | Jauge | État |
|---|---|---|
| Cadrage, analyse, cahier des charges, agile | ██████████ 100 % | Fait |
| Maquettes, prototype | ██████████ 100 % | Fait, testé |
| Données MCD/MLD/MPD | ██████████ 100 % | Fait, testé en CI |
| Code cœur + Windows + appli + interface | █████████░ 90 % | Fait ; validation Windows réelle manquante |
| Sécurité, tests, déploiement, guide, grille DWWM | ██████████ 100 % | Fait |
| Document explicatif interactif | ██████████ 100 % | Fait, testé, synchronisé en CI |
**Global intervention : ≈ 97 %**

## JPGLOB - Jauge globale du projet DSDO
| Domaine | Jauge | État vérifié |
|---|---|---|
| Conception et documentation | █████████░ 90 % | Faite ; Hub à détailler en OpenAPI |
| Application Windows v1 | ██████░░░░ 60 % | Codée et testée en CI ; recette réelle et sprint 3 à faire |
| Qualité / CI / sécurité | ████████░░ 80 % | 6 jobs ; signature et publication automatisée à faire |
| DSDO Hub web | █░░░░░░░░░ 10 % | Modèle de données et contrat d'API seulement |
| macOS / Linux, vente | ░░░░░░░░░░ 0 % | Non commencé |
| Déploiement / production | ░░░░░░░░░░ 0 % | Aucune version publiée, rien en production |
**Global projet : ≈ 40 %** (implémenté ≠ validé ≠ déployé : rien n'est encore déployé).

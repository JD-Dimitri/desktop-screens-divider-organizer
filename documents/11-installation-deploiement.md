# 11 - Installation, construction et déploiement

> Trois publics : **A** l'utilisateur qui installe DSDO ; **B** le développeur qui reprend le code ; **C** la personne qui publie une version (procédure de déploiement). **D** décrit le déploiement prévu du Hub web.

---

## A. Installer DSDO (utilisateur Windows)

**Configuration requise** : Windows 10 (1809 ou plus récent) ou Windows 11, 64 bits ; WebView2 (déjà présent sur Windows 11, installé automatiquement sinon).

1. Télécharger l'installateur :
   - tant qu'il n'y a pas de version publiée : GitHub → onglet **Actions** → dernier passage vert de « CI » sur la branche → artefact **dsdo-windows-installateurs** (zip contenant un `.msi` et un `-setup.exe`) ;
   - à partir de la v1.0 : page **Releases** du dépôt.
2. Vérifier l'empreinte (versions publiées) : `Get-FileHash .\DSDO_0.1.0_x64_en-US.msi -Algorithm SHA256` doit correspondre à la valeur publiée.
3. Lancer le `.msi` (installation pour la machine) ou le `-setup.exe` (installation pour l'utilisateur, sans droits administrateur).
   - Tant que l'installateur n'est pas signé (sprint 6), Windows SmartScreen affiche « Windows a protégé votre ordinateur » : **Informations complémentaires → Exécuter quand même**, uniquement si le fichier vient du dépôt officiel.
4. **Réglage indispensable pour les icônes** : clic droit sur le bureau → **Affichage** → décocher **Réorganiser automatiquement les icônes** et **Aligner les icônes sur la grille**.
5. Premier lancement : un profil « Par défaut » (disposition « Prioritaire », 5 zones) et des règles d'icônes usuelles sont créés.

**Données** : `%APPDATA%\fr.j3ds.dsdo\dsdo.sqlite`. Sauvegarde : fermer DSDO et copier ce fichier.
**Désinstallation** : Paramètres → Applications → DSDO → Désinstaller. Le dossier de données est conservé ; le supprimer à la main pour tout effacer.

## B. Environnement de développement

### B.1 Sous Windows (cible principale)
1. **Git** et un éditeur (VS Code + extensions *rust-analyzer*, *Even Better TOML*, *ESLint* conseillées).
2. **Microsoft C++ Build Tools** (charge de travail « Développement Desktop en C++ ») : nécessaire au compilateur Rust MSVC et à SQLite embarqué.
3. **Rust** via `rustup` (https://rustup.rs) : `rustup default stable` ; `rustup component add rustfmt clippy`.
4. **Node.js 22 LTS** (uniquement pour l'outil en ligne de commande de Tauri).
5. Cloner et vérifier :
   ```powershell
   git clone https://github.com/JD-Dimitri/desktop-screens-divider-organizer.git
   cd desktop-screens-divider-organizer
   cargo test --workspace
   ```
6. Lancer l'application en mode développement (rechargement de l'interface) :
   ```powershell
   cd app
   npx @tauri-apps/cli@2 dev
   ```
   Pour tester l'interface sans toucher à vos fenêtres : `$env:DSDO_DEMO="1"` avant `dev` (bureau simulé).

### B.2 Sous Linux (développement du cœur et de l'interface ; DSDO y tourne en mode démo)
```bash
sudo apt-get install -y libwebkit2gtk-4.1-dev libsoup-3.0-dev libgtk-3-dev librsvg2-dev sqlite3
cargo test --workspace
cargo check -p dsdo-platform --target x86_64-pc-windows-msvc   # vérifie que le code Windows compile
```
(La cible Windows s'ajoute avec `rustup target add x86_64-pc-windows-msvc`.)

### B.3 Interface seule (n'importe quel système)
Ouvrir `app/ui/index.html` dans un navigateur : le simulateur prend le relais. Après modification de l'interface : `python tools/build_prototype.py` (sinon la CI échoue, le prototype n'étant plus à jour).

### B.4 Règles de contribution
Branche par sujet (`feat/…`, `fix/…`, `docs/…`), messages conventionnels, `cargo fmt` + `cargo clippy -D warnings` + tests avant chaque push, CI verte avant toute demande de fusion. Lire `AGENTS.md` et `BILAN_BASCULE_HORS_LIMITE.md` avant de reprendre le travail.

## C. Procédure de déploiement d'une version (application de bureau)

### C.1 Intégration et livraison continues (CI/CD) en place
Fichier `.github/workflows/ci.yml`, déclenché à chaque push et pull request :

| Job | Rôle | Bloquant |
|---|---|---|
| `qualite-linux` | Format, clippy, 43 tests Rust (Linux) | Oui |
| `tests-windows` | Clippy et tests sur Windows (compile le code Win32 réel) | Oui |
| `interface` | Scénario Playwright sur `app/ui` et sur le prototype + prototype à jour ; tableau agile ; explorateur de code synchronisé | Oui |
| `bases-de-donnees` | Scripts SQLite et PostgreSQL 16 (jeux d'essai, tests négatifs) | Oui |
| `hub-web` | Hub : tests unitaires, parcours complet sur PostgreSQL 16, site dans Chrome (captures) | Oui |
| `image-hub` | Construit l'image Docker du Hub, vérifie l'utilisateur non root et `compose.yaml` | Oui |
| `securite` | `cargo audit` | Oui |
| `paquet-windows` | Construit le `.msi` et le `-setup.exe` (après `tests-windows`), publiés en artefacts | Oui |

### C.2 Publier la version X.Y.Z (procédure manuelle actuelle)
1. Vérifier que `main` est à jour et que la CI est verte (la fusion dans `main` est faite **par le Product Owner**).
2. Mettre à jour le numéro de version dans `Cargo.toml` (`[workspace.package] version`) **et** `app/src-tauri/tauri.conf.json` (`version`) ; compléter `CHANGELOG` / notes de version.
3. **Migrations** : si le schéma de base change, ajouter `crates/dsdo-core/sql/schema_vN.sql` (instructions `ALTER TABLE` idempotentes), incrémenter `SCHEMA_VERSION`, faire appliquer les migrations **dans l'ordre** au démarrage (`Store::init`), et ajouter un test qui ouvre une base vN-1 et vérifie la montée de version. **Toujours** sauvegarder la base avant migration (copie `dsdo.sqlite.bak`).
4. Commit `chore(release): vX.Y.Z`, tag annoté `git tag -a vX.Y.Z -m "DSDO X.Y.Z"`, push du tag.
5. Récupérer les installateurs de la CI du tag, calculer les empreintes SHA-256, créer la Release GitHub avec notes, installateurs et empreintes.
6. Test de fumée : installer sur une machine propre, dérouler R1, R2, R7-R9 de la recette.
7. **Retour arrière** : republier la version précédente (les installateurs restent dans les Releases) ; la base étant sauvegardée avant migration, restaurer `dsdo.sqlite.bak` si la nouvelle version a migré le schéma.

### C.3 Automatisation prévue (sprint 6)
Workflow `release.yml` déclenché par un tag `v*` : construction, **signature Authenticode** (certificat dans GitHub Secrets), signature des mises à jour Tauri, création de la Release et des empreintes, sans intervention manuelle.

## D. DSDO Hub : lancer, tester, déployer

### D.1 Lancer en développement (réalisé et vérifié)

```bash
cp hub/env.exemple .env           # remplacer CHAQUE valeur : openssl rand -hex 32
docker compose up --build         # PostgreSQL 16 + API + site sur http://localhost:8080
```

Au premier démarrage, le conteneur PostgreSQL applique `documents/07-donnees/hub-schema-postgresql.sql` puis donne son mot de passe au compte `hub_app` (`hub/docker/02-mot-de-passe-hub-app.sh`). L'API se connecte avec ce compte à privilèges réduits. Sans Docker : voir `hub/README.md`. Vérification : `curl http://localhost:8080/api/v1/sante` → `{"statut":"ok","base":"ok",…}`.

### D.2 Ce que la CI vérifie à chaque push
Job « Hub web » : tests unitaires + parcours complet sur PostgreSQL 16 + site dans Chrome (captures en artefact `captures-hub`). Job « Image Docker du Hub » : construction de l'image, exécution non root, validité de `compose.yaml`.

### D.3 Déploiement (à faire : aucun serveur n'existe encore)

| Environnement | Rôle | Données |
|---|---|---|
| Développement | Poste du développeur, `docker compose` (API + PostgreSQL 16) | Jeu d'essai `hub-jeu-essai-postgresql.sql` |
| Recette (UAT) | Serveur identique à la production, validation par le PO | Données fictives |
| Production | Hébergement en France/UE (RGPD), HTTPS | Réelles, sauvegardées chaque nuit |

Procédure type : 1) image Docker construite en CI (fait) puis analysée (à ajouter) ; 2) migrations SQL appliquées par un outil versionné, **dans une transaction**, après `pg_dump` ; 3) déploiement en recette, tests de fumée automatiques ; 4) validation du PO ; 5) déploiement en production (bleu/vert ou redémarrage progressif) ; 6) surveillance (journaux, taux d'erreurs) ; 7) retour arrière = image précédente + restauration si migration destructive. Variables sensibles (`DATABASE_URL`, clé de signature des jetons, clés du prestataire de paiement) uniquement dans le gestionnaire de secrets de l'hébergeur, jamais dans le dépôt.

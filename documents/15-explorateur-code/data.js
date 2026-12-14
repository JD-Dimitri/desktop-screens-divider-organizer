/* Fichier GÉNÉRÉ par tools/build_code_map.py à partir du dépôt : ne pas modifier à la main. */
window.CODE_MAP = {
 "commands": [
  "activate_profile",
  "arrange_icons",
  "arrange_windows",
  "delete_profile",
  "icon_rules",
  "overview",
  "preset",
  "preview_icons",
  "restore_snapshot",
  "save_icon_rules",
  "save_profile",
  "save_window_rules",
  "snap_foreground",
  "snapshots",
  "window_rules"
 ],
 "documents": [
  {
   "contains": "Rôles, artefacts, les 16 étapes suivies avec leur état, estimation en points, user story modèle, convention Git.",
   "dwwm": "C2 (méthode agile), transversale communiquer",
   "path": "documents/00-methode-agile.md",
   "title": "00 · Méthode agile",
   "use": "Savoir où l'on en est dans la méthode et comment enchaîner les étapes ; modèle pour tout nouveau projet.",
   "what": "Le mode d'emploi de l'organisation du projet (Scrum adapté à un développeur seul).",
   "when": "Au démarrage, puis à chaque sprint."
  },
  {
   "contains": "Méthode en 7 étapes, énoncé du problème, 3 personas, besoins, MoSCoW, cas d'utilisation, exigences non fonctionnelles.",
   "dwwm": "C2",
   "path": "documents/01-analyse-des-besoins.md",
   "title": "01 · Analyse des besoins",
   "use": "Point de départ du cahier des charges et du backlog.",
   "what": "Ce que veulent les utilisateurs et pourquoi, sans parler de technique.",
   "when": "Sprint 0 (cadrage)."
  },
  {
   "contains": "Contexte, objectifs mesurables, périmètre, 13 exigences fonctionnelles avec critères d'acceptation, contraintes, choix techniques, planning, recette.",
   "dwwm": "C2, C8",
   "path": "documents/02-cahier-des-charges.md",
   "title": "02 · Cahier des charges",
   "use": "Vérifier qu'une fonctionnalité est conforme ; base de la recette.",
   "what": "La référence partagée de ce qu'il faut livrer.",
   "when": "Sprint 0, mis à jour à chaque changement de périmètre."
  },
  {
   "contains": "Colonnes Backlog / À faire / En cours / En revue / Fait, 34 cartes avec preuves, vues Backlog, Sprints, Cérémonies, DoR/DoD.",
   "dwwm": "C1 (outils collaboratifs), C2",
   "path": "documents/03-tableau-agile/index.html",
   "title": "03 · Tableau agile",
   "use": "Suivre et planifier le travail, au quotidien.",
   "what": "Le tableau de bord vivant du projet, façon Trello.",
   "when": "Tous les jours."
  },
  {
   "contains": "Enchaînement des écrans, 4 wireframes annotés, méthode de construction.",
   "dwwm": "C2",
   "path": "documents/04-wireframes/wireframes.html",
   "title": "04 · Wireframes",
   "use": "Valider la structure avant de dessiner et coder.",
   "what": "Les plans des écrans en basse fidélité.",
   "when": "Sprint 0."
  },
  {
   "contains": "Couleurs, contrastes calculés (et la correction faite), typographie, composants, 6 écrans, accessibilité RGAA, éco-conception.",
   "dwwm": "C2, C3",
   "path": "documents/05-maquettes/maquettes.html",
   "title": "05 · Charte et maquettes",
   "use": "Référence visuelle ; preuve de prise en compte de l'accessibilité.",
   "what": "L'apparence définitive de l'interface.",
   "when": "Sprint 0, puis à chaque évolution de l'interface."
  },
  {
   "contains": "Toutes les fonctions de l'interface avec un bureau simulé.",
   "dwwm": "C2, C4",
   "path": "documents/06-prototype/prototype-dsdo.html",
   "title": "06 · Prototype cliquable",
   "use": "Démontrer et faire tester sans Windows ; support de présentation.",
   "what": "L'interface réelle, jouable dans un navigateur, sans installation.",
   "when": "Revues de sprint, démonstrations."
  },
  {
   "contains": "Règles de gestion, dictionnaire, dépendances, MCD, 4 règles de passage au MLD, normalisation, MPD, jeux d'essai, sauvegarde.",
   "dwwm": "C5, C6",
   "path": "documents/07-donnees/README.md",
   "title": "07 · Données (MCD, MLD, MPD)",
   "use": "Comprendre et faire évoluer la base ; modèle de démarche Merise.",
   "what": "La conception de la base de données, expliquée pas à pas.",
   "when": "Sprint 0, puis à chaque changement de schéma."
  },
  {
   "contains": "Couches, comparaison des technologies, diagrammes de classes et de séquences, points délicats, API du Hub.",
   "dwwm": "C7",
   "path": "documents/08-architecture-technique.md",
   "title": "08 · Architecture technique",
   "use": "Se repérer dans le code ; justifier les choix.",
   "what": "Comment le logiciel est découpé et pourquoi.",
   "when": "Avant de coder, puis à chaque choix structurant."
  },
  {
   "contains": "Actifs, surface d'attaque, STRIDE, CSP expliquée, IPC, SQL, Rust unsafe, CI, RGPD, OWASP Top 10, veille.",
   "dwwm": "C3 à C8",
   "path": "documents/09-securite.md",
   "title": "09 · Sécurité",
   "use": "Vérifier qu'une fonctionnalité est sûre ; modèle pour tout projet web.",
   "what": "La démarche de sécurité et sa mise en œuvre concrète.",
   "when": "En continu."
  },
  {
   "contains": "Pyramide des tests, inventaire des 33 tests Rust et du scénario d'interface, jeu d'essai, recette Windows R1-R12, résolution de problème.",
   "dwwm": "C4, C6, C7, transversales",
   "path": "documents/10-tests-et-recette.md",
   "title": "10 · Tests et recette",
   "use": "Lancer et compléter les tests ; dérouler la recette.",
   "what": "Comment on prouve que tout fonctionne.",
   "when": "À chaque fonctionnalité et avant chaque livraison."
  },
  {
   "contains": "Installation utilisateur, environnement de développement, CI/CD, publication d'une version, migrations, retour arrière, déploiement du Hub.",
   "dwwm": "C1, C8",
   "path": "documents/11-installation-deploiement.md",
   "title": "11 · Installation et déploiement",
   "use": "Installer DSDO ; reprendre le développement ; publier.",
   "what": "Comment installer, construire et publier DSDO.",
   "when": "À chaque livraison."
  },
  {
   "contains": "14 phases (pourquoi, comment, livrable, pièges, exemple, check-list), compétences transversales, plan du dossier de projet DWWM.",
   "dwwm": "Toutes",
   "path": "documents/12-guide-pedagogique-developpeur.md",
   "title": "12 · Guide pédagogique",
   "use": "Conduire n'importe quel projet de A à Z ; préparer le titre DWWM.",
   "what": "Le modèle réutilisable pour toute votre activité de développeur.",
   "when": "Toujours."
  },
  {
   "contains": "Critères reformulés, où ils sont expliqués, preuves DSDO, état honnête (réalisé / documenté / à faire), synthèse.",
   "dwwm": "Toutes",
   "path": "documents/13-grille-competences-dwwm.md",
   "title": "13 · Grille DWWM",
   "use": "Savoir ce qui est prouvé et ce qui reste à démontrer.",
   "what": "La correspondance compétence par compétence avec le référentiel RNCP37674.",
   "when": "Avant l'examen et à chaque sprint."
  },
  {
   "contains": "Produit, architecture, construction, sécurité, déploiement, état.",
   "dwwm": "Transversale communiquer, C8",
   "path": "documents/14-technical-overview-en.md",
   "title": "14 · Technical overview (EN)",
   "use": "Communiquer avec une équipe anglophone ; compétence « anglais ».",
   "what": "Synthèse technique en anglais.",
   "when": "À chaque version."
  },
  {
   "contains": "Liste des documents, arborescence réelle, rôle de chaque fichier, où il est utilisé, parcours fléchés des fonctionnalités.",
   "dwwm": "C7, C8, transversale communiquer",
   "path": "documents/15-explorateur-code/index.html",
   "title": "15 · Explorateur interactif du code",
   "use": "Voir le chemin technique d'une fonctionnalité sans ouvrir le code.",
   "what": "Ce document : la carte cliquable du projet.",
   "when": "Pour comprendre, présenter ou reprendre le projet."
  }
 ],
 "edges": [
  {
   "detail": "",
   "from": ".github/workflows/ci.yml",
   "kind": "mentionne",
   "to": "crates/dsdo-core"
  },
  {
   "detail": "",
   "from": ".github/workflows/ci.yml",
   "kind": "mentionne",
   "to": "crates/dsdo-core/sql"
  },
  {
   "detail": "",
   "from": ".github/workflows/ci.yml",
   "kind": "mentionne",
   "to": "crates/dsdo-core/sql/schema_v1.sql"
  },
  {
   "detail": "",
   "from": ".github/workflows/ci.yml",
   "kind": "mentionne",
   "to": "documents/06-prototype"
  },
  {
   "detail": "",
   "from": ".github/workflows/ci.yml",
   "kind": "mentionne",
   "to": "documents/06-prototype/prototype-dsdo.html"
  },
  {
   "detail": "",
   "from": ".github/workflows/ci.yml",
   "kind": "mentionne",
   "to": "documents/07-donnees"
  },
  {
   "detail": "",
   "from": ".github/workflows/ci.yml",
   "kind": "mentionne",
   "to": "documents/07-donnees/hub-schema-postgresql.sql"
  },
  {
   "detail": "",
   "from": ".github/workflows/ci.yml",
   "kind": "mentionne",
   "to": "hub/Dockerfile"
  },
  {
   "detail": "",
   "from": ".github/workflows/ci.yml",
   "kind": "mentionne",
   "to": "tests/e2e"
  },
  {
   "detail": "",
   "from": ".github/workflows/ci.yml",
   "kind": "mentionne",
   "to": "tests/e2e/board_smoke.py"
  },
  {
   "detail": "",
   "from": ".github/workflows/ci.yml",
   "kind": "mentionne",
   "to": "tests/e2e/explorer_smoke.py"
  },
  {
   "detail": "",
   "from": ".github/workflows/ci.yml",
   "kind": "mentionne",
   "to": "tests/e2e/hub_smoke.py"
  },
  {
   "detail": "",
   "from": ".github/workflows/ci.yml",
   "kind": "mentionne",
   "to": "tests/e2e/ui_smoke.py"
  },
  {
   "detail": "",
   "from": ".github/workflows/ci.yml",
   "kind": "mentionne",
   "to": "tools/build_code_map.py"
  },
  {
   "detail": "",
   "from": ".github/workflows/ci.yml",
   "kind": "mentionne",
   "to": "tools/build_prototype.py"
  },
  {
   "detail": "",
   "from": "AGENTS.md",
   "kind": "mentionne",
   "to": "app/ui"
  },
  {
   "detail": "",
   "from": "AGENTS.md",
   "kind": "mentionne",
   "to": "documents/03-tableau-agile"
  },
  {
   "detail": "",
   "from": "AGENTS.md",
   "kind": "mentionne",
   "to": "documents/03-tableau-agile/data.js"
  },
  {
   "detail": "",
   "from": "AGENTS.md",
   "kind": "mentionne",
   "to": "documents/README.md"
  },
  {
   "detail": "",
   "from": "AGENTS.md",
   "kind": "mentionne",
   "to": "hub/env.exemple"
  },
  {
   "detail": "",
   "from": "AGENTS.md",
   "kind": "mentionne",
   "to": "tests/e2e"
  },
  {
   "detail": "",
   "from": "AGENTS.md",
   "kind": "mentionne",
   "to": "tests/e2e/hub_smoke.py"
  },
  {
   "detail": "",
   "from": "AGENTS.md",
   "kind": "mentionne",
   "to": "tests/e2e/ui_smoke.py"
  },
  {
   "detail": "",
   "from": "AGENTS.md",
   "kind": "mentionne",
   "to": "tools/build_code_map.py"
  },
  {
   "detail": "",
   "from": "AGENTS.md",
   "kind": "mentionne",
   "to": "tools/build_prototype.py"
  },
  {
   "detail": "",
   "from": "AGENTS.md",
   "kind": "mentionne",
   "to": "tools/code_map"
  },
  {
   "detail": "",
   "from": "AGENTS.md",
   "kind": "mentionne",
   "to": "tools/code_map/descriptions.json"
  },
  {
   "detail": "",
   "from": "BILAN_BASCULE_HORS_LIMITE.md",
   "kind": "mentionne",
   "to": "app/src-tauri"
  },
  {
   "detail": "",
   "from": "BILAN_BASCULE_HORS_LIMITE.md",
   "kind": "mentionne",
   "to": "app/ui"
  },
  {
   "detail": "",
   "from": "BILAN_BASCULE_HORS_LIMITE.md",
   "kind": "mentionne",
   "to": "crates/dsdo-core"
  },
  {
   "detail": "",
   "from": "BILAN_BASCULE_HORS_LIMITE.md",
   "kind": "mentionne",
   "to": "crates/dsdo-platform"
  },
  {
   "detail": "",
   "from": "BILAN_BASCULE_HORS_LIMITE.md",
   "kind": "mentionne",
   "to": "documents/08-architecture-technique.md"
  },
  {
   "detail": "",
   "from": "BILAN_BASCULE_HORS_LIMITE.md",
   "kind": "mentionne",
   "to": "hub/Dockerfile"
  },
  {
   "detail": "",
   "from": "BILAN_BASCULE_HORS_LIMITE.md",
   "kind": "mentionne",
   "to": "hub/README.md"
  },
  {
   "detail": "",
   "from": "BILAN_BASCULE_HORS_LIMITE.md",
   "kind": "mentionne",
   "to": "hub/env.exemple"
  },
  {
   "detail": "",
   "from": "BILAN_BASCULE_HORS_LIMITE.md",
   "kind": "mentionne",
   "to": "hub/openapi.yaml"
  },
  {
   "detail": "",
   "from": "BILAN_BASCULE_HORS_LIMITE.md",
   "kind": "mentionne",
   "to": "hub/web"
  },
  {
   "detail": "",
   "from": "BILAN_BASCULE_HORS_LIMITE.md",
   "kind": "mentionne",
   "to": "tests/e2e"
  },
  {
   "detail": "",
   "from": "BILAN_BASCULE_HORS_LIMITE.md",
   "kind": "mentionne",
   "to": "tests/e2e/hub_smoke.py"
  },
  {
   "detail": "",
   "from": "Cargo.toml",
   "kind": "mentionne",
   "to": "app/src-tauri"
  },
  {
   "detail": "",
   "from": "Cargo.toml",
   "kind": "mentionne",
   "to": "crates/dsdo-core"
  },
  {
   "detail": "",
   "from": "Cargo.toml",
   "kind": "mentionne",
   "to": "crates/dsdo-platform"
  },
  {
   "detail": "",
   "from": "README.md",
   "kind": "mentionne",
   "to": "documents/06-prototype"
  },
  {
   "detail": "",
   "from": "README.md",
   "kind": "mentionne",
   "to": "documents/06-prototype/prototype-dsdo.html"
  },
  {
   "detail": "",
   "from": "README.md",
   "kind": "mentionne",
   "to": "documents/11-installation-deploiement.md"
  },
  {
   "detail": "",
   "from": "README.md",
   "kind": "mentionne",
   "to": "documents/README.md"
  },
  {
   "detail": "",
   "from": "README.md",
   "kind": "mentionne",
   "to": "hub/README.md"
  },
  {
   "detail": "",
   "from": "README.md",
   "kind": "mentionne",
   "to": "hub/env.exemple"
  },
  {
   "detail": "",
   "from": "app/src-tauri/Cargo.toml",
   "kind": "mentionne",
   "to": "crates/dsdo-core"
  },
  {
   "detail": "",
   "from": "app/src-tauri/Cargo.toml",
   "kind": "dépend de",
   "to": "crates/dsdo-core/Cargo.toml"
  },
  {
   "detail": "",
   "from": "app/src-tauri/Cargo.toml",
   "kind": "mentionne",
   "to": "crates/dsdo-platform"
  },
  {
   "detail": "",
   "from": "app/src-tauri/Cargo.toml",
   "kind": "dépend de",
   "to": "crates/dsdo-platform/Cargo.toml"
  },
  {
   "detail": "",
   "from": "app/src-tauri/src/lib.rs",
   "kind": "déclare le module",
   "to": "app/src-tauri/src/service.rs"
  },
  {
   "detail": "icons",
   "from": "app/src-tauri/src/lib.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/icons.rs"
  },
  {
   "detail": "model",
   "from": "app/src-tauri/src/lib.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/model.rs"
  },
  {
   "detail": "rules",
   "from": "app/src-tauri/src/lib.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/rules.rs"
  },
  {
   "detail": "store",
   "from": "app/src-tauri/src/lib.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/store.rs"
  },
  {
   "detail": "Desktop",
   "from": "app/src-tauri/src/lib.rs",
   "kind": "importe",
   "to": "crates/dsdo-platform/src/lib.rs"
  },
  {
   "detail": "native",
   "from": "app/src-tauri/src/lib.rs",
   "kind": "importe",
   "to": "crates/dsdo-platform/src/lib.rs"
  },
  {
   "detail": "mock",
   "from": "app/src-tauri/src/lib.rs",
   "kind": "importe",
   "to": "crates/dsdo-platform/src/mock.rs"
  },
  {
   "detail": "run",
   "from": "app/src-tauri/src/main.rs",
   "kind": "importe",
   "to": "app/src-tauri/src/lib.rs"
  },
  {
   "detail": "icons",
   "from": "app/src-tauri/src/service.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/icons.rs"
  },
  {
   "detail": "model",
   "from": "app/src-tauri/src/service.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/model.rs"
  },
  {
   "detail": "presets",
   "from": "app/src-tauri/src/service.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/presets.rs"
  },
  {
   "detail": "rules",
   "from": "app/src-tauri/src/service.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/rules.rs"
  },
  {
   "detail": "store",
   "from": "app/src-tauri/src/service.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/store.rs"
  },
  {
   "detail": "mock",
   "from": "app/src-tauri/src/service.rs",
   "kind": "importe (tests)",
   "to": "crates/dsdo-platform/src/mock.rs"
  },
  {
   "detail": "",
   "from": "app/src-tauri/tauri.conf.json",
   "kind": "désigne",
   "to": "app/ui"
  },
  {
   "detail": "activate_profile",
   "from": "app/ui/app.js",
   "kind": "appelle la commande",
   "to": "app/src-tauri/src/lib.rs"
  },
  {
   "detail": "arrange_icons",
   "from": "app/ui/app.js",
   "kind": "appelle la commande",
   "to": "app/src-tauri/src/lib.rs"
  },
  {
   "detail": "arrange_windows",
   "from": "app/ui/app.js",
   "kind": "appelle la commande",
   "to": "app/src-tauri/src/lib.rs"
  },
  {
   "detail": "delete_profile",
   "from": "app/ui/app.js",
   "kind": "appelle la commande",
   "to": "app/src-tauri/src/lib.rs"
  },
  {
   "detail": "icon_rules",
   "from": "app/ui/app.js",
   "kind": "appelle la commande",
   "to": "app/src-tauri/src/lib.rs"
  },
  {
   "detail": "overview",
   "from": "app/ui/app.js",
   "kind": "appelle la commande",
   "to": "app/src-tauri/src/lib.rs"
  },
  {
   "detail": "preset",
   "from": "app/ui/app.js",
   "kind": "appelle la commande",
   "to": "app/src-tauri/src/lib.rs"
  },
  {
   "detail": "preview_icons",
   "from": "app/ui/app.js",
   "kind": "appelle la commande",
   "to": "app/src-tauri/src/lib.rs"
  },
  {
   "detail": "restore_snapshot",
   "from": "app/ui/app.js",
   "kind": "appelle la commande",
   "to": "app/src-tauri/src/lib.rs"
  },
  {
   "detail": "save_icon_rules",
   "from": "app/ui/app.js",
   "kind": "appelle la commande",
   "to": "app/src-tauri/src/lib.rs"
  },
  {
   "detail": "save_profile",
   "from": "app/ui/app.js",
   "kind": "appelle la commande",
   "to": "app/src-tauri/src/lib.rs"
  },
  {
   "detail": "save_window_rules",
   "from": "app/ui/app.js",
   "kind": "appelle la commande",
   "to": "app/src-tauri/src/lib.rs"
  },
  {
   "detail": "snapshots",
   "from": "app/ui/app.js",
   "kind": "appelle la commande",
   "to": "app/src-tauri/src/lib.rs"
  },
  {
   "detail": "window_rules",
   "from": "app/ui/app.js",
   "kind": "appelle la commande",
   "to": "app/src-tauri/src/lib.rs"
  },
  {
   "detail": "DSDO_API",
   "from": "app/ui/app.js",
   "kind": "utilise l'objet",
   "to": "app/ui/api.js"
  },
  {
   "detail": "",
   "from": "app/ui/index.html",
   "kind": "charge",
   "to": "app/ui/api.js"
  },
  {
   "detail": "",
   "from": "app/ui/index.html",
   "kind": "charge",
   "to": "app/ui/app.js"
  },
  {
   "detail": "",
   "from": "app/ui/index.html",
   "kind": "charge",
   "to": "app/ui/styles.css"
  },
  {
   "detail": "",
   "from": "compose.yaml",
   "kind": "mentionne",
   "to": "documents/07-donnees"
  },
  {
   "detail": "",
   "from": "compose.yaml",
   "kind": "mentionne",
   "to": "documents/07-donnees/hub-schema-postgresql.sql"
  },
  {
   "detail": "",
   "from": "compose.yaml",
   "kind": "mentionne",
   "to": "hub/Dockerfile"
  },
  {
   "detail": "",
   "from": "compose.yaml",
   "kind": "mentionne",
   "to": "hub/docker"
  },
  {
   "detail": "",
   "from": "compose.yaml",
   "kind": "mentionne",
   "to": "hub/docker/02-mot-de-passe-hub-app.sh"
  },
  {
   "detail": "",
   "from": "compose.yaml",
   "kind": "mentionne",
   "to": "hub/env.exemple"
  },
  {
   "detail": "geometry",
   "from": "crates/dsdo-core/src/icons.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/geometry.rs"
  },
  {
   "detail": "model",
   "from": "crates/dsdo-core/src/icons.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/model.rs"
  },
  {
   "detail": "model",
   "from": "crates/dsdo-core/src/icons.rs",
   "kind": "importe (tests)",
   "to": "crates/dsdo-core/src/model.rs"
  },
  {
   "detail": "presets",
   "from": "crates/dsdo-core/src/icons.rs",
   "kind": "importe (tests)",
   "to": "crates/dsdo-core/src/presets.rs"
  },
  {
   "detail": "",
   "from": "crates/dsdo-core/src/lib.rs",
   "kind": "déclare le module",
   "to": "crates/dsdo-core/src/geometry.rs"
  },
  {
   "detail": "",
   "from": "crates/dsdo-core/src/lib.rs",
   "kind": "déclare le module",
   "to": "crates/dsdo-core/src/icons.rs"
  },
  {
   "detail": "",
   "from": "crates/dsdo-core/src/lib.rs",
   "kind": "déclare le module",
   "to": "crates/dsdo-core/src/model.rs"
  },
  {
   "detail": "",
   "from": "crates/dsdo-core/src/lib.rs",
   "kind": "déclare le module",
   "to": "crates/dsdo-core/src/presets.rs"
  },
  {
   "detail": "",
   "from": "crates/dsdo-core/src/lib.rs",
   "kind": "déclare le module",
   "to": "crates/dsdo-core/src/rules.rs"
  },
  {
   "detail": "",
   "from": "crates/dsdo-core/src/lib.rs",
   "kind": "déclare le module",
   "to": "crates/dsdo-core/src/store.rs"
  },
  {
   "detail": "geometry",
   "from": "crates/dsdo-core/src/model.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/geometry.rs"
  },
  {
   "detail": "presets",
   "from": "crates/dsdo-core/src/model.rs",
   "kind": "importe (tests)",
   "to": "crates/dsdo-core/src/presets.rs"
  },
  {
   "detail": "geometry",
   "from": "crates/dsdo-core/src/presets.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/geometry.rs"
  },
  {
   "detail": "geometry",
   "from": "crates/dsdo-core/src/presets.rs",
   "kind": "importe (tests)",
   "to": "crates/dsdo-core/src/geometry.rs"
  },
  {
   "detail": "model",
   "from": "crates/dsdo-core/src/presets.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/model.rs"
  },
  {
   "detail": "geometry",
   "from": "crates/dsdo-core/src/rules.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/geometry.rs"
  },
  {
   "detail": "model",
   "from": "crates/dsdo-core/src/rules.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/model.rs"
  },
  {
   "detail": "presets",
   "from": "crates/dsdo-core/src/rules.rs",
   "kind": "importe (tests)",
   "to": "crates/dsdo-core/src/presets.rs"
  },
  {
   "detail": "",
   "from": "crates/dsdo-core/src/store.rs",
   "kind": "mentionne",
   "to": "crates/dsdo-core"
  },
  {
   "detail": "",
   "from": "crates/dsdo-core/src/store.rs",
   "kind": "mentionne",
   "to": "crates/dsdo-core/sql"
  },
  {
   "detail": "",
   "from": "crates/dsdo-core/src/store.rs",
   "kind": "inclut",
   "to": "crates/dsdo-core/sql/schema_v1.sql"
  },
  {
   "detail": "",
   "from": "crates/dsdo-core/src/store.rs",
   "kind": "mentionne",
   "to": "crates/dsdo-core/sql/schema_v1.sql"
  },
  {
   "detail": "geometry",
   "from": "crates/dsdo-core/src/store.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/geometry.rs"
  },
  {
   "detail": "icons",
   "from": "crates/dsdo-core/src/store.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/icons.rs"
  },
  {
   "detail": "model",
   "from": "crates/dsdo-core/src/store.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/model.rs"
  },
  {
   "detail": "presets",
   "from": "crates/dsdo-core/src/store.rs",
   "kind": "importe (tests)",
   "to": "crates/dsdo-core/src/presets.rs"
  },
  {
   "detail": "rules",
   "from": "crates/dsdo-core/src/store.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/rules.rs"
  },
  {
   "detail": "",
   "from": "crates/dsdo-platform/Cargo.toml",
   "kind": "dépend de",
   "to": "crates/dsdo-core/Cargo.toml"
  },
  {
   "detail": "geometry",
   "from": "crates/dsdo-platform/src/lib.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/geometry.rs"
  },
  {
   "detail": "icons",
   "from": "crates/dsdo-platform/src/lib.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/icons.rs"
  },
  {
   "detail": "model",
   "from": "crates/dsdo-platform/src/lib.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/model.rs"
  },
  {
   "detail": "rules",
   "from": "crates/dsdo-platform/src/lib.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/rules.rs"
  },
  {
   "detail": "",
   "from": "crates/dsdo-platform/src/lib.rs",
   "kind": "déclare le module",
   "to": "crates/dsdo-platform/src/desktop_dir.rs"
  },
  {
   "detail": "",
   "from": "crates/dsdo-platform/src/lib.rs",
   "kind": "déclare le module",
   "to": "crates/dsdo-platform/src/mock.rs"
  },
  {
   "detail": "",
   "from": "crates/dsdo-platform/src/lib.rs",
   "kind": "déclare le module",
   "to": "crates/dsdo-platform/src/windows.rs"
  },
  {
   "detail": "geometry",
   "from": "crates/dsdo-platform/src/mock.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/geometry.rs"
  },
  {
   "detail": "icons",
   "from": "crates/dsdo-platform/src/mock.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/icons.rs"
  },
  {
   "detail": "icons",
   "from": "crates/dsdo-platform/src/mock.rs",
   "kind": "importe (tests)",
   "to": "crates/dsdo-core/src/icons.rs"
  },
  {
   "detail": "model",
   "from": "crates/dsdo-platform/src/mock.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/model.rs"
  },
  {
   "detail": "model",
   "from": "crates/dsdo-platform/src/mock.rs",
   "kind": "importe (tests)",
   "to": "crates/dsdo-core/src/model.rs"
  },
  {
   "detail": "presets",
   "from": "crates/dsdo-platform/src/mock.rs",
   "kind": "importe (tests)",
   "to": "crates/dsdo-core/src/presets.rs"
  },
  {
   "detail": "rules",
   "from": "crates/dsdo-platform/src/mock.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/rules.rs"
  },
  {
   "detail": "rules",
   "from": "crates/dsdo-platform/src/mock.rs",
   "kind": "importe (tests)",
   "to": "crates/dsdo-core/src/rules.rs"
  },
  {
   "detail": "geometry",
   "from": "crates/dsdo-platform/src/windows.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/geometry.rs"
  },
  {
   "detail": "icons",
   "from": "crates/dsdo-platform/src/windows.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/icons.rs"
  },
  {
   "detail": "model",
   "from": "crates/dsdo-platform/src/windows.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/model.rs"
  },
  {
   "detail": "rules",
   "from": "crates/dsdo-platform/src/windows.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/rules.rs"
  },
  {
   "detail": "desktop_dir",
   "from": "crates/dsdo-platform/src/windows.rs",
   "kind": "importe",
   "to": "crates/dsdo-platform/src/desktop_dir.rs"
  },
  {
   "detail": "",
   "from": "documents/00-methode-agile.md",
   "kind": "mentionne",
   "to": ".github/workflows"
  },
  {
   "detail": "",
   "from": "documents/00-methode-agile.md",
   "kind": "mentionne",
   "to": ".github/workflows/ci.yml"
  },
  {
   "detail": "BOARD_DATA",
   "from": "documents/03-tableau-agile/board.js",
   "kind": "utilise l'objet",
   "to": "documents/03-tableau-agile/data.js"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": ".github/workflows"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": ".github/workflows/ci.yml"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "app/src-tauri"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "app/src-tauri/src"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "app/src-tauri/src/lib.rs"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "app/ui"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "crates/dsdo-core"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "crates/dsdo-core/src"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "crates/dsdo-core/src/geometry.rs"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "crates/dsdo-platform"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "crates/dsdo-platform/src"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "crates/dsdo-platform/src/windows.rs"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "documents/01-analyse-des-besoins.md"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "documents/02-cahier-des-charges.md"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "documents/04-wireframes"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "documents/07-donnees"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "documents/15-explorateur-code"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "hub/Dockerfile"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "hub/openapi.yaml"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "hub/src"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "hub/src/routes"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "hub/src/routes/auth.rs"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "hub/src/routes/licences.rs"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "hub/src/routes/profils.rs"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "hub/src/security.rs"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "hub/tests"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "hub/tests/api_postgres.rs"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "hub/web"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "tests/e2e"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "tests/e2e/explorer_smoke.py"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "tests/e2e/hub_smoke.py"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "tests/e2e/ui_smoke.py"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/data.js",
   "kind": "mentionne",
   "to": "tools/build_code_map.py"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/index.html",
   "kind": "charge",
   "to": "documents/03-tableau-agile/board.css"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/index.html",
   "kind": "charge",
   "to": "documents/03-tableau-agile/board.js"
  },
  {
   "detail": "",
   "from": "documents/03-tableau-agile/index.html",
   "kind": "charge",
   "to": "documents/03-tableau-agile/data.js"
  },
  {
   "detail": "",
   "from": "documents/05-maquettes/maquettes.html",
   "kind": "mentionne",
   "to": "app/ui"
  },
  {
   "detail": "",
   "from": "documents/05-maquettes/maquettes.html",
   "kind": "charge",
   "to": "documents/04-wireframes/wireframes.html"
  },
  {
   "detail": "",
   "from": "documents/05-maquettes/maquettes.html",
   "kind": "charge",
   "to": "documents/05-maquettes/img/m1-zones.png"
  },
  {
   "detail": "",
   "from": "documents/05-maquettes/maquettes.html",
   "kind": "charge",
   "to": "documents/05-maquettes/img/m2-regles-fenetres.png"
  },
  {
   "detail": "",
   "from": "documents/05-maquettes/maquettes.html",
   "kind": "charge",
   "to": "documents/05-maquettes/img/m3-regles-icones.png"
  },
  {
   "detail": "",
   "from": "documents/05-maquettes/maquettes.html",
   "kind": "charge",
   "to": "documents/05-maquettes/img/m4-apercu-icones.png"
  },
  {
   "detail": "",
   "from": "documents/05-maquettes/maquettes.html",
   "kind": "charge",
   "to": "documents/05-maquettes/img/m5-historique.png"
  },
  {
   "detail": "",
   "from": "documents/05-maquettes/maquettes.html",
   "kind": "charge",
   "to": "documents/05-maquettes/img/m6-fenetre-etroite.png"
  },
  {
   "detail": "",
   "from": "documents/05-maquettes/maquettes.html",
   "kind": "charge",
   "to": "documents/06-prototype/prototype-dsdo.html"
  },
  {
   "detail": "",
   "from": "documents/06-prototype/README.md",
   "kind": "mentionne",
   "to": "app/ui"
  },
  {
   "detail": "",
   "from": "documents/06-prototype/README.md",
   "kind": "mentionne",
   "to": "app/ui/api.js"
  },
  {
   "detail": "",
   "from": "documents/06-prototype/README.md",
   "kind": "mentionne",
   "to": "tests/e2e"
  },
  {
   "detail": "",
   "from": "documents/06-prototype/README.md",
   "kind": "mentionne",
   "to": "tests/e2e/ui_smoke.py"
  },
  {
   "detail": "",
   "from": "documents/06-prototype/README.md",
   "kind": "mentionne",
   "to": "tools/build_prototype.py"
  },
  {
   "detail": "",
   "from": "documents/06-prototype/prototype-dsdo.html",
   "kind": "mentionne",
   "to": "tools/build_prototype.py"
  },
  {
   "detail": "",
   "from": "documents/07-donnees/README.md",
   "kind": "mentionne",
   "to": "crates/dsdo-core"
  },
  {
   "detail": "",
   "from": "documents/07-donnees/README.md",
   "kind": "mentionne",
   "to": "crates/dsdo-core/sql"
  },
  {
   "detail": "",
   "from": "documents/07-donnees/README.md",
   "kind": "mentionne",
   "to": "crates/dsdo-core/sql/schema_v1.sql"
  },
  {
   "detail": "",
   "from": "documents/07-donnees/README.md",
   "kind": "mentionne",
   "to": "hub/tests"
  },
  {
   "detail": "",
   "from": "documents/07-donnees/README.md",
   "kind": "mentionne",
   "to": "hub/tests/api_postgres.rs"
  },
  {
   "detail": "",
   "from": "documents/07-donnees/jeu-essai-sqlite.sql",
   "kind": "mentionne",
   "to": "crates/dsdo-core"
  },
  {
   "detail": "",
   "from": "documents/07-donnees/jeu-essai-sqlite.sql",
   "kind": "mentionne",
   "to": "crates/dsdo-core/sql"
  },
  {
   "detail": "",
   "from": "documents/07-donnees/jeu-essai-sqlite.sql",
   "kind": "mentionne",
   "to": "crates/dsdo-core/sql/schema_v1.sql"
  },
  {
   "detail": "",
   "from": "documents/08-architecture-technique.md",
   "kind": "mentionne",
   "to": ".github/workflows"
  },
  {
   "detail": "",
   "from": "documents/08-architecture-technique.md",
   "kind": "mentionne",
   "to": ".github/workflows/ci.yml"
  },
  {
   "detail": "",
   "from": "documents/08-architecture-technique.md",
   "kind": "mentionne",
   "to": "app/src-tauri"
  },
  {
   "detail": "",
   "from": "documents/08-architecture-technique.md",
   "kind": "mentionne",
   "to": "app/ui"
  },
  {
   "detail": "",
   "from": "documents/08-architecture-technique.md",
   "kind": "mentionne",
   "to": "crates/dsdo-core"
  },
  {
   "detail": "",
   "from": "documents/08-architecture-technique.md",
   "kind": "mentionne",
   "to": "crates/dsdo-platform"
  },
  {
   "detail": "",
   "from": "documents/08-architecture-technique.md",
   "kind": "mentionne",
   "to": "documents/15-explorateur-code"
  },
  {
   "detail": "",
   "from": "documents/08-architecture-technique.md",
   "kind": "mentionne",
   "to": "hub/openapi.yaml"
  },
  {
   "detail": "",
   "from": "documents/08-architecture-technique.md",
   "kind": "mentionne",
   "to": "tests/e2e"
  },
  {
   "detail": "",
   "from": "documents/08-architecture-technique.md",
   "kind": "mentionne",
   "to": "tests/e2e/ui_smoke.py"
  },
  {
   "detail": "",
   "from": "documents/09-securite.md",
   "kind": "mentionne",
   "to": "app/src-tauri"
  },
  {
   "detail": "",
   "from": "documents/09-securite.md",
   "kind": "mentionne",
   "to": "app/src-tauri/capabilities"
  },
  {
   "detail": "",
   "from": "documents/09-securite.md",
   "kind": "mentionne",
   "to": "app/src-tauri/capabilities/default.json"
  },
  {
   "detail": "",
   "from": "documents/09-securite.md",
   "kind": "mentionne",
   "to": "app/src-tauri/tauri.conf.json"
  },
  {
   "detail": "",
   "from": "documents/09-securite.md",
   "kind": "mentionne",
   "to": "app/ui"
  },
  {
   "detail": "",
   "from": "documents/09-securite.md",
   "kind": "mentionne",
   "to": "app/ui/app.js"
  },
  {
   "detail": "",
   "from": "documents/09-securite.md",
   "kind": "mentionne",
   "to": "crates/dsdo-platform"
  },
  {
   "detail": "",
   "from": "documents/09-securite.md",
   "kind": "mentionne",
   "to": "crates/dsdo-platform/src"
  },
  {
   "detail": "",
   "from": "documents/09-securite.md",
   "kind": "mentionne",
   "to": "crates/dsdo-platform/src/windows.rs"
  },
  {
   "detail": "",
   "from": "documents/09-securite.md",
   "kind": "mentionne",
   "to": "hub/Dockerfile"
  },
  {
   "detail": "",
   "from": "documents/09-securite.md",
   "kind": "mentionne",
   "to": "hub/src"
  },
  {
   "detail": "",
   "from": "documents/09-securite.md",
   "kind": "mentionne",
   "to": "hub/src/security.rs"
  },
  {
   "detail": "",
   "from": "documents/09-securite.md",
   "kind": "mentionne",
   "to": "hub/web"
  },
  {
   "detail": "",
   "from": "documents/09-securite.md",
   "kind": "mentionne",
   "to": "hub/web/confidentialite.html"
  },
  {
   "detail": "",
   "from": "documents/09-securite.md",
   "kind": "mentionne",
   "to": "hub/web/hub.js"
  },
  {
   "detail": "",
   "from": "documents/09-securite.md",
   "kind": "mentionne",
   "to": "tests/e2e"
  },
  {
   "detail": "",
   "from": "documents/09-securite.md",
   "kind": "mentionne",
   "to": "tests/e2e/ui_smoke.py"
  },
  {
   "detail": "",
   "from": "documents/10-tests-et-recette.md",
   "kind": "mentionne",
   "to": "app/src-tauri"
  },
  {
   "detail": "",
   "from": "documents/10-tests-et-recette.md",
   "kind": "mentionne",
   "to": "app/src-tauri/src"
  },
  {
   "detail": "",
   "from": "documents/10-tests-et-recette.md",
   "kind": "mentionne",
   "to": "app/src-tauri/src/service.rs"
  },
  {
   "detail": "",
   "from": "documents/10-tests-et-recette.md",
   "kind": "mentionne",
   "to": "crates/dsdo-core"
  },
  {
   "detail": "",
   "from": "documents/10-tests-et-recette.md",
   "kind": "mentionne",
   "to": "crates/dsdo-core/src"
  },
  {
   "detail": "",
   "from": "documents/10-tests-et-recette.md",
   "kind": "mentionne",
   "to": "crates/dsdo-core/src/geometry.rs"
  },
  {
   "detail": "",
   "from": "documents/10-tests-et-recette.md",
   "kind": "mentionne",
   "to": "documents/07-donnees"
  },
  {
   "detail": "",
   "from": "documents/10-tests-et-recette.md",
   "kind": "mentionne",
   "to": "hub/README.md"
  },
  {
   "detail": "",
   "from": "documents/10-tests-et-recette.md",
   "kind": "mentionne",
   "to": "hub/src"
  },
  {
   "detail": "",
   "from": "documents/10-tests-et-recette.md",
   "kind": "mentionne",
   "to": "hub/tests"
  },
  {
   "detail": "",
   "from": "documents/10-tests-et-recette.md",
   "kind": "mentionne",
   "to": "hub/tests/api_postgres.rs"
  },
  {
   "detail": "",
   "from": "documents/10-tests-et-recette.md",
   "kind": "mentionne",
   "to": "tests/e2e"
  },
  {
   "detail": "",
   "from": "documents/10-tests-et-recette.md",
   "kind": "mentionne",
   "to": "tests/e2e/board_smoke.py"
  },
  {
   "detail": "",
   "from": "documents/10-tests-et-recette.md",
   "kind": "mentionne",
   "to": "tests/e2e/hub_smoke.py"
  },
  {
   "detail": "",
   "from": "documents/10-tests-et-recette.md",
   "kind": "mentionne",
   "to": "tests/e2e/ui_smoke.py"
  },
  {
   "detail": "",
   "from": "documents/11-installation-deploiement.md",
   "kind": "mentionne",
   "to": ".github/workflows"
  },
  {
   "detail": "",
   "from": "documents/11-installation-deploiement.md",
   "kind": "mentionne",
   "to": ".github/workflows/ci.yml"
  },
  {
   "detail": "",
   "from": "documents/11-installation-deploiement.md",
   "kind": "mentionne",
   "to": "app/src-tauri"
  },
  {
   "detail": "",
   "from": "documents/11-installation-deploiement.md",
   "kind": "mentionne",
   "to": "app/src-tauri/tauri.conf.json"
  },
  {
   "detail": "",
   "from": "documents/11-installation-deploiement.md",
   "kind": "mentionne",
   "to": "app/ui"
  },
  {
   "detail": "",
   "from": "documents/11-installation-deploiement.md",
   "kind": "mentionne",
   "to": "app/ui/index.html"
  },
  {
   "detail": "",
   "from": "documents/11-installation-deploiement.md",
   "kind": "mentionne",
   "to": "crates/dsdo-core"
  },
  {
   "detail": "",
   "from": "documents/11-installation-deploiement.md",
   "kind": "mentionne",
   "to": "crates/dsdo-core/sql"
  },
  {
   "detail": "",
   "from": "documents/11-installation-deploiement.md",
   "kind": "mentionne",
   "to": "documents/07-donnees"
  },
  {
   "detail": "",
   "from": "documents/11-installation-deploiement.md",
   "kind": "mentionne",
   "to": "documents/07-donnees/hub-schema-postgresql.sql"
  },
  {
   "detail": "",
   "from": "documents/11-installation-deploiement.md",
   "kind": "mentionne",
   "to": "hub/README.md"
  },
  {
   "detail": "",
   "from": "documents/11-installation-deploiement.md",
   "kind": "mentionne",
   "to": "hub/docker"
  },
  {
   "detail": "",
   "from": "documents/11-installation-deploiement.md",
   "kind": "mentionne",
   "to": "hub/docker/02-mot-de-passe-hub-app.sh"
  },
  {
   "detail": "",
   "from": "documents/11-installation-deploiement.md",
   "kind": "mentionne",
   "to": "hub/env.exemple"
  },
  {
   "detail": "",
   "from": "documents/11-installation-deploiement.md",
   "kind": "mentionne",
   "to": "tools/build_prototype.py"
  },
  {
   "detail": "",
   "from": "documents/12-guide-pedagogique-developpeur.md",
   "kind": "mentionne",
   "to": "app/ui"
  },
  {
   "detail": "",
   "from": "documents/12-guide-pedagogique-developpeur.md",
   "kind": "mentionne",
   "to": "app/ui/app.js"
  },
  {
   "detail": "",
   "from": "documents/12-guide-pedagogique-developpeur.md",
   "kind": "mentionne",
   "to": "app/ui/index.html"
  },
  {
   "detail": "",
   "from": "documents/12-guide-pedagogique-developpeur.md",
   "kind": "mentionne",
   "to": "crates/dsdo-core"
  },
  {
   "detail": "",
   "from": "documents/12-guide-pedagogique-developpeur.md",
   "kind": "mentionne",
   "to": "crates/dsdo-core/src"
  },
  {
   "detail": "",
   "from": "documents/12-guide-pedagogique-developpeur.md",
   "kind": "mentionne",
   "to": "crates/dsdo-core/src/store.rs"
  },
  {
   "detail": "",
   "from": "documents/13-grille-competences-dwwm.md",
   "kind": "mentionne",
   "to": "app/ui"
  },
  {
   "detail": "",
   "from": "documents/13-grille-competences-dwwm.md",
   "kind": "mentionne",
   "to": "app/ui/index.html"
  },
  {
   "detail": "",
   "from": "documents/13-grille-competences-dwwm.md",
   "kind": "mentionne",
   "to": "hub/Dockerfile"
  },
  {
   "detail": "",
   "from": "documents/13-grille-competences-dwwm.md",
   "kind": "mentionne",
   "to": "hub/src"
  },
  {
   "detail": "",
   "from": "documents/13-grille-competences-dwwm.md",
   "kind": "mentionne",
   "to": "hub/src/routes"
  },
  {
   "detail": "",
   "from": "documents/13-grille-competences-dwwm.md",
   "kind": "mentionne",
   "to": "hub/src/routes/profils.rs"
  },
  {
   "detail": "",
   "from": "documents/13-grille-competences-dwwm.md",
   "kind": "mentionne",
   "to": "hub/web"
  },
  {
   "detail": "",
   "from": "documents/13-grille-competences-dwwm.md",
   "kind": "mentionne",
   "to": "hub/web/hub.js"
  },
  {
   "detail": "",
   "from": "documents/14-technical-overview-en.md",
   "kind": "mentionne",
   "to": "app/src-tauri"
  },
  {
   "detail": "",
   "from": "documents/14-technical-overview-en.md",
   "kind": "mentionne",
   "to": "app/ui"
  },
  {
   "detail": "",
   "from": "documents/14-technical-overview-en.md",
   "kind": "mentionne",
   "to": "crates/dsdo-core"
  },
  {
   "detail": "",
   "from": "documents/14-technical-overview-en.md",
   "kind": "mentionne",
   "to": "crates/dsdo-platform"
  },
  {
   "detail": "",
   "from": "documents/14-technical-overview-en.md",
   "kind": "mentionne",
   "to": "hub/openapi.yaml"
  },
  {
   "detail": "",
   "from": "documents/14-technical-overview-en.md",
   "kind": "mentionne",
   "to": "tests/e2e"
  },
  {
   "detail": "",
   "from": "documents/14-technical-overview-en.md",
   "kind": "mentionne",
   "to": "tests/e2e/ui_smoke.py"
  },
  {
   "detail": "",
   "from": "documents/15-explorateur-code/explorer.js",
   "kind": "mentionne",
   "to": "documents/15-explorateur-code"
  },
  {
   "detail": "",
   "from": "documents/15-explorateur-code/explorer.js",
   "kind": "mentionne",
   "to": "tools/build_code_map.py"
  },
  {
   "detail": "",
   "from": "documents/15-explorateur-code/index.html",
   "kind": "charge",
   "to": "documents/15-explorateur-code/data.js"
  },
  {
   "detail": "",
   "from": "documents/15-explorateur-code/index.html",
   "kind": "charge",
   "to": "documents/15-explorateur-code/explorer.css"
  },
  {
   "detail": "",
   "from": "documents/15-explorateur-code/index.html",
   "kind": "charge",
   "to": "documents/15-explorateur-code/explorer.js"
  },
  {
   "detail": "",
   "from": "documents/README.md",
   "kind": "mentionne",
   "to": "hub/README.md"
  },
  {
   "detail": "",
   "from": "documents/README.md",
   "kind": "mentionne",
   "to": "hub/openapi.yaml"
  },
  {
   "detail": "",
   "from": "documents/README.md",
   "kind": "mentionne",
   "to": "tools/build_code_map.py"
  },
  {
   "detail": "",
   "from": "hub/Cargo.toml",
   "kind": "mentionne",
   "to": "crates/dsdo-core"
  },
  {
   "detail": "",
   "from": "hub/Cargo.toml",
   "kind": "dépend de",
   "to": "crates/dsdo-core/Cargo.toml"
  },
  {
   "detail": "",
   "from": "hub/README.md",
   "kind": "mentionne",
   "to": "documents/03-tableau-agile"
  },
  {
   "detail": "",
   "from": "hub/README.md",
   "kind": "mentionne",
   "to": "documents/07-donnees"
  },
  {
   "detail": "",
   "from": "hub/README.md",
   "kind": "mentionne",
   "to": "documents/07-donnees/hub-schema-postgresql.sql"
  },
  {
   "detail": "",
   "from": "hub/README.md",
   "kind": "mentionne",
   "to": "hub/env.exemple"
  },
  {
   "detail": "",
   "from": "hub/README.md",
   "kind": "mentionne",
   "to": "tests/e2e"
  },
  {
   "detail": "",
   "from": "hub/README.md",
   "kind": "mentionne",
   "to": "tests/e2e/hub_smoke.py"
  },
  {
   "detail": "",
   "from": "hub/openapi.yaml",
   "kind": "mentionne",
   "to": "hub/src"
  },
  {
   "detail": "",
   "from": "hub/openapi.yaml",
   "kind": "mentionne",
   "to": "hub/src/routes"
  },
  {
   "detail": "",
   "from": "hub/src/config.rs",
   "kind": "mentionne",
   "to": "hub/web"
  },
  {
   "detail": "",
   "from": "hub/src/lib.rs",
   "kind": "déclare le module",
   "to": "hub/src/config.rs"
  },
  {
   "detail": "",
   "from": "hub/src/lib.rs",
   "kind": "déclare le module",
   "to": "hub/src/error.rs"
  },
  {
   "detail": "",
   "from": "hub/src/lib.rs",
   "kind": "déclare le module",
   "to": "hub/src/security.rs"
  },
  {
   "detail": "",
   "from": "hub/src/lib.rs",
   "kind": "déclare le module",
   "to": "hub/src/validation.rs"
  },
  {
   "detail": "",
   "from": "hub/src/main.rs",
   "kind": "mentionne",
   "to": "hub/README.md"
  },
  {
   "detail": "",
   "from": "hub/src/routes/mod.rs",
   "kind": "mentionne",
   "to": "hub/openapi.yaml"
  },
  {
   "detail": "",
   "from": "hub/src/routes/mod.rs",
   "kind": "déclare le module",
   "to": "hub/src/routes/auth.rs"
  },
  {
   "detail": "",
   "from": "hub/src/routes/mod.rs",
   "kind": "déclare le module",
   "to": "hub/src/routes/compte.rs"
  },
  {
   "detail": "",
   "from": "hub/src/routes/mod.rs",
   "kind": "déclare le module",
   "to": "hub/src/routes/licences.rs"
  },
  {
   "detail": "",
   "from": "hub/src/routes/mod.rs",
   "kind": "déclare le module",
   "to": "hub/src/routes/profils.rs"
  },
  {
   "detail": "model",
   "from": "hub/src/validation.rs",
   "kind": "importe",
   "to": "crates/dsdo-core/src/model.rs"
  },
  {
   "detail": "",
   "from": "hub/tests/api_postgres.rs",
   "kind": "mentionne",
   "to": "documents/07-donnees"
  },
  {
   "detail": "",
   "from": "hub/tests/api_postgres.rs",
   "kind": "mentionne",
   "to": "documents/07-donnees/hub-schema-postgresql.sql"
  },
  {
   "detail": "",
   "from": "hub/web/confidentialite.html",
   "kind": "charge",
   "to": "hub/web/favicon.svg"
  },
  {
   "detail": "",
   "from": "hub/web/confidentialite.html",
   "kind": "charge",
   "to": "hub/web/hub.css"
  },
  {
   "detail": "",
   "from": "hub/web/confidentialite.html",
   "kind": "charge",
   "to": "hub/web/index.html"
  },
  {
   "detail": "",
   "from": "hub/web/confidentialite.html",
   "kind": "charge",
   "to": "hub/web/mentions-legales.html"
  },
  {
   "detail": "",
   "from": "hub/web/index.html",
   "kind": "charge",
   "to": "hub/web/confidentialite.html"
  },
  {
   "detail": "",
   "from": "hub/web/index.html",
   "kind": "charge",
   "to": "hub/web/favicon.svg"
  },
  {
   "detail": "",
   "from": "hub/web/index.html",
   "kind": "charge",
   "to": "hub/web/hub.css"
  },
  {
   "detail": "",
   "from": "hub/web/index.html",
   "kind": "charge",
   "to": "hub/web/hub.js"
  },
  {
   "detail": "",
   "from": "hub/web/index.html",
   "kind": "charge",
   "to": "hub/web/mentions-legales.html"
  },
  {
   "detail": "",
   "from": "hub/web/mentions-legales.html",
   "kind": "charge",
   "to": "hub/web/confidentialite.html"
  },
  {
   "detail": "",
   "from": "hub/web/mentions-legales.html",
   "kind": "charge",
   "to": "hub/web/favicon.svg"
  },
  {
   "detail": "",
   "from": "hub/web/mentions-legales.html",
   "kind": "charge",
   "to": "hub/web/hub.css"
  },
  {
   "detail": "",
   "from": "hub/web/mentions-legales.html",
   "kind": "charge",
   "to": "hub/web/index.html"
  },
  {
   "detail": "",
   "from": "tests/e2e/board_smoke.py",
   "kind": "mentionne",
   "to": "documents/03-tableau-agile"
  },
  {
   "detail": "",
   "from": "tests/e2e/board_smoke.py",
   "kind": "mentionne",
   "to": "tests/e2e"
  },
  {
   "detail": "",
   "from": "tests/e2e/explorer_smoke.py",
   "kind": "mentionne",
   "to": "crates/dsdo-core"
  },
  {
   "detail": "",
   "from": "tests/e2e/explorer_smoke.py",
   "kind": "mentionne",
   "to": "crates/dsdo-core/src"
  },
  {
   "detail": "",
   "from": "tests/e2e/explorer_smoke.py",
   "kind": "mentionne",
   "to": "crates/dsdo-core/src/store.rs"
  },
  {
   "detail": "",
   "from": "tests/e2e/explorer_smoke.py",
   "kind": "mentionne",
   "to": "documents/15-explorateur-code"
  },
  {
   "detail": "",
   "from": "tests/e2e/explorer_smoke.py",
   "kind": "mentionne",
   "to": "tests/e2e"
  },
  {
   "detail": "",
   "from": "tests/e2e/hub_smoke.py",
   "kind": "mentionne",
   "to": "tests/e2e"
  },
  {
   "detail": "",
   "from": "tests/e2e/ui_smoke.py",
   "kind": "mentionne",
   "to": "app/ui"
  },
  {
   "detail": "",
   "from": "tests/e2e/ui_smoke.py",
   "kind": "mentionne",
   "to": "app/ui/index.html"
  },
  {
   "detail": "",
   "from": "tests/e2e/ui_smoke.py",
   "kind": "mentionne",
   "to": "tests/e2e"
  },
  {
   "detail": "",
   "from": "tools/build_code_map.py",
   "kind": "mentionne",
   "to": "app/src-tauri"
  },
  {
   "detail": "",
   "from": "tools/build_code_map.py",
   "kind": "mentionne",
   "to": "app/src-tauri/src"
  },
  {
   "detail": "",
   "from": "tools/build_code_map.py",
   "kind": "mentionne",
   "to": "app/src-tauri/src/lib.rs"
  },
  {
   "detail": "",
   "from": "tools/build_code_map.py",
   "kind": "mentionne",
   "to": "crates/dsdo-core"
  },
  {
   "detail": "",
   "from": "tools/build_code_map.py",
   "kind": "mentionne",
   "to": "crates/dsdo-core/src"
  },
  {
   "detail": "",
   "from": "tools/build_code_map.py",
   "kind": "mentionne",
   "to": "crates/dsdo-platform"
  },
  {
   "detail": "",
   "from": "tools/build_code_map.py",
   "kind": "mentionne",
   "to": "crates/dsdo-platform/src"
  },
  {
   "detail": "",
   "from": "tools/build_code_map.py",
   "kind": "mentionne",
   "to": "documents/15-explorateur-code"
  },
  {
   "detail": "",
   "from": "tools/build_code_map.py",
   "kind": "mentionne",
   "to": "documents/15-explorateur-code/data.js"
  },
  {
   "detail": "",
   "from": "tools/build_code_map.py",
   "kind": "mentionne",
   "to": "tools/code_map"
  },
  {
   "detail": "",
   "from": "tools/build_code_map.py",
   "kind": "mentionne",
   "to": "tools/code_map/descriptions.json"
  },
  {
   "detail": "",
   "from": "tools/build_prototype.py",
   "kind": "mentionne",
   "to": "app/ui"
  },
  {
   "detail": "",
   "from": "tools/build_prototype.py",
   "kind": "mentionne",
   "to": "documents/06-prototype"
  },
  {
   "detail": "",
   "from": "tools/build_prototype.py",
   "kind": "mentionne",
   "to": "documents/06-prototype/prototype-dsdo.html"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": ".github/workflows"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": ".github/workflows/ci.yml"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "app/src-tauri"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "app/src-tauri/Cargo.toml"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "app/src-tauri/build.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "app/src-tauri/capabilities"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "app/src-tauri/capabilities/default.json"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "app/src-tauri/icons"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "app/src-tauri/src"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "app/src-tauri/src/lib.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "app/src-tauri/src/main.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "app/src-tauri/src/service.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "app/src-tauri/tauri.conf.json"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "app/ui"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "app/ui/api.js"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "app/ui/app.js"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "app/ui/index.html"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "app/ui/styles.css"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "crates/dsdo-core"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "crates/dsdo-core/Cargo.toml"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "crates/dsdo-core/sql"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "crates/dsdo-core/sql/schema_v1.sql"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "crates/dsdo-core/src"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "crates/dsdo-core/src/geometry.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "crates/dsdo-core/src/icons.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "crates/dsdo-core/src/lib.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "crates/dsdo-core/src/model.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "crates/dsdo-core/src/presets.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "crates/dsdo-core/src/rules.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "crates/dsdo-core/src/store.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "crates/dsdo-platform"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "crates/dsdo-platform/Cargo.toml"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "crates/dsdo-platform/src"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "crates/dsdo-platform/src/desktop_dir.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "crates/dsdo-platform/src/lib.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "crates/dsdo-platform/src/mock.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "crates/dsdo-platform/src/windows.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/00-methode-agile.md"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/01-analyse-des-besoins.md"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/02-cahier-des-charges.md"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/03-tableau-agile"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/03-tableau-agile/board.css"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/03-tableau-agile/board.js"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/03-tableau-agile/data.js"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/03-tableau-agile/index.html"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/04-wireframes"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/04-wireframes/wireframes.html"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/05-maquettes"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/05-maquettes/img"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/05-maquettes/maquettes.html"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/06-prototype"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/06-prototype/README.md"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/06-prototype/prototype-dsdo.html"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/07-donnees"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/07-donnees/README.md"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/07-donnees/hub-jeu-essai-postgresql.sql"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/07-donnees/hub-requetes-postgresql.sql"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/07-donnees/hub-schema-postgresql.sql"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/07-donnees/hub-tests-negatifs-postgresql.sql"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/07-donnees/jeu-essai-sqlite.sql"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/07-donnees/requetes-sqlite.sql"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/08-architecture-technique.md"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/09-securite.md"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/10-tests-et-recette.md"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/11-installation-deploiement.md"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/12-guide-pedagogique-developpeur.md"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/13-grille-competences-dwwm.md"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/14-technical-overview-en.md"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/15-explorateur-code"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/15-explorateur-code/data.js"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/15-explorateur-code/explorer.css"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/15-explorateur-code/explorer.js"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/15-explorateur-code/index.html"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "documents/README.md"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/Cargo.toml"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/Dockerfile"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/README.md"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/docker"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/docker/02-mot-de-passe-hub-app.sh"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/env.exemple"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/openapi.yaml"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/src"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/src/config.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/src/error.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/src/lib.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/src/main.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/src/routes"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/src/routes/auth.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/src/routes/compte.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/src/routes/licences.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/src/routes/mod.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/src/routes/profils.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/src/security.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/src/validation.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/tests"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/tests/api_postgres.rs"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/web"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/web/confidentialite.html"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/web/favicon.svg"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/web/hub.css"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/web/hub.js"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/web/index.html"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/web/mentions-legales.html"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "hub/web/robots.txt"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "tests/e2e"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "tests/e2e/board_smoke.py"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "tests/e2e/explorer_smoke.py"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "tests/e2e/hub_smoke.py"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "tests/e2e/ui_smoke.py"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "tools/build_code_map.py"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "tools/build_prototype.py"
  },
  {
   "detail": "",
   "from": "tools/code_map/descriptions.json",
   "kind": "mentionne",
   "to": "tools/code_map"
  }
 ],
 "files": {
  ".dockerignore": {
   "kind": "config",
   "lines": null,
   "role": "Fichiers exclus du contexte de construction Docker (compilation, secrets .env, historique Git).",
   "size": 61
  },
  ".github/workflows/ci.yml": {
   "kind": "config",
   "lines": 222,
   "role": "Pipeline CI : format, clippy et tests Linux/Windows, test d'interface, scripts SQL (SQLite + PostgreSQL), audit de sécurité, Hub web (API sur PostgreSQL + navigateur), image Docker du Hub, installateurs Windows, contrôle de synchronisation des documents générés.",
   "size": 8471
  },
  ".gitignore": {
   "kind": "config",
   "lines": null,
   "role": "Fichiers à ne jamais versionner : compilation, bases locales, secrets (.env).",
   "size": 134
  },
  "AGENTS.md": {
   "kind": "config",
   "lines": 21,
   "role": "Consignes pour toute personne ou IA qui reprend le dépôt (règles Git, tests, sécurité).",
   "size": 2328
  },
  "BILAN_BASCULE_HORS_LIMITE.md": {
   "kind": "config",
   "lines": 87,
   "role": "Document de passation : état exact du projet et prochaine action.",
   "size": 7612
  },
  "Cargo.lock": {
   "kind": "config",
   "lines": 4802,
   "role": "Versions exactes de toutes les dépendances Rust (constructions reproductibles, audit).",
   "size": 116303
  },
  "Cargo.toml": {
   "kind": "config",
   "lines": 18,
   "role": "Workspace Rust : liste des crates et dépendances communes (serde, rusqlite…).",
   "size": 530
  },
  "README.md": {
   "kind": "config",
   "lines": 20,
   "role": "Présentation du projet et liens vers la documentation.",
   "size": 1507
  },
  "app/src-tauri/Cargo.toml": {
   "kind": "config",
   "lines": 24,
   "role": "Dépendances de l'application : tauri, plugin de raccourcis globaux, dsdo-core, dsdo-platform.",
   "size": 598
  },
  "app/src-tauri/build.rs": {
   "kind": "rust",
   "lines": 4,
   "role": "Script de construction Tauri (génère le contexte et les ressources Windows).",
   "size": 39
  },
  "app/src-tauri/capabilities/default.json": {
   "kind": "config",
   "lines": 13,
   "role": "Permissions minimales de la fenêtre principale (aucun accès fichiers/shell/HTTP).",
   "size": 380
  },
  "app/src-tauri/icons/128x128.png": {
   "kind": "image",
   "lines": null,
   "role": "Icône DSDO (générée), utilisée par la fenêtre et les installateurs.",
   "size": 762
  },
  "app/src-tauri/icons/128x128@2x.png": {
   "kind": "image",
   "lines": null,
   "role": "Icône DSDO (générée), utilisée par la fenêtre et les installateurs.",
   "size": 1581
  },
  "app/src-tauri/icons/32x32.png": {
   "kind": "image",
   "lines": null,
   "role": "Icône DSDO (générée), utilisée par la fenêtre et les installateurs.",
   "size": 237
  },
  "app/src-tauri/icons/icon.ico": {
   "kind": "image",
   "lines": null,
   "role": "Icône DSDO (générée), utilisée par la fenêtre et les installateurs.",
   "size": 15241
  },
  "app/src-tauri/icons/icon.png": {
   "kind": "image",
   "lines": null,
   "role": "Icône DSDO (générée), utilisée par la fenêtre et les installateurs.",
   "size": 3537
  },
  "app/src-tauri/src/lib.rs": {
   "kind": "rust",
   "lines": 160,
   "role": "CONTRÔLEUR : déclare les 15 commandes appelées par l'interface, enregistre les raccourcis Ctrl+Alt+0..9, ouvre la base et choisit le bureau réel ou simulé.",
   "size": 5123
  },
  "app/src-tauri/src/main.rs": {
   "kind": "rust",
   "lines": 7,
   "role": "Point d'entrée de l'exécutable : appelle run().",
   "size": 165
  },
  "app/src-tauri/src/service.rs": {
   "kind": "rust",
   "lines": 261,
   "role": "SERVICE (cas d'utilisation) : orchestre métier, base et système (ranger les fenêtres, placer la fenêtre active, ranger/restaurer les icônes).",
   "size": 9826
  },
  "app/src-tauri/tauri.conf.json": {
   "kind": "config",
   "lines": 37,
   "role": "Configuration Tauri : fenêtre, dossier de l'interface, politique de sécurité du contenu (CSP), installateurs.",
   "size": 971
  },
  "app/ui/api.js": {
   "kind": "web",
   "lines": 154,
   "role": "Adaptateur d'accès au back-end : commandes Tauri dans l'application, simulateur dans un navigateur.",
   "size": 8740
  },
  "app/ui/app.js": {
   "kind": "web",
   "lines": 344,
   "role": "Logique de l'interface : chargement, éditeur de zones (souris/clavier), règles, historique, notifications.",
   "size": 16313
  },
  "app/ui/index.html": {
   "kind": "web",
   "lines": 110,
   "role": "Structure HTML de l'interface : en-tête profils, écrans, actions, onglets (zones, règles, historique).",
   "size": 6066
  },
  "app/ui/styles.css": {
   "kind": "web",
   "lines": 65,
   "role": "Styles : thème sombre, composants, contrastes conformes, mise en page responsive.",
   "size": 5391
  },
  "compose.yaml": {
   "kind": "config",
   "lines": 37,
   "role": "Environnement de développement du Hub : PostgreSQL 16 (schéma appliqué au premier démarrage) + image de l'API. Secrets lus dans .env (non versionné).",
   "size": 1442
  },
  "crates/dsdo-core/Cargo.toml": {
   "kind": "config",
   "lines": 20,
   "role": "Dépendances du cœur ; la persistance SQLite est une option (feature store).",
   "size": 547
  },
  "crates/dsdo-core/sql/schema_v1.sql": {
   "kind": "sql",
   "lines": 84,
   "role": "MPD SQLite : tables, contraintes (CHECK, clés étrangères, index unique partiel), index.",
   "size": 3754
  },
  "crates/dsdo-core/src/geometry.rs": {
   "kind": "rust",
   "lines": 157,
   "role": "Rectangles en pixels et en fractions d'écran ; conversion sans trou entre zones voisines.",
   "size": 4964
  },
  "crates/dsdo-core/src/icons.rs": {
   "kind": "rust",
   "lines": 243,
   "role": "Catégories d'icônes, grille de cases, calcul du plan de rangement des icônes.",
   "size": 8926
  },
  "crates/dsdo-core/src/lib.rs": {
   "kind": "rust",
   "lines": 20,
   "role": "Point d'entrée du cœur : déclare les modules.",
   "size": 639
  },
  "crates/dsdo-core/src/model.rs": {
   "kind": "rust",
   "lines": 255,
   "role": "Modèle métier : écran, zone, disposition, profil ; validation ; zone sous un point.",
   "size": 8398
  },
  "crates/dsdo-core/src/presets.rs": {
   "kind": "rust",
   "lines": 105,
   "role": "Dispositions prédéfinies (colonnes, lignes, grilles, prioritaire).",
   "size": 3367
  },
  "crates/dsdo-core/src/rules.rs": {
   "kind": "rust",
   "lines": 218,
   "role": "Règles de fenêtres (motif *, titre, priorité) et calcul du plan de déplacement.",
   "size": 7582
  },
  "crates/dsdo-core/src/store.rs": {
   "kind": "rust",
   "lines": 459,
   "role": "ACCÈS AUX DONNÉES : SQLite (profils, règles, instantanés, réglages), requêtes paramétrées et transactions.",
   "size": 17901
  },
  "crates/dsdo-platform/Cargo.toml": {
   "kind": "config",
   "lines": 29,
   "role": "Dépendances de la couche système : windows-sys (Win32) uniquement sous Windows.",
   "size": 720
  },
  "crates/dsdo-platform/src/desktop_dir.rs": {
   "kind": "rust",
   "lines": 60,
   "role": "Retrouve le vrai fichier d'une icône (extension masquée, dossier ou fichier).",
   "size": 2122
  },
  "crates/dsdo-platform/src/lib.rs": {
   "kind": "rust",
   "lines": 115,
   "role": "Trait Desktop (interface système), application des plans, choix de l'implémentation native.",
   "size": 3957
  },
  "crates/dsdo-platform/src/mock.rs": {
   "kind": "rust",
   "lines": 207,
   "role": "Bureau simulé (2 écrans, 4 fenêtres, 11 icônes) pour les tests et le mode démo.",
   "size": 7756
  },
  "crates/dsdo-platform/src/windows.rs": {
   "kind": "rust",
   "lines": 400,
   "role": "Implémentation Windows (Win32) : écrans, fenêtres, déplacement, icônes du bureau via explorer.exe.",
   "size": 15418
  },
  "documents/00-methode-agile.md": {
   "kind": "doc",
   "lines": 82,
   "role": "Méthode agile suivie.",
   "size": 5693
  },
  "documents/01-analyse-des-besoins.md": {
   "kind": "doc",
   "lines": 113,
   "role": "Analyse des besoins.",
   "size": 6774
  },
  "documents/02-cahier-des-charges.md": {
   "kind": "doc",
   "lines": 115,
   "role": "Cahier des charges.",
   "size": 7573
  },
  "documents/03-tableau-agile/board.css": {
   "kind": "doc",
   "lines": 38,
   "role": "Styles du tableau agile.",
   "size": 3443
  },
  "documents/03-tableau-agile/board.js": {
   "kind": "doc",
   "lines": 187,
   "role": "Logique du tableau agile (vues, glisser-déposer, édition, export).",
   "size": 9866
  },
  "documents/03-tableau-agile/data.js": {
   "kind": "doc",
   "lines": 82,
   "role": "Données du tableau : backlog, sprints, cérémonies (à mettre à jour à chaque revue).",
   "size": 14269
  },
  "documents/03-tableau-agile/index.html": {
   "kind": "doc",
   "lines": 56,
   "role": "Page du tableau agile.",
   "size": 2627
  },
  "documents/04-wireframes/wireframes.html": {
   "kind": "doc",
   "lines": 116,
   "role": "Wireframes annotés.",
   "size": 8728
  },
  "documents/05-maquettes/img/m1-zones.png": {
   "kind": "doc",
   "lines": null,
   "role": "Capture de l'interface réelle (générée par Playwright).",
   "size": 125358
  },
  "documents/05-maquettes/img/m2-regles-fenetres.png": {
   "kind": "doc",
   "lines": null,
   "role": "Capture de l'interface réelle (générée par Playwright).",
   "size": 82455
  },
  "documents/05-maquettes/img/m3-regles-icones.png": {
   "kind": "doc",
   "lines": null,
   "role": "Capture de l'interface réelle (générée par Playwright).",
   "size": 101412
  },
  "documents/05-maquettes/img/m4-apercu-icones.png": {
   "kind": "doc",
   "lines": null,
   "role": "Capture de l'interface réelle (générée par Playwright).",
   "size": 132942
  },
  "documents/05-maquettes/img/m5-historique.png": {
   "kind": "doc",
   "lines": null,
   "role": "Capture de l'interface réelle (générée par Playwright).",
   "size": 73738
  },
  "documents/05-maquettes/img/m6-fenetre-etroite.png": {
   "kind": "doc",
   "lines": null,
   "role": "Capture de l'interface réelle (générée par Playwright).",
   "size": 125758
  },
  "documents/05-maquettes/maquettes.html": {
   "kind": "doc",
   "lines": 107,
   "role": "Charte et maquettes.",
   "size": 8615
  },
  "documents/06-prototype/README.md": {
   "kind": "doc",
   "lines": 28,
   "role": "Notice du prototype.",
   "size": 1985
  },
  "documents/06-prototype/prototype-dsdo.html": {
   "kind": "doc",
   "lines": 679,
   "role": "Prototype autonome (généré, ne pas modifier à la main).",
   "size": 36552
  },
  "documents/07-donnees/README.md": {
   "kind": "doc",
   "lines": 237,
   "role": "Méthode Merise pas à pas : règles de gestion → MCD → MLD → MPD.",
   "size": 18114
  },
  "documents/07-donnees/hub-jeu-essai-postgresql.sql": {
   "kind": "doc",
   "lines": 19,
   "role": "Jeu d'essai du Hub.",
   "size": 1478
  },
  "documents/07-donnees/hub-requetes-postgresql.sql": {
   "kind": "doc",
   "lines": 14,
   "role": "Requêtes du Hub, dont requête dans un document JSON.",
   "size": 1006
  },
  "documents/07-donnees/hub-schema-postgresql.sql": {
   "kind": "doc",
   "lines": 106,
   "role": "MPD PostgreSQL du Hub (licences, postes, JSONB, rôles).",
   "size": 5798
  },
  "documents/07-donnees/hub-tests-negatifs-postgresql.sql": {
   "kind": "doc",
   "lines": 16,
   "role": "Tests qui doivent être refusés par la base du Hub.",
   "size": 850
  },
  "documents/07-donnees/jeu-essai-sqlite.sql": {
   "kind": "doc",
   "lines": 49,
   "role": "Jeu d'essai de la base locale + contrôles qui doivent échouer.",
   "size": 2854
  },
  "documents/07-donnees/requetes-sqlite.sql": {
   "kind": "doc",
   "lines": 34,
   "role": "Requêtes de référence sur la base locale.",
   "size": 1482
  },
  "documents/08-architecture-technique.md": {
   "kind": "doc",
   "lines": 226,
   "role": "Architecture technique.",
   "size": 11554
  },
  "documents/09-securite.md": {
   "kind": "doc",
   "lines": 167,
   "role": "Sécurité.",
   "size": 17112
  },
  "documents/10-tests-et-recette.md": {
   "kind": "doc",
   "lines": 97,
   "role": "Tests et recette.",
   "size": 9820
  },
  "documents/11-installation-deploiement.md": {
   "kind": "doc",
   "lines": 108,
   "role": "Installation et déploiement.",
   "size": 8553
  },
  "documents/12-guide-pedagogique-developpeur.md": {
   "kind": "doc",
   "lines": 155,
   "role": "Guide pédagogique.",
   "size": 15064
  },
  "documents/13-grille-competences-dwwm.md": {
   "kind": "doc",
   "lines": 145,
   "role": "Grille DWWM.",
   "size": 12148
  },
  "documents/14-technical-overview-en.md": {
   "kind": "doc",
   "lines": 30,
   "role": "Synthèse technique en anglais.",
   "size": 3293
  },
  "documents/15-explorateur-code/data.js": {
   "kind": "doc",
   "lines": null,
   "role": "Données générées par tools/build_code_map.py (ne pas modifier à la main).",
   "size": 0
  },
  "documents/15-explorateur-code/explorer.css": {
   "kind": "doc",
   "lines": 62,
   "role": "Styles de l'explorateur.",
   "size": 5570
  },
  "documents/15-explorateur-code/explorer.js": {
   "kind": "doc",
   "lines": 323,
   "role": "Logique : arbre, panneaux, liens d'utilisation, tracés fléchés animés.",
   "size": 16559
  },
  "documents/15-explorateur-code/index.html": {
   "kind": "doc",
   "lines": 79,
   "role": "Page de ce document interactif.",
   "size": 4480
  },
  "documents/README.md": {
   "kind": "doc",
   "lines": 30,
   "role": "Index de la documentation et ordre de lecture.",
   "size": 3196
  },
  "hub/Cargo.toml": {
   "kind": "config",
   "lines": 35,
   "role": "Manifeste du crate dsdo-hub : axum, tokio-postgres, argon2, hmac/sha2 ; réutilise dsdo-core sans SQLite.",
   "size": 1004
  },
  "hub/Dockerfile": {
   "kind": "config",
   "lines": null,
   "role": "Image en deux étapes : compilation Rust puis image Debian minimale exécutée par un utilisateur sans privilèges (uid 10001).",
   "size": 657
  },
  "hub/README.md": {
   "kind": "config",
   "lines": 54,
   "role": "Mode d'emploi du Hub : contenu, lancement avec ou sans Docker, tests.",
   "size": 2616
  },
  "hub/docker/02-mot-de-passe-hub-app.sh": {
   "kind": "config",
   "lines": 8,
   "role": "Donne son mot de passe (venu de l'environnement) au compte applicatif hub_app à la création de la base.",
   "size": 318
  },
  "hub/env.exemple": {
   "kind": "config",
   "lines": null,
   "role": "Modèle de fichier .env (valeurs factices à remplacer) : mots de passe PostgreSQL, clé des jetons, sel des IP.",
   "size": 368
  },
  "hub/openapi.yaml": {
   "kind": "config",
   "lines": 228,
   "role": "Contrat OpenAPI 3.1 de l'API : routes, corps, codes de réponse (200/201/204/400/401/404/409/412/428/429).",
   "size": 8135
  },
  "hub/src/config.rs": {
   "kind": "rust",
   "lines": 97,
   "role": "Configuration par variables d'environnement ; refuse de démarrer sans secret de 32 caractères minimum.",
   "size": 3426
  },
  "hub/src/error.rs": {
   "kind": "rust",
   "lines": 85,
   "role": "Erreurs au format application/problem+json ; le détail technique reste dans le journal du serveur.",
   "size": 3042
  },
  "hub/src/lib.rs": {
   "kind": "rust",
   "lines": 134,
   "role": "Routeur (API + site statique), en-têtes de sécurité (CSP, nosniff, HSTS…), limite de 64 Kio, extracteurs AuthUser (jeton + compte non supprimé) et ClientIp.",
   "size": 5213
  },
  "hub/src/main.rs": {
   "kind": "rust",
   "lines": 33,
   "role": "Démarrage du serveur : lit la configuration, vérifie la base, écoute en HTTP avec l'adresse IP du client.",
   "size": 1241
  },
  "hub/src/routes/auth.rs": {
   "kind": "rust",
   "lines": 123,
   "role": "Inscription (réponse identique si l'adresse existe) et connexion (limitation des tentatives, journal avec IP hachée, jeton).",
   "size": 4781
  },
  "hub/src/routes/compte.rs": {
   "kind": "rust",
   "lines": 126,
   "role": "Mon compte, export de toutes mes données (RGPD art. 15/20), suppression confirmée par mot de passe en une transaction (art. 17).",
   "size": 4624
  },
  "hub/src/routes/licences.rs": {
   "kind": "rust",
   "lines": 171,
   "role": "Licences et postes : liste, activation (409 au-delà du maximum, garanti par le déclencheur SQL), libération, vérification d'une clé par l'application.",
   "size": 6515
  },
  "hub/src/routes/mod.rs": {
   "kind": "rust",
   "lines": 46,
   "role": "Table des routes /api/v1, en-tête Cache-Control: no-store, sonde /sante.",
   "size": 1875
  },
  "hub/src/routes/profils.rs": {
   "kind": "rust",
   "lines": 158,
   "role": "Synchronisation des profils avec verrou optimiste : ETag, If-Match (412 si modifié ailleurs), If-None-Match: * pour créer, 428 sinon.",
   "size": 5993
  },
  "hub/src/security.rs": {
   "kind": "rust",
   "lines": 190,
   "role": "Argon2id (mots de passe), jetons HS256 de 15 min (alg imposé, signature en temps constant), SHA-256 des clés et empreintes, HMAC des IP.",
   "size": 8406
  },
  "hub/src/validation.rs": {
   "kind": "rust",
   "lines": 160,
   "role": "Validation serveur : e-mail, mot de passe (12 à 128 caractères), noms, système, empreinte, document de profil validé par dsdo-core.",
   "size": 6263
  },
  "hub/tests/api_postgres.rs": {
   "kind": "rust",
   "lines": 345,
   "role": "Parcours complet sur PostgreSQL 16 avec le compte hub_app : inscription, connexion, 429, licences, 409, profils, 412, 413, export, suppression, moindre privilège.",
   "size": 17471
  },
  "hub/web/confidentialite.html": {
   "kind": "web",
   "lines": 57,
   "role": "Politique de confidentialité : données, finalités, bases légales, durées, droits, sécurité (modèle à faire valider).",
   "size": 3788
  },
  "hub/web/favicon.svg": {
   "kind": "config",
   "lines": 2,
   "role": "Icône du site (deux zones, aux couleurs de DSDO).",
   "size": 178
  },
  "hub/web/hub.css": {
   "kind": "web",
   "lines": 83,
   "role": "Styles du site, mobile d'abord (élargi à partir de 720 px), cibles tactiles de 44 px, contrastes vérifiés.",
   "size": 5119
  },
  "hub/web/hub.js": {
   "kind": "web",
   "lines": 279,
   "role": "Appels fetch à l'API, jeton gardé en mémoire uniquement, affichage par textContent (pas de XSS), onglets accessibles au clavier, export JSON.",
   "size": 10028
  },
  "hub/web/index.html": {
   "kind": "web",
   "lines": 125,
   "role": "Page unique du site : vitrine (SEO : titre, description, Open Graph), connexion, inscription avec consentement, espace client à onglets.",
   "size": 7110
  },
  "hub/web/mentions-legales.html": {
   "kind": "web",
   "lines": 34,
   "role": "Mentions légales (LCEN art. 6) : modèle avec les champs éditeur/hébergeur à compléter.",
   "size": 1812
  },
  "hub/web/robots.txt": {
   "kind": "config",
   "lines": 4,
   "role": "Indexation : vitrine et pages légales autorisées, API exclue.",
   "size": 127
  },
  "rustfmt.toml": {
   "kind": "config",
   "lines": 3,
   "role": "Règles de formatage du code Rust.",
   "size": 45
  },
  "tests/e2e/board_smoke.py": {
   "kind": "script",
   "lines": 32,
   "role": "Test de bout en bout du tableau agile : nombre de cartes égal à data.js, filtre par sprint, aucune erreur JavaScript.",
   "size": 1429
  },
  "tests/e2e/explorer_smoke.py": {
   "kind": "script",
   "lines": 63,
   "role": "Scénario automatisé du document explicatif interactif (boîte de document, dossier, liens, tracé complet).",
   "size": 2900
  },
  "tests/e2e/hub_smoke.py": {
   "kind": "script",
   "lines": 149,
   "role": "Test de bout en bout du site du Hub dans Chrome : en-têtes, inscription, connexion, licences, profils, export, mobile, suppression, pages légales.",
   "size": 7204
  },
  "tests/e2e/ui_smoke.py": {
   "kind": "script",
   "lines": 89,
   "role": "Scénario utilisateur automatisé sur l'interface et le prototype (dont test anti-XSS).",
   "size": 3682
  },
  "tools/build_code_map.py": {
   "kind": "script",
   "lines": 223,
   "role": "Génère les données de l'explorateur de code en lisant le dépôt ; vérifie que tout est décrit et que les parcours existent toujours.",
   "size": 9424
  },
  "tools/build_prototype.py": {
   "kind": "script",
   "lines": 27,
   "role": "Génère le prototype autonome à partir de app/ui.",
   "size": 1308
  },
  "tools/code_map/descriptions.json": {
   "kind": "config",
   "lines": 792,
   "role": "Descriptions des dossiers/fichiers/documents et définition des parcours fléchés (vérifiés contre le code).",
   "size": 39283
  }
 },
 "flows": [
  {
   "desc": "Clic sur « Ranger les icônes » : sauvegarde des positions puis déplacement de chaque icône dans sa zone.",
   "id": "ranger-icones",
   "steps": [
    {
     "label": "Clique sur « Ranger les icônes »",
     "line": null,
     "node": "@user"
    },
    {
     "label": "Le bouton #arrangeIconsBtn est défini dans la page",
     "line": 36,
     "node": "app/ui/index.html",
     "symbol": "arrangeIconsBtn"
    },
    {
     "label": "Le gestionnaire de clic appelle call(\"arrange_icons\")",
     "line": 335,
     "node": "app/ui/app.js",
     "symbol": "\"arrange_icons\""
    },
    {
     "label": "invoke() envoie la commande au processus Rust (IPC)",
     "line": 11,
     "node": "app/ui/api.js",
     "symbol": "tauri.invoke"
    },
    {
     "label": "Commande Tauri arrange_icons : verrouille le service",
     "line": 73,
     "node": "app/src-tauri/src/lib.rs",
     "symbol": "fn arrange_icons"
    },
    {
     "label": "Cas d'utilisation : calculer, sauvegarder, appliquer",
     "line": 171,
     "node": "app/src-tauri/src/service.rs",
     "symbol": "pub fn arrange_icons"
    },
    {
     "label": "Lit noms et positions des icônes dans explorer.exe",
     "line": 352,
     "node": "crates/dsdo-platform/src/windows.rs",
     "symbol": "fn desktop_icons"
    },
    {
     "label": "explorer.exe répond (ListView du bureau)",
     "line": null,
     "node": "@windows"
    },
    {
     "label": "Calcule la case cible de chaque icône (catégorie → zone)",
     "line": 135,
     "node": "crates/dsdo-core/src/icons.rs",
     "symbol": "pub fn plan_icons"
    },
    {
     "label": "Enregistre l'instantané des positions actuelles (transaction)",
     "line": 253,
     "node": "crates/dsdo-core/src/store.rs",
     "symbol": "pub fn save_snapshot"
    },
    {
     "label": "Écriture dans dsdo.sqlite",
     "line": null,
     "node": "@sqlite"
    },
    {
     "label": "Applique le plan icône par icône (échecs non bloquants)",
     "line": 66,
     "node": "crates/dsdo-platform/src/lib.rs",
     "symbol": "pub fn apply_icon_placements"
    },
    {
     "label": "Place chaque icône (LVM_SETITEMPOSITION32)",
     "line": 390,
     "node": "crates/dsdo-platform/src/windows.rs",
     "symbol": "SendMessageW(lv, LVM_SETITEMPOSITION32"
    },
    {
     "label": "Les icônes bougent sur le bureau",
     "line": null,
     "node": "@windows"
    },
    {
     "label": "Retour : notification « N icône(s) rangée(s) »",
     "line": 336,
     "node": "app/ui/app.js",
     "symbol": "icône(s) rangée(s)"
    },
    {
     "label": "Voit le résultat",
     "line": null,
     "node": "@user"
    }
   ],
   "title": "Ranger les icônes du bureau"
  },
  {
   "desc": "Un raccourci global place la fenêtre au premier plan dans la zone N de son écran.",
   "id": "raccourci-zone",
   "steps": [
    {
     "label": "Presse Ctrl+Alt+3",
     "line": null,
     "node": "@user"
    },
    {
     "label": "Windows transmet le raccourci global",
     "line": null,
     "node": "@windows"
    },
    {
     "label": "Le plugin de raccourcis identifie le chiffre",
     "line": 112,
     "node": "app/src-tauri/src/lib.rs",
     "symbol": "with_handler"
    },
    {
     "label": "Cas d'utilisation snap_foreground(2)",
     "line": 140,
     "node": "app/src-tauri/src/service.rs",
     "symbol": "pub fn snap_foreground"
    },
    {
     "label": "Charge le profil actif",
     "line": 169,
     "node": "crates/dsdo-core/src/store.rs",
     "symbol": "pub fn active_profile"
    },
    {
     "label": "Lecture dans dsdo.sqlite",
     "line": null,
     "node": "@sqlite"
    },
    {
     "label": "Récupère la fenêtre active et son écran",
     "line": 316,
     "node": "crates/dsdo-platform/src/windows.rs",
     "symbol": "fn foreground_window"
    },
    {
     "label": "Trouve la disposition de cet écran",
     "line": 182,
     "node": "crates/dsdo-core/src/model.rs",
     "symbol": "pub fn layout_for"
    },
    {
     "label": "Convertit la zone en pixels (marge appliquée)",
     "line": 86,
     "node": "crates/dsdo-core/src/geometry.rs",
     "symbol": "pub fn to_pixels"
    },
    {
     "label": "Compense les bordures invisibles puis SetWindowPos",
     "line": 336,
     "node": "crates/dsdo-platform/src/windows.rs",
     "symbol": "let ok = SetWindowPos("
    },
    {
     "label": "La fenêtre occupe la zone 3",
     "line": null,
     "node": "@windows"
    }
   ],
   "title": "Ctrl+Alt+N : placer la fenêtre active"
  },
  {
   "desc": "Bouton « Ranger les fenêtres » (ou Ctrl+Alt+0) : chaque fenêtre qui correspond à une règle va dans sa zone.",
   "id": "ranger-fenetres",
   "steps": [
    {
     "label": "Clique sur « Ranger les fenêtres »",
     "line": null,
     "node": "@user"
    },
    {
     "label": "call(\"arrange_windows\", { snapUnmatched })",
     "line": 324,
     "node": "app/ui/app.js",
     "symbol": "\"arrange_windows\""
    },
    {
     "label": "IPC vers Rust",
     "line": 11,
     "node": "app/ui/api.js",
     "symbol": "tauri.invoke"
    },
    {
     "label": "Commande Tauri",
     "line": 61,
     "node": "app/src-tauri/src/lib.rs",
     "symbol": "fn arrange_windows"
    },
    {
     "label": "Charge profil + règles, lit écrans et fenêtres",
     "line": 129,
     "node": "app/src-tauri/src/service.rs",
     "symbol": "pub fn arrange_windows"
    },
    {
     "label": "Règles triées par priorité (requête paramétrée)",
     "line": 198,
     "node": "crates/dsdo-core/src/store.rs",
     "symbol": "pub fn window_rules"
    },
    {
     "label": "Lecture dans dsdo.sqlite",
     "line": null,
     "node": "@sqlite"
    },
    {
     "label": "Énumère les fenêtres visibles (EnumWindows)",
     "line": 309,
     "node": "crates/dsdo-platform/src/windows.rs",
     "symbol": "EnumWindows(Some(enum_window)"
    },
    {
     "label": "Calcule les déplacements (glob_match, priorité, écran cible)",
     "line": 94,
     "node": "crates/dsdo-core/src/rules.rs",
     "symbol": "pub fn plan_windows"
    },
    {
     "label": "Applique les déplacements",
     "line": 54,
     "node": "crates/dsdo-platform/src/lib.rs",
     "symbol": "pub fn apply_window_moves"
    },
    {
     "label": "Les fenêtres se placent",
     "line": null,
     "node": "@windows"
    },
    {
     "label": "Notification du résultat",
     "line": 325,
     "node": "app/ui/app.js",
     "symbol": "fenêtre(s) rangée(s)"
    },
    {
     "label": "Voit le résultat",
     "line": null,
     "node": "@user"
    }
   ],
   "title": "Ranger toutes les fenêtres selon les règles"
  },
  {
   "desc": "Après avoir dessiné ses zones, l'utilisateur clique « Enregistrer » : validation puis écriture transactionnelle.",
   "id": "enregistrer-disposition",
   "steps": [
    {
     "label": "Clique sur « Enregistrer »",
     "line": null,
     "node": "@user"
    },
    {
     "label": "Assemble le profil et appelle save_profile",
     "line": 276,
     "node": "app/ui/app.js",
     "symbol": "\"save_profile\""
    },
    {
     "label": "IPC vers Rust (JSON → types Rust stricts)",
     "line": 11,
     "node": "app/ui/api.js",
     "symbol": "tauri.invoke"
    },
    {
     "label": "Commande Tauri",
     "line": 33,
     "node": "app/src-tauri/src/lib.rs",
     "symbol": "fn save_profile"
    },
    {
     "label": "Service",
     "line": 90,
     "node": "app/src-tauri/src/service.rs",
     "symbol": "pub fn save_profile"
    },
    {
     "label": "Validation métier (zones dans l'écran, couleurs, nombre)",
     "line": 117,
     "node": "crates/dsdo-core/src/model.rs",
     "symbol": "pub fn validate"
    },
    {
     "label": "Transaction : profil, dispositions, zones",
     "line": 71,
     "node": "crates/dsdo-core/src/store.rs",
     "symbol": "pub fn save_profile"
    },
    {
     "label": "Contraintes SQL : deuxième barrière",
     "line": 35,
     "node": "crates/dsdo-core/sql/schema_v1.sql",
     "symbol": "CHECK (x + w <= 1.000001"
    },
    {
     "label": "Écriture dans dsdo.sqlite",
     "line": null,
     "node": "@sqlite"
    },
    {
     "label": "Notification « Disposition enregistrée »",
     "line": 314,
     "node": "app/ui/app.js",
     "symbol": "Disposition enregistrée"
    },
    {
     "label": "Voit la confirmation",
     "line": null,
     "node": "@user"
    }
   ],
   "title": "Enregistrer une disposition de zones"
  },
  {
   "desc": "Ce qui se passe entre le double-clic et l'affichage des zones.",
   "id": "demarrage",
   "steps": [
    {
     "label": "Lance DSDO",
     "line": null,
     "node": "@user"
    },
    {
     "label": "Point d'entrée",
     "line": 5,
     "node": "app/src-tauri/src/main.rs",
     "symbol": "dsdo_app_lib::run"
    },
    {
     "label": "Configuration : fenêtre, CSP, dossier ui",
     "line": 21,
     "node": "app/src-tauri/tauri.conf.json",
     "symbol": "\"csp\""
    },
    {
     "label": "Droits minimaux de la fenêtre",
     "line": 7,
     "node": "app/src-tauri/capabilities/default.json",
     "symbol": "core:default"
    },
    {
     "label": "setup : ouvre la base, choisit le bureau, raccourcis",
     "line": 129,
     "node": "app/src-tauri/src/lib.rs",
     "symbol": "Store::open"
    },
    {
     "label": "Applique le schéma si base neuve, refuse une base trop récente",
     "line": 50,
     "node": "crates/dsdo-core/src/store.rs",
     "symbol": "fn init"
    },
    {
     "label": "Création des tables",
     "line": 5,
     "node": "crates/dsdo-core/sql/schema_v1.sql",
     "symbol": "CREATE TABLE IF NOT EXISTS profile"
    },
    {
     "label": "dsdo.sqlite créé ou ouvert",
     "line": null,
     "node": "@sqlite"
    },
    {
     "label": "Premier lancement : profil « Par défaut »",
     "line": 48,
     "node": "app/src-tauri/src/service.rs",
     "symbol": "pub fn ensure_default_profile"
    },
    {
     "label": "La WebView charge la page et ses scripts",
     "line": 9,
     "node": "app/ui/index.html",
     "symbol": "app.js"
    },
    {
     "label": "refresh() demande overview (écrans, profils, préréglages)",
     "line": 52,
     "node": "app/ui/app.js",
     "symbol": "\"overview\""
    },
    {
     "label": "Détection des écrans",
     "line": 300,
     "node": "crates/dsdo-platform/src/windows.rs",
     "symbol": "EnumDisplayMonitors(null_mut()"
    },
    {
     "label": "Affiche les zones de l'écran principal",
     "line": 90,
     "node": "app/ui/app.js",
     "symbol": "function renderScreen"
    },
    {
     "label": "Voit ses écrans et ses zones",
     "line": null,
     "node": "@user"
    }
   ],
   "title": "Démarrage de l'application"
  },
  {
   "desc": "Chemin d'une modification du développeur jusqu'aux installateurs.",
   "id": "ci",
   "steps": [
    {
     "label": "Le développeur pousse un commit",
     "line": null,
     "node": "@user"
    },
    {
     "label": "GitHub Actions lance les jobs",
     "line": 20,
     "node": ".github/workflows/ci.yml",
     "symbol": "qualite-linux"
    },
    {
     "label": "cargo fmt / clippy / test sur tout le workspace",
     "line": 1,
     "node": "Cargo.toml",
     "symbol": "[workspace]"
    },
    {
     "label": "Scénario d'interface (app/ui et prototype)",
     "line": 12,
     "node": "tests/e2e/ui_smoke.py",
     "symbol": "sync_playwright"
    },
    {
     "label": "Le prototype doit être à jour",
     "line": 25,
     "node": "tools/build_prototype.py",
     "symbol": "OUT.write_text"
    },
    {
     "label": "Cet explorateur doit être à jour et ses parcours valides",
     "line": 12,
     "node": "tools/build_code_map.py",
     "symbol": "--check"
    },
    {
     "label": "Scripts SQL sur PostgreSQL 16",
     "line": 7,
     "node": "documents/07-donnees/hub-schema-postgresql.sql",
     "symbol": "CREATE SCHEMA"
    },
    {
     "label": "cargo audit sur les versions exactes",
     "line": 1895,
     "node": "Cargo.lock",
     "symbol": "libsqlite3-sys"
    },
    {
     "label": "Construction des installateurs MSI et NSIS",
     "line": 26,
     "node": "app/src-tauri/tauri.conf.json",
     "symbol": "\"nsis\""
    },
    {
     "label": "Artefacts téléchargeables, CI verte ou rouge",
     "line": null,
     "node": "@user"
    }
   ],
   "title": "Un push déclenche la CI"
  },
  {
   "desc": "Du formulaire de connexion au jeton d'accès, avec limitation des tentatives.",
   "id": "connexion-hub",
   "steps": [
    {
     "label": "Saisit e-mail et mot de passe",
     "line": null,
     "node": "@user"
    },
    {
     "label": "Formulaire de connexion",
     "line": 55,
     "node": "hub/web/index.html",
     "symbol": "id=\"formConnexion\""
    },
    {
     "label": "Contrôle de forme puis fetch POST /api/v1/auth/connexion",
     "line": 85,
     "node": "hub/web/hub.js",
     "symbol": "async function connexion"
    },
    {
     "label": "Requête HTTPS (JSON)",
     "line": null,
     "node": "@navigateur"
    },
    {
     "label": "Routeur : taille maximale, en-têtes de sécurité",
     "line": 132,
     "node": "hub/src/lib.rs",
     "symbol": "RequestBodyLimitLayer::new"
    },
    {
     "label": "Aiguillage vers le gestionnaire",
     "line": 27,
     "node": "hub/src/routes/mod.rs",
     "symbol": "\"/auth/connexion\""
    },
    {
     "label": "Compte les échecs récents (IP hachée, compte) : 429 au-delà de 5",
     "line": 59,
     "node": "hub/src/routes/auth.rs",
     "symbol": "pub async fn connexion"
    },
    {
     "label": "SELECT sur hub.journal_connexion puis hub.utilisateur",
     "line": null,
     "node": "@postgres"
    },
    {
     "label": "Vérification Argon2id (hachage factice si compte inconnu)",
     "line": 35,
     "node": "hub/src/security.rs",
     "symbol": "pub fn verify_password"
    },
    {
     "label": "Émet un jeton HS256 de 15 minutes",
     "line": 95,
     "node": "hub/src/security.rs",
     "symbol": "pub fn issue_token"
    },
    {
     "label": "Jeton gardé en mémoire, espace client affiché",
     "line": 125,
     "node": "hub/web/hub.js",
     "symbol": "async function afficherEspace"
    }
   ],
   "title": "Se connecter au Hub"
  },
  {
   "desc": "Un PC envoie un profil ; si un autre PC l'a modifié entre-temps, le serveur refuse (412).",
   "id": "synchro-profil",
   "steps": [
    {
     "label": "Modifie un profil sur son PC",
     "line": null,
     "node": "@user"
    },
    {
     "label": "Contrat : PUT avec If-Match \"version\"",
     "line": 198,
     "node": "hub/openapi.yaml",
     "symbol": "/profils/{nom}:"
    },
    {
     "label": "Vérifie le jeton et que le compte existe toujours",
     "line": 66,
     "node": "hub/src/lib.rs",
     "symbol": "impl<S> FromRequestParts<S> for AuthUser"
    },
    {
     "label": "Lit If-Match / If-None-Match",
     "line": 78,
     "node": "hub/src/routes/profils.rs",
     "symbol": "pub async fn enregistrer"
    },
    {
     "label": "Valide le document",
     "line": 87,
     "node": "hub/src/validation.rs",
     "symbol": "pub fn sync_document"
    },
    {
     "label": "Même validation des dispositions que l'application de bureau",
     "line": 117,
     "node": "crates/dsdo-core/src/model.rs",
     "symbol": "pub fn validate"
    },
    {
     "label": "UPDATE atomique seulement si la version correspond",
     "line": 120,
     "node": "hub/src/routes/profils.rs",
     "symbol": "AND version = $3 RETURNING version"
    },
    {
     "label": "hub.profil_synchro (JSONB, version + 1)",
     "line": null,
     "node": "@postgres"
    },
    {
     "label": "Réponse 200 avec le nouvel ETag, ou 412 si conflit",
     "line": 23,
     "node": "hub/src/routes/profils.rs",
     "symbol": "fn with_etag"
    }
   ],
   "title": "Synchroniser un profil (verrou optimiste)"
  }
 ],
 "folders": {
  ".": "Racine du dépôt : configuration du workspace Rust, consignes et passation.",
  ".github": "Configuration GitHub.",
  ".github/workflows": "Pipelines d'intégration continue (GitHub Actions).",
  "app": "Application de bureau : front-end (ui) et back-end Tauri (src-tauri).",
  "app/src-tauri": "BACK-END de l'application : processus Rust Tauri qui reçoit les commandes de l'interface.",
  "app/src-tauri/capabilities": "Droits accordés à la fenêtre (sécurité Tauri : moindre privilège).",
  "app/src-tauri/icons": "Icônes de l'application et des installateurs.",
  "app/src-tauri/src": "Code Rust de l'application : point d'entrée, commandes, service.",
  "app/ui": "FRONT-END : interface HTML/CSS/JS exécutée dans la WebView (ou seule dans un navigateur, en mode démo).",
  "crates": "Bibliothèques Rust internes, réutilisables et testées indépendamment de l'application.",
  "crates/dsdo-core": "Cœur MÉTIER sans dépendance au système : zones, règles, icônes, base SQLite.",
  "crates/dsdo-core/sql": "Scripts SQL du modèle physique (MPD) de la base locale.",
  "crates/dsdo-core/src": "Modules du cœur métier.",
  "crates/dsdo-platform": "Couche SYSTÈME : accès aux écrans, fenêtres et icônes (Windows, simulé).",
  "crates/dsdo-platform/src": "Implémentations du trait Desktop.",
  "documents": "Toute la documentation du projet, dans l'ordre de la méthode agile.",
  "documents/03-tableau-agile": "Tableau agile façon Trello (HTML/CSS/JS).",
  "documents/04-wireframes": "Wireframes basse fidélité.",
  "documents/05-maquettes": "Charte graphique et maquettes haute fidélité.",
  "documents/05-maquettes/img": "Captures de l'interface réelle utilisées comme maquettes.",
  "documents/06-prototype": "Prototype cliquable autonome.",
  "documents/07-donnees": "Modélisation des données (MCD, MLD, MPD) et scripts SQL.",
  "documents/15-explorateur-code": "Ce document explicatif interactif (généré depuis le code).",
  "hub": "DSDO Hub (sprint 5) : API REST Rust (axum) + site web, adossés à PostgreSQL 16. Comptes, licences, postes, profils synchronisés, droits RGPD.",
  "hub/docker": "Scripts d'initialisation du conteneur PostgreSQL (docker compose).",
  "hub/src": "Code serveur du Hub : démarrage, routeur, sécurité, validation, configuration.",
  "hub/src/routes": "Gestionnaires HTTP de l'API /api/v1, un fichier par ressource (auth, compte, licences, profils).",
  "hub/tests": "Test d'intégration du Hub sur une vraie base PostgreSQL (lancé par la CI avec --include-ignored).",
  "hub/web": "Site du Hub servi par l'API : vitrine, espace client, pages légales. HTML/CSS/JS sans dépendance, CSP stricte.",
  "tests": "Tests automatisés hors Rust.",
  "tests/e2e": "Tests de bout en bout de l'interface (Playwright).",
  "tools": "Scripts d'outillage (génération des documents synchronisés avec le code).",
  "tools/code_map": "Descriptions et parcours utilisés pour générer l'explorateur de code."
 },
 "pseudo": {
  "@navigateur": "Navigateur du client (site du Hub)",
  "@postgres": "Serveur PostgreSQL 16, schéma hub (hors dépôt)",
  "@sqlite": "Fichier dsdo.sqlite dans %APPDATA% (hors dépôt)",
  "@user": "Utilisateur (souris, clavier, développeur)",
  "@windows": "Windows : user32, DWM, explorer.exe (hors dépôt)"
 }
};

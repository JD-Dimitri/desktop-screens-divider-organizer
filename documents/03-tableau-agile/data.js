/* Données de référence du tableau agile DSDO (état vérifié au 14/12/2026).
 * Le tableau enregistre vos modifications dans le navigateur (localStorage) ;
 * « Réinitialiser » revient à ces données. Mettez ce fichier à jour à chaque revue de sprint.
 */
window.BOARD_DATA = {
  version: "2026-12-14 (S5)",
  columns: [
    { id: "backlog", title: "Backlog produit" },
    { id: "todo", title: "À faire (sprint)" },
    { id: "doing", title: "En cours" },
    { id: "review", title: "En revue / à valider" },
    { id: "done", title: "Fait" }
  ],
  epics: [
    { id: "E0", title: "Cadrage et documentation", color: "#6B7A90" },
    { id: "E1", title: "Zones et dispositions", color: "#4F7CFF" },
    { id: "E2", title: "Fenêtres", color: "#22B07D" },
    { id: "E3", title: "Icônes du bureau", color: "#F2A93B" },
    { id: "E4", title: "Qualité, sécurité, livraison", color: "#E5546C" },
    { id: "E5", title: "DSDO Hub web (licences, comptes, synchro)", color: "#8E6CF0" },
    { id: "E6", title: "Multi-plateforme et vente", color: "#1FB5C9" }
  ],
  sprints: [
    { id: "S0", name: "Sprint 0 - Cadrage", goal: "Comprendre le besoin, cadrer, concevoir (maquettes, données), outiller (Git, CI).", start: "2026-12-14", end: "2026-12-14", status: "terminé" },
    { id: "S1", name: "Sprint 1 - Cœur", goal: "Logique métier testée : zones, préréglages, règles, icônes, base SQLite.", start: "2026-12-14", end: "2026-12-14", status: "terminé" },
    { id: "S2", name: "Sprint 2 - Windows + appli", goal: "Brancher Windows (écrans, fenêtres, icônes) et livrer l'application Tauri utilisable.", start: "2026-12-14", end: "2026-12-28", status: "en cours (validation sur PC Windows)" },
    { id: "S3", name: "Sprint 3 - Confort", goal: "Glisser-déposer avec surimpression, zone de notification, démarrage avec Windows.", start: "2026-12-29", end: "2027-01-11", status: "planifié" },
    { id: "S4", name: "Sprint 4 - Étendre", goal: "Icônes multi-écrans, import/export, anglais.", start: "2027-01-12", end: "2027-01-25", status: "planifié" },
    { id: "S5", name: "Sprint 5 - Hub web", goal: "Site et API : comptes, licences, synchronisation des profils.", start: "2027-01-26", end: "2027-02-08", status: "en cours (avancé : API et site faits, en revue)" },
    { id: "S6", name: "Sprint 6 - Vente", goal: "macOS / Linux, signature de code, mise en vente.", start: "2027-02-09", end: "2027-02-22", status: "planifié" }
  ],
  cards: [
    // ---- Sprint 0
    { id: "US-00", epic: "E0", sprint: "S0", col: "done", pts: 3, title: "Analyse des besoins et personas", story: "En tant que PO, je veux formaliser les besoins afin de prioriser.", ac: ["Personas", "MoSCoW", "Cas d'utilisation"], proof: "documents/01-analyse-des-besoins.md" },
    { id: "US-01", epic: "E0", sprint: "S0", col: "done", pts: 3, title: "Cahier des charges", story: "En tant que PO, je veux un cahier des charges afin d'avoir une référence partagée.", ac: ["EF avec critères Given/When/Then", "ENF", "Planning"], proof: "documents/02-cahier-des-charges.md" },
    { id: "US-02", epic: "E0", sprint: "S0", col: "done", pts: 5, title: "Wireframes, maquettes, prototype", story: "En tant qu'utilisateur, je veux voir l'interface avant le code afin de la valider.", ac: ["Wireframes 4 écrans", "Charte graphique", "Prototype cliquable"], proof: "documents/04-wireframes, 05-maquettes, 06-prototype" },
    { id: "US-03", epic: "E0", sprint: "S0", col: "done", pts: 5, title: "MCD, MLD, MPD", story: "En tant que développeur, je veux un modèle de données validé afin de coder la persistance.", ac: ["Règles de gestion", "Dictionnaire", "Script SQL"], proof: "documents/07-donnees" },
    { id: "US-05", epic: "E0", sprint: "S0", col: "done", pts: 5, title: "Document explicatif interactif (go_doc_exp_int)", story: "En tant que développeur ou jury, je veux voir le chemin technique d'une fonctionnalité sans ouvrir le code.", ac: ["Boîte explicative par document", "Arborescence réelle, rôles, utilisé par / utilise", "Tracés fléchés animés", "Synchronisé avec le code (vérifié en CI)"], proof: "documents/15-explorateur-code, tools/build_code_map.py, tests/e2e/explorer_smoke.py" },
    { id: "US-04", epic: "E4", sprint: "S0", col: "done", pts: 3, title: "Dépôt, branches, CI GitHub Actions", story: "En tant que développeur, je veux une CI afin de détecter les régressions.", ac: ["fmt + clippy + tests Linux/Windows", "Test d'interface", "cargo audit"], proof: ".github/workflows/ci.yml" },
    // ---- Sprint 1
    { id: "US-10", epic: "E1", sprint: "S1", col: "done", pts: 3, title: "Géométrie des zones (fractions → pixels)", story: "En tant qu'utilisateur, je veux que mes zones s'adaptent à toute résolution.", ac: ["Zones adjacentes sans trou d'1 px", "Écrans à coordonnées négatives"], proof: "crates/dsdo-core/src/geometry.rs (5 tests)" },
    { id: "US-11", epic: "E1", sprint: "S1", col: "done", pts: 2, title: "Préréglages de dispositions", story: "En tant qu'utilisateur, je veux des découpes toutes prêtes.", ac: ["6 préréglages", "Couvrent 100 % de l'écran"], proof: "presets.rs (test)" },
    { id: "US-12", epic: "E2", sprint: "S1", col: "done", pts: 5, title: "Règles de fenêtres et plan de rangement", story: "En tant qu'Inès, je veux que mon IDE aille toujours au centre.", ac: ["Joker *", "Priorité", "Idempotence", "Règle vide refusée"], proof: "rules.rs (4 tests)" },
    { id: "US-13", epic: "E3", sprint: "S1", col: "done", pts: 5, title: "Classement des icônes par catégorie", story: "En tant que Marc, je veux mes PDF regroupés.", ac: ["8 catégories", "Nom exact prioritaire", "Débordement signalé"], proof: "icons.rs (4 tests)" },
    { id: "US-14", epic: "E1", sprint: "S1", col: "done", pts: 5, title: "Persistance SQLite (profils, règles, instantanés)", story: "En tant qu'utilisateur, je veux retrouver mes réglages au redémarrage.", ac: ["Transactions", "Clés étrangères", "Un seul profil actif"], proof: "store.rs (6 tests)" },
    // ---- Sprint 2
    { id: "US-20", epic: "E2", sprint: "S2", col: "review", pts: 5, title: "Windows : écrans et fenêtres (Win32)", story: "En tant qu'utilisateur Windows, je veux que DSDO voie mes écrans et fenêtres.", ac: ["Échelle DPI", "Fenêtres outils ignorées", "Bordures invisibles compensées"], proof: "crates/dsdo-platform/src/windows.rs (compilé + clippy en CI Windows ; test manuel à faire)" },
    { id: "US-21", epic: "E3", sprint: "S2", col: "review", pts: 8, title: "Windows : lire et placer les icônes du bureau", story: "En tant que Marc, je veux ranger mes icônes en un clic.", ac: ["Lecture noms/positions", "Placement", "Extensions masquées gérées"], proof: "windows.rs + desktop_dir.rs (test manuel à faire)" },
    { id: "US-22", epic: "E2", sprint: "S2", col: "done", pts: 3, title: "Raccourcis Ctrl+Alt+0…9", story: "En tant qu'Inès, je veux placer une fenêtre au clavier.", ac: ["1…9 = zone N", "0 = tout ranger"], proof: "app/src-tauri/src/lib.rs" },
    { id: "US-23", epic: "E1", sprint: "S2", col: "done", pts: 8, title: "Interface : éditeur de zones accessible", story: "En tant qu'utilisateur, je veux dessiner mes zones à la souris ou au clavier.", ac: ["Flèches / Maj+flèches / Suppr", "Onglets ARIA", "Aucune injection HTML"], proof: "app/ui + tests/e2e/ui_smoke.py (vert en CI)" },
    { id: "US-24", epic: "E3", sprint: "S2", col: "done", pts: 3, title: "Aperçu, historique et restauration des icônes", story: "En tant que Marc, je veux pouvoir annuler.", ac: ["Instantané avant rangement", "20 conservés", "Restauration"], proof: "service.rs (test arrange_icons_then_restore)" },
    { id: "US-25", epic: "E4", sprint: "S2", col: "doing", pts: 3, title: "Installateurs MSI / NSIS en CI", story: "En tant qu'utilisateur, je veux installer DSDO simplement.", ac: ["Artefact CI téléchargeable", "Testé sur machine propre"], proof: "job « paquet-windows » ; test sur machine propre à faire" },
    { id: "US-26", epic: "E4", sprint: "S2", col: "todo", pts: 2, title: "Recette manuelle sur Windows 11", story: "En tant que PO, je veux valider les EF Must sur un vrai PC.", ac: ["Procédure de 10-tests-et-recette déroulée", "PV de recette"], proof: "-" },
    // ---- Backlog
    { id: "US-30", epic: "E1", sprint: "S3", col: "backlog", pts: 8, title: "Glisser une fenêtre avec Maj : surimpression des zones", story: "En tant qu'utilisateur, je veux voir les zones en déplaçant une fenêtre.", ac: ["Crochet souris bas niveau", "Fenêtre transparente au-dessus"], proof: "" },
    { id: "US-31", epic: "E4", sprint: "S3", col: "backlog", pts: 3, title: "Icône de notification et démarrage avec Windows", story: "En tant qu'utilisateur, je veux que DSDO tourne discrètement.", ac: ["Menu de notification", "Option démarrage"], proof: "" },
    { id: "US-40", epic: "E3", sprint: "S4", col: "backlog", pts: 5, title: "Icônes sur plusieurs écrans", story: "En tant que Sofia, je veux des icônes sur mon 2e écran.", ac: ["Règle avec écran cible"], proof: "" },
    { id: "US-41", epic: "E1", sprint: "S4", col: "backlog", pts: 3, title: "Import / export de profils (JSON)", story: "En tant qu'utilisateur, je veux partager mes profils.", ac: ["Schéma validé à l'import"], proof: "" },
    { id: "US-42", epic: "E4", sprint: "S4", col: "backlog", pts: 3, title: "Interface en anglais", story: "As a user, I want DSDO in English.", ac: ["Textes externalisés"], proof: "" },
    { id: "US-50", epic: "E5", sprint: "S5", col: "review", pts: 8, title: "Hub : inscription / connexion sécurisées", story: "En tant que client, je veux un compte pour gérer ma licence.", ac: ["Mot de passe Argon2id", "Limitation des tentatives (5 échecs / 15 min → 429)", "Pas d'énumération des comptes", "Consentement RGPD"], proof: "hub/src/routes/auth.rs, hub/src/security.rs, hub/tests/api_postgres.rs (CI job Hub web)" },
    { id: "US-51", epic: "E5", sprint: "S5", col: "review", pts: 5, title: "Hub : API REST licences", story: "En tant que DSDO, je veux vérifier une licence.", ac: ["Activation par poste (409 au-delà du maximum)", "Jeton HS256 de 15 min", "Vérification d'une clé par l'application"], proof: "hub/src/routes/licences.rs, hub/openapi.yaml" },
    { id: "US-52", epic: "E5", sprint: "S5", col: "review", pts: 5, title: "Hub : synchronisation des profils (documents JSON)", story: "En tant que Sofia, je veux mes profils sur tous mes PC.", ac: ["Versionnage (ETag)", "Conflits gérés (If-Match → 412)", "Document validé par le modèle de l'application"], proof: "hub/src/routes/profils.rs ; côté application de bureau : envoi à coder (US-57)" },
    { id: "US-53", epic: "E5", sprint: "S5", col: "review", pts: 5, title: "Hub : site web (vitrine, espace client, pages légales)", story: "En tant que client, je veux gérer licences, profils et données depuis un navigateur, aussi sur mobile.", ac: ["Responsive (375 px sans débordement)", "Accessible au clavier", "Export et suppression RGPD", "SEO : titre, description, robots.txt"], proof: "hub/web/, tests/e2e/hub_smoke.py (captures CI)" },
    { id: "US-54", epic: "E5", sprint: "S5", col: "review", pts: 3, title: "Hub : conteneurs et contrat d'API", story: "En tant que développeur, je veux lancer le Hub en une commande et connaître son contrat.", ac: ["Dockerfile non root", "docker compose (PostgreSQL + API)", "OpenAPI 3.1"], proof: "hub/Dockerfile, compose.yaml, hub/openapi.yaml, job CI Image Docker du Hub" },
    { id: "US-55", epic: "E5", sprint: "S5", col: "todo", pts: 5, title: "Hub : e-mail de vérification, jeton de rafraîchissement, purge du journal", story: "En tant qu'éditeur, je veux des comptes vérifiés et des sessions longues sûres.", ac: ["Lien de vérification signé", "Cookie HttpOnly Secure SameSite=Strict", "Journal purgé après 6 mois"], proof: "" },
    { id: "US-56", epic: "E5", sprint: "S6", col: "backlog", pts: 8, title: "Hub : paiement en ligne et création des licences", story: "En tant que client, je veux acheter DSDO en ligne.", ac: ["Prestataire de paiement (webhook signé)", "Licence créée à la commande payée"], proof: "" },
    { id: "US-57", epic: "E5", sprint: "S5", col: "todo", pts: 5, title: "Application : se connecter au Hub et synchroniser", story: "En tant que Sofia, je veux que mon PC envoie et reçoive mes profils.", ac: ["Appel HTTPS depuis Rust", "Gestion du 412"], proof: "" },
    { id: "US-60", epic: "E6", sprint: "S6", col: "backlog", pts: 13, title: "Portage macOS (Accessibility API)", story: "En tant qu'utilisateur Mac, je veux DSDO.", ac: ["Fenêtres", "Icônes : limité"], proof: "" },
    { id: "US-61", epic: "E6", sprint: "S6", col: "backlog", pts: 13, title: "Portage Linux (X11 / Wayland)", story: "En tant qu'utilisateur Linux, je veux DSDO.", ac: ["X11 d'abord"], proof: "" },
    { id: "US-62", epic: "E6", sprint: "S6", col: "backlog", pts: 3, title: "Signature de code et page de vente", story: "En tant qu'éditeur, je veux un installateur de confiance.", ac: ["Certificat", "SmartScreen"], proof: "" }
  ],
  ceremonies: [
    { date: "2026-12-14", type: "Sprint planning S0+S1", note: "Objectifs fixés depuis l'analyse ; vélocité inconnue, engagement prudent." },
    { date: "2026-12-14", type: "Revue S1", note: "Cœur livré, 26 tests verts. Démo via tests." },
    { date: "2026-12-14", type: "Incident CI", note: "cargo audit : RUSTSEC-2026-0459 (SQLite) → mise à jour rusqlite 0.44, job vert." },
    { date: "2026-12-14", type: "Demande du PO", note: "Schéma papier du document explicatif interactif validé (go_doc_exp_int) → US-05 ajoutée et réalisée." },
    { date: "2026-12-14", type: "Rétrospective S1", note: "+ CI dès le départ. - Pas de PC Windows pour tester : prévoir recette manuelle (US-26)." },
    { date: "2026-12-14", type: "Planning S5 (avancé)", note: "Le PO demande d'avancer le Hub web (grille DWWM). Pile choisie : Rust axum + PostgreSQL 16 (PostgreSQL provisoire, en attente de validation). Identifiant fr.j3ds.dsdo confirmé." },
    { date: "2026-12-14", type: "Revue S5 (partielle)", note: "API + site + tests (unitaires, PostgreSQL, navigateur) + conteneurs livrés. Reste : US-55, US-57, paiement (US-56)." }
  ]
};

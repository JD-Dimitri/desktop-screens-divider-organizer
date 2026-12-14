# 13 - Grille de correspondance avec le référentiel DWWM

> **Référentiel vérifié le 14/12/2026** : titre professionnel *Développeur web et web mobile*, **RNCP37674**, niveau 5, code TP-01280 (REAC du 24/05/2023, arrêté du 26/04/2023). Fiche **active**, enregistrement valable jusqu'au **01/09/2028** ; aucune version plus récente publiée à cette date. C'est donc bien le référentiel applicable aux sessions 2026-2028.
> Sources : [fiche France Compétences RNCP37674](https://www.francecompetences.fr/recherche/rncp/37674/), [référentiel d'activités et d'évaluation (France Compétences)](https://certifpro.francecompetences.fr/api/fiches/refActivity/24208/465344), [fiche Intercariforef](https://www.intercariforef.org/formations/titre-professionnel-developpeur-web-et-web-mobile/certification-114920.html).
> Les critères ci-dessous sont **reformulés** à partir du référentiel (ils ne le recopient pas mot pour mot) : vérifiez toujours la version officielle avant l'examen.

## Légende (on distingue honnêtement trois niveaux de preuve)

| Symbole | Signification |
|---|---|
| ✅ | **Réalisé et vérifié** : code ou document existant, testé (CI ou test documenté) |
| 🟡 | **Méthode documentée / conçu** : expliqué dans les documents (le « comment » est couvert), mais pas encore réalisé ou prouvé dans DSDO |
| ⏳ | **À réaliser** : prévu au backlog (sprint indiqué) |

Le **guide pédagogique (12)** explique le « comment » de **100 % des points** ci-dessous. La colonne « Preuve DSDO » montre ce qui est **réellement démontré** par le projet aujourd'hui.

---

## CCP 1 - Développer la partie front-end d'une application web ou web mobile sécurisée

### C1 - Installer et configurer son environnement de travail en fonction du projet

| Critère / savoir (reformulé) | Où c'est expliqué | Preuve DSDO | État |
|---|---|---|---|
| Éditeur / IDE installé et configuré | 12 Phase 5, 11-B.1 | Configuration conseillée documentée | 🟡 |
| Gestion de versions (Git, branches, dépôt distant) | 12 Phase 5, 00 §7 | Dépôt GitHub, une branche par sujet (`feat/documents-et-socle`, `feat/hub-web`), commits conventionnels | ✅ |
| Outils collaboratifs | 00, 03 | GitHub (dépôt, Actions), tableau agile | ✅ |
| Outil de qualité de code | 12 Phase 5 | `rustfmt`, `clippy -D warnings` en CI | ✅ |
| Conteneurs pour reproduire la production | 12 Phase 5, 11-D | `compose.yaml` (PostgreSQL 16 + API) vérifié en local ; `hub/Dockerfile` (non root) construit en CI | ✅ |
| Transfert de fichiers sécurisé | 12 Phase 5 | - | 🟡 |
| Documentation technique lue en anglais | 12 transversales | Win32 / DWM / Tauri (docs en anglais) cités en 08 | ✅ |
| Veille technologique et sécurité | 09 §9 | Méthode ; journal de veille à tenir | 🟡 |

### C2 - Maquetter des interfaces utilisateur web ou web mobile

| Critère | Où c'est expliqué | Preuve DSDO | État |
|---|---|---|---|
| Maquettes conformes au besoin et à la charte | 12 Phase 6, 05 | Wireframes 04, charte + maquettes 05 | ✅ |
| Enchaînement des écrans formalisé | 04 | Schéma d'enchaînement | ✅ |
| Accessibilité (RGAA) prise en compte | 05 §6 | Contrastes mesurés, bouton corrigé 3,71 → 4,97 | ✅ |
| Version mobile / écrans réduits | 05 M6 | Fenêtre 760 px ; site du Hub « mobile d'abord », testé à 375 px (captures CI) ; maquette mobile dédiée à ajouter | ✅ partiel |
| Éco-conception | 05 §7 | Polices système, aucune ressource distante | ✅ |
| Sécurité et obligations légales (RGPD) dans la conception | 09 §6, 12 Phase 6 | Consentement, politique de confidentialité, mentions légales réalisés dans le Hub (`hub/web`) ; non maquettés en amont | ✅ partiel |
| Méthode agile ou classique | 00, 03 | Scrum, tableau, cérémonies | ✅ |
| Prototype | 06 | Prototype autonome testé en CI | ✅ |

### C3 - Réaliser des interfaces utilisateur statiques web ou web mobile

| Critère | Où c'est expliqué | Preuve DSDO | État |
|---|---|---|---|
| Interface conforme à la maquette | 05 (captures de l'interface réelle) | `app/ui/index.html`, `styles.css` | ✅ |
| Adaptée à la taille de l'écran (responsive) | 12 Phase 9 | `@media (max-width: 900px)` | ✅ |
| Accessible | 05 §6 | Lien d'évitement, labels, focus, `lang` | ✅ |
| Sécurité (recommandations ANSSI / OWASP) | 09 §5.2 | CSP stricte | ✅ |
| Éco-conception | 05 §7 | ≈ 36 Ko, sans dépendance | ✅ |
| Multilingue | 12 Phase 9 | Textes en français uniquement (US-42) | ⏳ S4 |
| Publication sécurisée et référencement (SEO) | 12 Phase 9 | Site du Hub : titre et description par page, Open Graph, `robots.txt`, HSTS ; publication (HTTPS, nom de domaine) à faire | ✅ partiel / ⏳ S6 |
| Tests fonctionnels | 10 | Scénario Playwright | ✅ |
| CMS / e-commerce : rôles et sécurité (si utilisé) | 12 Phase 9 | Non utilisé (développement spécifique) | Sans objet |

### C4 - Développer la partie dynamique des interfaces utilisateur

| Critère | Où c'est expliqué | Preuve DSDO | État |
|---|---|---|---|
| Gestion des événements | 12 Phase 10 | Souris, pointeur, clavier (`app.js`) | ✅ |
| Appels asynchrones au back-end | 12 Phase 10 | `invoke` Tauri, `async/await` | ✅ |
| Appels à une API REST (`fetch`) | 12 Phase 10, 08 §7 | `hub/web/hub.js` : `fetch` vers l'API REST, erreurs `problem+json` affichées, testé dans Chrome (`hub_smoke.py`) | ✅ |
| Contrôle des saisies, gestion des erreurs et exceptions | 12 Phase 10 | Messages d'erreur, `guard()`, règles vides refusées | ✅ |
| Programmation défensive, aucune injection | 09 §5.1 | Aucun `innerHTML` ; test anti-XSS | ✅ |
| Tests unitaires, fonctionnels, de sécurité | 10 | Bout en bout + anti-XSS ; pas de tests unitaires JavaScript isolés | ✅ partiel |
| Code documenté (y compris en anglais), outils de qualité | 14, 12 Phase 12 | Commentaires en français ; synthèse anglaise 14 ; pas d'ESLint | 🟡 |
| Information RGPD de l'utilisateur | 09 §6 | Hub : politique de confidentialité, consentement à l'inscription, export et suppression du compte (testés) | ✅ |

## CCP 2 - Développer la partie back-end d'une application web ou web mobile sécurisée

### C5 - Mettre en place une base de données relationnelle

| Critère | Où c'est expliqué | Preuve DSDO | État |
|---|---|---|---|
| Schéma physique issu du modèle conceptuel, règles de nommage | 07 étapes 1-6 | MCD → MLD → MPD SQLite et PostgreSQL | ✅ |
| Intégrité (contraintes, clés, transactions) | 07 étape 6 | CHECK, FK, UNIQUE, index partiels, déclencheur, testés | ✅ |
| Confidentialité, sécurité, comptes et droits | 07, 09 | Rôles `hub_app` / `hub_lecture` testés en CI | ✅ |
| Base de test et jeu d'essai complet | 07 étape 7 | Jeux d'essai + tests négatifs en CI | ✅ |
| Sauvegarde et restauration | 07 étape 9 | `.backup` SQLite et `pg_dump`/`pg_restore` testés en CI | ✅ |
| Attaques courantes et bonnes pratiques d'authentification | 09 §8 | Hub : Argon2id, limitation des tentatives (429), anti-énumération, IP hachées - codés et testés (09 §8.1) | ✅ |
| Documentation lue en anglais | 12 transversales | Documentation SQLite / PostgreSQL | ✅ |

### C6 - Développer des composants d'accès aux données SQL et NoSQL

| Critère | Où c'est expliqué | Preuve DSDO | État |
|---|---|---|---|
| CRUD conforme à la conception | 12 Phase 11 | `store.rs` (créer, lire, mettre à jour, supprimer) | ✅ |
| Intégrité, transactions, concurrence | 07 étape 8 | Transactions testées ; `Mutex` ; verrou optimiste (H4) et pessimiste (déclencheur) | ✅ |
| Exceptions gérées | 12 Phase 11 | `StoreError` typée | ✅ |
| Entrées contrôlées côté serveur, requêtes paramétrées | 09 §5.4 | 100 % paramétrées, validation Rust | ✅ |
| Tests unitaires et de sécurité | 10 | 7 tests `store.rs`, tests négatifs SQL | ✅ |
| Accès NoSQL (document) | 07 étapes 5 et 8 | `hub/src/routes/profils.rs` : documents JSONB lus/écrits par l'API avec verrou optimiste ; requête documentaire `@>` testée | ✅ |
| Avantages / limites SQL vs NoSQL | 12 Phase 7 | Justification du JSONB | ✅ |

### C7 - Développer des composants métier côté serveur

| Critère | Où c'est expliqué | Preuve DSDO | État |
|---|---|---|---|
| Conforme à la conception | 08 | `rules.rs`, `icons.rs`, `service.rs` | ✅ |
| Programmation orientée objet, architecture en couches | 08 §1, §3 | Structs, traits, inversion de dépendance | ✅ |
| Sécurisé, style défensif | 09 §5 | Validation, refus par défaut, `unsafe` confiné | ✅ |
| Authentification et gestion des droits | 09 §8 | Hub : jetons HS256, extracteur `AuthUser`, contrôle d'appartenance de chaque ressource, rôle `admin`/`client` ; testés | ✅ |
| Appel de services web | 08 §7 | Prestataire de paiement, e-mail (US-55, US-56) ; application → Hub (US-57) | ⏳ S5-S6 |
| Nommage, qualité, refactorisation | 12 Phase 12 | `clippy`, tests comme filet | ✅ |
| Documentation (y compris en anglais) | 14 | Synthèse anglaise | 🟡 |
| Jeu d'essai fonctionnel, tests unitaires et de sécurité | 10 | 43 tests Rust + parcours PostgreSQL du Hub, jeu d'essai J1-J6 | ✅ |
| Démarche de résolution de problème | 10 §5 | 5 cas réels documentés | ✅ |

### C8 - Documenter le déploiement d'une application dynamique web ou web mobile

| Critère | Où c'est expliqué | Preuve DSDO | État |
|---|---|---|---|
| Procédure de déploiement rédigée | 11-C | Publication d'une version, retour arrière | ✅ |
| Scripts de déploiement écrits et documentés | 11-C.1 | CI : construction des installateurs (artefacts) | ✅ |
| Intégration / livraison continues (DevOps) | 11-C | 8 jobs GitHub Actions (dont Hub web et image Docker) | ✅ |
| Environnements (développement, recette, production) | 11-D | Développement réalisé (`docker compose`) ; recette et production décrites (11-D) | ✅ partiel / ⏳ S6 |
| Migrations de base de données | 11-C.2 | Mécanisme `user_version` ; procédure vN documentée | 🟡 |
| Risques de sécurité liés au déploiement | 09 §5.6-5.7 | Audit, permissions CI ; signature à venir | ✅ partiel / ⏳ S6 |
| Communication avec l'exploitation, y compris en anglais | 14 | Synthèse anglaise | 🟡 |

## Compétences transversales

| Compétence | Où c'est expliqué | Preuve DSDO | État |
|---|---|---|---|
| Communiquer en français et en anglais | 12 transversales | 15 documents en français ; synthèse anglaise 14 | ✅ |
| Démarche de résolution de problème | 10 §5 | 5 cas réels (contrainte SQL, `search_path`, contraste, promesses, champs de formulaire) | ✅ |
| Apprendre en continu | 09 §9 | Méthode ; CI d'audit ; journal à tenir | 🟡 |

## Synthèse

| Bloc | Points | ✅ réalisés (dont partiels) | 🟡 documentés seulement | ⏳ suite au backlog | Sans objet |
|---|---|---|---|---|---|
| C1 à C4 (front-end) | 33 | 27 | 4 | 2 | 1 |
| C5 à C8 (back-end) | 30 | 26 | 3 | 3 | 0 |
| Transversales | 3 | 2 | 1 | 0 | 0 |

*(Comptage ligne par ligne des tableaux ci-dessus. Un point peut figurer dans deux colonnes : « ✅ partiel / ⏳ » ou « 🟡 / ⏳ » ; les colonnes ne s'additionnent donc pas exactement au nombre de points.)*

**Lecture honnête** (mise à jour du 14/12/2026, après le sprint 5 avancé) : le « comment » de **100 %** des points est documenté dans ce dossier. En preuves réelles, **55 points sur 65 applicables** sont démontrés (✅, dont quelques partiels), contre 48 avant le Hub. Le **DSDO Hub** (API REST, authentification, RGPD, accès documentaire JSONB, site responsive, conteneurs) a été réalisé et testé automatiquement ; il n'est **pas déployé**. Restent : appel de services web tiers (paiement, e-mail : US-55/56) et appel du Hub depuis l'application (US-57), multilingue (US-42), publication HTTPS avec environnements de recette et de production, journal de veille, transfert de fichiers sécurisé, ESLint, maquette mobile dédiée. Ces preuves ne valent qu'une fois la CI verte sur la branche `feat/hub-web` et la revue faite par le PO.

# 12 - Guide pédagogique : conduire un projet de développement de A à Z

> **À quoi sert ce guide** : c'est un **modèle réutilisable** pour toute votre activité de développeur. Chaque phase est décrite avec le même plan : **Pourquoi** · **Comment (pas à pas)** · **Livrable** · **Pièges** · **Exemple DSDO** · **Check-list**. Les compétences du titre professionnel **Développeur web et web mobile (DWWM, RNCP37674)** sont indiquées en marge de chaque phase ; la correspondance complète est dans [13-grille-competences-dwwm.md](13-grille-competences-dwwm.md).
>
> **Ordre de lecture du dossier** : 00 → 01 → 02 → 03 → 04 → 05 → 06 → 07 → 08 → 09 → 10 → 11 → 12 (ce guide) → 13 → 14.

---

## Vue d'ensemble : les 14 phases

| # | Phase | Compétences DWWM | Document DSDO |
|---|---|---|---|
| 1 | Comprendre la demande et le contexte | Transversale « communiquer » | 01 |
| 2 | Analyser les besoins | C2 | 01 |
| 3 | Rédiger le cahier des charges | C2, C8 | 02 |
| 4 | Organiser le travail en agile | C1, C2 | 00, 03 |
| 5 | Installer l'environnement de travail | **C1** | 11-B |
| 6 | Wireframes, charte, maquettes, prototype | **C2** | 04, 05, 06 |
| 7 | Concevoir la base de données (MCD → MPD) | **C5** | 07 |
| 8 | Concevoir l'architecture | C7 | 08 |
| 9 | Réaliser les interfaces statiques | **C3** | app/ui |
| 10 | Rendre les interfaces dynamiques | **C4** | app/ui/app.js |
| 11 | Coder l'accès aux données | **C6** | store.rs |
| 12 | Coder la logique métier côté serveur | **C7** | dsdo-core, service.rs |
| 13 | Sécuriser et tester | C3 à C7 | 09, 10 |
| 14 | Documenter le déploiement, livrer, maintenir | **C8** | 11 |
| ∞ | Veille et résolution de problèmes | Transversales | 09 §9, 10 §5 |

---

## Phase 1 - Comprendre la demande

**Pourquoi** : 50 % des projets ratés le sont parce qu'on a construit autre chose que ce qui était attendu.
**Comment**
1. Reformuler la demande en une phrase et la faire valider (« Si je comprends bien, vous voulez… »).
2. Poser les questions ouvertes : pour qui ? quel problème ? qu'existe-t-il déjà ? quelles contraintes (budget, délai, système, légal) ? comment saura-t-on que c'est réussi ?
3. Identifier l'**existant** (code, versions, documents) avant toute ligne de code.
**Livrable** : énoncé du problème + vision.
**Pièges** : proposer une solution technique dès le premier échange.
**Exemple DSDO** : 3 questions posées (objectif, existant, cible) → « découper l'écran en zones, ranger fenêtres et icônes, multi-écrans, Windows d'abord, macOS/Linux si vente ».
**Check-list** : ☐ demande reformulée et validée ☐ existant identifié ☐ critères de réussite écrits.

## Phase 2 - Analyser les besoins

**Comment** : entretiens → personas → besoins bruts (verbes, sans technique) → MoSCoW → cas d'utilisation → récits utilisateurs avec critères d'acceptation. Détail et modèle de cas d'utilisation : [01](01-analyse-des-besoins.md) §1 et §6.
**Pièges** : confondre besoin (« retrouver ma disposition ») et solution (« un bouton bleu ») ; oublier les exigences non fonctionnelles (performance, accessibilité, sécurité, RGPD, éco-conception).
**Check-list** : ☐ personas ☐ MoSCoW ☐ cas d'utilisation ☐ ENF mesurables.

## Phase 3 - Rédiger le cahier des charges

**Comment** : plan type = contexte, objectifs mesurables, périmètre (dedans/dehors), utilisateurs et rôles, exigences fonctionnelles **avec critère d'acceptation Given/When/Then**, exigences non fonctionnelles, contraintes (techniques, légales, budget), choix techniques justifiés, livrables, planning, critères de recette, historique des versions. Modèle : [02](02-cahier-des-charges.md).
**Pièges** : un cahier des charges figé en agile ; des exigences invérifiables (« l'appli doit être rapide » → « < 100 ms »).

## Phase 4 - Organiser le travail en agile

**Comment** : backlog produit (récits estimés en points), sprints de 2 semaines avec un objectif, cérémonies (planning, daily, revue, rétrospective), Definition of Ready / Done, tableau à colonnes. Détail : [00](00-methode-agile.md), outil : [03-tableau-agile](03-tableau-agile/index.html).
**Pièges** : des cartes trop grosses (> 8 points) ; une colonne « En cours » qui déborde (limiter le travail en cours) ; oublier la rétrospective.

## Phase 5 - Installer l'environnement de travail (C1)

**Comment**
1. **Éditeur** configuré (formatage à l'enregistrement, linter).
2. **Gestion de versions** : Git, dépôt distant, branches par sujet, `.gitignore` **avant** le premier commit (ne jamais committer de secret ni de fichier généré).
3. **Outils de qualité** : formateur (`rustfmt`, Prettier), analyseur (`clippy`, ESLint), tests.
4. **Intégration continue** dès le premier jour (GitHub Actions) : la CI est l'environnement de référence ; « ça marche sur ma machine » ne suffit pas.
5. **Conteneurs** pour reproduire la production (ex. service PostgreSQL de la CI, `docker compose` pour le Hub).
6. Transfert de fichiers **sécurisé** (SSH/SFTP, jamais FTP en clair) et accès par clé.
7. Documenter l'installation (pour un collègue ou pour vous dans 6 mois) : [11-B](11-installation-deploiement.md).
**Exemple DSDO** : Rust + clippy + rustfmt, Git + une branche par sujet (`feat/documents-et-socle`, `feat/hub-web`), CI à 8 jobs dont Windows réel, PostgreSQL en conteneur et image Docker du Hub ; `compose.yaml` lance le Hub en une commande.

## Phase 6 - Maquetter (C2)

**Comment** : 1) **arborescence / enchaînement des écrans** ; 2) **wireframes** basse fidélité annotés ; 3) **charte** (tokens : couleurs, typo, espacements) ; 4) **contrastes vérifiés** (4,5:1) ; 5) **composants et états** ; 6) **maquettes** haute fidélité, y compris en **largeur réduite / mobile** ; 7) **prototype cliquable** ; 8) validation.
Intégrer dès la maquette : **accessibilité** (RGAA : contrastes, focus visible, la couleur n'est jamais la seule information, navigation clavier), **éco-conception** (pas de ressource inutile, polices système), **sécurité** (ce qui s'affiche d'une donnée saisie), **RGPD** (ce qu'on demande à l'utilisateur et pourquoi).
**Exemple DSDO** : [04](04-wireframes/wireframes.html) → [05](05-maquettes/maquettes.html) (bouton principal corrigé de 3,71 à 4,97 de contraste) → [06](06-prototype/prototype-dsdo.html).

## Phase 7 - Concevoir la base de données (C5)

**Comment (Merise)** : règles de gestion → dictionnaire de données → dépendances fonctionnelles → **MCD** (entités, associations, cardinalités) → **MLD** (4 règles de passage) → normalisation (1FN, 2FN, 3FN, dénormalisation justifiée) → **MPD** (types du SGBD, chaque règle de gestion devient une contrainte, index) → **jeu d'essai** + **tests négatifs** → **utilisateurs et droits** (moindre privilège) → **sauvegarde / restauration** testées. Tout est détaillé, avec les exemples, dans [07-donnees](07-donnees/README.md).
**Mémo des 4 règles MCD → MLD**
| Association | Devient |
|---|---|
| 1,1 — 0,n | Clé étrangère côté 1,1 |
| 0,n — 0,n (ou porteuse de données) | Table de liaison, clé primaire composée |
| 0,1 — 1,1 | Clé étrangère + UNIQUE |
| Réflexive | Clé étrangère vers la même table |
**SQL ou NoSQL ?** Relationnel quand les données sont structurées et liées, avec besoin d'intégrité (profils, licences). Document (NoSQL) quand on stocke/échange un objet entier au schéma souple sans requête sur ses parties (profil synchronisé en JSONB). Clé-valeur pour des réglages ou un cache.

## Phase 8 - Concevoir l'architecture (C7)

**Comment** : séparer les responsabilités en couches (présentation / contrôleur / service / métier / accès aux données / accès système), faire dépendre les couches hautes d'**interfaces** (trait `Desktop`) et non d'implémentations, comparer les technologies dans un tableau de critères, dessiner les diagrammes utiles (composants, classes, séquences, déploiement). Modèle : [08](08-architecture-technique.md).

## Phase 9 - Interfaces statiques (C3)

**Comment** : HTML **sémantique** (`header`, `nav`, `main`, `section`, titres hiérarchisés, `label` liés), CSS avec variables (tokens), mise en page **responsive** (grilles, `@media`), accessibilité (lien d'évitement, focus visible, `lang`), éco-conception (aucune bibliothèque inutile), **référencement** pour un site public (titre et description uniques, balises sémantiques, performances, `robots.txt`, plan de site), **multilingue** (textes externalisés, `lang`, `hreflang` sur le web), publication **sécurisée** (HTTPS, en-têtes). Tester sur plusieurs tailles d'écran et au clavier.
**Exemple DSDO** : `app/ui/index.html` + `styles.css` (≈ 36 Ko au total avec le JavaScript), une colonne sous 900 px.

## Phase 10 - Interfaces dynamiques (C4)

**Comment** : JavaScript **sans `innerHTML` de données** (créer les nœuds, `textContent`) ; gestion des **événements** (souris, clavier, pointeur) ; appels **asynchrones** (`async/await`, promesses) vers le back-end ou une **API REST** (`fetch`) ; gestion des **erreurs** (aucune promesse rejetée sans traitement, message à l'utilisateur) ; **validation** des saisies pour le confort (la vraie validation est côté serveur) ; composants accessibles (rôles ARIA, `aria-live`) ; code documenté ; tests de bout en bout.
**Exemple DSDO** : `app/ui/app.js` (glisser/redimensionner à la souris **et** au clavier, onglets ARIA, notifications `aria-live`, `guard()` pour les erreurs) ; `api.js` = **adaptateur** qui permet de basculer entre le vrai back-end et un simulateur. Équivalent web : remplacer `tauri.invoke(cmd, args)` par `fetch('/api/v1/...', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(args) })` et traiter `response.ok`.

## Phase 11 - Accès aux données (C6)

**Comment** : un module dédié (« repository » / DAO) qui expose des fonctions métier (`save_profile`, `window_rules`…) ; **requêtes paramétrées** ; **transactions** pour toute écriture multiple ; gestion des **exceptions** (erreurs typées `StoreError`) ; gestion de la **concurrence** (verrou, version optimiste) ; tests unitaires sur base en mémoire + tests de sécurité (données invalides refusées). Exemple : `crates/dsdo-core/src/store.rs` ; requêtes JSON (NoSQL) : `hub-requetes-postgresql.sql` H2 et H4.

## Phase 12 - Logique métier (C7)

**Comment** : programmation orientée objet / modules (Rust : `struct` + `impl` + `trait`), **fonctions pures** testables (`plan_windows`, `plan_icons` calculent un plan sans rien toucher), **style défensif** (valider tôt, refuser par défaut, pas de panique sur une entrée utilisateur), règles de **nommage** cohérentes, **documentation** du code (y compris en anglais : voir [14](14-technical-overview-en.md)), **refactorisation** sans changer le comportement (filet : les tests), éventuellement traitements **asynchrones**.

## Phase 13 - Sécuriser et tester

**Comment** : la démarche en 6 étapes de [09](09-securite.md) (actifs → surface → STRIDE → mesures → vérification → veille) et la pyramide de tests de [10](10-tests-et-recette.md). Règles d'or : valider côté serveur, paramétrer les requêtes, encoder les sorties, moindre privilège, aucun secret dans le code, dépendances auditées, mots de passe en Argon2id, HTTPS.

## Phase 14 - Documenter le déploiement et livrer (C8)

**Comment** : procédure écrite **et** rejouée (installer, construire, publier, migrer la base, revenir en arrière), scripts versionnés (CI/CD), environnements (développement, recette, production), sauvegardes testées, notes de version. Modèle : [11](11-installation-deploiement.md). Communiquer avec l'équipe d'exploitation, y compris en anglais (section anglaise : [14](14-technical-overview-en.md)).

## Compétences transversales

### Communiquer en français et en anglais
- Rédiger : chaque document de ce dossier suit un plan stable, des tableaux, des exemples.
- Anglais : lire la documentation officielle (Rust, Tauri, MDN, Microsoft Learn sont en anglais), rédiger un résumé technique en anglais ([14](14-technical-overview-en.md)), nommer le code en anglais.
- Présenter : pour le jury, 35 minutes de présentation de projet, 40 minutes d'entretien technique, 30 minutes de questionnaire professionnel (documentation technique en anglais), 15 minutes d'entretien final (référentiel d'évaluation 2023).

### Mettre en œuvre une démarche de résolution de problème
Méthode et 5 exemples réels dans [10](10-tests-et-recette.md) §5.

### Apprendre en continu (veille)
Sources, rythme et trace : [09](09-securite.md) §9. Tenir un **journal de veille** (date, source, sujet, action décidée).

---

## Annexe A - Plan type du dossier de projet DWWM (et où trouver la matière dans DSDO)

| Partie du dossier | Matière DSDO |
|---|---|
| Liste des compétences mises en œuvre | 13-grille |
| Résumé du projet (FR) + résumé en anglais | 01 §2, 14 |
| Cahier des charges / expression des besoins | 01, 02 |
| Gestion de projet (agile, outils) | 00, 03 |
| Spécifications techniques (architecture, choix, environnement) | 08, 11-B |
| Réalisations front-end (maquettes, interfaces statiques et dynamiques, extraits de code commentés) | 04-06, app/ui |
| Réalisations back-end (base de données, accès aux données, composants métier, extraits de code) | 07, store.rs, rules.rs, service.rs |
| Éléments de sécurité | 09 |
| Plan de tests et jeu d'essai de la fonctionnalité la plus représentative | 10 §3 (rangement + restauration des icônes) |
| Veille (dont sécurité) | 09 §9 |
| Description d'une situation de travail ayant nécessité une recherche en anglais | ex. contrôle ListView du bureau, `DWMWA_EXTENDED_FRAME_BOUNDS` (documentation Microsoft Learn en anglais) |
| Annexes (captures, extraits) | 05-maquettes/img, extraits de code |

> **Point d'attention honnête** : DWWM certifie le développement d'applications **web ou web mobile**. DSDO est une application de bureau dont l'interface est en technologies web (HTML/CSS/JS dans une WebView) et dont le back-end est en Rust. Pour une couverture **démontrable** de tout le bloc back-end « web » (API REST, authentification, NoSQL, déploiement serveur), le **DSDO Hub** (sprint 5) doit être **réalisé**, pas seulement conçu. La grille 13 indique précisément ce qui est implémenté, conçu ou à faire.

## Annexe B - Check-list « fin de fonctionnalité » (à coller dans chaque projet)
☐ Récit et critères d'acceptation relus ☐ Code formaté et sans avertissement ☐ Tests ajoutés et verts ☐ Entrées validées côté serveur ☐ Aucune donnée injectée en HTML ☐ Requêtes paramétrées ☐ Accessibilité clavier et contrastes vérifiés ☐ Aucune dépendance vulnérable ☐ Documentation et passation à jour ☐ Commit conventionnel, push, CI verte ☐ Carte déplacée dans « Fait » avec sa preuve

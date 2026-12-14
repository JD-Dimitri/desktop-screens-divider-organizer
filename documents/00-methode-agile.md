# 00 - Méthode agile suivie (Scrum adapté à un développeur solo)

> Ce document explique **comment** le projet DSDO est conduit, étape par étape, et sert de **modèle** pour vos futurs projets.
> Tableau de suivi interactif : [`03-tableau-agile/index.html`](03-tableau-agile/index.html) (s'ouvre dans un navigateur, hors ligne).

---

## 1. Pourquoi l'agilité ici

Un utilitaire système comporte des **inconnues techniques** (placement des icônes Windows sans API officielle, bordures invisibles des fenêtres…). Un cycle en V figerait des choix avant d'avoir vérifié qu'ils fonctionnent. Scrum permet de **livrer par petits incréments testés** et d'ajuster le backlog à chaque revue.

## 2. Rôles (et comment les tenir seul)

| Rôle Scrum | Responsabilité | Dans DSDO |
|---|---|---|
| **Product Owner** | Vision, priorités, acceptation | JD-Dimitri |
| **Scrum Master** | Fait respecter le cadre, lève les obstacles | JD-Dimitri (casquette « organisation ») |
| **Équipe de développement** | Conçoit, code, teste | JD-Dimitri + assistants IA (Claude, ChatGPT, Codex…), sous sa responsabilité |

> **Conseil solo** : changez explicitement de casquette. Le lundi matin vous êtes PO (vous priorisez), en journée développeur, le vendredi Scrum Master (rétrospective).

## 3. Les artefacts

| Artefact | Où | Mis à jour quand |
|---|---|---|
| **Backlog produit** (toutes les user stories, priorisées) | Tableau agile, vue « Backlog » | En continu, revue à chaque planning |
| **Backlog de sprint** | Colonnes « À faire / En cours / En revue / Fait » filtrées sur le sprint | Au planning, puis chaque jour |
| **Incrément** | Branche Git + CI verte + installateur | À chaque fin de récit |
| **Definition of Ready / Done** | Tableau agile, vue « DoR / DoD » | Rarement (règle d'équipe) |

## 4. Le déroulé, étape par étape (ce qui a été fait dans DSDO)

| # | Étape | Comment on la fait | Livrable DSDO | État |
|---|---|---|---|---|
| 1 | **Vision** | Une phrase « Pour… qui… DSDO est… qui… contrairement à… » | 01 §2 | ✅ |
| 2 | **Analyse des besoins** | Entretiens, personas, MoSCoW, cas d'utilisation | 01-analyse-des-besoins | ✅ |
| 3 | **Cahier des charges** | EF / ENF avec critères d'acceptation Given/When/Then | 02-cahier-des-charges | ✅ |
| 4 | **Backlog initial** | Une EF = une ou plusieurs user stories, estimées en points | 03-tableau-agile | ✅ |
| 5 | **Conception UX** | Wireframes → charte → maquettes → prototype cliquable | 04, 05, 06 | ✅ |
| 6 | **Conception données** | Règles de gestion → MCD → MLD → MPD | 07-donnees | ✅ |
| 7 | **Architecture** | Couches, choix techniques justifiés, diagrammes | 08-architecture | ✅ |
| 8 | **Outillage** | Dépôt Git, branches, CI, qualité, audit | `.github/workflows/ci.yml` | ✅ |
| 9 | **Sprint planning** | Choisir l'objectif du sprint, tirer des récits « Ready » à hauteur de la vélocité | Tableau, vue « Sprints » | ✅ S0-S2 |
| 10 | **Développement** | Une branche par sujet, tests d'abord pour la logique métier, commits petits | `feat/documents-et-socle` | ✅ S1, S2 en recette |
| 11 | **Daily** (5 min) | Hier / aujourd'hui / obstacles → noté dans le tableau | Journal « Cérémonies » | En continu |
| 12 | **Revue de sprint** | Démo de l'incrément au PO, acceptation ou refus par critère | Journal « Cérémonies » | ✅ S1 |
| 13 | **Rétrospective** | 3 colonnes : garder / arrêter / essayer | Journal « Cérémonies » | ✅ S1 |
| 14 | **Recette** | Déroulé des scénarios de 10-tests-et-recette sur machine réelle | PV de recette | ⏳ US-26 |
| 15 | **Livraison** | Tag de version, installateur signé, notes de version | 11-installation-deploiement | ⏳ |
| 16 | **Suivi après lancement** | Retours utilisateurs → nouvelles cartes backlog | Tableau | À venir |

## 5. Estimation : comment on attribue des points

1. Prendre une carte de référence connue (ex. US-11 « Préréglages » = **2 points**).
2. Comparer chaque nouvelle carte : plus complexe ? plus d'inconnues ? plus de risques ?
3. Utiliser la suite de Fibonacci (1, 2, 3, 5, 8, 13) : l'écart croissant reflète l'incertitude.
4. Toute carte à 13 est **découpée**.
5. Après 2-3 sprints, la **vélocité** (points « Fait » par sprint) sert à planifier.

## 6. Exemple complet d'une user story bien écrite (modèle)

> **US-24 - Aperçu, historique et restauration des icônes** (3 points, Sprint 2)
> *En tant que* Marc (comptable peu technique), *je veux* pouvoir annuler un rangement d'icônes *afin de* ne jamais perdre mon organisation.
>
> **Critères d'acceptation**
> - *Étant donné* un bureau avec 11 icônes, *quand* je range, *alors* un instantané des 11 positions est enregistré **avant** tout déplacement.
> - *Étant donné* 25 rangements successifs, *alors* seuls les 20 derniers instantanés sont conservés.
> - *Étant donné* un instantané, *quand* je clique « Restaurer », *alors* chaque icône retrouve sa position (identifiée par son nom).
>
> **Preuve** : test `service::tests::arrange_icons_then_restore` (vert en CI).

## 7. Git et agilité : la convention utilisée

- `main` : uniquement du code validé (fusion par le PO, jamais automatique).
- `feat/<sujet>`, `fix/<sujet>`, `docs/<sujet>` : une branche par sujet.
- Messages de commit « conventionnels » : `feat:`, `fix:`, `docs:`, `test:`, `ci:`, `refactor:`.
- Chaque push déclenche la CI ; une carte n'est « Fait » que si la CI est verte.

## 8. Ce qui reste à faire (extrait du backlog)

Voir le tableau : recette Windows réelle (US-26), installateur testé sur machine propre (US-25), puis sprints 3 à 6.

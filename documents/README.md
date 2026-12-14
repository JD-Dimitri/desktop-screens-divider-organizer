# Documentation du projet DSDO

> **Desktop Screen Divider Organiser** : découper ses écrans en zones, y ranger automatiquement ses fenêtres et y classer les icônes du bureau. Windows d'abord, macOS et Linux ensuite.
> État au 14/12/2026 : voir [`../BILAN_BASCULE_HORS_LIMITE.md`](../BILAN_BASCULE_HORS_LIMITE.md).

## Ordre de lecture (suit les étapes de la méthode agile)

| # | Document | Contenu | Format |
|---|---|---|---|
| 00 | [Méthode agile](00-methode-agile.md) | Rôles, artefacts, cérémonies, les 16 étapes suivies, estimation, Git | Markdown |
| 01 | [Analyse des besoins](01-analyse-des-besoins.md) | Méthode, problème, personas, MoSCoW, cas d'utilisation, ENF | Markdown |
| 02 | [Cahier des charges](02-cahier-des-charges.md) | Exigences avec critères d'acceptation, contraintes, planning, recette | Markdown |
| 03 | [Tableau agile](03-tableau-agile/index.html) | Trello-like : tableau, backlog, sprints, cérémonies, DoR/DoD (glisser-déposer, édition, export) | HTML/CSS/JS |
| 04 | [Wireframes](04-wireframes/wireframes.html) | Basse fidélité annotée, enchaînement des écrans | HTML |
| 05 | [Charte et maquettes](05-maquettes/maquettes.html) | Tokens, contrastes calculés, composants, 6 écrans, RGAA, éco-conception | HTML + images |
| 06 | [Prototype](06-prototype/prototype-dsdo.html) ([notice](06-prototype/README.md)) | Interface réelle en un fichier, back-end simulé, hors ligne | HTML autonome |
| 07 | [Données](07-donnees/README.md) | Règles de gestion → dictionnaire → MCD → MLD → MPD, jeux d'essai, sauvegarde | Markdown + SQL |
| 08 | [Architecture](08-architecture-technique.md) | Couches, choix comparés, classes, séquences, API du Hub | Markdown + Mermaid |
| 09 | [Sécurité](09-securite.md) | Démarche, STRIDE, CSP, IPC, SQL, Rust `unsafe`, CI, RGPD, OWASP | Markdown |
| 10 | [Tests et recette](10-tests-et-recette.md) | Pyramide, inventaire, jeu d'essai, recette Windows, résolution de problème | Markdown |
| 11 | [Installation et déploiement](11-installation-deploiement.md) | Utilisateur, développeur, publication, migrations, retour arrière, Hub | Markdown |
| 12 | [Guide pédagogique](12-guide-pedagogique-developpeur.md) | Modèle réutilisable : 14 phases, pourquoi/comment/pièges/check-lists | Markdown |
| 13 | [Grille DWWM](13-grille-competences-dwwm.md) | Correspondance compétence par compétence avec preuves et état | Markdown |
| 14 | [Technical overview (EN)](14-technical-overview-en.md) | Synthèse en anglais | Markdown |
| 15 | [**Document explicatif interactif**](15-explorateur-code/index.html) | ① Boîte explicative de chaque document ; ② arborescence réelle du dépôt, rôle de chaque fichier, « utilisé par / utilise », **tracés fléchés** des fonctionnalités de l'utilisateur jusqu'au système. Généré depuis le code par `tools/build_code_map.py`, vérifié en CI | HTML/CSS/JS |

Code du **DSDO Hub** (site + API, sprint 5) : [`../hub/README.md`](../hub/README.md), contrat d'API [`../hub/openapi.yaml`](../hub/openapi.yaml).

Les fichiers HTML s'ouvrent directement dans un navigateur (double-clic), sans connexion. Les diagrammes Mermaid s'affichent sur GitHub.

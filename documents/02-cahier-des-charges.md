# 02 - Cahier des charges

> **Projet** : DSDO - Desktop Screen Divider Organiser · **Version** 1.0 du 14/12/2026
> **Commanditaire / Product Owner** : JD-Dimitri · **Équipe** : JD-Dimitri (dev) assisté d'outils d'IA
> **Source** : 01-analyse-des-besoins.md · **Suite** : 03-tableau-agile (backlog), 08-architecture

En méthode agile, le cahier des charges n'est **pas figé** : c'est la référence de départ. Toute évolution passe par le backlog et est tracée ici dans l'historique (§12).

---

## 1. Contexte

Le poste de travail moderne combine plusieurs écrans de tailles différentes. Windows propose un « ancrage » limité (moitiés, quarts) et ne range pas les icônes par catégorie. DSDO vise un outil **léger**, **hors ligne**, **en français**, qui combine **zones de fenêtres**, **règles automatiques** et **rangement des icônes**.

## 2. Objectifs mesurables

| Objectif | Indicateur | Cible |
|---|---|---|
| Gagner du temps | Actions pour retrouver sa disposition | 1 raccourci (Ctrl+Alt+0) |
| Bureau rangé | Icônes classées automatiquement | 100 % des icônes couvertes par une règle |
| Zéro peur | Rangement d'icônes annulable | 100 % des rangements précédés d'une sauvegarde |
| Qualité | Tests automatisés au vert en CI | 100 % des jobs verts avant fusion |

## 3. Périmètre

**Dans le périmètre (version 1, Windows 10/11 64 bits)** : éditeur de zones par écran, préréglages, profils, règles de fenêtres, raccourcis globaux, rangement des icônes de l'écran principal avec aperçu et historique, installateurs MSI/EXE.

**Hors périmètre v1** : macOS, Linux, glisser-déposer avec surimpression des zones, licence et paiement, synchronisation en ligne (« DSDO Hub »), rangement d'icônes sur les écrans secondaires.

## 4. Utilisateurs et rôles

| Rôle | Description | Droits |
|---|---|---|
| Utilisateur local | Personne qui installe DSDO sur son PC | Tous les droits sur ses profils (données locales) |
| (v2) Client Hub | Acheteur d'une licence | Compte web, licences, synchronisation |
| (v2) Administrateur Hub | Éditeur | Gestion des licences, support |

## 5. Exigences fonctionnelles

| Code | Exigence | Priorité | Critère d'acceptation (Given / When / Then) |
|---|---|---|---|
| EF-01 | Détecter les écrans (taille, zone utile, échelle, principal) | Must | Étant donné 2 écrans, quand j'ouvre DSDO, alors 2 écrans sont listés avec leur résolution |
| EF-02 | Appliquer un préréglage (2/3 colonnes, 2 lignes, grilles, prioritaire) | Must | Quand j'applique « Grille 2×2 », alors 4 zones couvrent tout l'écran sans trou |
| EF-03 | Ajouter, déplacer, redimensionner, renommer, colorer, supprimer une zone (souris **et** clavier) | Must | Flèches = déplacer de 1 %, Maj+flèches = redimensionner, Suppr = supprimer |
| EF-04 | Définir l'usage d'une zone : fenêtres, icônes ou les deux | Must | Une zone « icônes » ne reçoit jamais de fenêtre |
| EF-05 | Enregistrer une disposition par écran ou commune à tous les écrans | Must | Une disposition `*` s'applique à tout écran sans disposition propre |
| EF-06 | Gérer des profils (créer, activer, supprimer) ; un seul actif | Should | Activer B désactive A |
| EF-07 | Règles de fenêtres : exécutable (joker `*`) et/ou titre, zone, écran, priorité, activation | Must | Une règle vide est refusée |
| EF-08 | Ranger toutes les fenêtres (bouton + Ctrl+Alt+0), option « fenêtres sans règle » | Must | Une 2e exécution ne déplace plus rien (idempotence) |
| EF-09 | Placer la fenêtre active dans la zone N (Ctrl+Alt+1…9) | Must | La fenêtre occupe exactement la zone, marge comprise, bordures invisibles compensées |
| EF-10 | Règles d'icônes par catégorie (dossiers, documents, images, vidéos, audio, archives, raccourcis, autres) ou par nom exact | Must | Le nom exact est prioritaire sur la catégorie |
| EF-11 | Aperçu du rangement des icônes avant application | Must | Les icônes en surnombre sont signalées |
| EF-12 | Sauvegarder les positions avant tout rangement ; restaurer un instantané | Must | 20 instantanés conservés, restauration par nom d'icône |
| EF-13 | Mode démonstration (bureau simulé) hors Windows | Should | Le badge « Mode démo » s'affiche |

## 6. Exigences non fonctionnelles

Reprises de l'analyse (ENF-01 à ENF-08) et complétées :

- **Compatibilité** : Windows 10 (1809+) et 11, 64 bits, WebView2 (installé d'office sur Windows 11 ; installé par l'installateur sinon).
- **Langue** : français (textes centralisés pour une traduction future en anglais).
- **Maintenabilité** : architecture en couches (cœur / plateforme / application), code formaté (`rustfmt`), analysé (`clippy -D warnings`), documenté.
- **Traçabilité** : Git, branches de fonctionnalité, CI obligatoire, document de passation à jour.

## 7. Contraintes

| Type | Contrainte |
|---|---|
| Technique | Pas d'API officielle Windows pour placer les icônes : passage par le contrôle ListView du bureau (voir 08 et 09) |
| Technique | « Réorganiser automatiquement » doit être désactivé par l'utilisateur |
| Légale | Aucune donnée personnelle collectée en v1 (RGPD : minimisation) ; v2 Hub : registre de traitement, mentions légales, CGV |
| Budget | Outils gratuits (Rust, Tauri, GitHub Actions). Certificat de signature de code à prévoir pour la vente (≈ 200-400 € / an) |
| Planning | Sprints de 2 semaines (voir 03) |

## 8. Choix techniques (résumé, justifiés en 08)

| Besoin | Choix | Pourquoi |
|---|---|---|
| Appels système Windows | **Rust** + `windows-sys` | Performance, sûreté mémoire, accès direct Win32 |
| Interface | **HTML / CSS / JavaScript** sans framework dans **Tauri 2** | Léger (WebView du système), web standard, portable macOS/Linux |
| Stockage | **SQLite** (fichier local, transactions) | Zéro serveur, intégrité référentielle, sauvegarde simple |
| Qualité | `cargo test`, Playwright, `clippy`, `cargo audit` | Tests automatisés en CI |
| v2 Hub web | API REST + base relationnelle + stockage documents JSON | Licences, comptes, synchronisation |

## 9. Livrables

1. Code source (dépôt GitHub) et installateurs Windows (artefacts CI).
2. Documentation : ce dossier `documents/` (analyse, cahier des charges, agile, maquettes, données, architecture, sécurité, tests, déploiement, guide pédagogique).
3. Document de passation `BILAN_BASCULE_HORS_LIMITE.md`.

## 10. Planning prévisionnel (sprints de 2 semaines)

| Sprint | Objectif | État au 14/12/2026 |
|---|---|---|
| 0 | Cadrage, analyse, cahier des charges, maquettes, données, CI | Fait (ce dossier) |
| 1 | Cœur : zones, préréglages, règles, icônes, SQLite | Fait (tests verts) |
| 2 | Windows : écrans, fenêtres, icônes ; application Tauri ; interface | Fait, **à valider sur un vrai PC Windows** |
| 3 | Glisser-déposer avec surimpression des zones, démarrage avec Windows, zone de notification | À faire |
| 4 | Icônes multi-écrans, import/export de profils, anglais | À faire |
| 5 | DSDO Hub web (licences, comptes, synchronisation) | À faire |
| 6 | Portage macOS / Linux, signature de code, mise en vente | À faire |

## 11. Critères de recette globale (Definition of Done du produit v1)

- Toutes les EF « Must » démontrées sur Windows 11 réel (procédure dans 10-tests-et-recette).
- CI verte (Linux + Windows + interface + audit).
- Installateur testé sur une machine propre.
- Documentation à jour.

## 12. Historique

| Version | Date | Changement |
|---|---|---|
| 1.0 | 14/12/2026 | Création |

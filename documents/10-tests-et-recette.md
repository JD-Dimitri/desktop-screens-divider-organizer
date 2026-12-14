# 10 - Stratégie de tests et recette

## 1. Stratégie : la pyramide des tests

**Comment on la construit** : beaucoup de tests **unitaires** rapides sur la logique pure (le cœur ne dépend pas du système, donc il se teste partout), quelques tests d'**intégration** qui assemblent plusieurs couches (service + base + bureau simulé), un scénario **de bout en bout** sur l'interface, et une **recette manuelle** sur la vraie machine pour ce qui ne peut pas être simulé (Windows réel).

```
             /\        Recette manuelle Windows 11 (à faire, §4)
            /  \       1 scénario de bout en bout Playwright (interface + prototype)
           /----\      Intégration : 3 tests service + 3 tests plateforme simulée + scripts SQL (SQLite, PostgreSQL)
          /------\     Unitaires : 27 tests du cœur
```

## 2. Inventaire des tests automatisés (exécutés en CI à chaque push)

| Niveau | Fichier | Nombre | Ce qui est vérifié |
|---|---|---|---|
| Unitaire | `crates/dsdo-core/src/geometry.rs` | 5 | Conversion fractions → pixels sans trou, écrans à coordonnées négatives, aller-retour, intersection, validité |
| Unitaire | `model.rs` | 6 | Zone sous le curseur (la plus petite), zone « icônes » ignorée pour les fenêtres, meilleur recouvrement, validation, marge, profil générique `*` |
| Unitaire | `presets.rs` | 1 | Chaque préréglage est valide et couvre 100 % de l'écran |
| Unitaire | `rules.rs` | 4 | Joker `*`/`?`, priorité, écran cible, règle désactivée, règle vide, zone inexistante |
| Unitaire | `icons.rs` | 4 | Catégories, grille colonne par colonne, tri, débordement, priorité du nom exact, zone « fenêtres » refusée |
| Intégration | `store.rs` | 7 | Aller-retour profil, un seul actif, cascade, rejet + annulation de transaction, règles, instantanés (rétention), réglages, réouverture de fichier, contraintes SQL |
| Intégration | `dsdo-platform` (`mock.rs`, `desktop_dir.rs`) | 3 | Rangement complet fenêtres + icônes sur bureau simulé, **idempotence**, échecs non bloquants, extensions masquées |
| Intégration | `app/src-tauri/src/service.rs` | 3 | Premier lancement, rangement puis **restauration exacte**, raccourcis/zones inexistantes |
| Bout en bout | `tests/e2e/ui_smoke.py` | 1 scénario (≈ 20 vérifications) | Chargement, préréglage, zone ajoutée/renommée/déplacée au clavier, enregistrement persistant, règle vide refusée, aperçu et rangement des icônes, historique, profils, **anti-XSS**, aucune erreur JavaScript |
| Données | `documents/07-donnees/*.sql` | 6 + 8 tests négatifs | Schémas, jeux d'essai, requêtes, refus des données invalides et des droits non accordés |
| Sécurité | `cargo audit` | - | Aucune vulnérabilité connue dans les dépendances |
| Qualité | `cargo fmt --check`, `cargo clippy -D warnings` | - | Format et analyse statique, Linux **et** Windows |

**Total Rust : 33 tests** (27 + 3 + 3), tous verts en local le 14/12/2026 et en CI (Linux et Windows).

Commandes :
```bash
cargo test --workspace                       # tests Rust
python tests/e2e/ui_smoke.py <chemin-chrome> # interface (pip install playwright)
cargo audit                                  # vulnérabilités
```

## 3. Jeu d'essai fonctionnel (extrait, modèle de présentation)

| # | Entrée | Action | Résultat attendu | Résultat obtenu |
|---|---|---|---|---|
| J1 | Écran 2000×1000, préréglage 2 colonnes, marge 10 | Calculer la zone 1 | (5, 5, 990, 990) | ✅ `gap_applied` |
| J2 | Fenêtre `chrome.exe` titre « Docs » ; règles : chrome→zone 2 (prio 10), titre « docs » → écran B zone 1 (prio 1) | Ranger | Va sur l'écran B, zone 1 (la priorité 1 gagne) | ✅ `rules_by_priority_and_monitor` |
| J3 | 5 icônes PDF, zone de 2 cases | Ranger | 2 placées triées A→Z, 3 en débordement signalées | ✅ `plan_sorted_with_overflow_and_name_priority` |
| J4 | Zone `x=0,9 ; l=0,5` | Enregistrer | Refus | ✅ (après correction du schéma) |
| J5 | Nom de zone `<img src=x onerror=alert(1)>` | Saisir | Affiché comme texte | ✅ e2e |
| J6 | Ranger les icônes puis restaurer | Restaurer | Positions identiques à l'origine | ✅ `arrange_icons_then_restore` |

## 4. Recette manuelle sur Windows 11 (à dérouler - US-26)

Prérequis : PC Windows 11 64 bits avec 2 écrans si possible ; installateur issu de la CI ; sur le bureau, clic droit → Affichage → **décocher** « Réorganiser automatiquement les icônes » et « Aligner les icônes sur la grille ».

| # | Scénario | Résultat attendu | OK / KO | Remarque |
|---|---|---|---|---|
| R1 | Installer avec le `.msi`, lancer DSDO | Fenêtre DSDO, **pas** de badge « Mode démo », écrans réels listés avec la bonne résolution et l'échelle | | |
| R2 | Ouvrir le Bloc-notes, l'activer, presser **Ctrl+Alt+3** | Le Bloc-notes occupe exactement la zone « Principale », sans liseré décalé | | |
| R3 | Bloc-notes maximisé puis Ctrl+Alt+1 | Il est restauré puis placé en zone 1 | | |
| R4 | Règle `notepad.exe` → zone 4, puis **Ranger les fenêtres** | Le Bloc-notes va en zone 4 ; un 2e clic ne bouge rien | | |
| R5 | Déplacer une fenêtre sur l'écran 2, Ctrl+Alt+2 | Placée dans la zone 2 de la disposition de l'écran 2 | | |
| R6 | Écran à 125 % ou 150 % | Les zones restent alignées sur les bords | | |
| R7 | **Aperçu des icônes** | Les points correspondent au nombre d'icônes réelles | | |
| R8 | **Ranger les icônes** | Chaque icône est dans sa zone, triée ; un fichier `Rapport.pdf` affiché « Rapport » (extension masquée) va bien avec les documents | | |
| R9 | Historique → **Restaurer** | Les icônes reviennent à leur place d'origine | | |
| R10 | Fermer et relancer DSDO | Profils, règles et historique conservés | | |
| R11 | Raccourci déjà utilisé par une autre appli | DSDO démarre quand même | | |
| R12 | Désinstaller | Programme retiré ; le dossier de données reste (documenté) | | |

**Procès-verbal de recette** : date, version (commit), machine, testeur, tableau ci-dessus rempli, décision (acceptée / acceptée avec réserves / refusée). Les KO deviennent des cartes « fix » dans le tableau agile.

## 5. Démarche de résolution de problème (appliquée et à reproduire)

1. **Reproduire** le défaut de façon fiable (test qui échoue).
2. **Isoler** la couche fautive (cœur ? plateforme ? interface ?) grâce au découpage en couches et au bureau simulé.
3. **Formuler une hypothèse**, la vérifier (journal, débogueur, requête SQL).
4. **Corriger** au bon endroit, **ajouter le test** qui aurait détecté le défaut.
5. **Vérifier** que tous les tests passent (non-régression), puis documenter.

Exemples réels du 14/12/2026 : contrainte SQL manquante (07 étape 7), fonction PostgreSQL dépendante du `search_path`, contraste insuffisant du bouton principal (05), rejets de promesse non gérés dans l'interface détectés par le test de bout en bout (corrigés par la fonction `guard()` de `app.js`), champs `form.id`/`form.title` masqués par les attributs du formulaire dans le tableau agile (corrigés par `elements.namedItem`).

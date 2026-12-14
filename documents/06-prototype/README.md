# 06 - Prototype cliquable

**Fichier** : [`prototype-dsdo.html`](prototype-dsdo.html), un seul fichier HTML autonome (~36 Ko), à ouvrir dans n'importe quel navigateur, hors ligne, y compris sur téléphone.

## Ce que c'est

Le prototype est **l'interface réelle de l'application** (`app/ui`), assemblée en un fichier par `tools/build_prototype.py`, et branchée sur un **back-end simulé** (`app/ui/api.js`) : deux écrans fictifs, 11 icônes fictives, données conservées dans le navigateur (`localStorage`).

- Dans l'application Windows, le même code appelle les commandes Rust (Tauri).
- Dans un navigateur, il appelle le simulateur. Le badge orange « Mode démo » le signale.

## Comment il a été construit (démarche)

1. Wireframes validés (04) → charte et composants (05).
2. Écriture de l'interface en HTML/CSS/JS **sans framework**, avec une couche `api.js` qui isole les appels au back-end : c'est ce qui permet de prototyper **avant** que le back-end Windows existe.
3. Génération du fichier unique par script, pour éviter les copies manuelles qui divergent.
4. Vérification automatique en CI : le fichier doit être à jour (`git diff --exit-code`) et le scénario de bout en bout `tests/e2e/ui_smoke.py` doit passer **sur le prototype** comme sur `app/ui`.

## Scénario de démonstration (5 minutes)

1. Onglet **Zones** : choisir « Grille 2 × 2 » → **Appliquer** → **+ Zone** → renommer « Musique » → déplacer avec les flèches, redimensionner avec Maj+flèches → **Enregistrer**.
2. Onglet **Règles fenêtres** : **+ Règle**, exécutable `chrome*.exe`, zone 3 → **Enregistrer**.
3. **Aperçu des icônes** : les points blancs montrent où iront les icônes (rouge = zone pleine).
4. **Ranger les icônes** puis onglet **Historique** → **Restaurer**.
5. **Nouveau** profil, puis **Activer**.

Limites du prototype : aucune vraie fenêtre ni icône n'est déplacée ; les raccourcis Ctrl+Alt+N n'existent que dans l'application.

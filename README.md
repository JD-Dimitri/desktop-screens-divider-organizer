# DSDO - Desktop Screen Divider Organiser

Découpez vos écrans en zones, rangez automatiquement vos fenêtres et classez les icônes du bureau par zone. Multi-écrans. Windows d'abord, macOS et Linux prévus.

*Split your screens into zones, auto-snap windows and organise desktop icons by zone. Multi-monitor. Windows first, macOS and Linux planned.*

- **Documentation** : [`documents/README.md`](documents/README.md) (analyse, cahier des charges, agile, maquettes, données, architecture, sécurité, tests, déploiement, guide pédagogique, grille DWWM).
- **Prototype cliquable** (hors ligne) : [`documents/06-prototype/prototype-dsdo.html`](documents/06-prototype/prototype-dsdo.html).
- **Installer / développer** : [`documents/11-installation-deploiement.md`](documents/11-installation-deploiement.md).
- **État et reprise** : [`BILAN_BASCULE_HORS_LIMITE.md`](BILAN_BASCULE_HORS_LIMITE.md) · **Consignes** : [`AGENTS.md`](AGENTS.md).

```bash
cargo test --workspace     # 43 tests (+ parcours PostgreSQL du Hub : voir hub/README.md)
cd app && npx @tauri-apps/cli@2 dev
```

**DSDO Hub** (`hub/`, en revue, non déployé) : site et API REST pour les comptes, licences et profils synchronisés. `docker compose up --build` après avoir créé `.env` depuis `hub/env.exemple`.

Fonctions : éditeur de zones (souris et clavier), préréglages, profils, règles par application, raccourcis Ctrl+Alt+1…9 / Ctrl+Alt+0, rangement des icônes par catégorie avec aperçu, historique et restauration.

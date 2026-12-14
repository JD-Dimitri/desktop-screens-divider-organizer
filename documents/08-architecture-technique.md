# 08 - Architecture technique

> Version 1.0 du 14/12/2026. Code : dépôt `JD-Dimitri/desktop-screens-divider-organizer`, branche `feat/documents-et-socle`.

## 1. Vue d'ensemble : une architecture en couches

**Comment on la conçoit** : on sépare ce qui **change pour des raisons différentes**. La logique métier (zones, règles) ne doit pas changer si l'on passe de Windows à macOS ; l'interface ne doit pas connaître l'API Win32. Chaque couche ne dépend que de celle du dessous.

```mermaid
flowchart TB
  subgraph Front["Front-end (WebView) - app/ui"]
    UI["index.html + styles.css + app.js<br/>(présentation, saisie, accessibilité)"]
    API["api.js<br/>(adaptateur : Tauri ou simulateur)"]
  end
  subgraph Back["Back-end (processus Rust) - app/src-tauri"]
    CMD["lib.rs : commandes Tauri + raccourcis globaux<br/>(contrôleur)"]
    SVC["service.rs : cas d'utilisation<br/>(orchestration, transactions)"]
  end
  subgraph Core["crates/dsdo-core (métier, sans système)"]
    M["model / geometry / presets"]
    R["rules (fenêtres) / icons"]
    S["store (SQLite)"]
  end
  subgraph Plat["crates/dsdo-platform (accès système)"]
    T["trait Desktop"]
    W["windows.rs (Win32)"]
    K["mock.rs (simulé)"]
  end
  UI --> API -->|IPC Tauri invoke| CMD --> SVC
  SVC --> M & R & S
  SVC --> T
  T --> W & K
  S --> DB[(dsdo.sqlite)]
  W --> OS[[Windows : user32, dwmapi, explorer.exe]]
```

| Couche | Rôle | Testée par |
|---|---|---|
| `app/ui` | Afficher, saisir, valider pour le confort | `tests/e2e/ui_smoke.py` (Playwright) |
| `app/src-tauri` | Exposer les cas d'utilisation, raccourcis | `service.rs` (3 tests, avec le bureau simulé) |
| `dsdo-core` | Règles métier pures + persistance | 27 tests unitaires |
| `dsdo-platform` | Traduire en appels système | 3 tests (simulé) + compilation/clippy sur Windows en CI ; **test réel manuel à faire** |

Ce découpage applique les principes **SOLID** utiles ici : responsabilité unique (un module = une raison de changer) ; **inversion de dépendance** (le service dépend du *trait* `Desktop`, pas de Windows) ; ouvert/fermé (ajouter macOS = ajouter une implémentation du trait, sans toucher au cœur).

## 2. Choix techniques comparés

| Critère | **Tauri 2 + Rust** (retenu) | Electron + Node | WPF / .NET | Qt / C++ |
|---|---|---|---|---|
| Taille installateur | ~5-10 Mo | ~80-150 Mo | ~1-60 Mo selon runtime | ~20-40 Mo |
| Mémoire au repos | faible | élevée (Chromium embarqué) | moyenne | faible |
| Accès Win32 | direct (`windows-sys`) | modules natifs | direct (P/Invoke) | direct |
| macOS / Linux | oui | oui | non (Windows seul) | oui |
| Interface en technologies web (HTML/CSS/JS) | oui | oui | non (XAML) | non (QML) |
| Sûreté mémoire | oui (Rust) | oui (JS) | oui | non |

**Décision** : Tauri 2, parce que c'est le seul choix qui combine légèreté, accès système direct, portabilité future et interface web standard.

## 3. Diagramme de classes (cœur)

```mermaid
classDiagram
  class Profile { +id: Option~i64~ +name: String +active: bool +layout_for(monitor_key) Layout }
  class Layout { +name +monitor_key +gap: i32 +validate() +zone_rects(work_area) +window_zone_at(x,y) +best_window_zone(rect) }
  class Zone { +name +rect: FracRect +kind: ZoneKind +color }
  class FracRect { +x +y +w +h +to_pixels(area) Rect +is_valid() }
  class Rect { +x +y +w +h +intersect() +inset() +contains() }
  class WindowRule { +exe_pattern +title_contains +zone_index +priority +matches(WindowInfo) }
  class IconRule { +category +name_equals +zone_index }
  class Store { +save_profile() +load_profile() +set_active() +replace_window_rules() +save_snapshot() }
  class Desktop { <<trait>> +monitors() +windows() +move_window() +desktop_icons() +set_icon_position() }
  class Win32Desktop
  class MockDesktop
  class Service { +arrange_windows() +snap_foreground(n) +preview_icons() +arrange_icons() +restore_snapshot() }
  Profile "1" *-- "0..*" Layout
  Layout "1" *-- "1..32" Zone
  Zone --> FracRect
  FracRect ..> Rect
  Desktop <|.. Win32Desktop
  Desktop <|.. MockDesktop
  Service --> Store
  Service --> Desktop
  Service ..> WindowRule
  Service ..> IconRule
```

## 4. Diagrammes de séquence

### 4.1 Ctrl+Alt+3 : placer la fenêtre active dans la zone 3

```mermaid
sequenceDiagram
  actor U as Utilisateur
  participant GS as Plugin raccourcis
  participant S as Service
  participant DB as Store (SQLite)
  participant D as Win32Desktop
  U->>GS: Ctrl+Alt+3
  GS->>S: snap_foreground(2)
  S->>DB: active_profile()
  S->>D: foreground_window()
  D-->>S: WindowInfo (HWND, écran)
  S->>D: monitors()
  S->>S: layout_for(écran) → zone_rects()[2]
  S->>D: move_window(HWND, rect)
  D->>D: compense bordures DWM puis SetWindowPos
```

### 4.2 Ranger les icônes (avec sauvegarde)

```mermaid
sequenceDiagram
  actor U as Utilisateur
  participant UI as app.js
  participant C as Commande Tauri
  participant S as Service
  participant DB as Store
  participant D as Win32Desktop
  participant E as explorer.exe (ListView)
  U->>UI: clic « Ranger les icônes »
  UI->>C: invoke("arrange_icons", {label})
  C->>S: arrange_icons(label)
  S->>D: desktop_icons()
  D->>E: VirtualAllocEx + LVM_GETITEMTEXTW / LVM_GETITEMPOSITION + ReadProcessMemory
  S->>S: plan_icons(disposition, règles)
  S->>DB: save_snapshot(positions actuelles) puis prune(20)
  loop chaque icône
    S->>D: set_icon_position(i, x, y)
    D->>E: LVM_SETITEMPOSITION32
  end
  S-->>UI: Report {applied, failed}
  UI-->>U: notification (aria-live)
```

## 5. Points techniques délicats et solutions

| Problème | Solution | Où |
|---|---|---|
| Écrans à coordonnées négatives, résolutions et échelles différentes | Zones en **fractions** de la zone utile ; arrondi des bords pour que deux zones voisines partagent le même pixel | `geometry.rs` |
| Windows 10/11 ajoute des **bordures invisibles** : une fenêtre placée « à 0 » apparaît décalée de 7 px | Lire le cadre visible (`DWMWA_EXTENDED_FRAME_BOUNDS`) et compenser avant `SetWindowPos` | `windows.rs::move_window` |
| Fenêtres « fantômes » (applis UWP suspendues, fenêtres outils) | Filtrer `WS_EX_TOOLWINDOW`, fenêtres possédées, et `DWMWA_CLOAKED` | `windows.rs::info` |
| **Aucune API publique** pour placer les icônes | Le bureau est un `SysListView32` dans `explorer.exe` ; mémoire allouée dans ce processus pour échanger les structures ; libération garantie par RAII (`Drop`) | `windows.rs::RemoteBuf` |
| L'explorateur masque les extensions | Retrouver le vrai fichier dans les dossiers Bureau (utilisateur, public, OneDrive) | `desktop_dir.rs` |
| Base de données utilisée par plusieurs commandes | Service unique derrière un `Mutex` ; transactions SQLite | `lib.rs`, `store.rs` |

## 6. Arborescence du dépôt

```
.github/workflows/ci.yml      CI : qualité Linux/Windows, interface, bases, Hub web, image Docker, audit, installateurs
crates/dsdo-core/             métier + SQLite (sql/schema_v1.sql)
crates/dsdo-platform/         trait Desktop, Win32, simulé
app/src-tauri/                application Tauri (commandes, raccourcis, configuration, icônes)
app/ui/                       interface HTML/CSS/JS
hub/                          DSDO Hub : API REST (src/), site web (web/), test PostgreSQL, Dockerfile, OpenAPI
compose.yaml                  environnement de développement du Hub (PostgreSQL 16 + API)
tests/e2e/                    tests de bout en bout (application, Hub, tableau agile, explorateur)
tools/                        scripts (génération du prototype)
documents/                    toute la documentation projet
```

## 7. Architecture du DSDO Hub (sprint 5 : API et site réalisés, non déployés)

```mermaid
flowchart LR
  APP[DSDO bureau] -- HTTPS + jeton --> API
  NAV[Navigateur client] -- HTTPS --> WEB[Site : vitrine, compte, licences]
  WEB --> API[API REST]
  API --> PG[(PostgreSQL : hub.*)]
  API --> PSP[Prestataire de paiement]
  API --> MAIL[Service d'e-mail]
```

**Contrat d'API (extrait, à formaliser en OpenAPI au sprint 5)**

| Méthode | Route | Rôle | Réponse |
|---|---|---|---|
| POST | `/api/v1/auth/inscription` | Créer un compte (e-mail de vérification) | 201 |
| POST | `/api/v1/auth/connexion` | Obtenir un jeton d'accès (15 min) + jeton de rafraîchissement (cookie `HttpOnly; Secure; SameSite=Strict`) | 200 / 401 / 429 |
| GET | `/api/v1/licences` | Mes licences | 200 |
| POST | `/api/v1/licences/{id}/postes` | Activer ce poste | 201 / 409 (maximum atteint) |
| DELETE | `/api/v1/licences/{id}/postes/{poste}` | Libérer un poste | 204 |
| GET | `/api/v1/profils` | Mes profils synchronisés | 200 |
| PUT | `/api/v1/profils/{nom}` | Envoyer un profil (en-tête `If-Match: <version>`) | 200 / 412 (conflit) |
| DELETE | `/api/v1/moi` | Supprimer mon compte (RGPD) | 204 |

Principes : API **sans état** (REST), versionnée (`/v1`), codes HTTP standard, erreurs au format `application/problem+json` (RFC 9457), pagination par curseur, toutes les entrées validées côté serveur, journal des accès sans données personnelles. Contrat complet et à jour : `hub/openapi.yaml` (OpenAPI 3.1). Routes ajoutées à la réalisation : `GET /sante`, `GET /moi`, `GET /moi/export` (portabilité RGPD), `POST /licences/verifier` (appelée par l'application, sans compte), `GET`/`DELETE /profils/{nom}`. Le jeton de rafraîchissement en cookie et l'e-mail de vérification restent à faire (US-55).

### 7.1 Pile retenue et pourquoi

| Choix | Alternatives | Raison |
|---|---|---|
| **Rust + axum 0.8** (API) | Node.js (Express/Fastify), PHP (Symfony) | Même langage que l'application : le serveur valide les profils avec **le même code** (`dsdo_core::model::Layout::validate`) ; typage fort ; un seul outillage CI |
| **PostgreSQL 16** (provisoire, à valider par le PO) | MySQL/MariaDB, MongoDB | Contraintes et déclencheurs pour les règles métier, JSONB pour les profils (relationnel + documentaire dans un seul moteur) |
| `tokio-postgres` + `deadpool` (SQL écrit à la main) | ORM (Diesel, SeaORM), sqlx | Requêtes paramétrées lisibles, visibles et expliquées ; pas de compilation dépendant d'une base |
| HTML/CSS/JS sans framework (site) | React, Vue | Peu d'écrans ; aucune dépendance à auditer ; même règles que l'interface de bureau |
| Jeton HS256 écrit en 60 lignes (`security.rs`) | bibliothèque `jsonwebtoken` | La bibliothèque embarque RSA (avis RUSTSEC-2023-0071 non corrigé) : `cargo audit` échouerait. Chaque refus (signature, `alg: none`, expiration, émetteur) est testé |

### 7.2 Couches et chemin d'une requête

```mermaid
sequenceDiagram
  participant N as Navigateur (hub.js)
  participant R as Routeur (lib.rs)
  participant A as AuthUser (lib.rs)
  participant H as routes/profils.rs
  participant V as validation.rs + dsdo-core
  participant P as PostgreSQL (hub)
  N->>R: PUT /api/v1/profils/Travail + Bearer + If-Match "2"
  R->>R: corps ≤ 64 Kio, en-têtes de sécurité
  R->>A: extraire l'utilisateur
  A->>A: vérifier le jeton (signature, expiration)
  A->>P: compte non supprimé ?
  R->>H: enregistrer()
  H->>V: valider le document (même règles que le PC)
  H->>P: UPDATE … WHERE version = 2 RETURNING version
  alt version encore à 2
    P-->>H: 3
    H-->>N: 200 + ETag "3"
  else modifié depuis un autre PC
    P-->>H: aucune ligne
    H-->>N: 412 (problem+json)
  end
```

Le parcours « Se connecter au Hub » et le parcours « Synchroniser un profil » sont animés, fichier par fichier, dans `documents/15-explorateur-code`.

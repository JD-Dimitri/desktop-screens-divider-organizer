# DSDO Hub

Site web et API REST qui accompagnent l'application de bureau : comptes clients, licences et postes activés, synchronisation des profils entre plusieurs PC, droits RGPD (export, suppression).

> État : sprint 5 avancé. API, site et tests automatiques réalisés ; **non déployé**. Paiement en ligne, e-mail de vérification et jeton de rafraîchissement restent à faire (voir `documents/03-tableau-agile`). Choix de PostgreSQL : **provisoire**, en attente de validation.

## Contenu

| Chemin | Rôle |
|---|---|
| `src/main.rs` | Démarrage : configuration, connexion à la base, serveur HTTP |
| `src/lib.rs` | Routeur, en-têtes de sécurité, limite de taille, extracteurs `AuthUser` et `ClientIp` |
| `src/routes/` | Gestionnaires : `auth` (inscription, connexion), `compte` (RGPD), `licences`, `profils` |
| `src/security.rs` | Argon2id, jetons HS256, SHA-256, HMAC des IP |
| `src/validation.rs` | Validation serveur des entrées (réutilise le modèle de `dsdo-core`) |
| `src/config.rs` | Variables d'environnement (secrets jamais dans le dépôt) |
| `web/` | Site : vitrine, espace client, pages légales (HTML/CSS/JS sans dépendance) |
| `tests/api_postgres.rs` | Test d'intégration complet sur PostgreSQL 16 |
| `openapi.yaml` | Contrat de l'API |
| `Dockerfile`, `../compose.yaml`, `docker/` | Conteneurs de développement |

Base de données : `documents/07-donnees/hub-schema-postgresql.sql` (source unique, utilisée par la CI, les tests et `docker compose`).

## Lancer en local

**Avec Docker (le plus simple)**

```bash
cp hub/env.exemple .env      # puis remplacer chaque valeur : openssl rand -hex 32
docker compose up --build    # http://localhost:8080
```

**Sans Docker** (PostgreSQL 16 installé)

```bash
createdb dsdo_hub
psql -d dsdo_hub -v ON_ERROR_STOP=1 -f documents/07-donnees/hub-schema-postgresql.sql
psql -d dsdo_hub -c "ALTER ROLE hub_app PASSWORD 'choisir-un-mot-de-passe'"
export DATABASE_URL=postgres://hub_app:choisir-un-mot-de-passe@localhost:5432/dsdo_hub
export HUB_JWT_SECRET=$(openssl rand -hex 32) HUB_IP_SALT=$(openssl rand -hex 32)
cargo run -p dsdo-hub        # http://127.0.0.1:8080
```

Le serveur refuse de démarrer si un secret manque ou fait moins de 32 caractères.

## Tester

```bash
cargo test -p dsdo-hub                                   # tests unitaires (sans base)
HUB_TEST_ADMIN_URL=postgres://postgres:motdepasse@localhost:5432/postgres \
  cargo test -p dsdo-hub -- --include-ignored            # + parcours complet sur PostgreSQL
python tests/e2e/hub_smoke.py "$(which google-chrome)"   # navigateur réel (serveur lancé)
```

#!/bin/sh
# Donne son mot de passe au compte applicatif hub_app (créé sans mot de passe par le schéma).
# Le mot de passe vient de l'environnement du conteneur, jamais du dépôt.
set -eu
psql -v ON_ERROR_STOP=1 -U postgres -d "$POSTGRES_DB" -v pw="$HUB_APP_PASSWORD" <<'SQL'
ALTER ROLE hub_app PASSWORD :'pw';
SQL

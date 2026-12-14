# Image du DSDO Hub (API + site). Construction depuis la racine du dépôt :
#   docker build -f hub/Dockerfile -t dsdo-hub .
# Étape 1 : compilation (image Rust complète, jetée ensuite).
FROM rust:1.90-slim-bookworm AS build
WORKDIR /src
COPY . .
RUN cargo build --release --locked -p dsdo-hub

# Étape 2 : exécution (image minimale, utilisateur sans privilèges, aucun outil de compilation).
FROM debian:bookworm-slim
RUN useradd --system --uid 10001 --no-create-home hub
COPY --from=build /src/target/release/dsdo-hub /usr/local/bin/dsdo-hub
COPY hub/web /srv/web
ENV HUB_ADDR=0.0.0.0:8080 HUB_WEB_DIR=/srv/web
USER hub
EXPOSE 8080
CMD ["dsdo-hub"]

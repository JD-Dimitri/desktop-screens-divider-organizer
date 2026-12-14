-- DSDO Hub (sprint 5, conçu, non encore codé) - MPD PostgreSQL 16.
-- Domaine : comptes clients, licences, postes activés, commandes, synchronisation des
-- profils (documents JSON = partie « NoSQL » stockée en JSONB), journal de connexion.
-- Exécution : psql -v ON_ERROR_STOP=1 -f hub-schema-postgresql.sql

BEGIN;
CREATE SCHEMA IF NOT EXISTS hub;
SET search_path = hub;

CREATE TYPE role_utilisateur AS ENUM ('client', 'admin');
CREATE TYPE statut_licence   AS ENUM ('active', 'suspendue', 'expiree', 'revoquee');
CREATE TYPE statut_commande  AS ENUM ('en_attente', 'payee', 'remboursee', 'annulee');

CREATE TABLE utilisateur (
    id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email               TEXT        NOT NULL,
    mot_de_passe_hash   TEXT        NOT NULL CHECK (mot_de_passe_hash LIKE '$argon2id$%'),
    role                role_utilisateur NOT NULL DEFAULT 'client',
    email_verifie_le    TIMESTAMPTZ,
    cree_le             TIMESTAMPTZ NOT NULL DEFAULT now(),
    supprime_le         TIMESTAMPTZ,               -- effacement RGPD différé (anonymisation)
    CONSTRAINT email_format CHECK (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);
-- Unicité insensible à la casse, uniquement pour les comptes non supprimés.
CREATE UNIQUE INDEX ux_utilisateur_email ON utilisateur (lower(email)) WHERE supprime_le IS NULL;

CREATE TABLE commande (
    id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    utilisateur_id   BIGINT NOT NULL REFERENCES utilisateur(id) ON DELETE RESTRICT,
    montant_centimes INTEGER NOT NULL CHECK (montant_centimes >= 0),
    devise           CHAR(3) NOT NULL DEFAULT 'EUR',
    statut           statut_commande NOT NULL DEFAULT 'en_attente',
    reference_psp    TEXT UNIQUE,                  -- identifiant chez le prestataire de paiement
    cree_le          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE licence (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    commande_id    BIGINT NOT NULL UNIQUE REFERENCES commande(id) ON DELETE RESTRICT,
    utilisateur_id BIGINT NOT NULL REFERENCES utilisateur(id) ON DELETE RESTRICT,
    cle_hash       TEXT   NOT NULL UNIQUE,         -- on ne stocke que l'empreinte SHA-256 de la clé
    statut         statut_licence NOT NULL DEFAULT 'active',
    postes_max     SMALLINT NOT NULL DEFAULT 2 CHECK (postes_max BETWEEN 1 AND 10),
    expire_le      DATE,                           -- NULL = licence perpétuelle
    cree_le        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE poste (
    id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    licence_id    BIGINT NOT NULL REFERENCES licence(id) ON DELETE CASCADE,
    empreinte     TEXT   NOT NULL,                 -- hachage d'identifiants matériels, jamais en clair
    nom           TEXT   NOT NULL DEFAULT 'PC',
    systeme       TEXT   NOT NULL CHECK (systeme IN ('windows', 'macos', 'linux')),
    active_le     TIMESTAMPTZ NOT NULL DEFAULT now(),
    vu_le         TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (licence_id, empreinte)
);

CREATE TABLE profil_synchro (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    utilisateur_id BIGINT NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
    nom            TEXT   NOT NULL,
    version        INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),   -- verrou optimiste
    document       JSONB  NOT NULL CHECK (jsonb_typeof(document) = 'object' AND document ? 'layouts'),
    modifie_le     TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (utilisateur_id, nom)
);
CREATE INDEX ix_profil_document ON profil_synchro USING GIN (document jsonb_path_ops);

CREATE TABLE journal_connexion (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    utilisateur_id BIGINT REFERENCES utilisateur(id) ON DELETE SET NULL,
    ip_hash        TEXT   NOT NULL,                -- IP hachée + sel : limitation des tentatives sans stocker l'IP
    succes         BOOLEAN NOT NULL,
    le             TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ix_journal_ip_date ON journal_connexion (ip_hash, le DESC);

-- Règle de gestion RG-H5 : pas plus de postes que la licence n'en autorise.
-- search_path figé : la fonction ne dépend pas du contexte de l'appelant (bonne pratique de sécurité).
CREATE FUNCTION verifier_postes_max() RETURNS trigger LANGUAGE plpgsql
SET search_path = hub, pg_temp AS $$
BEGIN
    -- Verrou sur la licence : deux activations simultanées ne peuvent pas dépasser le maximum.
    PERFORM 1 FROM licence WHERE id = NEW.licence_id FOR UPDATE;
    IF (SELECT count(*) FROM poste WHERE licence_id = NEW.licence_id) >=
       (SELECT postes_max FROM licence WHERE id = NEW.licence_id) THEN
        RAISE EXCEPTION 'Nombre maximal de postes atteint pour la licence %', NEW.licence_id
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER trg_postes_max BEFORE INSERT ON poste FOR EACH ROW EXECUTE FUNCTION verifier_postes_max();

-- Comptes techniques (principe du moindre privilège). Mots de passe définis hors script.
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'hub_app') THEN CREATE ROLE hub_app LOGIN; END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'hub_lecture') THEN CREATE ROLE hub_lecture LOGIN; END IF;
END $$;
GRANT USAGE ON SCHEMA hub TO hub_app, hub_lecture;
GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA hub TO hub_app;     -- pas de DELETE ni DDL
GRANT DELETE ON poste, profil_synchro TO hub_app;                        -- suppressions métier autorisées
GRANT USAGE ON ALL SEQUENCES IN SCHEMA hub TO hub_app;
GRANT SELECT ON commande, licence, poste TO hub_lecture;                 -- statistiques, sans données personnelles
COMMIT;

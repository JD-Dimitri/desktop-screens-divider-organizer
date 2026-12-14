-- DSDO : modèle physique de données (MPD) - SQLite - version 1
-- Fichier unique source : utilisé par dsdo-core (include_str!) et par la documentation.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS profile (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL UNIQUE CHECK (length(trim(name)) > 0),
    is_active   INTEGER NOT NULL DEFAULT 0 CHECK (is_active IN (0, 1)),
    created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
-- Un seul profil actif à la fois.
CREATE UNIQUE INDEX IF NOT EXISTS ux_profile_single_active ON profile(is_active) WHERE is_active = 1;

CREATE TABLE IF NOT EXISTS layout (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    profile_id  INTEGER NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
    name        TEXT    NOT NULL CHECK (length(trim(name)) > 0),
    monitor_key TEXT    NOT NULL DEFAULT '*',
    gap         INTEGER NOT NULL DEFAULT 8 CHECK (gap BETWEEN 0 AND 100),
    UNIQUE (profile_id, monitor_key)
);

CREATE TABLE IF NOT EXISTS zone (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    layout_id   INTEGER NOT NULL REFERENCES layout(id) ON DELETE CASCADE,
    position    INTEGER NOT NULL CHECK (position >= 0),
    name        TEXT    NOT NULL,
    x           REAL    NOT NULL CHECK (x >= 0 AND x <= 1),
    y           REAL    NOT NULL CHECK (y >= 0 AND y <= 1),
    w           REAL    NOT NULL CHECK (w > 0 AND w <= 1),
    h           REAL    NOT NULL CHECK (h > 0 AND h <= 1),
    kind        TEXT    NOT NULL DEFAULT 'mixed' CHECK (kind IN ('mixed', 'windows', 'icons')),
    color       TEXT    NOT NULL DEFAULT '#4F7CFF' CHECK (color GLOB '#[0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f]'),
    -- La zone doit tenir dans l'écran (tolérance pour les arrondis en virgule flottante).
    CHECK (x + w <= 1.000001 AND y + h <= 1.000001),
    UNIQUE (layout_id, position)
);

CREATE TABLE IF NOT EXISTS window_rule (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    profile_id     INTEGER NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
    name           TEXT    NOT NULL,
    exe_pattern    TEXT,
    title_contains TEXT,
    monitor_key    TEXT,
    zone_index     INTEGER NOT NULL CHECK (zone_index >= 0),
    priority       INTEGER NOT NULL DEFAULT 100,
    enabled        INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0, 1)),
    CHECK (exe_pattern IS NOT NULL OR title_contains IS NOT NULL)
);

CREATE TABLE IF NOT EXISTS icon_rule (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    profile_id  INTEGER NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
    category    TEXT CHECK (category IN ('folder','document','image','video','audio','archive','shortcut','other')),
    name_equals TEXT,
    zone_index  INTEGER NOT NULL CHECK (zone_index >= 0),
    CHECK (category IS NOT NULL OR name_equals IS NOT NULL)
);

CREATE TABLE IF NOT EXISTS icon_snapshot (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    label     TEXT NOT NULL,
    taken_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TABLE IF NOT EXISTS icon_position (
    snapshot_id INTEGER NOT NULL REFERENCES icon_snapshot(id) ON DELETE CASCADE,
    icon_name   TEXT    NOT NULL,
    x           INTEGER NOT NULL,
    y           INTEGER NOT NULL,
    PRIMARY KEY (snapshot_id, icon_name)
);

CREATE TABLE IF NOT EXISTS setting (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS ix_layout_profile ON layout(profile_id);
CREATE INDEX IF NOT EXISTS ix_zone_layout ON zone(layout_id);
CREATE INDEX IF NOT EXISTS ix_window_rule_profile ON window_rule(profile_id, priority);
CREATE INDEX IF NOT EXISTS ix_icon_rule_profile ON icon_rule(profile_id);

-- DSDO - Jeu d'essai de la base locale (SQLite).
-- Usage : sqlite3 test.sqlite < ../../crates/dsdo-core/sql/schema_v1.sql
--         sqlite3 test.sqlite < jeu-essai-sqlite.sql
PRAGMA foreign_keys = ON;
BEGIN;
INSERT INTO profile(id, name, is_active) VALUES (1, 'Travail', 1), (2, 'Live', 0);

INSERT INTO layout(id, profile_id, name, monitor_key, gap) VALUES
  (1, 1, 'Prioritaire', '\\.\DISPLAY1', 8),
  (2, 1, '2 colonnes', '*', 8),
  (3, 2, 'Grille 2x2', '*', 4);

INSERT INTO zone(layout_id, position, name, x, y, w, h, kind, color) VALUES
  (1, 0, 'Gauche haut', 0.0, 0.0, 0.2, 0.5, 'icons',   '#4F7CFF'),
  (1, 1, 'Gauche bas',  0.0, 0.5, 0.2, 0.5, 'icons',   '#22B07D'),
  (1, 2, 'Principale',  0.2, 0.0, 0.6, 1.0, 'windows', '#F2A93B'),
  (1, 3, 'Droite haut', 0.8, 0.0, 0.2, 0.5, 'mixed',   '#E5546C'),
  (1, 4, 'Droite bas',  0.8, 0.5, 0.2, 0.5, 'mixed',   '#8E6CF0'),
  (2, 0, 'Gauche', 0.0, 0.0, 0.5, 1.0, 'mixed', '#4F7CFF'),
  (2, 1, 'Droite', 0.5, 0.0, 0.5, 1.0, 'mixed', '#22B07D'),
  (3, 0, 'OBS',   0.0, 0.0, 0.5, 0.5, 'windows', '#4F7CFF'),
  (3, 1, 'Chat',  0.5, 0.0, 0.5, 0.5, 'windows', '#22B07D'),
  (3, 2, 'Web',   0.0, 0.5, 0.5, 0.5, 'windows', '#F2A93B'),
  (3, 3, 'Musique', 0.5, 0.5, 0.5, 0.5, 'windows', '#E5546C');

INSERT INTO window_rule(profile_id, name, exe_pattern, title_contains, monitor_key, zone_index, priority) VALUES
  (1, 'IDE au centre', 'code.exe', NULL, NULL, 2, 10),
  (1, 'Navigateur à droite', 'chrome*.exe', NULL, NULL, 3, 20),
  (1, 'Teams en bas à droite', NULL, 'Teams', NULL, 4, 30),
  (2, 'OBS', 'obs64.exe', NULL, NULL, 0, 10);

INSERT INTO icon_rule(profile_id, category, name_equals, zone_index) VALUES
  (1, 'shortcut', NULL, 0), (1, 'document', NULL, 1), (1, 'other', NULL, 1), (1, NULL, 'Corbeille', 0);

INSERT INTO icon_snapshot(id, label, taken_at) VALUES (1, 'Avant rangement', '2026-12-14T09:00:00Z');
INSERT INTO icon_position(snapshot_id, icon_name, x, y) VALUES
  (1, 'Corbeille', 20, 20), (1, 'Rapport.pdf', 20, 110), (1, 'Chrome.lnk', 20, 200);

INSERT INTO setting(key, value) VALUES ('theme', 'sombre'), ('langue', 'fr');
COMMIT;

-- ===== Contrôles d'intégrité attendus (chaque instruction doit échouer) =====
-- 1. Deux profils actifs :            UPDATE profile SET is_active = 1 WHERE id = 2;
-- 2. Zone hors écran :                 INSERT INTO zone(layout_id,position,name,x,y,w,h) VALUES (1,9,'x',0.9,0,0.5,1);
-- 3. Usage inconnu :                   INSERT INTO zone(layout_id,position,name,x,y,w,h,kind) VALUES (1,9,'x',0,0,1,1,'tout');
-- 4. Règle de fenêtre vide :           INSERT INTO window_rule(profile_id,name,zone_index) VALUES (1,'vide',0);
-- 5. Disposition orpheline :           INSERT INTO layout(profile_id,name) VALUES (99,'orpheline');
-- 6. Deux dispositions pour un écran : INSERT INTO layout(profile_id,name,monitor_key) VALUES (1,'bis','*');

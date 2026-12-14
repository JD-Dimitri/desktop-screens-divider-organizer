-- DSDO - Requêtes de référence (lecture) sur la base locale.
.headers on
.mode column

-- R1. Profil actif et nombre de zones par disposition (jointure + agrégat)
SELECT p.name AS profil, l.name AS disposition, l.monitor_key AS ecran, COUNT(z.id) AS nb_zones
FROM profile p
JOIN layout l ON l.profile_id = p.id
LEFT JOIN zone z ON z.layout_id = l.id
WHERE p.is_active = 1
GROUP BY l.id
ORDER BY l.id;

-- R2. Règles de fenêtres du profil actif dans l'ordre d'évaluation
SELECT r.priority, r.name, COALESCE(r.exe_pattern, '-') AS exe, COALESCE(r.title_contains, '-') AS titre, r.zone_index
FROM window_rule r JOIN profile p ON p.id = r.profile_id
WHERE p.is_active = 1 AND r.enabled = 1
ORDER BY r.priority, r.id;

-- R3. Zones réservées aux icônes, avec leur surface en % de l'écran
SELECT l.name AS disposition, z.position + 1 AS zone, z.name, ROUND(z.w * z.h * 100, 1) AS surface_pct
FROM zone z JOIN layout l ON l.id = z.layout_id
WHERE z.kind = 'icons';

-- R4. Contrôle qualité : zones qui se chevauchent dans une même disposition
SELECT a.layout_id, a.name AS zone_a, b.name AS zone_b
FROM zone a JOIN zone b ON a.layout_id = b.layout_id AND a.id < b.id
WHERE a.x < b.x + b.w AND b.x < a.x + a.w AND a.y < b.y + b.h AND b.y < a.y + a.h;

-- R5. Dernier instantané d'icônes et son contenu
SELECT s.label, s.taken_at, ip.icon_name, ip.x, ip.y
FROM icon_snapshot s JOIN icon_position ip ON ip.snapshot_id = s.id
WHERE s.id = (SELECT MAX(id) FROM icon_snapshot);

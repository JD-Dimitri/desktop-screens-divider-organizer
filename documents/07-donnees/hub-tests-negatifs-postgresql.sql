-- Tests négatifs : chaque instruction (sauf la 2e et le dernier SELECT) DOIT échouer.
\set ON_ERROR_STOP 0
INSERT INTO hub.poste (licence_id, empreinte, systeme) VALUES (1, 'troisieme', 'windows');
INSERT INTO hub.poste (licence_id, empreinte, systeme) VALUES (2, 'premier-marc', 'windows');
INSERT INTO hub.utilisateur (email, mot_de_passe_hash) VALUES ('INES@example.org', '$argon2id$x');
INSERT INTO hub.utilisateur (email, mot_de_passe_hash) VALUES ('x@y.fr', 'md5:abc');
INSERT INTO hub.utilisateur (email, mot_de_passe_hash) VALUES ('pas-un-email', '$argon2id$x');
INSERT INTO hub.profil_synchro (utilisateur_id, nom, document) VALUES (1, 'bad', '[1,2]');
SET ROLE hub_app;
DELETE FROM hub.utilisateur WHERE id = 2;
DROP TABLE hub.poste;
RESET ROLE;
SET ROLE hub_lecture;
SELECT email FROM hub.utilisateur;
SELECT count(*) FROM hub.licence;

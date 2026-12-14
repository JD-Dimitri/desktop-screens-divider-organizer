-- Jeu d'essai DSDO Hub (données fictives).
BEGIN;
SET search_path = hub;
INSERT INTO utilisateur (email, mot_de_passe_hash, role, email_verifie_le) VALUES
  ('ines@example.org',  '$argon2id$v=19$m=19456,t=2,p=1$c2VsZXhlbXBsZQ$aGFjaGFnZWV4ZW1wbGU', 'client', now()),
  ('marc@example.org',  '$argon2id$v=19$m=19456,t=2,p=1$c2VsZXhlbXBsZQ$aGFjaGFnZWV4ZW1wbGU', 'client', NULL),
  ('admin@example.org', '$argon2id$v=19$m=19456,t=2,p=1$c2VsZXhlbXBsZQ$aGFjaGFnZWV4ZW1wbGU', 'admin',  now());
INSERT INTO commande (utilisateur_id, montant_centimes, statut, reference_psp) VALUES
  (1, 1900, 'payee', 'pi_test_0001'), (2, 1900, 'payee', 'pi_test_0002');
INSERT INTO licence (commande_id, utilisateur_id, cle_hash, postes_max) VALUES
  (1, 1, encode(sha256('DSDO-AAAA-BBBB-CCCC'::bytea), 'hex'), 2),
  (2, 2, encode(sha256('DSDO-DDDD-EEEE-FFFF'::bytea), 'hex'), 1);
INSERT INTO poste (licence_id, empreinte, nom, systeme) VALUES
  (1, 'empreinte-pc-bureau', 'PC bureau', 'windows'), (1, 'empreinte-portable', 'Portable', 'windows');
INSERT INTO profil_synchro (utilisateur_id, nom, document) VALUES
  (1, 'Travail', '{"layouts":[{"name":"Prioritaire","monitor_key":"*","gap":8,"zones":[{"name":"Principale","rect":{"x":0.2,"y":0,"w":0.6,"h":1},"kind":"windows","color":"#F2A93B"}]}],"window_rules":[{"exe_pattern":"code.exe","zone_index":0}]}');
INSERT INTO journal_connexion (utilisateur_id, ip_hash, succes) VALUES (1, 'h1', true), (NULL, 'h2', false), (NULL, 'h2', false);
COMMIT;

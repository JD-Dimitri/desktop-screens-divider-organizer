SET search_path = hub;
-- H1. Licences actives avec nombre de postes utilisés / autorisés
SELECT u.email, l.statut, count(p.id) AS postes_utilises, l.postes_max
FROM licence l JOIN utilisateur u ON u.id = l.utilisateur_id LEFT JOIN poste p ON p.licence_id = l.id
GROUP BY u.email, l.id ORDER BY u.email;
-- H2. Requête « NoSQL » dans le document JSON : profils contenant une règle pour code.exe
SELECT nom, version FROM profil_synchro WHERE document @> '{"window_rules":[{"exe_pattern":"code.exe"}]}';
-- H3. Limitation des tentatives : échecs par IP sur 15 minutes
SELECT ip_hash, count(*) AS echecs FROM journal_connexion
WHERE NOT succes AND le > now() - interval '15 minutes' GROUP BY ip_hash HAVING count(*) >= 2;
-- H4. Mise à jour avec verrou optimiste (0 ligne modifiée = conflit à signaler au client)
UPDATE profil_synchro SET document = jsonb_set(document, '{layouts,0,gap}', '4'), version = version + 1, modifie_le = now()
WHERE utilisateur_id = 1 AND nom = 'Travail' AND version = 1;

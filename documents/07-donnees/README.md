# 07 - Données : de l'analyse au script SQL (méthode Merise expliquée)

> **Fichiers de ce dossier**
> | Fichier | Rôle | Vérifié |
> |---|---|---|
> | [`../../crates/dsdo-core/sql/schema_v1.sql`](../../crates/dsdo-core/sql/schema_v1.sql) | **MPD de l'application** (SQLite), source unique utilisée par le code | Tests Rust + CI |
> | [`jeu-essai-sqlite.sql`](jeu-essai-sqlite.sql) / [`requetes-sqlite.sql`](requetes-sqlite.sql) | Jeu d'essai et requêtes de référence | `sqlite3` en CI |
> | [`hub-schema-postgresql.sql`](hub-schema-postgresql.sql) | **MPD du DSDO Hub** (PostgreSQL, sprint 5) | PostgreSQL 16 en CI |
> | [`hub-jeu-essai-postgresql.sql`](hub-jeu-essai-postgresql.sql) / [`hub-requetes-postgresql.sql`](hub-requetes-postgresql.sql) / [`hub-tests-negatifs-postgresql.sql`](hub-tests-negatifs-postgresql.sql) | Jeu d'essai, requêtes (dont JSON), tests de refus | PostgreSQL 16 en CI |

Deux bases sont modélisées :
- **A. Base locale de l'application** (implémentée) : profils, dispositions, zones, règles, instantanés d'icônes, réglages.
- **B. Base du DSDO Hub** (conçue, à coder au sprint 5) : comptes, commandes, licences, postes, profils synchronisés (document JSON), journal de connexion.

---

## Étape 1 - Recenser les règles de gestion (RG)

**Comment** : relire le cahier des charges et transformer chaque phrase qui parle de données en une règle courte, vérifiable, avec un sujet, un verbe et une quantité (« un », « plusieurs », « au plus »). Ce sont elles qui donnent ensuite les **cardinalités**.

### A. Application
| Code | Règle |
|---|---|
| RG-01 | Un profil a un nom unique et non vide. |
| RG-02 | **Un seul** profil est actif à un instant donné. |
| RG-03 | Un profil contient **zéro ou plusieurs** dispositions ; une disposition appartient à **un et un seul** profil. |
| RG-04 | Dans un profil, il y a **au plus une** disposition par écran ; l'écran `*` signifie « tous les autres écrans ». |
| RG-05 | Une disposition contient **une ou plusieurs** zones (32 au plus) ; une zone appartient à **une seule** disposition et y a une position (son numéro). |
| RG-06 | Une zone est un rectangle exprimé en fractions de l'écran (0 à 1) **qui tient entièrement dans l'écran**. |
| RG-07 | Une zone a un usage : fenêtres, icônes ou les deux ; une couleur `#RRGGBB`. |
| RG-08 | Un profil possède **zéro ou plusieurs** règles de fenêtres ; une règle a **au moins** un critère (exécutable ou titre). |
| RG-09 | Un profil possède **zéro ou plusieurs** règles d'icônes ; une règle porte sur une catégorie **ou** un nom exact. |
| RG-10 | Avant chaque rangement d'icônes, un instantané mémorise la position de **chaque** icône ; on garde les 20 derniers. |
| RG-11 | La suppression d'un profil supprime ses dispositions, zones et règles. |

### B. Hub
| Code | Règle |
|---|---|
| RG-H1 | Un utilisateur s'identifie par un e-mail unique (sans tenir compte des majuscules). |
| RG-H2 | Le mot de passe n'est **jamais** stocké : seulement son empreinte Argon2id. |
| RG-H3 | Un utilisateur passe **zéro ou plusieurs** commandes ; une commande payée donne **exactement une** licence. |
| RG-H4 | Une licence appartient à un utilisateur et peut être activée sur **zéro à N** postes (N = `postes_max`). |
| RG-H5 | On ne peut pas activer plus de postes que N (vérifié en base, même en cas d'activations simultanées). |
| RG-H6 | Un utilisateur synchronise **zéro ou plusieurs** profils ; un profil synchronisé est un **document JSON** libre versionné. |
| RG-H7 | Chaque tentative de connexion est journalisée (succès/échec) avec une IP **hachée**, pour limiter les attaques par force brute. |
| RG-H8 | Un compte supprimé est anonymisé (RGPD) ; les commandes sont conservées (obligation comptable). |

## Étape 2 - Dictionnaire de données

**Comment** : lister chaque information élémentaire (une seule valeur, non calculable), lui donner un nom, un type « conceptuel », une contrainte, et éliminer synonymes (deux noms pour une même chose) et polysèmes (un nom pour deux choses).

| Donnée | Signification | Type | Contraintes | Entité |
|---|---|---|---|---|
| nom_profil | Nom affiché du profil | Texte | Unique, non vide | PROFIL |
| actif | Profil en cours d'utilisation | Booléen | Un seul vrai | PROFIL |
| date_creation | Date de création | Date-heure | Par défaut maintenant | PROFIL |
| nom_disposition | Nom de la disposition | Texte | Non vide | DISPOSITION |
| cle_ecran | Identifiant système de l'écran (`\\.\DISPLAY1`) ou `*` | Texte | - | DISPOSITION |
| marge | Espace entre zones, en pixels | Entier | 0 à 100 | DISPOSITION |
| position | Numéro de la zone dans la disposition (0 = zone 1) | Entier | ≥ 0, unique par disposition | ZONE |
| x, y, l, h | Rectangle relatif | Réel | 0..1, x+l ≤ 1, y+h ≤ 1 | ZONE |
| usage | fenêtres / icônes / mixte | Énumération | 3 valeurs | ZONE |
| couleur | Couleur d'affichage | Texte | `#RRGGBB` | ZONE |
| motif_exe | Motif sur l'exécutable (`*` joker) | Texte | Facultatif | REGLE_FENETRE |
| titre_contient | Texte cherché dans le titre | Texte | Facultatif ; motif_exe OU titre requis | REGLE_FENETRE |
| priorite | Ordre d'évaluation | Entier | - | REGLE_FENETRE |
| categorie | Catégorie d'icône | Énumération | 8 valeurs | REGLE_ICONE |
| nom_exact | Nom exact d'une icône | Texte | catégorie OU nom requis | REGLE_ICONE |
| libelle, date_prise | Description et date de l'instantané | Texte, date | - | INSTANTANE |
| nom_icone, x_px, y_px | Position mémorisée | Texte, entiers | Unique par instantané | (association MEMORISER) |
| cle, valeur | Réglage de l'application | Texte | Clé unique | REGLAGE |

> **Données volontairement absentes** : la liste des fenêtres ouvertes et des écrans n'est **pas** stockée, elle est lue en direct au système (donnée volatile). La zone cible d'une règle est stockée par **numéro** (`zone_index`) et non par clé étrangère vers ZONE : une règle doit survivre au remplacement d'une disposition par un préréglage (décision de conception, voir étape 5).

## Étape 3 - Dépendances fonctionnelles et identifiants

**Comment** : pour chaque entité candidate, chercher l'identifiant qui détermine toutes les autres données (« si je connais X, je connais Y »). Exemples :
- `id_profil → nom_profil, actif, date_creation`
- `id_disposition → nom_disposition, cle_ecran, marge, id_profil`
- `(id_disposition, position) → nom, x, y, l, h, usage, couleur` (identifiant naturel de ZONE)
- `(id_instantane, nom_icone) → x_px, y_px` : dépendance vers **deux** identifiants → c'est une **association porteuse de données**, pas une entité.

## Étape 4 - MCD (modèle conceptuel)

**Comment** : 1) une entité par groupe de données déterminées par un même identifiant ; 2) une association par verbe des RG ; 3) les cardinalités se lisent **depuis l'entité** : « un PROFIL CONTIENT au minimum 0 et au maximum n DISPOSITIONS » → `0,n` côté PROFIL ; « une DISPOSITION est contenue dans 1 et 1 seul PROFIL » → `1,1` côté DISPOSITION.

### A. Application (notation Merise, cardinalités min,max)

```
PROFIL (id_profil, nom, actif, date_creation)
DISPOSITION (id_disposition, nom, cle_ecran, marge)
ZONE (id_zone, position, nom, x, y, l, h, usage, couleur)
REGLE_FENETRE (id_regle, nom, motif_exe, titre_contient, cle_ecran, numero_zone, priorite, active)
REGLE_ICONE (id_regle, categorie, nom_exact, numero_zone)
INSTANTANE (id_instantane, libelle, date_prise)
REGLAGE (cle, valeur)

PROFIL       0,n ── CONTENIR ── 1,1  DISPOSITION
DISPOSITION  1,n ── DECOUPER ── 1,1  ZONE
PROFIL       0,n ── APPLIQUER ── 1,1 REGLE_FENETRE
PROFIL       0,n ── CLASSER ── 1,1   REGLE_ICONE
INSTANTANE   0,n ── MEMORISER (nom_icone, x_px, y_px)   (association réflexive sur une donnée externe :
                                                         l'icône n'est pas une entité gérée → devient une table de détail)
```

```mermaid
erDiagram
  PROFIL ||--o{ DISPOSITION : contenir
  DISPOSITION ||--|{ ZONE : decouper
  PROFIL ||--o{ REGLE_FENETRE : appliquer
  PROFIL ||--o{ REGLE_ICONE : classer
  INSTANTANE ||--o{ POSITION_ICONE : memoriser
  PROFIL { int id_profil PK
           text nom
           bool actif }
  DISPOSITION { int id_disposition PK
                text cle_ecran
                int marge }
  ZONE { int id_zone PK
         int position
         real x
         real y
         real l
         real h
         text usage }
```

### B. Hub

```
UTILISATEUR (id, email, mot_de_passe_hash, role, email_verifie_le, cree_le, supprime_le)
COMMANDE (id, montant_centimes, devise, statut, reference_psp, cree_le)
LICENCE (id, cle_hash, statut, postes_max, expire_le, cree_le)
POSTE (id, empreinte, nom, systeme, active_le, vu_le)
PROFIL_SYNCHRO (id, nom, version, document, modifie_le)
TENTATIVE_CONNEXION (id, ip_hash, succes, le)

UTILISATEUR 0,n ── PASSER ── 1,1 COMMANDE
COMMANDE    0,1 ── DONNER ── 1,1 LICENCE        (0,1 : une commande non payée n'a pas encore de licence)
UTILISATEUR 0,n ── POSSEDER ── 1,1 LICENCE
LICENCE     0,n ── ACTIVER ── 1,1 POSTE         (n borné par postes_max : contrainte RG-H5)
UTILISATEUR 0,n ── SYNCHRONISER ── 1,1 PROFIL_SYNCHRO
UTILISATEUR 0,n ── TENTER ── 0,1 TENTATIVE_CONNEXION   (0,1 : e-mail inconnu → pas d'utilisateur)
```

## Étape 5 - Passage au MLD (modèle logique relationnel)

**Comment : les 4 règles de transformation à connaître par cœur**
1. Chaque **entité** devient une **table** ; son identifiant devient la **clé primaire**.
2. Association **1,1 ↔ 0,n / 1,n** (« père-fils ») : la clé primaire du côté **n** migre comme **clé étrangère** dans la table du côté **1,1**.
3. Association **n ↔ n** (ou porteuse de données entre deux 0,n/1,n) : devient une **table** dont la clé primaire est la **concaténation** des clés étrangères, plus les données portées.
4. Association **0,1 ↔ 1,1** : la clé étrangère va du côté 1,1 et porte une contrainte **UNIQUE** (relation 1-1).

### A. Application (notation : <u>clé primaire</u>, #clé étrangère)
```
profile      (id, name, is_active, created_at)
layout       (id, #profile_id, name, monitor_key, gap)               -- règle 2 ; UNIQUE(profile_id, monitor_key) = RG-04
zone         (id, #layout_id, position, name, x, y, w, h, kind, color) -- règle 2 ; UNIQUE(layout_id, position)
window_rule  (id, #profile_id, name, exe_pattern, title_contains, monitor_key, zone_index, priority, enabled)
icon_rule    (id, #profile_id, category, name_equals, zone_index)
icon_snapshot(id, label, taken_at)
icon_position(#snapshot_id, icon_name, x, y)                          -- clé primaire composée (snapshot_id, icon_name)
setting      (key, value)
```
> **Choix d'une clé technique** pour `zone` (`id` auto-incrémenté) plutôt que la clé naturelle `(layout_id, position)` : plus simple à manipuler côté code ; la clé naturelle est conservée en **UNIQUE**.

### B. Hub
```
utilisateur        (id, email, mot_de_passe_hash, role, email_verifie_le, cree_le, supprime_le)
commande           (id, #utilisateur_id, montant_centimes, devise, statut, reference_psp, cree_le)
licence            (id, #commande_id UNIQUE, #utilisateur_id, cle_hash, statut, postes_max, expire_le, cree_le)  -- règle 4
poste              (id, #licence_id, empreinte, nom, systeme, active_le, vu_le)
profil_synchro     (id, #utilisateur_id, nom, version, document, modifie_le)
journal_connexion  (id, #utilisateur_id NULL, ip_hash, succes, le)
```
> `licence.utilisateur_id` est **redondant** (retrouvable via la commande) : dénormalisation **assumée** pour les requêtes fréquentes « mes licences » ; la cohérence est garantie par le code d'achat (une seule transaction crée commande + licence).

### Vérification de la normalisation
| Forme normale | Question à se poser | Exemple DSDO |
|---|---|---|
| **1FN** | Chaque attribut est-il atomique, sans liste ? | Les zones ne sont pas une liste dans `layout` : table `zone` séparée |
| **2FN** | Avec une clé composée, chaque attribut dépend-il de **toute** la clé ? | `icon_position(x, y)` dépend de (instantané **et** nom) ✔ |
| **3FN** | Un attribut non-clé dépend-il d'un autre attribut non-clé ? | Pas de « nom du profil » recopié dans `layout` ✔ |
| Exception | Document JSON dans `profil_synchro.document` | **Volontaire** : la synchronisation échange un profil entier, versionné, sans requête relationnelle sur son contenu → stockage orienté document (approche NoSQL dans PostgreSQL via JSONB, indexé GIN) |

## Étape 6 - MPD (modèle physique) : comment on écrit le script

**Comment** : pour chaque table du MLD, choisir le **type SQL du SGBD cible**, puis traduire **chaque règle de gestion en contrainte** au plus près des données (la base est le dernier rempart si le code a un bug).

| Règle | Traduction physique (SQLite) | Traduction physique (PostgreSQL) |
|---|---|---|
| RG-01 nom unique non vide | `NOT NULL UNIQUE CHECK (length(trim(name)) > 0)` | - |
| RG-02 un seul actif | **index unique partiel** `ON profile(is_active) WHERE is_active = 1` | - |
| RG-04 | `UNIQUE (profile_id, monitor_key)` | - |
| RG-06 tient dans l'écran | `CHECK (x + w <= 1.000001 AND y + h <= 1.000001)` | - |
| RG-07 | `CHECK (kind IN (...))`, `CHECK (color GLOB '#[0-9A-Fa-f]…')` | `ENUM` |
| RG-08 au moins un critère | `CHECK (exe_pattern IS NOT NULL OR title_contains IS NOT NULL)` | - |
| RG-11 suppression en cascade | `REFERENCES profile(id) ON DELETE CASCADE` + `PRAGMA foreign_keys = ON` | - |
| RG-H1 e-mail unique sans casse | - | `UNIQUE INDEX ON utilisateur (lower(email)) WHERE supprime_le IS NULL` |
| RG-H2 | - | `CHECK (mot_de_passe_hash LIKE '$argon2id$%')` |
| RG-H5 | - | **déclencheur** `trg_postes_max` + verrou `FOR UPDATE` |
| RG-H8 commandes conservées | - | `ON DELETE RESTRICT` |

**Types choisis** : SQLite n'a que 5 classes de stockage (INTEGER, REAL, TEXT, BLOB, NULL) → booléens en `INTEGER CHECK (IN (0,1))`, dates en texte ISO 8601. PostgreSQL : `BIGINT GENERATED ALWAYS AS IDENTITY`, `TIMESTAMPTZ` (toujours avec fuseau), montants en **centimes entiers** (jamais de `FLOAT` pour de l'argent), `JSONB`.

**Index** : un index par clé étrangère utilisée en jointure (`ix_layout_profile`, `ix_zone_layout`…), un index composé pour l'ordre d'évaluation des règles (`profile_id, priority`), un index GIN pour chercher dans les documents JSON, un index `(ip_hash, le DESC)` pour la limitation des tentatives.

**Versionnage du schéma** : `PRAGMA user_version` (SQLite) ; le code applique `schema_v1.sql` si la version est 0 et **refuse** d'ouvrir une base plus récente que lui (`StoreError::TooNew`). Une future v2 ajoutera `schema_v2.sql` (migration incrémentale, voir 11-installation-deploiement).

## Étape 7 - Jeu d'essai et tests négatifs

**Comment** : un bon jeu d'essai contient 1) des données **nominales** (cas courant), 2) des **cas limites** (zone pleine largeur, profil sans disposition), 3) des **tests négatifs** (données qui **doivent** être refusées).

**Ce que le jeu d'essai a révélé** (preuve que l'étape est utile) : le contrôle « zone hors écran » `x = 0,9 ; l = 0,5` était **accepté** par la première version du schéma, qui vérifiait chaque valeur séparément (`x ≤ 1`, `w ≤ 1`) mais pas leur somme. Contrainte `CHECK (x + w <= 1.000001 …)` ajoutée, et test automatique `database_constraints_are_a_second_safety_net` écrit dans `store.rs`.

Sur le Hub, les tests négatifs ont révélé que la fonction du déclencheur échouait (« relation poste does not exist ») quand l'appelant n'avait pas le schéma `hub` dans son `search_path` → fonction corrigée avec `SET search_path = hub, pg_temp` (c'est aussi une **recommandation de sécurité** PostgreSQL pour les fonctions).

Résultat attendu des tests négatifs Hub (obtenu sur PostgreSQL 16) : 3e poste refusé ; doublon d'e-mail en casse différente refusé ; mot de passe non Argon2id refusé ; e-mail invalide refusé ; document JSON qui n'est pas un objet refusé ; `hub_app` ne peut ni supprimer un utilisateur ni supprimer une table ; `hub_lecture` ne peut pas lire les e-mails.

## Étape 8 - Accès aux données dans le code (comment c'est sécurisé)

- **Requêtes paramétrées partout** (`params![...]` dans `store.rs`) : aucune concaténation de texte dans du SQL → injection SQL impossible.
- **Transactions** : un profil est enregistré en une transaction (profil + dispositions + zones) ; en cas d'erreur, rien n'est écrit (test `duplicate_monitor_layout_rolls_back`).
- **Double validation** : en Rust (`Layout::validate`) **et** en base (contraintes) ; la validation côté interface (JavaScript) n'est qu'un confort.
- **Concurrence** : SQLite est utilisé derrière un `Mutex` (un seul accès à la fois dans l'application) ; dans le Hub, verrou optimiste par colonne `version` (requête H4) et verrou pessimiste `FOR UPDATE` dans le déclencheur.

## Étape 9 - Sauvegarde et restauration

| Base | Sauvegarde | Restauration |
|---|---|---|
| Locale (SQLite) | Fermer DSDO puis copier `%APPDATA%\fr.j3ds.dsdo\dsdo.sqlite` ; ou à chaud : `sqlite3 dsdo.sqlite ".backup sauvegarde.sqlite"` | Fermer DSDO, remplacer le fichier |
| Hub (PostgreSQL) | `pg_dump -Fc -n hub dsdo > hub_AAAAMMJJ.dump` quotidien + rétention 30 jours, copie hors site chiffrée | `pg_restore -d dsdo --clean hub_AAAAMMJJ.dump` puis vérification par les requêtes H1-H3 |

Le schéma `hub-schema-postgresql.sql` est la **source unique** du Hub : il est appliqué tel quel par la CI, par le test d'intégration `hub/tests/api_postgres.rs` et par `docker compose`. L'API s'y connecte avec le compte `hub_app` (moindre privilège, vérifié par le test : `DELETE` sur les comptes et `DROP TABLE` refusés).

Une sauvegarde **non testée** n'existe pas : la procédure de restauration est rejouée à chaque sprint de livraison (11-installation-deploiement).

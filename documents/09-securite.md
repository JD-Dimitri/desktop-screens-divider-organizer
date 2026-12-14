# 09 - Sécurité : la démarche et sa mise en œuvre

> Objectif de ce document : montrer **comment** on sécurise une application, étape par étape, avec pour chaque mesure **où elle est dans le code** et **comment on la vérifie**. La démarche est réutilisable telle quelle pour un site ou une API web (§8 : DSDO Hub).

---

## 1. La démarche en 6 étapes

| # | Étape | Question | Livrable |
|---|---|---|---|
| 1 | Identifier les **actifs** | Qu'est-ce qui a de la valeur ? | §2 |
| 2 | Cartographier la **surface d'attaque** | Par où entre-t-on ? | §3 |
| 3 | Analyser les **menaces** (méthode STRIDE) | Qu'est-ce qui peut mal tourner ? | §4 |
| 4 | Évaluer les **risques** (gravité × vraisemblance) et choisir les **mesures** | Que fait-on, dans quel ordre ? | §4, §5 |
| 5 | **Vérifier** (tests, CI, revue) | Comment sait-on que ça marche ? | §7 |
| 6 | **Veille** et amélioration continue | Qu'est-ce qui a changé depuis ? | §9 |

## 2. Actifs

| Actif | Besoin (Disponibilité / Intégrité / Confidentialité) |
|---|---|
| Poste de l'utilisateur (fenêtres, bureau, processus `explorer.exe`) | **I** fort : DSDO ne doit jamais casser l'environnement ; **D** : ne pas bloquer le bureau |
| Base locale `dsdo.sqlite` (profils, règles, instantanés) | **I** fort (pas de perte), **C** faible (aucune donnée sensible) |
| Code et chaîne de construction (dépôt, CI, dépendances) | **I** critique : un installateur piégé toucherait tous les utilisateurs |
| (Hub) Comptes, mots de passe, licences, paiements | **C** et **I** critiques, obligations RGPD |

## 3. Surface d'attaque de l'application de bureau

```
[Interface HTML/JS] --IPC Tauri--> [Commandes Rust] --> [SQLite]   [Win32 / explorer.exe]
        ^                                    ^
  noms saisis, profils importés (v2)   arguments JSON des commandes
```
Points d'entrée : 1) les **saisies** (noms de zones, motifs de règles) ; 2) le **canal IPC** entre la WebView et Rust ; 3) le **fichier SQLite** (modifiable par l'utilisateur ou un logiciel malveillant local) ; 4) les **noms d'icônes et titres de fenêtres** (contrôlés par n'importe quel logiciel ou fichier) ; 5) les **dépendances** et la **CI** ; 6) l'**installateur** distribué.

## 4. Analyse STRIDE et mesures

| Menace (STRIDE) | Scénario concret | Gravité | Mesure | État |
|---|---|---|---|---|
| **S**poofing (usurpation) | Faux installateur DSDO diffusé | Élevée | Signature de code + empreintes SHA-256 publiées | Sprint 6 |
| **T**ampering (altération) | Fichier SQLite modifié avec une zone géante ou un texte piégé | Moyenne | Contraintes `CHECK` + validation Rust à la lecture ; affichage par `textContent` | ✅ |
| **T** | Dépendance compromise ou vulnérable | Élevée | `Cargo.lock` versionné, `cargo audit` à chaque push | ✅ (une faille détectée et corrigée) |
| **R**epudiation | (Hub) « Je n'ai pas activé ce poste » | Faible | Journal horodaté des activations et connexions | Sprint 5 |
| **I**nformation disclosure | Titres de fenêtres (peuvent contenir des données privées) envoyés quelque part | Moyenne | **Aucune requête réseau** en v1 ; CSP `connect-src` limitée à l'IPC | ✅ |
| **D**enial of service | Nom d'icône énorme, milliers d'icônes, boucle de rangement | Faible | Tampon de taille fixe (520 caractères), 32 zones max, aucune boucle de fond | ✅ |
| **E**levation of privilege | Script injecté dans la WebView appelant des commandes système | Élevée | CSP stricte, pas d'`innerHTML`, *capabilities* Tauri minimales, aucune commande « exécuter un programme » ou « lire un fichier » exposée | ✅ |
| **E** | DSDO lancé en administrateur | Moyenne | Pas de manifeste d'élévation ; DSDO fonctionne en utilisateur standard | ✅ |

## 5. Mesures en place dans le code (le « comment »)

### 5.1 Interface : empêcher l'injection de code (XSS)
- **Règle** : aucune donnée n'est jamais insérée comme HTML. Tout passe par `textContent`, `value` ou `setAttribute` (fonction `el()` dans `app/ui/app.js`, `h()` dans le tableau agile). Il n'y a **aucun** `innerHTML` (vérifiable : `grep -n innerHTML app/ui/*.js` ne renvoie que le commentaire qui énonce la règle).
- **Vérification automatique** : le test de bout en bout saisit `<img src=x onerror=alert(1)>` comme nom de zone et vérifie qu'aucune balise `img` n'apparaît (`tests/e2e/ui_smoke.py`).

### 5.2 Politique de sécurité du contenu (CSP)
Définie dans `app/src-tauri/tauri.conf.json`. Chaque directive a une raison :

| Directive | Valeur | Pourquoi |
|---|---|---|
| `default-src` | `'self'` | Rien d'externe par défaut |
| `script-src` | `'self'` | Uniquement nos fichiers `.js` : **ni script en ligne, ni `eval`** (un XSS ne pourrait pas exécuter de code) |
| `style-src` | `'self'` | Pas de feuille de style injectée |
| `img-src` | `'self' data:` | Images locales seulement |
| `connect-src` | `ipc: http://ipc.localhost` | Seul le canal IPC Tauri est autorisé : **aucune fuite réseau possible** |
| `object-src`, `base-uri` | `'none'` | Ferme des vecteurs d'attaque historiques |
| `frame-ancestors`, `form-action` | `'none'` | Pas d'intégration ni d'envoi de formulaire vers l'extérieur |

### 5.3 Canal IPC : moindre privilège
- `app/src-tauri/capabilities/default.json` : la fenêtre n'a que `core:default` et les droits d'enregistrer des raccourcis. **Aucun** plugin système de fichiers, shell ou HTTP n'est installé.
- Seules 15 commandes métier sont exposées (`generate_handler!` dans `lib.rs`) ; aucune ne prend de chemin de fichier ni de commande à exécuter.
- Les arguments sont **désérialisés en types Rust stricts** (`Profile`, `WindowRule`…) : un champ du mauvais type est refusé avant d'atteindre le code métier.
- **Validation côté back-end** systématique (`Layout::validate`, puis contraintes SQL) : la validation JavaScript n'est qu'un confort, elle ne protège rien.
- Les erreurs sont renvoyées en messages (`Result<T, String>`), jamais en plantage ; un verrou empoisonné n'empêche pas l'application de continuer (`lock()` dans `lib.rs`).

### 5.4 Base de données
- **Requêtes paramétrées** uniquement (`params![...]`) : l'injection SQL est impossible par construction.
- **Transactions** : un enregistrement partiellement échoué n'écrit rien.
- **Contraintes en base** (double barrière) : voir 07-donnees étape 6 ; testées par `database_constraints_are_a_second_safety_net`.
- Le fichier est dans le profil de l'utilisateur (`%APPDATA%\fr.j3ds.dsdo\`), protégé par les droits Windows ; il ne contient **aucun secret**.
- Refus d'ouvrir une base d'une version future (`StoreError::TooNew`) : pas d'écriture aveugle dans un format inconnu.

### 5.5 Code système (Rust `unsafe`)
- Rust garantit la sûreté mémoire **hors** des blocs `unsafe`. Ces blocs sont **confinés** à `crates/dsdo-platform/src/windows.rs` (aucun ailleurs).
- Ressources libérées automatiquement (patron **RAII**) : `Proc` ferme le handle de processus, `RemoteBuf` libère la mémoire allouée dans `explorer.exe`, **même en cas d'erreur**.
- Bornes vérifiées : `assert!(offset + taille <= self.size)` avant chaque lecture/écriture distante ; tampon de texte de taille fixe.
- Droits minimaux : `OpenProcess` ne demande que ce qui est nécessaire (`PROCESS_QUERY_LIMITED_INFORMATION` pour lire le nom d'un exécutable ; lecture/écriture mémoire uniquement sur le processus du bureau).
- Analyse statique `clippy -D warnings` sur Windows et Linux en CI.

### 5.6 Chaîne d'approvisionnement et CI
- `Cargo.lock` versionné : constructions reproductibles.
- `cargo audit` à chaque push. **Incident réel du 14/12/2026** : RUSTSEC-2026-0459 (faille dans SQLite embarqué par `libsqlite3-sys` 0.30) détectée par la CI → mise à jour `rusqlite` 0.44 / `libsqlite3-sys` 0.41 → job vert (commit `34ff165`). C'est exactement le cycle attendu : *détecter → corriger → vérifier → documenter*.
- Workflow GitHub Actions avec `permissions: contents: read` (le jeton de la CI ne peut rien modifier).
- Secrets : aucun dans le dépôt (`.env*` ignorés) ; le mot de passe PostgreSQL de la CI est un mot de passe jetable pour un conteneur éphémère. Les futurs secrets (certificat de signature, clé de mise à jour) iront dans **GitHub Secrets**.
- Amélioration prévue : épingler les actions par empreinte SHA et activer Dependabot.

### 5.7 Distribution
- Sprint 6 : certificat de signature de code (Authenticode) pour l'installateur, empreintes SHA-256 publiées avec chaque version, mises à jour signées (le module de mise à jour de Tauri vérifie une signature avant d'installer).

## 6. RGPD et confidentialité

> Hub : la politique de confidentialité (`hub/web/confidentialite.html`), le consentement à l'inscription, l'export de toutes les données (art. 15 et 20) et la suppression du compte (art. 17) sont réalisés et testés (§ 8.1).
- **Application v1** : aucune donnée personnelle collectée ni transmise ; les titres de fenêtres sont lus en mémoire et **jamais enregistrés**. Seuls les noms d'icônes sont stockés localement (instantanés), sur le poste de l'utilisateur.
- **Hub** (sprint 5) : registre des traitements ; base légale (contrat) ; **minimisation** (e-mail + empreinte de mot de passe ; IP **hachée** dans le journal ; empreinte matérielle **hachée**) ; durées de conservation (journal : 90 jours ; compte supprimé : anonymisation immédiate, commandes 10 ans pour la comptabilité) ; droits d'accès, de rectification, d'effacement (`DELETE /api/v1/moi`) et de portabilité (export JSON) ; mentions légales et politique de confidentialité ; pas de traceur publicitaire, donc pas de bandeau cookies (cookie de session strictement nécessaire uniquement).

## 7. Vérifications de sécurité réalisées

| Test | Outil | Résultat |
|---|---|---|
| Injection HTML dans un nom de zone | Playwright (CI) | Refusée ✅ |
| Injection SQL | Revue : 100 % des requêtes paramétrées | ✅ |
| Données incohérentes forcées en base | Test Rust + jeu d'essai SQLite (CI) | Refusées ✅ |
| Vulnérabilités connues des dépendances | `cargo audit` (CI) | 1 trouvée, corrigée ✅ |
| Droits des comptes PostgreSQL du Hub | Tests négatifs (CI) | `hub_app` ne peut ni supprimer d'utilisateur ni de table ; `hub_lecture` ne lit pas les e-mails ✅ |
| Robustesse du moteur de motifs `*` | À faire : fuzzing (`cargo fuzz`) | Sprint 3 |
| Test d'intrusion du Hub | À faire : OWASP ZAP + revue manuelle | Sprint 5 |

## 8. Sécurité du DSDO Hub (application web) - plan détaillé par risque OWASP Top 10 (2021)

| Risque OWASP | Comment on s'en protège |
|---|---|
| A01 Contrôle d'accès défaillant | Chaque requête vérifie que la ressource appartient à l'utilisateur du jeton (`WHERE utilisateur_id = :moi`) ; refus par défaut ; rôle `admin` vérifié côté serveur ; identifiants non devinables ne suffisent jamais |
| A02 Défaillances cryptographiques | TLS 1.2+ partout, HSTS ; mots de passe en **Argon2id** (paramètres OWASP minimum : 19 Mio de mémoire, 2 itérations, parallélisme 1) ; clés de licence stockées en empreinte SHA-256 |
| A03 Injection | Requêtes paramétrées ; validation de schéma de chaque corps JSON ; encodage en sortie |
| A04 Conception non sécurisée | Ce document (modélisation des menaces) ; limites métier en base (postes max) |
| A05 Mauvaise configuration | En-têtes `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy` ; CORS limité au domaine du site ; messages d'erreur sans pile technique en production |
| A06 Composants vulnérables | Audit automatique des dépendances (`cargo audit` / `npm audit`), mises à jour mensuelles |
| A07 Identification et authentification | Limitation des tentatives (journal par IP hachée, requête H3) ; jeton d'accès 15 min ; rafraîchissement en cookie `HttpOnly; Secure; SameSite=Strict` ; vérification de l'e-mail ; réinitialisation par lien à usage unique de 30 min ; message identique que l'e-mail existe ou non |
| A08 Intégrité logiciel et données | Mises à jour signées ; webhooks du prestataire de paiement vérifiés par signature |
| A09 Journalisation et surveillance | Journal des connexions et activations, alertes sur pics d'échecs, sans données personnelles en clair |
| A10 SSRF | L'API n'effectue aucune requête vers une URL fournie par l'utilisateur |

Les recommandations de l'**ANSSI** (guide d'hygiène informatique, recommandations pour la sécurisation des sites web, règles de programmation sécurisée en Rust) sont la référence française à citer et suivre.

### 8.1 Ce qui est réellement codé et testé dans le Hub (14/12/2026)

| Mesure | Où (code) | Preuve (test) |
|---|---|---|
| Argon2id, sel aléatoire, paramètres OWASP | `hub/src/security.rs` `hash_password` | `password_hash_is_argon2id_salted_and_verifiable` |
| Même temps de réponse si le compte n'existe pas (hachage factice) | `security.rs` `dummy_hash`, `routes/auth.rs` | parcours : connexion compte inconnu → 401 |
| Inscription sans énumération (réponse identique) | `routes/auth.rs` `MESSAGE_INSCRIPTION` | `assert_eq!(r1.body, r2.body)` |
| Politique de mot de passe 12 à 128 caractères (ANSSI/CNIL : la longueur d'abord) | `validation.rs` `password` | `passwords` + parcours 400 |
| Limitation des tentatives : 5 échecs / 15 min par IP **ou** par compte → 429 + `Retry-After` | `routes/auth.rs` | parcours : 6e tentative refusée même avec le bon mot de passe |
| IP jamais stockée en clair (HMAC-SHA256 avec sel secret) | `security.rs` `ip_hash` | parcours : aucune IP en clair dans `journal_connexion` |
| Jeton HS256 15 min : algorithme imposé, signature en temps constant, émetteur, expiration | `security.rs` `verify_token` | `token_refusals` (charge modifiée, `alg: none`, expiré, mauvaise clé) |
| Compte supprimé = accès coupé immédiatement, même avec un jeton valide | `lib.rs` `AuthUser` (relit le compte) | parcours : `/moi` → 401 après suppression |
| Contrôle d'accès (A01) : chaque requête filtre sur l'utilisateur du jeton ; ressource d'autrui = 404 | `routes/licences.rs`, `routes/profils.rs` | parcours : licence d'un autre client → 404, profils d'autrui invisibles |
| Injection (A03) : 100 % de requêtes paramétrées (`$1`, `$2`…) | `routes/*.rs` | revue de code + tests d'entrées invalides |
| Validation serveur de chaque entrée ; document de profil validé par `dsdo-core` | `validation.rs` | `documents_are_validated_with_the_desktop_model` + parcours 400 |
| Corps limité à 64 Kio (déni de service) | `lib.rs` `RequestBodyLimitLayer` | parcours : 413 |
| En-têtes : CSP stricte, `nosniff`, `no-referrer`, `X-Frame-Options: DENY`, HSTS, `Permissions-Policy`, `Cache-Control: no-store` sur l'API | `lib.rs`, `routes/mod.rs` | parcours + `hub_smoke.py` |
| Erreurs sans détail technique (problem+json) | `error.rs` `internal` | parcours : `Content-Type: application/problem+json` |
| Site : aucun `innerHTML`, jeton en mémoire seulement, aucun cookie | `hub/web/hub.js` | `hub_smoke.py` (aucune erreur JavaScript ni violation CSP) |
| Moindre privilège : l'API se connecte avec `hub_app` (pas de DELETE sur les comptes, pas de DDL) | schéma `07-donnees`, `DATABASE_URL` | parcours : `DELETE FROM hub.utilisateur` et `DROP TABLE` → 42501 |
| Règle « postes max » garantie par la base même en accès concurrents | déclencheur `trg_postes_max` (verrou `FOR UPDATE`) | parcours : 409 |
| Suppression irréversible confirmée par le mot de passe ; effacement en une transaction | `routes/compte.rs` `supprimer` | parcours : 403 puis 204 |
| Secrets uniquement dans l'environnement ; démarrage refusé si secret absent ou < 32 caractères | `config.rs` | `missing_or_weak_secrets_are_refused` |
| Conteneur exécuté sans privilèges (uid 10001), image sans outils de compilation | `hub/Dockerfile` | job CI « Image Docker du Hub » |

Restent à faire (US-55, US-56) : vérification de l'e-mail, jeton de rafraîchissement en cookie `HttpOnly; Secure; SameSite=Strict` (il faudra alors une protection CSRF), purge automatique du journal après 6 mois, webhooks de paiement signés, TLS assuré par le proxy inverse de l'hébergeur. Derrière ce proxy, l'adresse IP réelle devra être lue dans `X-Forwarded-For` **uniquement** si le proxy est de confiance.

Limite connue et assumée : bloquer un compte après 5 échecs permet à un tiers de gêner la connexion d'un client pendant 15 minutes (déni de service ciblé). C'est le compromis habituel ; la parade future est un CAPTCHA ou un délai progressif plutôt qu'un blocage.

## 9. Veille sécurité (méthode)
- **Sources** : CERT-FR (avis et alertes), base RustSec, avis de sécurité Tauri et Microsoft (MSRC), OWASP, ANSSI.
- **Rythme** : automatique à chaque push (`cargo audit`), lecture hebdomadaire des avis (15 min), revue mensuelle des dépendances.
- **Trace** : chaque action née de la veille est une carte dans le tableau agile et une ligne dans le journal des cérémonies.

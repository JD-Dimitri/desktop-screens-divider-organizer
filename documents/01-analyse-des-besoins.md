# 01 - Analyse des besoins

> **Projet** : DSDO - Desktop Screen Divider Organiser
> **Version** : 1.0 du 14/12/2026 - **Auteur** : JD-Dimitri (Product Owner et développeur)
> **Étape agile** : *Discovery* / initialisation (sprint 0). Ce document alimente le cahier des charges (02) et le backlog produit (03).

---

## 1. Comment cette analyse a été menée (méthode réutilisable)

| Étape | Ce qu'on fait | Outil / livrable | Dans DSDO |
|---|---|---|---|
| 1. Recueillir | Entretiens courts (5 questions ouvertes), observation d'un poste de travail, lecture de la concurrence | Notes d'entretien | 3 profils interrogés (voir §3) |
| 2. Formuler le problème | Une phrase : *« Qui » a « quel problème » « dans quel contexte »* | Énoncé du problème | §2 |
| 3. Modéliser les utilisateurs | Personas (fictifs mais réalistes) | Fiches personas | §3 |
| 4. Lister les besoins | Verbes d'action, sans solution technique | Liste brute | §4 |
| 5. Prioriser | MoSCoW (*Must, Should, Could, Won't*) | Tableau | §5 |
| 6. Transformer en récits | *User stories* « En tant que… je veux… afin de… » + critères d'acceptation | Backlog | §6 et 03-tableau-agile |
| 7. Valider | Relecture avec le commanditaire, ajustements | Version signée | §8 |

**Règle d'or** : à ce stade on décrit le **quoi** et le **pourquoi**, jamais le **comment** (pas de « en Rust », « avec SQLite » ici).

---

## 2. Énoncé du problème

> Les personnes qui travaillent avec **beaucoup de fenêtres** et **un ou plusieurs écrans** perdent du temps à **redimensionner et replacer** leurs fenêtres à la main, et leur **bureau Windows** se remplit d'icônes en désordre. Les outils existants traitent soit les fenêtres, soit les icônes, rarement les deux, et rarement avec des règles automatiques par application.

**Objectif produit** : *découper chaque écran en zones, y ranger automatiquement les fenêtres et y classer les icônes du bureau, avec plusieurs écrans pris en charge.* Windows d'abord ; macOS et Linux si l'application est commercialisée.

---

## 3. Personas

| | **Inès, développeuse** | **Marc, comptable** | **Sofia, streameuse / créatrice** |
|---|---|---|---|
| Âge, poste | 29 ans, 2 écrans 27" | 47 ans, 1 portable + 1 écran | 24 ans, 3 écrans |
| Usage | IDE, navigateur, terminal, messagerie | Tableur, logiciel métier, mails, PDF | OBS, chat, navigateur, musique |
| Douleur | Replace ses fenêtres après chaque branchement d'écran | Bureau couvert de PDF et raccourcis | Doit retrouver la même disposition à chaque live |
| Attente | Raccourcis clavier, règles par appli | Rangement des icônes en un clic, simple | Profils « Live » / « Montage » |
| Niveau tech | Élevé | Faible | Moyen |
| Contraintes | Ne veut pas d'appli lourde | Peur de « tout casser » → besoin d'annuler | Multi-écrans, résolutions différentes |

---

## 4. Besoins exprimés (liste brute, reformulée)

1. Découper un écran en zones (préréglages + découpe libre).
2. Envoyer une fenêtre dans une zone rapidement (clavier).
3. Ranger automatiquement les fenêtres de certaines applications dans des zones précises.
4. Gérer plusieurs écrans de tailles et d'échelles différentes.
5. Classer les icônes du bureau par type dans des zones.
6. Pouvoir **annuler** un rangement d'icônes.
7. Avoir plusieurs dispositions (profils) et passer de l'une à l'autre.
8. Application légère, rapide, qui ne collecte pas de données.
9. Interface en français, utilisable au clavier.
10. Plus tard : macOS / Linux, vente avec licence, synchronisation des profils entre PC.

## 5. Priorisation MoSCoW

| Priorité | Besoins | Justification |
|---|---|---|
| **Must** (MVP) | 1, 2, 3, 4, 5, 6, 8, 9 | Cœur de la promesse produit |
| **Should** | 7 (profils), glisser-déposer avec aperçu des zones | Confort, différenciation |
| **Could** | Thèmes, import/export de profils, démarrage avec Windows | Agréable, non bloquant |
| **Won't (cette version)** | macOS/Linux, licence/vente, synchro cloud (Hub web) | Prévu en sprints 5-6 |

## 6. Cas d'utilisation (synthèse)

```mermaid
flowchart LR
  U((Utilisateur))
  U --> UC1[Définir les zones d'un écran]
  U --> UC2[Placer la fenêtre active dans une zone]
  U --> UC3[Créer des règles par application]
  U --> UC4[Ranger toutes les fenêtres]
  U --> UC5[Ranger les icônes du bureau]
  U --> UC6[Restaurer une disposition d'icônes]
  U --> UC7[Gérer les profils]
  UC5 -. inclut .-> UC8[Sauvegarder les positions]
  UC4 -. inclut .-> UC9[Détecter écrans et fenêtres]
```

### Exemple de description détaillée (modèle à réutiliser) - UC5 « Ranger les icônes »

| Rubrique | Contenu |
|---|---|
| Acteur | Utilisateur |
| Préconditions | Un profil actif ; des règles d'icônes ; « Réorganiser automatiquement » désactivé sur le bureau |
| Scénario nominal | 1. L'utilisateur clique « Aperçu des icônes ». 2. Le système affiche la position future de chaque icône. 3. L'utilisateur clique « Ranger les icônes ». 4. Le système **sauvegarde** les positions actuelles. 5. Le système déplace chaque icône dans sa zone, triée (dossiers d'abord, puis A→Z). 6. Le système affiche le nombre d'icônes rangées. |
| Alternatives | 5a. Zone pleine : les icônes en trop sont empilées et signalées en rouge dans l'aperçu. 5b. Icône sans règle : elle ne bouge pas. |
| Exceptions | Bureau introuvable / droits insuffisants : message clair, aucune icône déplacée. |
| Postconditions | Un instantané restaurable existe dans l'historique (20 derniers conservés). |

## 7. Exigences non fonctionnelles issues de l'analyse

| Code | Exigence | Mesure |
|---|---|---|
| ENF-01 Performance | Placement d'une fenêtre perçu comme instantané | < 100 ms |
| ENF-02 Légèreté | Installateur et mémoire réduits | Installateur < 15 Mo, RAM < 80 Mo |
| ENF-03 Fiabilité | Aucune perte de disposition | Sauvegarde avant rangement, base transactionnelle |
| ENF-04 Accessibilité | Utilisable au clavier, contrastes suffisants | Critères RGAA applicables (voir 05-maquettes) |
| ENF-05 Confidentialité | Aucune donnée envoyée sur Internet | 0 requête réseau dans la version de bureau |
| ENF-06 Sécurité | Interface sans injection, droits minimaux | Voir 09-securite |
| ENF-07 Portabilité | Logique métier indépendante du système | Cœur testé sous Linux et Windows en CI |
| ENF-08 Éco-conception | Pas de tâche de fond inutile | Aucun minuteur, l'application réagit aux actions |

## 8. Validation

| Version | Date | Validé par | Commentaire |
|---|---|---|---|
| 1.0 | 14/12/2026 | *à valider par JD-Dimitri* | Périmètre confirmé dans le fil du projet : zones, fenêtres, icônes, multi-écrans, Windows d'abord |

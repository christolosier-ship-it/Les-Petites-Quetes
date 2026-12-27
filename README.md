# Les Petites Quêtes

Les Petites Quêtes est une PWA familiale, privée et local-first qui transforme de petites actions du quotidien en aventures illustrées pour les enfants de 3 à 10 ans.

> Petit effort, morceau d’aventure, univers qui grandit.

## Programme quotidien

Dans **Espace parent → Programme**, choisir un enfant et activer son programme. Les anciens profils restent en gestion manuelle jusqu’à cette activation. Les nouveaux profils démarrent par défaut avec cinq quêtes, routines comprises.

Le carnet se prépare sur l’appareil à l’ouverture ou au changement de jour. Les missions des parents sont prioritaires. Le programme complète les places restantes selon l’âge, les jours d’école, les thèmes et les exclusions. Les découvertes non commencées de la veille disparaissent du carnet. Les missions en cours restent accessibles.

En mode **Confiance**, un parent peut confirmer ensemble plusieurs propositions du jour pour un même enfant. Les missions manuelles, celles qui demandent de l’aide et les reprises avec commentaire gardent leur validation individuelle.

## État actuel

Le projet possède aujourd’hui un socle multi-univers réellement implémenté, et non plus seulement planifié.

Sont en place :

- huit univers typés avec une mascotte et une progression propres ;
- six avatars enfants, deux par tranche d’âge ;
- 40 familles de quêtes intégrées et 120 variantes d’âge ;
- profils enfants, planifications, occurrences, validation et récompenses ;
- progression indépendante par couple enfant-univers ;
- onboarding, espace enfant, carrefour des univers et espace parent protégé par code local ;
- sauvegarde, restauration et import ;
- persistance IndexedDB avec migration automatique des schémas V1 et V2 vers le schéma V3 courant ;
- PWA installable et utilisable hors ligne après mise en cache ;
- déploiement Vercel depuis `main` et previews automatiques sur les branches/PR ;
- CI GitHub volontairement courte et bloquante sur les contrôles essentiels.

Production : https://les-petites-quetes.vercel.app

## Les huit univers

| ID stable | Univers | Mascotte | Périmètre |
|---|---|---|---|
| `world.firefly-forest` | La Forêt des Lucioles | Luma | soirée, calme et coucher |
| `world.dragon-mountain` | La Colline des Réveils | Cocorico | réveil et routines du matin |
| `world.space-station` | Le Port des Explorateurs | Ficelle | sorties et défis de journée |
| `world.gnome-village` | L’École des Lutins | Biscotte | école, lecture et organisation |
| `world.nature-discovery` | Le Jardin des Merveilles | Brindille | jardin, animaux et observation |
| `world.creativity-workshop` | La Fabrique à Bidules | Boulon | dessin, musique et imagination |
| `world.mouse-house` | La Maison des Souris | Tartine | vie à la maison |
| `world.emotion-village` | Le Village des Émotions | Nounou | émotions et relations |

Les identifiants techniques sont stables. Les libellés et contenus narratifs peuvent évoluer sans migration de données.

## Boucle d’usage

```text
Le parent prépare ou planifie une quête
→ l’enfant choisit son profil
→ il ouvre le carnet ou un univers
→ il réalise une quête adaptée
→ la quête est validée
→ une récompense est attribuée
→ seul l’univers concerné progresse
```

L’application n’est pas conçue pour retenir l’enfant longtemps à l’écran. L’action importante se déroule dans le monde réel.

## Architecture actuelle

Le projet est un monolithe modulaire React + TypeScript :

```text
React / pages / features
        ↓
contrôleur d’application
        ↓
services applicatifs
        ↓
domaine métier
        ↓
ports de persistance
        ↓
IndexedDB
```

Les contenus et assets restent séparés des données familiales :

```text
content/  → catalogues versionnés
assets/   → registres typés
FamilyState V3 → données privées de la famille
```

### Scènes de monde

Les huit panoramas utilisent des illustrations WebP locales. Le carnet sépare les moments de la journée des quêtes libres. Dans chaque univers, le compteur de validations ouvre un premier trésor à 1, le choix de décoration à 5, une animation à 10, un compagnon à 20 et une extension tous les 30 jusqu’à 150. Les sept panoramas hors Maison des Souris s’élargissent par étapes. La maison révèle progressivement ses pièces.

Les stades historiques et les chapitres du schéma V3 restent inchangés pour préserver les sauvegardes. L’affichage du livre découle du nombre de validations par profil et univers. Le champ facultatif `settings.decorations` conserve le choix de guirlande dans les exports. Les deux nouveaux univers démarrent sans progression pour les familles existantes.

## Données

Le schéma courant est **V3** (`SCHEMA_VERSION = 3`, contenu `3.0.0`).

Le snapshot familial contient notamment :

- les enfants ;
- les quêtes personnalisées ;
- les planifications ;
- les occurrences ;
- les réalisations ;
- les récompenses attribuées ;
- la progression par univers ;
- les réglages ;
- la liste des anciennes quêtes personnalisées dont l’univers reste à vérifier après migration.

Les catalogues intégrés de mondes, quêtes, récompenses, histoires et assets ne sont pas dupliqués dans les données familiales.

## PWA et assets

La stratégie PWA est unique : le service worker est généré pendant le build par `scripts/generate-service-worker.mjs`.

- aucun service worker n’est enregistré en développement ;
- l’ancien `public/sw.js` n’existe plus ;
- le precache ne contient que des ressources locales ;
- les tableaux utilisent les ressources locales du précache.

Les assets applicatifs passent par le registre typé de `src/assets/registry` et par les contrôles de budget.

## Stack

- React 18.3 ;
- TypeScript 6 ;
- Vite 8 ;
- Vitest ;
- IndexedDB ;
- Vercel ;
- Node.js 24.

## Démarrage local

Prérequis : Node.js 24.

```bash
npm ci
npm run dev
```

Build local :

```bash
npm run build
npm run preview
```

## Qualité

Le contrôle quotidien est volontairement compact :

```bash
npm run check
```

Il vérifie :

- architecture ;
- cycles de dépendances ;
- lint sans warning ;
- typage ;
- tests ;
- build de production et budget du bundle.

La CI GitHub ajoute la validation des assets au même parcours essentiel.

Les contrôles plus lourds restent disponibles à la demande :

```bash
npm run audit
```

Ils couvrent les budgets de fichiers, les assets, les contenus, la couverture et le smoke test navigateur. Ils ne bloquent pas chaque PR par défaut.

## Déploiement

Le dépôt GitHub est la source de code. Vercel est la plateforme de déploiement :

```text
branche / PR → Preview Vercel
main         → Production Vercel
```

`vercel.json` utilise `npm ci`, `npm run build` et publie `dist` avec une réécriture SPA vers `index.html`.

GitHub Pages n’est plus utilisé.

## Principes fondateurs

- Le parent prépare, l’enfant joue.
- Chaque quête appartient à un univers.
- Chaque enfant possède une progression indépendante dans chaque univers.
- L’effort est valorisé, jamais la perfection.
- Aucun classement, aucune série cassable et aucun retrait de récompense.
- Le temps d’écran reste bref.
- La sécurité, l’accessibilité et la vie privée des enfants restent intégrées dès la conception.
- Les données familiales restent locales à l’appareil dans l’architecture actuelle.

## Documentation

La documentation de référence est organisée depuis [`docs/00-INDEX.md`](./docs/00-INDEX.md).

Documents principaux :

- [Architecture réelle](./docs/ARCHITECTURE.md)
- [Modèle de données V3 réel](./docs/DATA-MODEL.md)
- [Bible des assets](./docs/ASSET-BIBLE.md)
- [Feuille de route](./docs/ROADMAP.md)
- [Vision produit](./docs/PRODUCT-VISION.md)
- [Cahier des charges](./docs/CAHIER-DES-CHARGES.md)
- [Parcours utilisateurs](./docs/USER-FLOWS.md)
- [Sécurité enfant](./docs/CHILD-SAFETY.md)
- [Règles éditoriales](./docs/CONTENT-GUIDELINES.md)
- [Archives du panorama de La Forêt](./docs/FIREFLY-FOREST-ASSETS.md)

Les ADR conservent l’historique des décisions. Ils ne remplacent pas la documentation courante lorsqu’une architecture a depuis été implémentée ou consolidée.

## Première ouverture

Choisir le prénom, la tranche d’âge et le personnage, puis l’accès parental. Le code à quatre chiffres reste proposé par défaut. Avec « Sans code », toutes les personnes utilisant cet appareil peuvent ouvrir les réglages, modifier les profils et valider les quêtes. Le choix reste modifiable dans **Parents → Famille → Réglages**. Un code déjà enregistré reste en place après la mise à jour.

L’animation d’ouverture se passe en touchant la couverture ou en commençant la saisie. Elle respecte la réduction des animations de l’appareil.

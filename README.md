# Mini-projet Cinéma — Application Web (API OMDb)

Application web multi-pages réalisée dans le cadre de ma 1ère année à **SUPINFO Tours**. L'objectif était de concevoir un site dynamique connecté à une API REST pour explorer un catalogue de films et séries, effectuer des recherches instantanées et consulter des fiches détaillées, le tout en JavaScript natif (modules ES6) sans aucun rechargement de page.

## Dépôt GitHub & Confidentialité
- **Lien du dépôt distant :** [https://github.com/philipponneau-morgan/mini-projet-cinema.git](https://github.com/philipponneau-morgan/mini-projet-cinema.git)
- **Politique de visibilité :** Conformément aux consignes du projet, ce dépôt reste **privé** jusqu'à la date limite de dépôt sur Moodle (afin d'éviter tout risque de plagiat entre groupes) et sera passé en **public** immédiatement après l'échéance.

---

## Fonctionnalités réalisées

### 1. Page d'accueil (`index.html` & `script.js`)
- **Sélection en tendance :** affichage dynamique dès l'ouverture de **8 films** issus des sagas *The Lord of the Rings* et *Dune*, triés automatiquement par ordre alphabétique (`localeCompare`).
- **Cartes de films complètes :** titre, affiche officielle, lien direct vers la fiche détaillée (`movie.html?id=...`) et résumé court (`&plot=short`).
- **Résilience des résumés (secours TMDb) :** interrogation prioritaire de l'API **OMDb**, avec bascule automatique sur l'API **TMDb** via l'identifiant IMDb externe (`external_source=imdb_id`) lorsqu'OMDb renvoie `"N/A"`.
- **Exploration des sorties 2024 :** bouton « Charger plus de films de 2024 » permettant de charger progressivement les films sortis en 2024 (`&y=2024`) page par page sans effacer les films déjà affichés.

### 2. Page de recherche en temps réel (`search.html` & `search_script.js`)
- **Recherche instantanée sans rechargement :** écoute de l'événement `input` dès 3 caractères saisis ; absence volontaire de balise `<form>` et boutons typés `type="button"` garantissant zéro rechargement de page.
- **Bascule Films / Séries :** bouton interactif (`aria-pressed`) permettant d'alterner dynamiquement entre les films (`type=movie`) et les séries (`type=series`), avec mise à jour immédiate de l'interface et des résultats.
- **Protection anti-doublons asynchrone :** vérification de cohérence entre la saisie actuelle et la requête en cours (`input_field.value.trim() !== inputValue`) après chaque appel `fetch` pour ignorer les réponses arrivées en retard lors d'une frappe rapide.
- **Pagination dynamique :** bouton « Charger plus de résultats » affiché uniquement tant qu'il reste des pages disponibles sur OMDb (`pageActuelle * 10 < totalResults`).

### 3. Fiche détaillée de l'œuvre (`movie.html` & `movie_script.js`)
- **Extraction d'identifiant via URL :** lecture du paramètre `id` avec `URLSearchParams` et requête complète sur OMDb (`&i=<id>&plot=full`).
- **Informations complètes :** titre, affiche, date de sortie, durée, genre, réalisateur, acteurs principaux et grand résumé intégral.
- **Notes obtenues (Bonus) :** restitution dynamique de toutes les évaluations renvoyées par OMDb (`data.Ratings` : IMDb, Rotten Tomatoes, Metacritic...).
- **Gestion propre des affiches manquantes :** filtrage des valeurs `"N/A"` et écouteur `onerror` sur les balises `<img>` pour masquer automatiquement toute image externe indisponible (erreur 404).

---

## Architecture du projet

J'ai structuré l'application avec un fichier JavaScript dédié par page et une mutualisation des fonctions partagées (`recupererFilm`, `recupererResume`, `integrer_films`) via `export` et `import` :

```text
mini-projet-cinema/
├── index.html          # Page d'accueil (films en tendance + bouton 2024)
├── script.js           # Logique de index.html + fonctions partagées
├── search.html         # Interface de recherche en temps réel et pagination
├── search_script.js    # Logique de recherche instantanée, bascule Films/Séries et pages
├── movie.html          # Gabarit de la fiche détaillée d'un film
├── movie_script.js     # Récupération des détails complets (&plot=full) et des notes
└── README.md           # Documentation du projet
```

---

## Lancer le projet en local

Les scripts utilisent les **modules ES6 natifs** (`<script type="module">`). En raison des règles de sécurité **CORS** des navigateurs sur le protocole `file://`, il est nécessaire de passer par un serveur HTTP local :

- **Via VS Code (Live Server) :**
  1. Ouvrir le dossier du projet dans Visual Studio Code.
  2. Faire un clic droit sur `index.html` et sélectionner **Open with Live Server**.
- **Via Node.js (`serve`) :**
  1. Ouvrir un terminal à la racine du dossier projet.
  2. Lancer la commande :
     ```bash
     npx serve .
     ```

---

## Organisation Git

Le dépôt a été structuré autour de branches dédiées afin d'isoler chaque fonctionnalité avant intégration :
- `main` : version finale stable et documentée.
- `dev` : branche d'intégration des fonctionnalités.
- `feat/index` : page d'accueil, appels API OMDb/TMDb et chargement des films de 2024.
- `feat/search` : recherche en temps réel sans rechargement et pagination.
- `feat/movie` : fiche détaillée et affichage des notes.

---

## APIs utilisées
- **OMDb API** : source principale pour la recherche, les métadonnées, les résumés et les notes.
- **TMDb API** : source secondaire utilisée uniquement en secours lorsqu'un synopsis est absent d'OMDb.
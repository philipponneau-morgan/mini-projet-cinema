# Projet Web — Base de données de films (OMDb API)

Application web multi-pages permettant de consulter les films en tendance, de rechercher des films ou séries en temps réel et d'afficher la fiche détaillée de chaque œuvre.

## Lien du dépôt GitHub
- Dépôt distant : https://github.com/philipponneau-morgan/mini-projet-cinema.git
*(Dépôt privé jusqu'à la date limite de rendu sur Moodle, puis passé en public après l'échéance.)*

## Architecture du projet
- `index.html` & `script.js` : page d'accueil avec films en tendance, résumés courts et chargement des films de 2024.
- `search.html` & `search_script.js` : recherche en temps réel sans rechargement de page avec pagination.
- `movie.html` & `movie_script.js` : fiche détaillée d'un film avec synopsis complet et notes.

## Lancement en local
Ouvrir avec l'extension **Live Server** sur VS Code ou lancer `npx serve .` dans le terminal.
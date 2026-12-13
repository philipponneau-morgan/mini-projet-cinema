import { recupererFilm, integrer_films } from "./script.js";

// Récupère les éléments HTML de la page grâce à leurs identifiants
const search_result_paragraph = document.getElementById("search_result_paragraph");
const input_field = document.getElementById("input_field");
const type_button = document.getElementById("toggle_btn");
const load_more_button = document.getElementById("load_more_btn");

// Crée la liste <ul> qui accueillera les résultats et l'insère dans la page
let ul = document.createElement("ul");
search_result_paragraph.appendChild(ul);

// Retient le numéro de la page omdb actuellement affichée (1 au départ)
let pageActuelle = 1;

// nouvelleRecherche vaut true lors d'une nouvelle saisie (vide la liste), et false au clic sur Charger plus (garde la liste)
async function lancerRecherche(nouvelleRecherche = true) {
    // Récupère le texte tapé en supprimant les espaces inutiles au début et à la fin
    const inputValue = input_field.value.trim();

    // Réinitialise la pagination et vide les anciens résultats lorsqu'on lance une nouvelle recherche
    if (nouvelleRecherche) {
        pageActuelle = 1;
        ul.innerHTML = '';
        load_more_button.style.display = "none";
    }

    // Stoppe la recherche sous 3 caractères car omdb renvoie une erreur pour les mots trop courts
    if (inputValue.length < 3) return;

    // Choisit le paramètre omdb movie ou series selon l'état du bouton de bascule
    let type = (type_button.ariaPressed === "true") ? "movie" : "series";

    // Interroge omdb pour la page demandée
    const resultat = await recupererFilm(inputValue, type, pageActuelle);

    // Annule cet affichage si l'utilisateur a modifié le texte pendant l'attente réseau (évite les doublons)
    if (input_field.value.trim() !== inputValue) return;

    // Garantit que la liste est bien vide avant d'insérer une nouvelle recherche
    if (nouvelleRecherche) {
        ul.innerHTML = '';
    }

    // Affiche les résultats en passant null pour les résumés
    integrer_films(resultat.films, null, ul);

    // omdb renvoie 10 résultats par page : affiche le bouton uniquement s'il reste encore des films non affichés
    if (pageActuelle * 10 < resultat.totalResults) {
        load_more_button.style.display = "inline-block";
    } else {
        load_more_button.style.display = "none";
    }
}

// Écoute chaque caractère saisi dans le champ texte pour mettre à jour les résultats en temps réel
input_field.addEventListener("input", function() {
    lancerRecherche(true);
});

// Écoute le clic sur le bouton pour basculer entre Films et Séries
type_button.addEventListener("click", function() {
    // Vérifie si le bouton est actuellement réglé sur Films
    const estFilm = type_button.ariaPressed === "true";

    if (estFilm) {
        // Passe en mode Séries et met à jour le libellé du bouton ainsi que le placeholder visible
        type_button.ariaPressed = "false";
        type_button.textContent = "Series";
        input_field.placeholder = "Type the name of a series";
    } else {
        // Repasse en mode Films et rétablit les libellés correspondants
        type_button.ariaPressed = "true";
        type_button.textContent = "Films";
        input_field.placeholder = "Type the name of a film";
    }

    // Relance immédiatement la recherche avec le nouveau type sélectionné
    lancerRecherche(true);
});

// Écoute le clic sur Charger plus pour afficher les 10 résultats suivants sous ceux déjà présents
load_more_button.addEventListener("click", function() {
    pageActuelle++;
    lancerRecherche(false);
});
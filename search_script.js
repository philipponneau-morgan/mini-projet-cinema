import { recupererFilm, integrer_films } from "./script.js";

const search_result_paragraph = document.getElementById("search_result_paragraph");
const input_field = document.getElementById("input_field");
const type_button = document.getElementById("toggle_btn");
const load_more_button = document.getElementById("load_more_btn");

let ul = document.createElement("ul");
search_result_paragraph.appendChild(ul);

let pageActuelle = 1;

async function lancerRecherche(nouvelleRecherche = true) {
    const inputValue = input_field.value.trim();

    if (nouvelleRecherche) {
        pageActuelle = 1;
        ul.innerHTML = '';
        load_more_button.style.display = "none";
    }

    if (inputValue.length < 3) return;

    let type = (type_button.ariaPressed === "true") ? "movie" : "series";

    const resultat = await recupererFilm(inputValue, type, pageActuelle);

    if (input_field.value.trim() !== inputValue) return;

    if (nouvelleRecherche) {
        ul.innerHTML = '';
    }

    integrer_films(resultat.films, null, ul);

    if (pageActuelle * 10 < resultat.totalResults) {
        load_more_button.style.display = "inline-block";
    } else {
        load_more_button.style.display = "none";
    }
}

input_field.addEventListener("input", function() {
    lancerRecherche(true);
});

type_button.addEventListener("click", function() {
    const estFilm = type_button.ariaPressed === "true";

    if (estFilm) {
        type_button.ariaPressed = "false";
        type_button.textContent = "Series";
        input_field.placeholder = "Type the name of a series";
    } else {
        type_button.ariaPressed = "true";
        type_button.textContent = "Films";
        input_field.placeholder = "Type the name of a film";
    }

    lancerRecherche(true);
});

load_more_button.addEventListener("click", function() {
    pageActuelle++;
    lancerRecherche(false);
});
import { recupererFilm, integrer_films } from "./script.js";

const search_result_paragraph = document.getElementById("search_result_paragraph");
const input_field = document.getElementById("input_field");
const type_button = document.getElementById("toggle_btn");

let ul = document.createElement("ul");
search_result_paragraph.appendChild(ul);

async function lancerRecherche() {
    const inputValue = input_field.value.trim();
    ul.innerHTML = '';

    if (inputValue.length < 3) return;

    let type = (type_button.ariaPressed === "true") ? "movie" : "series";

    const resultat = await recupererFilm(inputValue, type);
    ul.innerHTML = '';

    integrer_films(resultat.films, null, ul);
}

input_field.addEventListener("input", function() {
    lancerRecherche();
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

    lancerRecherche();
});
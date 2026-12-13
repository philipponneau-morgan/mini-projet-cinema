const parametres = new URLSearchParams(window.location.search);
const id = parametres.get("id");

const detailsFilm = {};

async function recupererInfosFilm(id) {
    if (!id) {
        throw new Error("Erreur, aucun ID de film renseigné.");
    }

    const response = await fetch(`https://www.omdbapi.com/?apikey=f0d71fe6&i=${id}&plot=full`);
    if (!response.ok) throw new Error("Erreur HTTP " + response.status);

    const data = await response.json();

    detailsFilm["titre"] = data.Title;
    detailsFilm["image"] = data.Poster;
    detailsFilm["date"] = data.Released;
    detailsFilm["duree"] = data.Runtime;
    detailsFilm["genre"] = data.Genre;
    detailsFilm["realisateur"] = data.Director;
    detailsFilm["acteurs"] = data.Actors;
    detailsFilm["resume"] = data.Plot;

    return detailsFilm;
}

const conteneurFilm = document.getElementById("details_film");

function integrer_details(infos) {
    const titre = document.createElement("h1");
    titre.textContent = infos["titre"];

    const image = document.createElement("img");
    image.setAttribute("src", infos["image"]);
    image.setAttribute("alt", `Affiche de ${infos["titre"]}`);

    const date_duree = document.createElement("p");
    date_duree.textContent = `Sortie : ${infos["date"]} | Durée : ${infos["duree"]} | Genre : ${infos["genre"]}`;

    const equipe = document.createElement("p");
    equipe.textContent = `Réalisateur : ${infos["realisateur"]} | Acteurs : ${infos["acteurs"]}`;

    const resume = document.createElement("p");
    resume.textContent = infos["resume"];

    conteneurFilm.appendChild(titre);
    conteneurFilm.appendChild(image);
    conteneurFilm.appendChild(date_duree);
    conteneurFilm.appendChild(equipe);
    conteneurFilm.appendChild(resume);
}

async function lancer() {
    const details = await recupererInfosFilm(id);
    integrer_details(details);
}

lancer();
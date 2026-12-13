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
    detailsFilm["notes"] = data.Ratings || [];
    detailsFilm["resume"] = data.Plot;

    return detailsFilm;
}

const conteneurFilm = document.getElementById("details_film");

function integrer_details(infos) {
    const titre = document.createElement("h1");
    titre.textContent = infos["titre"];
    conteneurFilm.appendChild(titre);

    if (infos["image"] && infos["image"] !== "N/A") {
        const image = document.createElement("img");
        image.setAttribute("src", infos["image"]);
        image.setAttribute("alt", `Affiche de ${infos["titre"]}`);

        image.onerror = function() {
            this.style.display = "none";
        };

        conteneurFilm.appendChild(image);
    }

    const date_duree = document.createElement("p");
    date_duree.textContent = `Sortie : ${infos["date"]} | Durée : ${infos["duree"]} | Genre : ${infos["genre"]}`;

    const equipe = document.createElement("p");
    equipe.textContent = `Réalisateur : ${infos["realisateur"]} | Acteurs : ${infos["acteurs"]}`;

    const blocNotes = document.createElement("div");
    const titreNotes = document.createElement("h3");
    titreNotes.textContent = "Notes obtenues :";
    blocNotes.appendChild(titreNotes);

    const listeNotes = document.createElement("ul");
    if (infos["notes"].length > 0) {
        for (let i = 0; i < infos["notes"].length; i++) {
            const li = document.createElement("li");
            li.textContent = `${infos["notes"][i].Source} : ${infos["notes"][i].Value}`;
            listeNotes.appendChild(li);
        }
    } else {
        const li = document.createElement("li");
        li.textContent = "Aucune note disponible.";
        listeNotes.appendChild(li);
    }
    blocNotes.appendChild(listeNotes);

    const resume = document.createElement("p");
    resume.textContent = infos["resume"];

    conteneurFilm.appendChild(date_duree);
    conteneurFilm.appendChild(equipe);
    conteneurFilm.appendChild(blocNotes);
    conteneurFilm.appendChild(resume);
}

async function lancer() {
    const details = await recupererInfosFilm(id);
    integrer_details(details);
}

lancer();
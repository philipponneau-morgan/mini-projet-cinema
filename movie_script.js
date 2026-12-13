// Lit les paramètres situés après le "?" dans l'URL (ex: ?id=tt0120737)
const parametres = new URLSearchParams(window.location.search);
// Extrait la valeur exacte de l'identifiant IMDb du film
const id = parametres.get("id");

// Dictionnaire vide qui va centraliser toutes les informations du film
const detailsFilm = {};

// Interroge OMDb pour récupérer la fiche complète d'un film à partir de son ID
async function recupererInfosFilm(id) {
    // Bloque la requête si la page a été ouverte sans paramètre "?id=" dans l'URL
    if (!id) {
        throw new Error("Erreur, aucun ID de film renseigné.");
    }

    // Demande les détails complets via "&i=" et le grand résumé via "&plot=full"
    const response = await fetch(`https://www.omdbapi.com/?apikey=f0d71fe6&i=${id}&plot=full`);
    // Vérifie que la requête HTTP a bien abouti
    if (!response.ok) throw new Error("Erreur HTTP " + response.status);

    // Transforme la réponse en objet JSON exploitable
    const data = await response.json();

    // Enregistre chaque champ utile dans le dictionnaire avec des clés explicites
    detailsFilm["titre"] = data.Title;
    detailsFilm["image"] = data.Poster;
    detailsFilm["date"] = data.Released;
    detailsFilm["duree"] = data.Runtime;
    detailsFilm["genre"] = data.Genre;
    detailsFilm["realisateur"] = data.Director;
    detailsFilm["acteurs"] = data.Actors;
    // Utilise un tableau vide par défaut si OMDb ne renvoie aucune note pour ce film
    detailsFilm["notes"] = data.Ratings || [];
    detailsFilm["resume"] = data.Plot;

    // Renvoie le dictionnaire rempli
    return detailsFilm;
}

// Récupère le conteneur HTML de la fiche détaillée
const conteneurFilm = document.getElementById("details_film");

// Crée tous les éléments HTML de la fiche film et les insère dans la page
function integrer_details(infos) {
    // Crée le grand titre du film et l'ajoute immédiatement au conteneur
    const titre = document.createElement("h1");
    titre.textContent = infos["titre"];
    conteneurFilm.appendChild(titre);

    // Affiche l'affiche uniquement si une image existe et n'est pas marquée "N/A"
    if (infos["image"] && infos["image"] !== "N/A") {
        const image = document.createElement("img");
        image.setAttribute("src", infos["image"]);
        image.setAttribute("alt", `Affiche de ${infos["titre"]}`);

        // Cache l'image si son lien externe est cassé
        image.onerror = function() {
            this.style.display = "none";
        };

        conteneurFilm.appendChild(image);
    }

    // Regroupe la date de sortie, la durée et le genre dans un paragraphe
    const date_duree = document.createElement("p");
    date_duree.textContent = `Sortie : ${infos["date"]} | Durée : ${infos["duree"]} | Genre : ${infos["genre"]}`;

    // Regroupe le réalisateur et les acteurs dans un second paragraphe
    const equipe = document.createElement("p");
    equipe.textContent = `Réalisateur : ${infos["realisateur"]} | Acteurs : ${infos["acteurs"]}`;

    // Crée une section dédiée au bonus des notes obtenues par le film
    const blocNotes = document.createElement("div");
    const titreNotes = document.createElement("h3");
    titreNotes.textContent = "Notes obtenues :";
    blocNotes.appendChild(titreNotes);

    // Construit une liste à puces contenant chaque note (IMDb, Rotten Tomatoes, Metacritic...)
    const listeNotes = document.createElement("ul");
    if (infos["notes"].length > 0) {
        for (let i = 0; i < infos["notes"].length; i++) {
            const li = document.createElement("li");
            li.textContent = `${infos["notes"][i].Source} : ${infos["notes"][i].Value}`;
            listeNotes.appendChild(li);
        }
    } else {
        // Affiche un message explicite si le film n'a reçu aucune note
        const li = document.createElement("li");
        li.textContent = "Aucune note disponible.";
        listeNotes.appendChild(li);
    }
    blocNotes.appendChild(listeNotes);

    // Crée le paragraphe contenant le grand résumé complet du film
    const resume = document.createElement("p");
    resume.textContent = infos["resume"];

    // Ajoute tous les blocs restants à l'intérieur de la page
    conteneurFilm.appendChild(date_duree);
    conteneurFilm.appendChild(equipe);
    conteneurFilm.appendChild(blocNotes);
    conteneurFilm.appendChild(resume);
}

// Coordonne la récupération des données puis leur affichage à l'écran
async function lancer() {
    const details = await recupererInfosFilm(id);
    integrer_details(details);
}

// Démarre l'exécution dès le chargement de movie.html
lancer();
export async function recupererFilm(nom, type, page = 1, annee = null) {
    // Dictionnaire vide qui va ranger chaque film trouvé grâce à son identifiant unique
    let films = {};

    // Sécurité : bloque l'exécution avec un message clair si le nom ou le type n'a pas été passé
    if (!nom || !type) {
        throw new Error("Erreur : nom ou type manquant.");
    }

    // Prépare l'adresse de la requête omdb en nettoyant les espaces trim et en faisant en sorte que l'url marche
    let url = `https://www.omdbapi.com/?apikey=f0d71fe6&s=${encodeURIComponent(nom.trim().toLowerCase())}&type=${type.toLowerCase()}&page=${page}`;
    
    // Ajoute le filtre d'année &y= uniquement quand une année est demandée
    if (annee) {
        url += `&y=${annee}`;
    }

    // Envoie la requête HTTP vers omdb et attend la réponse du serveur
    const film = await fetch(url);
    // Déclenche une erreur si le serveur répond avec un statut d'échec
    if (!film.ok) throw new Error("Erreur HTTP " + film.status);
    // Convertit les données brutes reçues en objet JSON lisible en JavaScript
    const data = await film.json();

    // Vérifie qu'omdb a bien renvoyé une liste "Search" avant de la parcourir
    if (data.Search) {
        // Parcourt un par un tous les résultats renvoyés par la page omdb
        for (let i = 0; i < data.Search.length; i++) {
            // Récupère le titre du résultat en cours
            const titre = data.Search[i].Title;

            // Filtre pour garder uniquement les titres qui contiennent vraiment le mot recherché par l'utilisateur complètement
            if (titre.toLowerCase().includes(nom.trim().toLowerCase())) {
                // Utilise l'identifiant imdb unique comme clé pour éviter les doublons
                films[data.Search[i].imdbID] = {
                    titre: titre,
                    poster: data.Search[i].Poster
                };
            }
        }
    }

    // Renvoie les films retenus ainsi que le nombre total de résultats disponibles sur omdb
    return {
        films: films,
        totalResults: Number(data.totalResults) || 0
    };
}

// Fonction partagée qui récupère le petit résumé de chaque film présent dans le dictionnaire
export async function recupererResume(dico_films) {
    // Dictionnaire vide qui associera chaque ID de film à son texte de résumé
    let dictionnaire_resume = {};

    // Récupère la liste des IDs du dictionnaire et les parcourt un par un
    for (let id of Object.keys(dico_films)) {
        // Priorité à OMDb (API imposée) avec "&plot=short" pour demander un résumé court
        let responseOmdb = await fetch(`https://www.omdbapi.com/?apikey=f0d71fe6&i=${id}&plot=short`);
        let dataOmdb = await responseOmdb.json();

        // Garde le résumé d'omdb s'il existe et n'est pas marqué "N/A" (non disponible)
        if (dataOmdb.Plot && dataOmdb.Plot !== "N/A") {
            dictionnaire_resume[id] = dataOmdb.Plot;
        } else {
            // interroge TMDb via l'ID imdb uniquement si omdb n'avait pas de résumé
            let responseTmdb = await fetch(`https://api.themoviedb.org/3/find/${id}?api_key=ff983cf00b282d2be0f5d16c9d67365a&external_source=imdb_id&language=en`);
            let resumeFilm = await responseTmdb.json();

            // Vérifie d'abord si tmdb a trouvé un film dans "movie_results"
            if (resumeFilm["movie_results"] && resumeFilm["movie_results"].length > 0) {
                dictionnaire_resume[id] = resumeFilm["movie_results"][0]["overview"];
            // Sinon vérifie s'il s'agit d'une série dans "tv_results"
            } else if (resumeFilm["tv_results"] && resumeFilm["tv_results"].length > 0) {
                dictionnaire_resume[id] = resumeFilm["tv_results"][0]["overview"];
            }
        }
    }

    // Renvoie le dictionnaire complet des résumés trouvés
    return dictionnaire_resume;
}

// Fabrique les éléments HTML pour chaque film et les ajoute dans la liste <ul> de la page
export function integrer_films(dico_films, dico_resume, ulElement) {
    // Trie les IDs des films par ordre alphabétique selon leur titre
    const idsTries = Object.keys(dico_films).sort((a, b) => {
        return dico_films[a].titre.localeCompare(dico_films[b].titre);
    }); // On les trie par ordre alphabétique avec sort par rapport à leur titre

    // Crée un élément <li> pour chaque film trié
    for (let id of idsTries) {
        // Crée l'élément de liste qui va contenir toutes les infos d'un film
        const nouveau_film = document.createElement("li");

        // Crée le titre <h3>, y écrit le nom du film et l'ajoute dans le <li>
        const titre_element = document.createElement("h3");
        titre_element.textContent = dico_films[id].titre;
        nouveau_film.appendChild(titre_element);

        // Crée la balise <img> uniquement si une URL d'affiche valide existe (évite les erreurs 404 sur "N/A")
        if (dico_films[id].poster && dico_films[id].poster !== "N/A") {
            const image_film = document.createElement("img");
            // Définit le texte alternatif pour l'accessibilité et l'adresse de l'image
            image_film.setAttribute("alt", `Image du film ${dico_films[id].titre}`);
            image_film.setAttribute("src", dico_films[id].poster);

            // Cache l'image automatiquement si le lien externe d'Amazon est cassé (erreur 404)
            image_film.onerror = function() {
                this.style.display = "none";
            };

            // Ajoute l'affiche dans le <li>
            nouveau_film.appendChild(image_film);
        }

        // Crée le lien vers movie.html en passant l'ID du film dans l'URL ?id= pour identifier le film cliqué
        const lien_film = document.createElement("a");
        lien_film.href = `movie.html?id=${id}`;
        lien_film.textContent = "En savoir plus";
        nouveau_film.appendChild(lien_film);

        // Ajoute un paragraphe de résumé uniquement si dico_resume est fourni
        if (dico_resume) {
            const resume_film = document.createElement("p");
            resume_film.textContent = dico_resume[id] || "Résumé non disponible.";
            nouveau_film.appendChild(resume_film);
        }

        // Insère la carte complète du film dans la liste <ul> visible à l'écran
        ulElement.appendChild(nouveau_film);
    }
}

// Vérifie la présence de welcome_paragraph pour n'exécuter la suite que sur index.html (et pas lors d'un import depuis search.html)
const IntroductionParagraph = document.getElementById("welcome_paragraph");
if (IntroductionParagraph) {
    // Crée la liste <ul> principale et la rattache à la page d'accueil
    let ul = document.createElement("ul");
    IntroductionParagraph.appendChild(ul);

    // Charge et affiche les films en tendance dès l'arrivée sur la page d'accueil
    async function lancerAffichage() {
        // Récupère les résultats pour lotr et dune
        const resLotr = await recupererFilm("lord of the rings", "movie");
        const resDune = await recupererFilm("dune", "movie");

        // Dictionnaire unique qui regroupe les deux sagas pour toutes les trier ensemble de A à Z
        const tous_les_films = {};

        // Copie les 4 premiers films de Lord of the Rings dans le dictionnaire commun
        const idsLotr = Object.keys(resLotr.films);
        for (let i = 0; i < 4 && i < idsLotr.length; i++) {
            const id = idsLotr[i];
            tous_les_films[id] = resLotr.films[id];
        }

        // Copie les 4 premiers films de Dune dans le même dictionnaire commun
        const idsDune = Object.keys(resDune.films);
        for (let i = 0; i < 4 && i < idsDune.length; i++) {
            const id = idsDune[i];
            tous_les_films[id] = resDune.films[id];
        }

        // Récupère les résumés des 8 films puis les affiche tous triés par ordre alphabétique
        const tous_les_resumes = await recupererResume(tous_les_films);
        integrer_films(tous_les_films, tous_les_resumes, ul);
    }

    // Démarre l'affichage initial au chargement de la page
    lancerAffichage();

    // Récupère le bouton permettant de charger les films de 2024
    const load2024Btn = document.getElementById("load_2024_btn");
    // Compteur qui mémorise la page omdb courante pour charger les résultats suivants à chaque clic
    let page2024 = 1;

    // Écoute le clic sur le bouton des films de 2024
    load2024Btn.addEventListener("click", async function() {
        // omdb exige un mot-clé avec "&s=" même avec un filtre d'année, d'où l'utilisation du mot courant "the"
        const res2024 = await recupererFilm("night", "movie", page2024, 2024);
        // Récupère les résumés des nouveaux films de 2024 trouvés
        const resumes2024 = await recupererResume(res2024.films);

        // Ajoute ces films à la suite de la liste <ul> sans effacer ceux déjà affichés
        integrer_films(res2024.films, resumes2024, ul);

        // Prépare le numéro de la page suivante pour le prochain clic
        page2024++;
        // Cache le bouton s'il n'y a plus d'autres résultats disponibles sur OMDb
        if ((page2024 - 1) * 10 >= res2024.totalResults) {
            load2024Btn.style.display = "none";
        }
    });
}
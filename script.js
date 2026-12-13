export async function recupererFilm(nom, type, page = 1, annee = null) {
    let films = {};

    if (!nom || !type) {
        throw new Error("Erreur : nom ou type manquant.");
    }

    let url = `https://www.omdbapi.com/?apikey=f0d71fe6&s=${encodeURIComponent(nom.trim().toLowerCase())}&type=${type.toLowerCase()}&page=${page}`;
    if (annee) {
        url += `&y=${annee}`;
    }

    const film = await fetch(url);
    if (!film.ok) throw new Error("Erreur HTTP " + film.status);
    const data = await film.json();

    if (data.Search) {
        for (let i = 0; i < data.Search.length; i++) {
            const titre = data.Search[i].Title;
            if (titre.toLowerCase().includes(nom.trim().toLowerCase())) {
                films[data.Search[i].imdbID] = {
                    titre: titre,
                    poster: data.Search[i].Poster
                };
            }
        }
    }

    return {
        films: films,
        totalResults: Number(data.totalResults) || 0
    };
}

export async function recupererResume(dico_films) {
    let dictionnaire_resume = {};

    for (let id of Object.keys(dico_films)) {
        let responseOmdb = await fetch(`https://www.omdbapi.com/?apikey=f0d71fe6&i=${id}&plot=short`);
        let dataOmdb = await responseOmdb.json();

        if (dataOmdb.Plot && dataOmdb.Plot !== "N/A") {
            dictionnaire_resume[id] = dataOmdb.Plot;
        } else {
            let responseTmdb = await fetch(`https://api.themoviedb.org/3/find/${id}?api_key=ff983cf00b282d2be0f5d16c9d67365a&external_source=imdb_id&language=en`);
            let resumeFilm = await responseTmdb.json();

            if (resumeFilm["movie_results"] && resumeFilm["movie_results"].length > 0) {
                dictionnaire_resume[id] = resumeFilm["movie_results"][0]["overview"];
            } else if (resumeFilm["tv_results"] && resumeFilm["tv_results"].length > 0) {
                dictionnaire_resume[id] = resumeFilm["tv_results"][0]["overview"];
            }
        }
    }

    return dictionnaire_resume;
}

export function integrer_films(dico_films, dico_resume, ulElement) {
    const idsTries = Object.keys(dico_films).sort((a, b) => {
        return dico_films[a].titre.localeCompare(dico_films[b].titre);
    });

    for (let id of idsTries) {
        const nouveau_film = document.createElement("li");

        const titre_element = document.createElement("h3");
        titre_element.textContent = dico_films[id].titre;
        nouveau_film.appendChild(titre_element);

        if (dico_films[id].poster && dico_films[id].poster !== "N/A") {
            const image_film = document.createElement("img");
            image_film.setAttribute("alt", `Image du film ${dico_films[id].titre}`);
            image_film.setAttribute("src", dico_films[id].poster);

            image_film.onerror = function() {
                this.style.display = "none";
            };

            nouveau_film.appendChild(image_film);
        }

        const lien_film = document.createElement("a");
        lien_film.href = `movie.html?id=${id}`;
        lien_film.textContent = "En savoir plus";
        nouveau_film.appendChild(lien_film);

        if (dico_resume) {
            const resume_film = document.createElement("p");
            resume_film.textContent = dico_resume[id] || "Résumé non disponible.";
            nouveau_film.appendChild(resume_film);
        }

        ulElement.appendChild(nouveau_film);
    }
}

const IntroductionParagraph = document.getElementById("welcome_paragraph");
if (IntroductionParagraph) {
    let ul = document.createElement("ul");
    IntroductionParagraph.appendChild(ul);

    async function lancerAffichage() {
        const resLotr = await recupererFilm("lord of the rings", "movie");
        const resDune = await recupererFilm("dune", "movie");

        const tous_les_films = {};
        const idsLotr = Object.keys(resLotr.films);
        for (let i = 0; i < 4 && i < idsLotr.length; i++) {
            tous_les_films[idsLotr[i]] = resLotr.films[idsLotr[i]];
        }

        const idsDune = Object.keys(resDune.films);
        for (let i = 0; i < 4 && i < idsDune.length; i++) {
            tous_les_films[idsDune[i]] = resDune.films[idsDune[i]];
        }

        const tous_les_resumes = await recupererResume(tous_les_films);
        integrer_films(tous_les_films, tous_les_resumes, ul);
    }

    lancerAffichage();

    const load2024Btn = document.getElementById("load_2024_btn");
    let page2024 = 1;

    load2024Btn.addEventListener("click", async function() {
        const res2024 = await recupererFilm("the", "movie", page2024, 2024);
        const resumes2024 = await recupererResume(res2024.films);

        integrer_films(res2024.films, resumes2024, ul);

        page2024++;
        if ((page2024 - 1) * 10 >= res2024.totalResults) {
            load2024Btn.style.display = "none";
        }
    });
}
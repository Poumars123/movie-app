// Configuration de l'API TMDB
const API_KEY = '0075a4b71e10bf27303c294818748e44'; // ← GARDE TA VRAIE CLÉ
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_URL = 'https://image.tmdb.org/t/p/w500';

// Éléments DOM
const moviesGrid = document.getElementById('moviesGrid');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const modal = document.getElementById('movieModal');
const closeModal = document.querySelector('.close-modal');
const logo = document.querySelector('.logo'); // Pour le retour à l'accueil

let currentCategory = 'popular';

// Fonction générique pour appeler l'API
async function fetchFromAPI(endpoint) {
    try {
        // Construction de l'URL correcte
        let url = `${BASE_URL}${endpoint}`;
        if (!url.includes('?')) {
            url += `?api_key=${API_KEY}&language=fr-FR`;
        } else {
            url += `&api_key=${API_KEY}&language=fr-FR`;
        }
        
        console.log('Appel API:', url.replace(API_KEY, 'HIDDEN'));
        
        const response = await fetch(url);
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('Erreur API:', response.status, errorData);
            throw new Error(`Erreur ${response.status}: ${errorData.status_message || 'Inconnue'}`);
        }
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Erreur fetch:', error);
        moviesGrid.innerHTML = `<div class="loader" style="color: #ff6b6b;">❌ ${error.message}<br><br>Vérifie ta connexion internet et ta clé API.</div>`;
        return null;
    }
}

// Chargement des films par catégorie
async function loadMovies(category) {
    moviesGrid.innerHTML = '<div class="loader">🎬 Chargement des films...</div>';
    
    let endpoint = '';
    switch(category) {
        case 'popular': endpoint = '/movie/popular'; break;
        case 'now_playing': endpoint = '/movie/now_playing'; break;
        case 'top_rated': endpoint = '/movie/top_rated'; break;
        case 'upcoming': endpoint = '/movie/upcoming'; break;
        default: endpoint = '/movie/popular';
    }
    
    const data = await fetchFromAPI(endpoint);
    if (data && data.results && data.results.length > 0) {
        displayMovies(data.results);
    } else if (data && data.results && data.results.length === 0) {
        moviesGrid.innerHTML = '<div class="loader">Aucun film trouvé.</div>';
    } else if (!data) {
        moviesGrid.innerHTML = '<div class="loader">⚠️ Impossible de charger les films. Vérifie ta clé API.</div>';
    }
}

// Recherche de films
async function searchMovies() {
    const query = searchInput.value.trim();
    if (!query) {
        loadMovies(currentCategory);
        return;
    }
    
    moviesGrid.innerHTML = '<div class="loader">🔍 Recherche en cours...</div>';
    const data = await fetchFromAPI(`/search/movie?query=${encodeURIComponent(query)}`);
    
    if (data && data.results) {
        if (data.results.length === 0) {
            moviesGrid.innerHTML = '<div class="loader">😕 Aucun film trouvé pour : "' + query + '"</div>';
        } else {
            displayMovies(data.results);
        }
    }
}

// Affichage des films dans la grille
function displayMovies(movies) {
    moviesGrid.innerHTML = movies.map(movie => `
        <div class="movie-card" onclick="showMovieDetails(${movie.id})">
            <img class="movie-poster" src="${movie.poster_path ? IMG_URL + movie.poster_path : 'https://placehold.co/300x450/1a1a2e/white?text=Pas+d\'affiche'}" alt="${movie.title}">
            <div class="movie-info">
                <h3 class="movie-title">${movie.title}</h3>
                <p class="movie-year">${movie.release_date ? movie.release_date.split('-')[0] : 'N/A'}</p>
                <span class="movie-rating"><i class="fas fa-star"></i> ${movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A'}</span>
            </div>
        </div>
    `).join('');
}

// Affichage des détails d'un film
async function showMovieDetails(movieId) {
    // Afficher un loader dans la modale
    document.getElementById('movieDetails').innerHTML = '<div style="text-align:center; padding:2rem;">Chargement des détails...</div>';
    modal.style.display = 'block';
    
    const data = await fetchFromAPI(`/movie/${movieId}?append_to_response=credits`);
    
    if (!data) {
        document.getElementById('movieDetails').innerHTML = `
            <div style="text-align:center; padding:2rem; color:#ff6b6b;">
                ❌ Impossible de charger les détails du film.<br>
                Vérifie ta clé API et ta connexion internet.
            </div>
        `;
        return;
    }
    
    const director = data.credits?.crew?.find(person => person.job === 'Director')?.name || 'Non spécifié';
    const cast = data.credits?.cast?.slice(0, 5).map(actor => actor.name).join(', ') || 'Non spécifié';
    const genres = data.genres?.map(g => g.name).join(', ') || 'Non spécifié';
    const runtime = data.runtime ? `${data.runtime} min` : 'Non spécifié';
    
    document.getElementById('movieDetails').innerHTML = `
        <div style="display: flex; flex-direction: column; align-items: center;">
            <img class="movie-detail-poster" src="${data.poster_path ? IMG_URL + data.poster_path : 'https://placehold.co/300x450/1a1a2e/white?text=Pas+d\'affiche'}" alt="${data.title}">
            <h1 class="movie-detail-title">${data.title}</h1>
            <div class="movie-detail-info">
                <span>📅 ${data.release_date ? data.release_date.split('-')[0] : 'N/A'}</span>
                <span>⭐ ${data.vote_average ? data.vote_average.toFixed(1) : 'N/A'}/10 (${data.vote_count || 0} votes)</span>
                <span>🎬 ${runtime}</span>
            </div>
            <div class="movie-detail-info">
                <span>🎭 ${genres}</span>
            </div>
            <div class="movie-detail-info">
                <span>🎥 Réalisateur : ${director}</span>
            </div>
            <div class="movie-detail-info">
                <span>👥 Acteurs : ${cast}</span>
            </div>
            <h3>📖 Synopsis</h3>
            <p class="movie-detail-overview">${data.overview || 'Aucune synopsis disponible.'}</p>
        </div>
    `;
}

// Retour à l'accueil
function goToHome() {
    // Réinitialiser le champ de recherche
    searchInput.value = '';
    // Remettre le filtre actif sur "Populaires"
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.category === 'popular') {
            btn.classList.add('active');
        }
    });
    // Recharger les films populaires
    currentCategory = 'popular';
    loadMovies('popular');
    // Fermer la modale si elle est ouverte
    modal.style.display = 'none';
}

// Écouteurs d'événements
searchBtn.addEventListener('click', () => searchMovies());
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchMovies();
});

// Retour à l'accueil quand on clique sur le logo
logo.addEventListener('click', () => goToHome());

// Filtres
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentCategory = btn.dataset.category;
        loadMovies(currentCategory);
    });
});

// Fermeture de la modale
closeModal.addEventListener('click', () => {
    modal.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.style.display = 'none';
    }
});

// Exposer les fonctions globales
window.showMovieDetails = showMovieDetails;

// Démarrer l'application
loadMovies('popular');
// ===== CONFIGURATION =====
const API_KEY = '0075a4b71e10bf27303c294818748e44'; // Remplace par ta vraie clé TMDB
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_URL = 'https://image.tmdb.org/t/p/w500';

// ===== ÉLÉMENTS DOM =====
const moviesGrid = document.getElementById('moviesGrid');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const modal = document.getElementById('movieModal');
const closeModal = document.querySelector('.close-modal');
const logo = document.querySelector('.logo');
const themeToggle = document.getElementById('themeToggle');
const loadMoreBtn = document.getElementById('loadMoreBtn');
const yearFilter = document.getElementById('yearFilter');
const ratingFilter = document.getElementById('ratingFilter');
const genreFilter = document.getElementById('genreFilter');
const resetFilters = document.getElementById('resetFilters');
const movieCountSpan = document.getElementById('movieCount');
const currentPageSpan = document.getElementById('currentPage');
const menuToggle = document.getElementById('menuToggle');
const mobileMenu = document.getElementById('mobileMenu');
const navLinks = document.querySelectorAll('.nav-link, .mobile-link');

// ===== VARIABLES GLOBALES =====
let currentCategory = 'popular';
let currentPage = 1;
let totalPages = 1;
let currentMovies = [];
let isLoading = false;

// ===== MODE SOMBRE/CLAIR =====
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
}

themeToggle.addEventListener('click', toggleTheme);

// ===== API FUNCTIONS =====
async function fetchFromAPI(endpoint, page = 1) {
    try {
        let url = `${BASE_URL}${endpoint}`;
        if (!url.includes('?')) {
            url += `?api_key=${API_KEY}&language=fr-FR&page=${page}`;
        } else {
            url += `&api_key=${API_KEY}&language=fr-FR&page=${page}`;
        }
        
        const response = await fetch(url);
        if (!response.ok) throw new Error('Erreur API');
        return await response.json();
    } catch (error) {
        console.error('Erreur:', error);
        return null;
    }
}

async function loadMovies(category, page = 1, append = false) {
    if (isLoading) return;
    isLoading = true;
    
    if (!append) {
        moviesGrid.innerHTML = '<div class="loader"><i class="fas fa-spinner fa-spin"></i> Chargement...</div>';
    }
    
    let endpoint = '';
    switch(category) {
        case 'popular': endpoint = '/movie/popular'; break;
        case 'now_playing': endpoint = '/movie/now_playing'; break;
        case 'top_rated': endpoint = '/movie/top_rated'; break;
        case 'upcoming': endpoint = '/movie/upcoming'; break;
        default: endpoint = '/movie/popular';
    }
    
    const data = await fetchFromAPI(endpoint, page);
    
    if (data && data.results) {
        totalPages = Math.min(data.total_pages, 500);
        currentPage = page;
        currentPageSpan.textContent = currentPage;
        
        if (append) {
            currentMovies = [...currentMovies, ...data.results];
        } else {
            currentMovies = data.results;
        }
        
        applyFilters();
    }
    
    isLoading = false;
}

// ===== FILTRES =====
function applyFilters() {
    let filtered = [...currentMovies];
    
    // Filtre année
    const year = yearFilter.value;
    if (year !== 'all') {
        filtered = filtered.filter(movie => 
            movie.release_date && movie.release_date.split('-')[0] === year
        );
    }
    
    // Filtre note
    const rating = parseFloat(ratingFilter.value);
    if (rating > 0) {
        filtered = filtered.filter(movie => movie.vote_average >= rating);
    }
    
    // Filtre genre
    const genre = genreFilter.value;
    if (genre !== 'all') {
        filtered = filtered.filter(movie => 
            movie.genre_ids && movie.genre_ids.includes(parseInt(genre))
        );
    }
    
    movieCountSpan.textContent = filtered.length;
    displayMovies(filtered);
}

function resetAllFilters() {
    yearFilter.value = 'all';
    ratingFilter.value = '0';
    genreFilter.value = 'all';
    applyFilters();
}

// ===== AFFICHAGE =====
function displayMovies(movies) {
    if (movies.length === 0) {
        moviesGrid.innerHTML = '<div class="loader">😕 Aucun film trouvé</div>';
        return;
    }
    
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

// ===== RECHERCHE =====
async function searchMovies() {
    const query = searchInput.value.trim();
    if (!query) {
        loadMovies(currentCategory, 1, false);
        return;
    }
    
    moviesGrid.innerHTML = '<div class="loader"><i class="fas fa-spinner fa-spin"></i> Recherche...</div>';
    
    const data = await fetchFromAPI(`/search/movie?query=${encodeURIComponent(query)}`);
    
    if (data && data.results) {
        currentMovies = data.results;
        totalPages = 1;
        currentPage = 1;
        currentPageSpan.textContent = 1;
        applyFilters();
    }
}

// ===== DÉTAILS FILM =====
async function showMovieDetails(movieId) {
    document.getElementById('movieDetails').innerHTML = '<div style="text-align:center; padding:2rem;"><i class="fas fa-spinner fa-spin"></i> Chargement...</div>';
    modal.style.display = 'block';
    
    const data = await fetchFromAPI(`/movie/${movieId}?append_to_response=credits`);
    
    if (!data) {
        document.getElementById('movieDetails').innerHTML = '<div style="text-align:center; padding:2rem; color:#e50914;">❌ Erreur de chargement</div>';
        return;
    }
    
    const director = data.credits?.crew?.find(person => person.job === 'Director')?.name || 'Non spécifié';
    const cast = data.credits?.cast?.slice(0, 5).map(actor => actor.name).join(', ') || 'Non spécifié';
    const genres = data.genres?.map(g => g.name).join(', ') || 'Non spécifié';
    
    document.getElementById('movieDetails').innerHTML = `
        <div style="display: flex; flex-direction: column; align-items: center;">
            <img class="movie-detail-poster" src="${data.poster_path ? IMG_URL + data.poster_path : 'https://placehold.co/300x450/1a1a2e/white?text=Pas+d\'affiche'}" style="width:100%; max-width:300px; border-radius:12px;">
            <h1 style="margin-top:1rem;">${data.title}</h1>
            <div style="display: flex; gap:1rem; flex-wrap:wrap; margin:1rem 0; padding:1rem 0; border-top:1px solid var(--border-color); border-bottom:1px solid var(--border-color);">
                <span>📅 ${data.release_date ? data.release_date.split('-')[0] : 'N/A'}</span>
                <span>⭐ ${data.vote_average ? data.vote_average.toFixed(1) : 'N/A'}/10</span>
                <span>🎭 ${genres}</span>
            </div>
            <div><strong>🎥 Réalisateur :</strong> ${director}</div>
            <div style="margin:1rem 0;"><strong>👥 Acteurs :</strong> ${cast}</div>
            <h3>📖 Synopsis</h3>
            <p style="line-height:1.6;">${data.overview || 'Aucune synopsis disponible.'}</p>
        </div>
    `;
}

// ===== NAVIGATION =====
function goToHome() {
    searchInput.value = '';
    currentCategory = 'popular';
    currentPage = 1;
    updateActiveNav('home');
    loadMovies('popular', 1, false);
    modal.style.display = 'none';
}

function updateActiveNav(active) {
    navLinks.forEach(link => {
        if (link.dataset.nav === active) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

function changeCategory(category) {
    currentCategory = category;
    currentPage = 1;
    loadMovies(category, 1, false);
}

// ===== LOAD MORE =====
function loadMore() {
    if (currentPage < totalPages) {
        loadMovies(currentCategory, currentPage + 1, true);
    } else {
        loadMoreBtn.style.opacity = '0.5';
        loadMoreBtn.disabled = true;
        setTimeout(() => {
            loadMoreBtn.style.opacity = '1';
            loadMoreBtn.disabled = false;
        }, 2000);
    }
}

// ===== MOBILE MENU =====
menuToggle.addEventListener('click', () => {
    mobileMenu.classList.toggle('active');
});

document.addEventListener('click', (e) => {
    if (!menuToggle.contains(e.target) && !mobileMenu.contains(e.target)) {
        mobileMenu.classList.remove('active');
    }
});

// ===== ÉCOUTEURS =====
searchBtn.addEventListener('click', () => searchMovies());
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchMovies();
});

logo.addEventListener('click', () => goToHome());
loadMoreBtn.addEventListener('click', () => loadMore());
resetFilters.addEventListener('click', () => resetAllFilters());

yearFilter.addEventListener('change', () => applyFilters());
ratingFilter.addEventListener('change', () => applyFilters());
genreFilter.addEventListener('change', () => applyFilters());

navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const category = link.dataset.nav;
        if (category === 'home') {
            goToHome();
        } else {
            changeCategory(category);
        }
        updateActiveNav(category);
        mobileMenu.classList.remove('active');
    });
});

closeModal.addEventListener('click', () => {
    modal.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.style.display = 'none';
    }
});

// ===== INITIALISATION =====
initTheme();
loadMovies('popular', 1, false);

// Exposer fonction globale
window.showMovieDetails = showMovieDetails;
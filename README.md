# 🎬 CinéApp- Application de découverte de films

Application web complète permettant de découvrir, rechercher et filtrer des films grâce à l'API TMDB. Ce projet démontre l'utilisation de HTML5, CSS3 (Flexbox/Grid) et JavaScript moderne.

## ✨ Fonctionnalités

### Fonctionnalités principales
- 🎥 **Catalogue de films** : Populaires, En salle, Mieux notés, À venir
- 🔍 **Recherche en temps réel** de films
- 📱 **Design responsive** (mobile, tablette, desktop)
- 🌓 **Mode sombre/clair** avec mémorisation (localStorage)
- 📄 **Pagination** avec bouton "Charger plus"
- 🎚️ **Filtres avancés** : année, note, genre
- 📖 **Fiches détaillées** : synopsis, réalisateur, acteurs, genres
- 🎨 **Animations CSS** (hover, transitions, fade-in)

### Composants UI
- **Navbar sticky** avec liens dynamiques
- **Menu burger mobile** (JavaScript)
- **Footer** avec icônes réseaux sociaux (FontAwesome)
- **Modal** pour les détails des films
- **Statistiques** en direct (nombre de films, page courante)

## 🛠️ Technologies utilisées

| Technologie | Utilisation |
|-------------|-------------|
| HTML5 | Structure sémantique |
| CSS3 | Flexbox, Grid, animations, variables CSS |
| JavaScript (Vanilla) | DOM manipulation, API fetch, gestion d'état |
| TMDB API | Données des films (gratuit) |
| FontAwesome 6 | Icônes (navbar, footer, étoiles) |

## 📁 Structure du projet

movie-app/
├── index.html # Structure HTML complète
├── css/
│ └── style.css # Styles (mode sombre/clair, responsive)
├── js/
│ └── app.js # Logique (API, filtres, pagination)
└── README.md # Documentation

## 🚀 Installation et déploiement

### 1. Obtenir une clé API TMDB
1. Crée un compte sur [TMDB](https://www.themoviedb.org/signup)
2. Confirme ton email
3. Va dans **Paramètres → API** (ou Settings → API)
4. Clique sur **"Create"** (Créer une clé API)
5. Sélectionne **"Developer"**
6. Remplis le formulaire :
   - Nom de l'application : `CinéApp`
   - URL de l'application : `https://poumars123.github.io/movie-app/`
   - Résumé : `Application de découverte de films`
7. Copie ta **clé API v3** (une longue chaîne de caractères)

### 2. Configuration locale

Clone le dépôt :
```bash
git clone https://github.com/Poumars123/movie-app.git
cd movie-app
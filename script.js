const API_KEY = "YOUR_TMDB_API_KEY";
const BASE_URL = "https://api.themoviedb.org/3";
const IMG_URL = "https://image.tmdb.org/t/p/w342";

const grid = document.getElementById("movies");
const message = document.getElementById("message");
const details = document.getElementById("details");
let favourites = JSON.parse(localStorage.getItem("favourites")) || [];

async function getData(path, params = {}) {
  const query = new URLSearchParams({ api_key: API_KEY, ...params });
  const response = await fetch(`${BASE_URL}${path}?${query}`);
  if (!response.ok) throw new Error("Request failed: " + response.status);
  return response.json();
}

async function loadMovies(path, params) {
  message.textContent = "Loading...";
  grid.innerHTML = "";
  try {
    const data = await getData(path, params);
    showMovies(data.results);
  } catch (error) {
    message.textContent = "Could not load movies. Check your connection and API key.";
  }
}

function showMovies(movies) {
  grid.innerHTML = "";
  message.textContent = movies.length ? "" : "No movies found.";
  movies.forEach(movie => {
    const card = document.createElement("div");
    card.className = "card";

    const img = document.createElement("img");
    img.src = movie.poster_path ? IMG_URL + movie.poster_path : "";
    img.alt = movie.title;
    img.onclick = () => showDetails(movie.id);

    const title = document.createElement("h3");
    title.textContent = movie.title;

    const info = document.createElement("p");
    const year = (movie.release_date || "").slice(0, 4) || "N/A";
    info.textContent = `${year} | Rating: ${movie.vote_average.toFixed(1)}`;

    const button = document.createElement("button");
    button.textContent = isFavourite(movie.id) ? "Remove" : "Add to Favourites";
    button.onclick = () => {
      toggleFavourite(movie);
      button.textContent = isFavourite(movie.id) ? "Remove" : "Add to Favourites";
    };

    card.append(img, title, info, button);
    grid.appendChild(card);
  });
}

async function showDetails(id) {
  try {
    const movie = await getData(`/movie/${id}`);
    details.innerHTML = "";
    const title = document.createElement("h2");
    title.textContent = movie.title;
    const overview = document.createElement("p");
    overview.textContent = movie.overview || "No description available.";
    const info = document.createElement("p");
    info.textContent = `Genres: ${movie.genres.map(g => g.name).join(", ")} | Runtime: ${movie.runtime} min`;
    const close = document.createElement("button");
    close.textContent = "Close";
    close.onclick = () => details.close();
    details.append(title, info, overview, close);
    details.showModal();
  } catch (error) {
    message.textContent = "Could not load movie details.";
  }
}

const isFavourite = id => favourites.some(m => m.id === id);

function toggleFavourite(movie) {
  favourites = isFavourite(movie.id)
    ? favourites.filter(m => m.id !== movie.id)
    : [...favourites, movie];
  localStorage.setItem("favourites", JSON.stringify(favourites));
}

document.getElementById("searchForm").addEventListener("submit", e => {
  e.preventDefault();
  const query = document.getElementById("searchInput").value.trim();
  if (!query) {
    message.textContent = "Please enter a movie name.";
    return;
  }
  loadMovies("/search/movie", { query });
});
document.getElementById("homeBtn").onclick = () => loadMovies("/movie/popular");
document.getElementById("favBtn").onclick = () => showMovies(favourites);

loadMovies("/movie/popular");

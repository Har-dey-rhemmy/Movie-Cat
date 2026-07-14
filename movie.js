let movieDatabase = [];

// 1. Fetch and Parse the JSON File
window.onload = async function() {
    try {
        const response = await fetch('movies.json');
        movieDatabase = await response.json(); 
        
        // NEW: Build the genre dropdown automatically
        populateGenreDropdown(movieDatabase);

        displayMovies(movieDatabase);
        document.getElementById('metrics').innerHTML = `Loaded <strong>${movieDatabase.length}</strong> movies into the catalog.`;
    } catch (error) {
        document.getElementById('metrics').innerText = "Error loading database. Make sure you are running a local server.";
        console.error("Error fetching JSON:", error);
    }
};

// 2. NEW: Dynamically extract and populate genres
function populateGenreDropdown(movies) {
    const select = document.getElementById('genreSelect');
    
    // Create an array of just the genres, then use Set() to remove duplicates
    const uniqueGenres = [...new Set(movies.map(movie => movie.genre))];
    
    // Sort them alphabetically for a better user experience
    uniqueGenres.sort();

    // Create an <option> tag for each unique genre
    uniqueGenres.forEach(genre => {
        const option = document.createElement('option');
        option.value = genre.toLowerCase();
        option.innerText = genre;
        select.appendChild(option);
    });
}

// 3. Render Movie Cards in Dashboard Grid
function displayMovies(moviesToDisplay) {
    const resultsContainer = document.getElementById('results');
    resultsContainer.innerHTML = ''; 
    
    if (moviesToDisplay.length === 0) {
        resultsContainer.innerHTML = '<p>No movies matched your search.</p>';
        return;
    }

    moviesToDisplay.forEach(movie => {
        const movieCard = document.createElement('div');
        movieCard.className = 'movie-card';
        movieCard.onclick = () => openModal(movie);
        
        movieCard.innerHTML = `
            <img class="card-img" src="${movie.image}" alt="${movie.title}">
            <div class="card-content">
                <h2>${movie.title}</h2>
                <span class="tag">${movie.genre}</span>
                <span class="tag">${movie.year}</span>
            </div>
        `;
        resultsContainer.appendChild(movieCard);
    });
}

// 4. UPDATED: Search Processing (Handles Text AND Dropdown)
function performSearch() {
    // Get values from BOTH inputs
    const textQuery = document.getElementById('searchInput').value.toLowerCase();
    const genreQuery = document.getElementById('genreSelect').value.toLowerCase();
    
    const metricsContainer = document.getElementById('metrics');
    const startTime = performance.now();

    // Filter the database
    const filteredMovies = movieDatabase.filter(movie => {
        // Check if the text matches title, genre, or director
        const matchesText = movie.title.toLowerCase().includes(textQuery) ||
                            movie.genre.toLowerCase().includes(textQuery) ||
                            movie.director.toLowerCase().includes(textQuery);
        
        // Check if the dropdown matches (or if it's set to "All Genres")
        const matchesDropdown = genreQuery === "" || movie.genre.toLowerCase() === genreQuery;

        // The movie MUST match both conditions to be shown
        return matchesText && matchesDropdown;
    });

    const endTime = performance.now();
    const latency = (endTime - startTime).toFixed(2);

    metricsContainer.innerHTML = `Found <strong>${filteredMovies.length}</strong> results in <strong>${latency} milliseconds</strong>.`;
    displayMovies(filteredMovies);
}
// 4. Modal Interactivity Control
function openModal(movie) {
    const modal = document.getElementById('movieModal');
    
    // Inject movie details into modal placeholder structure
    document.getElementById('modalTitle').innerText = movie.title;
    document.getElementById('modalImage').src = movie.image;
    document.getElementById('modalImage').alt = movie.title;
    document.getElementById('modalMeta').innerText = `Directed by ${movie.director} | Released: ${movie.year} | Genre: ${movie.genre}`;
    document.getElementById('modalSynopsis').innerText = movie.synopsis;

    // Display the modal
    modal.style.display = "flex";
}

function closeModal() {
    document.getElementById('movieModal').style.display = "none";
}

// Close the modal if user clicks outside of the modal dialog box
window.onclick = function(event) {
    const modal = document.getElementById('movieModal');
    if (event.target === modal) {
        modal.style.display = "none";
    }
}
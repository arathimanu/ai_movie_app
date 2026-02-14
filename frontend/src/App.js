import "./App.css";
import React, { useState, useEffect } from "react";
import axios from "axios";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";

function Home() {
  const [mood, setMood] = useState("");
  const [movies, setMovies] = useState([]);
  const [genre, setGenre] = useState("");

  const handleSearch = async () => {
    try {
      const response = await axios.post(
        "http://localhost:5000/movies",
        { mood }
      );

      setGenre(response.data.genre);
      setMovies(response.data.movies);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSave = async (movie) => {
    try {
      await axios.post("http://localhost:5000/save", {
        title: movie.title,
        mood: mood,
        genre: genre,
        poster_path: movie.poster_path
      });

      alert("Saved successfully!");
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>AI Movie Recommendation</h1>

      <input
        type="text"
        placeholder="Enter your mood..."
        value={mood}
        onChange={(e) => setMood(e.target.value)}
      />

      <button onClick={handleSearch}>Search</button>

      <h3>Genre: {genre}</h3>

      <div style={{ display: "flex", flexWrap: "wrap" }}>
        {movies.map((movie) => (
          <div
            key={movie.id}
            style={{
              width: "200px",
              margin: "10px",
              border: "1px solid gray",
              padding: "10px"
            }}
          >
            <img
              src={`https://image.tmdb.org/t/p/w200${movie.poster_path}`}
              alt={movie.title}
              style={{ width: "100%" }}
            />
            <h4>{movie.title}</h4>
            <button onClick={() => handleSave(movie)}>Save</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Favourites() {
  const [savedMovies, setSavedMovies] = useState([]);

  useEffect(() => {
    const fetchFavourites = async () => {
      try {
        const response = await axios.get("http://localhost:5000/favourites");
        setSavedMovies(response.data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchFavourites();
  }, []);

  return (
    <div className="container">

      <h1>Saved Favourites</h1>

      <div className="movies-grid">

        {savedMovies.map((movie) => (
          <div key={movie.id} className="movie-card">

            <img
              src={`https://image.tmdb.org/t/p/w200${movie.poster_path}`}
              alt={movie.title}
              style={{ width: "100%" }}
            />
            <h4>{movie.title}</h4>
            <p><strong>Mood:</strong> {movie.mood}</p>
            <p><strong>Genre:</strong> {movie.genre}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <div className="navbar">

        <Link to="/" style={{ marginRight: "15px" }}>Home</Link>
        <Link to="/favourites">Favourites</Link>
      </div>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/favourites" element={<Favourites />} />
      </Routes>
    </Router>
  );
}

export default App;

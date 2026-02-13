import React, { useState } from "react";
import axios from "axios";

function App() {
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

      alert("Saved!");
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

      <h2>Genre: {genre}</h2>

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

export default App;

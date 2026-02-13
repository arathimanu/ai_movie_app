require("dotenv").config();
const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();
app.use(cors());
app.use(express.json());


const mysql = require("mysql2");

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

db.connect(err => {
    if (err) {
        console.error("Database connection failed:", err);
    } else {
        console.log("MySQL Connected...");
    }
});

const genreMap = {
    Action: 28,
    Adventure: 12,
    Animation: 16,
    Comedy: 35,
    Crime: 80,
    Documentary: 99,
    Drama: 18,
    Family: 10751,
    Fantasy: 14,
    History: 36,
    Horror: 27,
    Music: 10402,
    Mystery: 9648,
    Romance: 10749,
    "Science Fiction": 878,
    Thriller: 53,
    War: 10752,
    Western: 37
};


app.get("/", (req, res) => {
    res.send("Backend is running");
});


console.log("KEY:", process.env.GEMINI_API_KEY);

app.post("/mood", async (req, res) => {
    const mood = req.body.mood;

    try {
        const response = await axios.post(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
            {
                contents: [
                    {
                        parts: [
                            {
                                text: `Convert this mood into exactly one movie genre name. Mood: ${mood}`
                            }
                        ]
                    }
                ]
            }
        );




        const genre =
            response.data.candidates[0].content.parts[0].text.trim();

        res.json({ genre });

    } catch (error) {
        console.error(error.response?.data || error.message);
        res.status(500).json({ error: "Gemini failed" });
    }
});


app.post("/recommend", async (req, res) => {
    const genreName = req.body.genre;
    const genreId = genreMap[genreName];

    if (!genreId) {
        return res.status(400).json({ error: "Invalid genre" });
    }

    try {
        const response = await axios.get(
            "https://api.themoviedb.org/3/discover/movie",
            {
                params: {
                    api_key: process.env.TMDB_API_KEY,
                    with_genres: genreId
                }
            }
        );

        res.json(response.data.results);

    } catch (error) {
        console.error(error.response?.data || error.message);
        res.status(500).json({ error: "TMDB failed" });
    }
});

app.post("/movies", async (req, res) => {
    const mood = req.body.mood;

    try {
        const geminiResponse = await axios.post(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
            {
                contents: [
                    {
                        parts: [
                            {
                                text: `From this mood: "${mood}", return ONLY one genre from this list:
Action, Adventure, Animation, Comedy, Crime, Documentary, Drama, Family, Fantasy, History, Horror, Music, Mystery, Romance, Science Fiction, Thriller, War, Western.`
                            }
                        ]
                    }
                ]
            }
        );

        const genre =
            geminiResponse.data.candidates[0].content.parts[0].text.trim();

        const genreId = genreMap[genre];

        if (!genreId) {
            return res.status(400).json({ error: "Invalid genre from AI" });
        }


        const tmdbResponse = await axios.get(
            "https://api.themoviedb.org/3/discover/movie",
            {
                params: {
                    api_key: process.env.TMDB_API_KEY,
                    with_genres: genreId
                }
            }
        );

        res.json({
            genre: genre,
            movies: tmdbResponse.data.results
        });

    } catch (error) {
        console.error(error.response?.data || error.message);
        res.status(500).json({ error: "Something failed" });
    }
});


app.post("/save", (req, res) => {
    const { title, mood, genre, poster_path } = req.body;

    db.query(
        "INSERT INTO favourites (title, mood, genre, poster_path) VALUES (?, ?, ?, ?)",
        [title, mood, genre, poster_path],
        (err, result) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: "Database insert failed" });
            }
            res.json({ message: "Saved successfully" });
        }
    );
});
app.get("/favourites", (req, res) => {
    db.query("SELECT * FROM favourites", (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Database fetch failed" });
        }
        res.json(results);
    });
});


app.listen(5000, () => {
    console.log("Server running on port 5000");
});

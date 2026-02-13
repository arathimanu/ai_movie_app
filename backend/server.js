require("dotenv").config();
const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();
app.use(cors());
app.use(express.json());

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

app.listen(5000, () => {
    console.log("Server running on port 5000");
});

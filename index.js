require('dotenv').config(); // Load .env

const express = require('express');
const path = require('path');
const axios = require('axios');

const app = express();
const port = 3000;

// Load API Key dari .env
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Debugging API Key
if (!GEMINI_API_KEY) {
    console.error("❌ API Key tidak ditemukan! Pastikan file .env berisi GEMINI_API_KEY");
    process.exit(1); // Hentikan server jika key tidak ditemukan
} else {
    console.log("✅ API Key berhasil dimuat.");
}

// Middleware
app.use(express.static('resources')); // Untuk file statis (HTML, CSS, JS)
app.use(express.json()); // Untuk parsing JSON dari frontend

// Route: Halaman utama
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "resources", "index.html"));
});

// Route: Chatbot API
app.post("/chat", async (req, res) => {
    const userMessage = req.body.message;

    console.log("📨 Pesan diterima dari user:", userMessage);

    try {
        const requestBody = {
            contents: [
                {
                    parts: [{ text: userMessage }]
                }
            ]
        };

        console.log("📤 Mengirim request ke Gemini API...");
        const response = await axios.post(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
            requestBody,
            {
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        );

        const botReply = response.data.candidates?.[0]?.content?.parts?.[0]?.text || "Maaf, tidak ada respons.";
        console.log("🤖 Balasan dari Gemini:", botReply);

        res.json({ reply: botReply });

    } catch (error) {
        console.error("❌ Error saat meminta ke Gemini API:");

        if (error.response) {
            console.error("Status:", error.response.status);
            console.error("Data:", JSON.stringify(error.response.data, null, 2));
        } else {
            console.error(error.message);
        }

        res.status(500).json({ reply: "Terjadi kesalahan saat menghubungi Gemini API." });
    }
});

// Jalankan server
app.listen(port, () => {
    console.log(`✅ Server berjalan di http://localhost:${port}`);
});

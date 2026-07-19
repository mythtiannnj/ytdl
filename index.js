const express = require('express');
const path = require('path');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 5000;

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public')));

// ========== MUSIC API PROXY ==========
app.get('/api/music', async (req, res) => {
    const { url } = req.query;

    if (!url) {
        return res.status(400).json({ error: 'Missing "url" parameter. Please provide a YouTube URL.' });
    }

    try {
        // Decode the URL if it's encoded
        const decodedUrl = decodeURIComponent(url);
        const apiUrl = `https://jonell.ccprojects.gleeze.com/api/music?url=${encodeURIComponent(decodedUrl)}`;
        
        const response = await axios.get(apiUrl, {
            timeout: 30000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        });

        // Return the data directly to the client
        res.json(response.data);
        
    } catch (error) {
        console.error('Music API error:', error.message);
        
        let errorMessage = 'Failed to fetch music data. Please try again.';
        if (error.response?.status === 503) {
            errorMessage = 'The download service is currently unavailable. Please try again later.';
        } else if (error.code === 'ECONNABORTED') {
            errorMessage = 'Request timed out. Please try again.';
        }

        res.status(500).json({
            error: errorMessage,
            details: error.message
        });
    }
});

// ===== HEALTH CHECK =====
app.get('/api/health', (req, res) => {
    res.json({
        status: 'healthy',
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});

// ===== SERVE FRONTEND =====
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ===== 404 =====
app.use((req, res) => {
    res.status(404).sendFile(path.join(__dirname, 'public', '404.html'));
});

// ===== 500 =====
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).sendFile(path.join(__dirname, 'public', '500.html'));
});

// ===== START =====
app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════════════════════════════╗
║              YT MUSIC DOWNLOADER SERVER                      ║
╠══════════════════════════════════════════════════════════════╣
║  🚀 Server running on port: ${PORT}                              ║
║  🌐 Home:            http://localhost:${PORT}/                  ║
║  🎵 Music API:       http://localhost:${PORT}/api/music        ║
║  📊 Health:          http://localhost:${PORT}/api/health       ║
╚══════════════════════════════════════════════════════════════╝
    `);
});

module.exports = app;
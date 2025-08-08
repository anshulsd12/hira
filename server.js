const express = require('express');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Path to the local JSON file
const dataFilePath = path.join(__dirname, 'data.json');

// Ensure file exists with an empty array
if (!fs.existsSync(dataFilePath)) {
    fs.writeFileSync(dataFilePath, JSON.stringify([]));
}

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Serve static files (your Hira dashboard HTML/CSS/JS)
app.use(express.static(__dirname));

// Endpoint to get data for dashboard
app.get('/data', (req, res) => {
    try {
        const data = fs.readFileSync(dataFilePath, 'utf-8');
        res.json(JSON.parse(data));
    } catch (err) {
        console.error('Error reading data file:', err);
        res.status(500).json({ error: 'Failed to read data' });
    }
});

// Endpoint to update data from n8n
app.post('/update', (req, res) => {
    try {
        const tickets = req.body;
        if (!Array.isArray(tickets)) {
            return res.status(400).json({ error: 'Data must be an array' });
        }
        fs.writeFileSync(dataFilePath, JSON.stringify(tickets, null, 2));
        res.json({ message: 'Data updated successfully' });
    } catch (err) {
        console.error('Error writing data file:', err);
        res.status(500).json({ error: 'Failed to write data' });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`✅ Hira dashboard server running at http://localhost:${PORT}`);
});

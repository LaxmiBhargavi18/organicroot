require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// ── MIDDLEWARE ──────────────────────────
app.use(cors());
app.use(express.json());

// ── ROUTES ──────────────────────────────
app.use('/api/auth', require('./routes/auth'));
app.use('/api/farmer', require('./routes/farmer'));
app.use('/api/agent', require('./routes/agent'));
app.use('/api/customer', require('./routes/customer'));
app.use('/api/public',   require('./routes/public'));

// ── HEALTH CHECK ────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'OrganicRoot API is running!' });
});

// ── GLOBAL ERROR HANDLER ────────────────
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(err.status || 500).json({ 
    error: err.message || 'Server error' 
  });
});

// ── START SERVER ────────────────────────
app.listen(PORT, () => {
  console.log(`🌿 Server running on http://localhost:${PORT}`);
});

module.exports = app;
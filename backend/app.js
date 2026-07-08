require('dotenv').config(); // ← MUST be line 1 — loads .env before any module-level code
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');
const reportRoutes = require('./routes/reportRoutes');
const aiRoutes = require('./routes/aiRoutes');
const errorMiddleware = require('./middlewares/errorMiddleware');

const app = express();

app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json());

// Main API Endpoints
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/ai', aiRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date() });
});

// Centralized error boundary
app.use(errorMiddleware);

// ── Single, clean server start ────────────────────────────────────────────────
const PORT = process.env.PORT || 8080;

const server = app.listen(PORT, () => {
  console.log(`✅ WorkPulse API running on http://localhost:${PORT}`);
  console.log(`   Environment : ${process.env.NODE_ENV || 'development'}`);
  console.log(`   Database    : ${process.env.DATABASE_URL ? 'configured' : '⚠️  DATABASE_URL missing'}`);
  console.log(`   Gemini AI   : ${process.env.GEMINI_API_KEY ? 'configured' : '⚠️  GEMINI_API_KEY missing'}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use.`);
    console.error(`   Run this command to free it: npx kill-port ${PORT}`);
    console.error(`   Or change PORT in your /backend/.env file.`);
    process.exit(1);
  } else {
    throw err;
  }
});

// Graceful shutdown on SIGTERM / SIGINT (Ctrl+C)
const shutdown = (signal) => {
  console.log(`\n${signal} received — shutting down gracefully...`);
  server.close(() => {
    console.log('HTTP server closed.');
    process.exit(0);
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

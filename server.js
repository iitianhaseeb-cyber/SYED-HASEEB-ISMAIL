'use strict';

require('dotenv').config();
const path = require('node:path');
const crypto = require('node:crypto');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mysql = require('mysql2/promise');

const app = express();
const port = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';
const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',').map((origin) => origin.trim()).filter(Boolean);

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'portfolio_app',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'haseeb_portfolio',
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  enableKeepAlive: true
});

app.disable('x-powered-by');
app.set('trust proxy', isProduction ? 1 : false);
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: isProduction ? [] : null
    }
  }
}));
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS'));
  },
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type'],
  maxAge: 600
}));
app.use(express.json({ limit: '12kb' }));
app.use(express.urlencoded({ extended: false, limit: '12kb' }));

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many messages were submitted. Please try again later.' }
});
const publicDir = path.join(__dirname, 'public');

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    console.error('Health check database error:', error.message);
    res.status(503).json({ status: 'error', database: 'unavailable' });
  }
});

app.get('/api/projects', async (_req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id, slug, title, description, category, technologies,
              image_url AS imageUrl, live_url AS liveUrl, github_url AS githubUrl
       FROM projects WHERE is_featured = TRUE ORDER BY sort_order ASC, id ASC`
    );
    res.json(rows.map((project) => ({
      ...project,
      technologies: Array.isArray(project.technologies)
        ? project.technologies
        : safeJsonArray(project.technologies)
    })));
  } catch (error) {
    next(error);
  }
});

app.get('/api/skills', async (_req, res, next) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, name, category FROM skills ORDER BY category ASC, sort_order ASC, id ASC'
    );
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

app.post('/api/contact', contactLimiter, async (req, res, next) => {
  const { name, email, subject, message } = req.body || {};
  const clean = {
    name: typeof name === 'string' ? name.trim() : '',
    email: typeof email === 'string' ? email.trim() : '',
    subject: typeof subject === 'string' ? subject.trim() : '',
    message: typeof message === 'string' ? message.trim() : ''
  };
  const errors = {};
  if (clean.name.length < 2 || clean.name.length > 120) errors.name = 'Enter a name between 2 and 120 characters.';
  if (clean.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email)) errors.email = 'Enter a valid email address.';
  if (clean.subject.length < 3 || clean.subject.length > 180) errors.subject = 'Enter a subject between 3 and 180 characters.';
  if (clean.message.length < 10 || clean.message.length > 5000) errors.message = 'Enter a message between 10 and 5,000 characters.';
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Please check the form fields.', fields: errors });

  try {
    const forwarded = req.ip || req.socket.remoteAddress || '';
    const ipHash = crypto.createHash('sha256').update(forwarded).digest('hex');
    await pool.execute(
      'INSERT INTO messages (name, email, subject, message, ip_hash) VALUES (?, ?, ?, ?, ?)',
      [clean.name, clean.email, clean.subject, clean.message, ipHash]
    );
    return res.status(201).json({ message: 'Thanks for reaching out. Your message has been received.' });
  } catch (error) {
    return next(error);
  }
});

// Serve the website and API from one origin by default.
app.use(express.static(publicDir, { extensions: ['html'], maxAge: isProduction ? '1h' : 0 }));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  return res.sendFile(path.join(publicDir, 'index.html'));
});

app.use((req, res) => res.status(404).json({ error: 'Not found.' }));
app.use((error, _req, res, _next) => {
  if (error.message === 'Origin is not allowed by CORS') return res.status(403).json({ error: 'Origin is not allowed.' });
  if (error instanceof SyntaxError && 'body' in error) return res.status(400).json({ error: 'Invalid JSON request body.' });
  console.error('Request error:', error.message);
  return res.status(500).json({ error: 'Something went wrong. Please try again later.' });
});

function safeJsonArray(value) {
  try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed : []; }
  catch { return []; }
}

const server = app.listen(port, () => console.log(`Portfolio server listening on port ${port}`));

async function shutdown(signal) {
  console.log(`${signal} received; closing server`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

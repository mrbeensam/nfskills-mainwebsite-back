const path = require('path');

// Load settings from backend/.env when it exists (Node's built-in loader, no package needed).
// On Render there is no .env file: settings come from the service's Environment page.
try {
  process.loadEnvFile(path.join(__dirname, '.env'));
} catch {
  // No .env file: use the real environment and the defaults below.
}

const express = require('express');
const cors = require('cors');

const coursesRouter = require('./routes/courses');
const leadsRouter = require('./routes/leads');
const workshopsRouter = require('./routes/workshops');
const { getDb, isConfigured, dbStatus, closeDb } = require('./utils/db');

const app = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_DIR = path.join(__dirname, '..', 'frontend');

// ALLOWED_ORIGIN: comma-separated list of sites that may call the API. Empty = any site.
const allowedOrigins = (process.env.ALLOWED_ORIGIN || '')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);
app.use(cors(allowedOrigins.length ? { origin: allowedOrigins } : undefined));
app.use(express.json({ limit: '50kb' }));

// API
app.get('/api/health', async (req, res) => res.json({ status: 'ok', database: await dbStatus() }));
app.use('/api/courses', coursesRouter);
app.use('/api/workshops', workshopsRouter);
app.use('/api/leads', leadsRouter);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// Frontend
app.use(express.static(FRONTEND_DIR, { extensions: ['html'] }));
app.use((req, res) => res.status(404).sendFile(path.join(FRONTEND_DIR, '404.html')));

// Error handler
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

const server = app.listen(PORT, () => {
  console.log(`Nfskills is running at http://localhost:${PORT}`);
  if (!isConfigured()) {
    console.log('MONGODB_URI is not set: form sign-ups are saved to data/leads.json');
    return;
  }
  // Connect up front so problems show in the logs straight away. If it fails, the site
  // keeps serving pages and each form submission tries to connect again.
  getDb().catch((err) => console.error('Could not connect to MongoDB:', err.message));
});

// Close the database connection cleanly when Render (or Ctrl+C) stops the server.
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(async () => {
      await closeDb().catch(() => {});
      process.exit(0);
    });
  });
}

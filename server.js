const path = require('path');
const express = require('express');
const cors = require('cors');

const coursesRouter = require('./routes/courses');
const leadsRouter = require('./routes/leads');
const workshopsRouter = require('./routes/workshops');

const app = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_DIR = path.join(__dirname, '..', 'frontend');

app.use(cors());
app.use(express.json({ limit: '50kb' }));

// API
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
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

app.listen(PORT, () => {
  console.log(`Nfskills is running at http://localhost:${PORT}`);
});

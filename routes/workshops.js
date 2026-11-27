const express = require('express');
const { readJson } = require('../utils/store');

const router = express.Router();

// GET /api/workshops — list (summary fields only)
router.get('/', async (req, res, next) => {
  try {
    const workshops = await readJson('workshops.json', []);
    res.json(
      workshops.map(({ slug, title, type, category, summary, date, time, mode, price, status, accent, thumbnail, recording, speaker }) => ({
        slug, title, type, category, summary, date, time, mode, price, status, accent, thumbnail, recording,
        speaker: speaker && { name: speaker.name, role: speaker.role, photo: speaker.photo },
      }))
    );
  } catch (err) {
    next(err);
  }
});

// GET /api/workshops/:slug — full detail
router.get('/:slug', async (req, res, next) => {
  try {
    const workshops = await readJson('workshops.json', []);
    const workshop = workshops.find((w) => w.slug === req.params.slug);
    if (!workshop) return res.status(404).json({ error: 'Workshop not found' });
    res.json(workshop);
  } catch (err) {
    next(err);
  }
});

module.exports = router;

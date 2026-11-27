const express = require('express');
const { readJson } = require('../utils/store');

const router = express.Router();

// GET /api/courses — list (summary fields only)
router.get('/', async (req, res, next) => {
  try {
    const courses = await readJson('courses.json', []);
    res.json(
      courses.map(({ slug, title, tagline, summary, weeks, startDate, enrolmentEnds, accent }) => ({
        slug, title, tagline, summary, weeks, startDate, enrolmentEnds, accent,
      }))
    );
  } catch (err) {
    next(err);
  }
});

// GET /api/courses/:slug — full detail
router.get('/:slug', async (req, res, next) => {
  try {
    const courses = await readJson('courses.json', []);
    const course = courses.find((c) => c.slug === req.params.slug);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    res.json(course);
  } catch (err) {
    next(err);
  }
});

module.exports = router;

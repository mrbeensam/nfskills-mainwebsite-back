const express = require('express');
const crypto = require('crypto');
const { readJson, appendJson } = require('../utils/store');

const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9\s-]{7,15}$/;
const TYPES = ['apply', 'brochure', 'contact', 'signup', 'workshop'];

const clean = (value, max) => String(value ?? '').trim().slice(0, max);

// POST /api/leads — apply / brochure / contact / signup forms
router.post('/', async (req, res, next) => {
  try {
    const name = clean(req.body.name, 80);
    const email = clean(req.body.email, 120).toLowerCase();
    const phone = clean(req.body.phone, 20);
    const course = clean(req.body.course, 80);
    const workshop = clean(req.body.workshop, 80);
    const message = clean(req.body.message, 1000);
    const type = TYPES.includes(req.body.type) ? req.body.type : 'contact';

    const errors = {};
    if (name.length < 2) errors.name = 'Please enter your full name.';
    if (!EMAIL_RE.test(email)) errors.email = 'Please enter a valid email address.';
    if (phone && !PHONE_RE.test(phone)) errors.phone = 'Please enter a valid phone number.';
    if (type === 'apply' && !phone) errors.phone = 'A phone number is required to apply.';

    if (course) {
      const courses = await readJson('courses.json', []);
      if (!courses.some((c) => c.slug === course)) errors.course = 'Please pick a valid program.';
    } else if (type === 'apply') {
      errors.course = 'Please pick a program.';
    }

    if (workshop) {
      const workshops = await readJson('workshops.json', []);
      if (!workshops.some((w) => w.slug === workshop)) errors.workshop = 'Please pick a valid workshop.';
    } else if (type === 'workshop') {
      errors.workshop = 'Please pick a workshop.';
    }

    if (Object.keys(errors).length) {
      return res.status(400).json({ error: 'Please fix the highlighted fields.', errors });
    }

    const lead = {
      id: crypto.randomUUID(),
      type, name, email, phone, course, workshop, message,
      createdAt: new Date().toISOString(),
    };
    await appendJson('leads.json', lead);

    res.status(201).json({ ok: true, id: lead.id });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

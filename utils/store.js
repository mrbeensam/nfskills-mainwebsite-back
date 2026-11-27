// Program and workshop content lives in JSON files in data/ (edited by hand, committed to git).
// Form sign-ups are saved to MongoDB when it is configured (see utils/db.js).
const fs = require('fs/promises');
const path = require('path');
const { getDb } = require('./db');

const DATA_DIR = path.join(__dirname, '..', 'data');

async function readJson(file, fallback) {
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, file), 'utf8');
    return raw.trim() ? JSON.parse(raw) : fallback;
  } catch (err) {
    if (err.code === 'ENOENT') return fallback;
    throw err;
  }
}

// Writes are queued so two requests can't overwrite each other.
let queue = Promise.resolve();

function appendJson(file, item) {
  const task = queue.then(async () => {
    const list = await readJson(file, []);
    list.push(item);
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(path.join(DATA_DIR, file), JSON.stringify(list, null, 2));
  });
  queue = task.catch(() => {});
  return task;
}

// Form sign-ups go to MongoDB (collection "leads") when MONGODB_URI is set,
// otherwise to data/leads.json.
async function saveLead(lead) {
  const db = await getDb();
  if (db) {
    await db.collection('leads').insertOne({ _id: lead.id, ...lead, createdAt: new Date(lead.createdAt) });
  } else {
    await appendJson('leads.json', lead);
  }
}

module.exports = { readJson, appendJson, saveLead };

// Tiny JSON-file store. Swap for a real database (MongoDB, Postgres…) when you outgrow it.
const fs = require('fs/promises');
const path = require('path');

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

module.exports = { readJson, appendJson };

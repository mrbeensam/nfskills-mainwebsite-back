// MongoDB connection. Set MONGODB_URI (and optionally MONGODB_DB) in .env locally,
// or in Render's Environment settings. Without MONGODB_URI the app falls back to the
// JSON files in data/ (fine for local development, but Render wipes them on restart).
const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'nfskills';

let client = null;
let connecting = null;

const isConfigured = () => Boolean(uri);

// Connects once and reuses the connection. If a connect fails, the next call tries again.
async function getDb() {
  if (!uri) return null;
  if (client) return client.db(dbName);
  if (!connecting) {
    const c = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
    connecting = c.connect()
      .then(async () => {
        client = c;
        await setupIndexes(c.db(dbName));
        console.log(`Connected to MongoDB (database "${dbName}")`);
        return c;
      })
      .finally(() => { connecting = null; });
  }
  await connecting;
  return client.db(dbName);
}

async function setupIndexes(db) {
  const leads = db.collection('leads');
  await leads.createIndex({ createdAt: -1 });
  await leads.createIndex({ email: 1 });
  await leads.createIndex({ type: 1, createdAt: -1 });
}

async function dbStatus() {
  if (!uri) return 'not configured';
  try {
    const db = await getDb();
    await db.command({ ping: 1 });
    return 'connected';
  } catch {
    return 'unreachable';
  }
}

async function closeDb() {
  if (client) await client.close();
  client = null;
}

module.exports = { getDb, isConfigured, dbStatus, closeDb };

// backend/src/db.js
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

// Define the folder where the database file will live
const dataDir = path.join(__dirname, '..', 'data');
const dbPath = path.join(dataDir, 'db.sqlite');

// ✅ Ensure the "data" directory exists
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
  console.log('📁 Created missing data directory at:', dataDir);
}

// Now safely open the database
const db = new Database(dbPath, { verbose: console.log });

// ✅ Ensure tables exist
db.exec(`
CREATE TABLE IF NOT EXISTS wallets (
  address TEXT PRIMARY KEY,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS balances (
  address TEXT PRIMARY KEY,
  balance_wei TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS prepared_transfers (
  nonce TEXT PRIMARY KEY,
  message TEXT,
  sender TEXT,
  recipient TEXT,
  amount_wei TEXT,
  amount_usd REAL,
  quoted_at INTEGER,
  expires_at INTEGER
);

CREATE TABLE IF NOT EXISTS transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sender TEXT,
  recipient TEXT,
  amount_wei TEXT,
  amount_usd REAL,
  nonce TEXT,
  signature TEXT,
  message TEXT,
  status TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`);

console.log('✅ Database initialized successfully at', dbPath);

module.exports = { db };

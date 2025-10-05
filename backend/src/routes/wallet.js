// backend/src/routes/wallet.js
const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { Wallet, parseEther, formatEther } = require('ethers');

// Create a new wallet
router.post('/create', async (req, res) => {
  try {
    // Generate a random wallet
    const wallet = Wallet.createRandom();
    const address = wallet.address;
    const mnemonic = wallet.mnemonic.phrase;

    // Insert into database
    db.prepare(`INSERT OR IGNORE INTO wallets (address) VALUES (?)`).run(address);
    db.prepare(`INSERT OR REPLACE INTO balances (address, balance_wei) VALUES (?, ?)`)
      .run(address, parseEther('0').toString());

    return res.json({ address, mnemonic });
  } catch (err) {
    console.error('wallet.create err', err);
    return res.status(500).json({ error: err.message || 'server error' });
  }
});

// Import wallet from mnemonic
router.post('/import', async (req, res) => {
  try {
    const { mnemonic } = req.body;
    if (!mnemonic) return res.status(400).json({ error: 'mnemonic is required' });

    const wallet = Wallet.fromPhrase(mnemonic); // ethers v6
    const address = wallet.address;

    // Insert into database
    db.prepare(`INSERT OR IGNORE INTO wallets (address) VALUES (?)`).run(address);
    db.prepare(`INSERT OR REPLACE INTO balances (address, balance_wei) VALUES (?, ?)`)
      .run(address, parseEther('0').toString());

    return res.json({ address });
  } catch (err) {
    console.error('wallet.import err', err);
    return res.status(500).json({ error: err.message || 'server error' });
  }
});

// Get wallet balance
router.get('/balance/:address', async (req, res) => {
  try {
    const { address } = req.params;
    if (!address) return res.status(400).json({ error: 'address is required' });

    const row = db.prepare('SELECT balance_wei FROM balances WHERE address = ?').get(address);
    if (!row) return res.status(404).json({ error: 'wallet not found' });

    return res.json({ balance_eth: formatEther(row.balance_wei) });
  } catch (err) {
    console.error('wallet.balance err', err);
    return res.status(500).json({ error: err.message || 'server error' });
  }
});

module.exports = router;

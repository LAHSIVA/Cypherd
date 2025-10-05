// backend/src/routes/wallet.js
const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { ethers } = require('ethers');

// Create/register wallet and seed a random balance (1-10 ETH)
router.post('/create', (req, res) => {
  try {
    const { address } = req.body;
    if (!address) return res.status(400).json({ error: 'address required' });

    const startEth = (Math.random() * 9 + 1).toFixed(6);
    const balanceWei = ethers.utils.parseEther(startEth).toString();

    db.prepare('INSERT OR IGNORE INTO wallets (address) VALUES (?)').run(address);
    db.prepare('INSERT OR REPLACE INTO balances (address, balance_wei) VALUES (?, ?)').run(address, balanceWei);

    return res.json({ address, balance_eth: startEth, balance_wei: balanceWei });
  } catch (err) {
    console.error('wallet.create err', err);
    return res.status(500).json({ error: err.message || 'server error' });
  }
});

// Get balance
router.get('/:address/balance', (req, res) => {
  try {
    const address = req.params.address;
    const row = db.prepare('SELECT balance_wei FROM balances WHERE address = ?').get(address);
    if (!row) return res.status(404).json({ error: 'address not found' });
    const eth = ethers.utils.formatEther(row.balance_wei);
    return res.json({ address, balance_eth: eth, balance_wei: row.balance_wei });
  } catch (err) {
    console.error('wallet.balance err', err);
    return res.status(500).json({ error: err.message || 'server error' });
  }
});

module.exports = router;

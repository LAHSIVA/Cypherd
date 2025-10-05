// backend/src/routes/txs.js
const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { ethers } = require('ethers');

// List all transactions (most recent first)
router.get('/', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM transactions ORDER BY created_at DESC').all();
    const out = rows.map(r => ({
      ...r,
      amount_eth: r.amount_wei ? ethers.utils.formatEther(r.amount_wei) : null
    }));
    return res.json(out);
  } catch (err) {
    console.error('txs.list err', err);
    return res.status(500).json({ error: err.message || 'server error' });
  }
});

module.exports = router;

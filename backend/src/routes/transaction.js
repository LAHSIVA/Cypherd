// backend/src/routes/transaction.js
const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { formatEther } = require('ethers');

// Get transaction history for a specific address or all transactions
router.get('/history', (req, res) => {
  try {
    const { address } = req.query;
    
    let query = 'SELECT * FROM transactions ORDER BY created_at DESC';
    let params = [];
    
    if (address) {
      query = 'SELECT * FROM transactions WHERE sender = ? OR recipient = ? ORDER BY created_at DESC';
      params = [address, address];
    }
    
    const rows = db.prepare(query).all(...params);
    const transactions = rows.map(r => ({
      ...r,
      amount_eth: r.amount_wei ? formatEther(r.amount_wei) : null
    }));
    
    return res.json(transactions);
  } catch (err) {
    console.error('transaction.history err', err);
    return res.status(500).json({ error: err.message || 'server error' });
  }
});

module.exports = router;

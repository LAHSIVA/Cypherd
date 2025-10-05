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

    // Standard starting balance of 5 ETH
    const standardBalance = '5.0000';
    
    // Insert into database
    db.prepare(`INSERT OR IGNORE INTO wallets (address) VALUES (?)`).run(address);
    db.prepare(`INSERT OR REPLACE INTO balances (address, balance_wei) VALUES (?, ?)`)
      .run(address, parseEther(standardBalance).toString());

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

    // Check if wallet already exists, if not give it a starting balance
    const existingBalance = db.prepare('SELECT balance_wei FROM balances WHERE address = ?').get(address);
    if (!existingBalance) {
      // Standard starting balance of 5 ETH for new imported wallets
      const standardBalance = '5.0000';
      
      // Insert into database
      db.prepare(`INSERT OR IGNORE INTO wallets (address) VALUES (?)`).run(address);
      db.prepare(`INSERT OR REPLACE INTO balances (address, balance_wei) VALUES (?, ?)`)
        .run(address, parseEther(standardBalance).toString());
    }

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

// Add balance to existing wallet (for fixing 0 balance issue)
router.post('/add-balance/:address', async (req, res) => {
  try {
    const { address } = req.params;
    console.log(`🔍 Adding balance to address: ${address}`);
    
    if (!address) return res.status(400).json({ error: 'address is required' });

    // Check if wallet exists, if not create it
    let existingWallet = db.prepare('SELECT * FROM wallets WHERE address = ?').get(address);
    if (!existingWallet) {
      console.log(`📝 Creating new wallet entry for ${address}`);
      db.prepare(`INSERT INTO wallets (address) VALUES (?)`).run(address);
    }

    // Get current balance
    const balanceRow = db.prepare('SELECT balance_wei FROM balances WHERE address = ?').get(address);
    const currentBalance = balanceRow ? formatEther(balanceRow.balance_wei) : '0';
    console.log(`💰 Current balance: ${currentBalance} ETH`);

    // Add standard amount (5 ETH) to existing balance
    const additionalBalance = '5.0000';
    const newTotalBalance = (parseFloat(currentBalance) + parseFloat(additionalBalance)).toFixed(4);
    
    console.log(`➕ Adding ${additionalBalance} ETH, new total: ${newTotalBalance} ETH`);
    
    // Update balance
    db.prepare(`INSERT OR REPLACE INTO balances (address, balance_wei) VALUES (?, ?)`)
      .run(address, parseEther(newTotalBalance).toString());

    console.log(`✅ Balance updated successfully for ${address}`);

    return res.json({ 
      address,
      previous_balance: currentBalance,
      added_balance: additionalBalance,
      new_balance: newTotalBalance
    });
  } catch (err) {
    console.error('wallet.add-balance err', err);
    return res.status(500).json({ error: err.message || 'server error' });
  }
});

// Fix all wallets with 0 balance
router.post('/fix-zero-balances', async (req, res) => {
  try {
    // Find all wallets with 0 balance
    const zeroBalanceWallets = db.prepare(`
      SELECT w.address, COALESCE(b.balance_wei, '0') as balance_wei 
      FROM wallets w 
      LEFT JOIN balances b ON w.address = b.address 
      WHERE COALESCE(b.balance_wei, '0') = '0'
    `).all();

    const fixedWallets = [];

    for (const wallet of zeroBalanceWallets) {
      const standardBalance = '5.0000';
      db.prepare(`INSERT OR REPLACE INTO balances (address, balance_wei) VALUES (?, ?)`)
        .run(wallet.address, parseEther(standardBalance).toString());
      
      fixedWallets.push({
        address: wallet.address,
        new_balance: standardBalance
      });
    }

    return res.json({ 
      message: `Fixed ${fixedWallets.length} wallets with zero balance`,
      fixed_wallets: fixedWallets
    });
  } catch (err) {
    console.error('wallet.fix-zero-balances err', err);
    return res.status(500).json({ error: err.message || 'server error' });
  }
});

module.exports = router;

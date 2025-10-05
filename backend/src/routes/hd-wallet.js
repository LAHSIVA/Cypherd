// backend/src/routes/hd-wallet.js
const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { HDNodeWallet, parseEther, formatEther, verifyMessage } = require('ethers');
const crypto = require('crypto');
// const { sendTransactionNotification } = require('../services/notifications');

// Generate HD wallet addresses from mnemonic
router.post('/generate-addresses', async (req, res) => {
  try {
    const { mnemonic, count = 10 } = req.body;
    if (!mnemonic) return res.status(400).json({ error: 'mnemonic is required' });

    const addresses = [];
    
    for (let i = 0; i < count; i++) {
      // Derive wallet at index i using standard derivation path
      const hdWallet = HDNodeWallet.fromPhrase(mnemonic, undefined, `m/44'/60'/0'/0/${i}`);
      
      addresses.push({
        index: i,
        address: hdWallet.address,
        derivationPath: `m/44'/60'/0'/0/${i}`
      });

      // Add to database with standard balance if new
      const existingBalance = db.prepare('SELECT balance_wei FROM balances WHERE address = ?').get(hdWallet.address);
      if (!existingBalance) {
        const standardBalance = '5.0000';
        db.prepare(`INSERT OR IGNORE INTO wallets (address) VALUES (?)`).run(hdWallet.address);
        db.prepare(`INSERT OR REPLACE INTO balances (address, balance_wei) VALUES (?, ?)`)
          .run(hdWallet.address, parseEther(standardBalance).toString());
      }
    }

    return res.json({ addresses });
  } catch (err) {
    console.error('hd-wallet.generate-addresses err', err);
    return res.status(500).json({ error: err.message || 'server error' });
  }
});

// Transfer from index 0 to index 7 (bonus requirement)
router.post('/transfer-0-to-7', async (req, res) => {
  try {
    const { mnemonic, amount_eth } = req.body;
    if (!mnemonic || !amount_eth) {
      return res.status(400).json({ error: 'mnemonic and amount_eth required' });
    }

    // Generate wallets for index 0 and 7
    const wallet0 = HDNodeWallet.fromPhrase(mnemonic, undefined, `m/44'/60'/0'/0/0`);
    const wallet7 = HDNodeWallet.fromPhrase(mnemonic, undefined, `m/44'/60'/0'/0/7`);

    const sender = wallet0.address;
    const recipient = wallet7.address;
    const amountWei = parseEther(String(amount_eth)).toString();

    // Check sender balance
    const balRow = db.prepare('SELECT balance_wei FROM balances WHERE address = ?').get(sender);
    if (!balRow) return res.status(400).json({ error: 'sender wallet not found' });

    const senderBalBN = BigInt(balRow.balance_wei);
    const amountBN = BigInt(amountWei);

    if (senderBalBN < amountBN) return res.status(400).json({ error: 'insufficient funds' });

    // Create message for signing
    const nonce = crypto.randomUUID();
    const messageObject = {
      action: 'hd_transfer',
      from: sender,
      to: recipient,
      amount_wei: amountWei,
      fromIndex: 0,
      toIndex: 7,
      nonce,
      timestamp: Date.now()
    };
    const message = JSON.stringify(messageObject);

    // Sign the message with wallet 0's private key
    const signature = await wallet0.signMessage(message);

    // Verify signature
    const recovered = verifyMessage(message, signature);
    if (recovered.toLowerCase() !== sender.toLowerCase()) {
      return res.status(401).json({ error: 'signature verification failed' });
    }

    // Execute transfer
    const recipientRow = db.prepare('SELECT balance_wei FROM balances WHERE address = ?').get(recipient);
    const recipientBalanceWei = recipientRow ? recipientRow.balance_wei : '0';

    const newSenderBal = (senderBalBN - amountBN).toString();
    const newRecipientBal = (BigInt(recipientBalanceWei) + amountBN).toString();

    // Atomic transaction
    const updateSender = db.prepare('UPDATE balances SET balance_wei = ? WHERE address = ?');
    const upsertRecipient = db.prepare('INSERT OR REPLACE INTO balances (address, balance_wei) VALUES (?, ?)');
    const txInsert = db.prepare(`
      INSERT INTO transactions
        (sender, recipient, amount_wei, nonce, signature, message, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const perform = db.transaction(() => {
      updateSender.run(newSenderBal, sender);
      upsertRecipient.run(recipient, newRecipientBal);
      txInsert.run(sender, recipient, amountWei, nonce, signature, message, 'success');
    });

    perform();

    // Send notification - disabled for now
    // sendTransactionNotification('hd', {
    //   sender: `${sender} (Index 0)`,
    //   recipient: `${recipient} (Index 7)`,
    //   amount_eth: formatEther(amountWei),
    //   status: 'success'
    // }).catch(err => console.error('Notification failed:', err));

    console.log(`✅ HD Transfer completed: ${formatEther(amountWei)} ETH from Index 0 to Index 7`);

    return res.json({
      status: 'success',
      from: { address: sender, index: 0 },
      to: { address: recipient, index: 7 },
      amount_eth: formatEther(amountWei),
      new_sender_balance: formatEther(newSenderBal),
      new_recipient_balance: formatEther(newRecipientBal),
      transaction_hash: nonce
    });
  } catch (err) {
    console.error('hd-wallet.transfer-0-to-7 err', err);
    return res.status(500).json({ error: err.message || 'server error' });
  }
});

// Get balances for multiple HD wallet addresses
router.post('/balances', async (req, res) => {
  try {
    const { mnemonic, indices = [0, 1, 2, 3, 4, 5, 6, 7] } = req.body;
    if (!mnemonic) return res.status(400).json({ error: 'mnemonic is required' });

    const balances = [];
    
    for (const index of indices) {
      const hdWallet = HDNodeWallet.fromPhrase(mnemonic, undefined, `m/44'/60'/0'/0/${index}`);
      const address = hdWallet.address;
      
      const balRow = db.prepare('SELECT balance_wei FROM balances WHERE address = ?').get(address);
      const balance_wei = balRow ? balRow.balance_wei : '0';
      
      balances.push({
        index,
        address,
        balance_eth: formatEther(balance_wei),
        derivationPath: `m/44'/60'/0'/0/${index}`
      });
    }

    return res.json({ balances });
  } catch (err) {
    console.error('hd-wallet.balances err', err);
    return res.status(500).json({ error: err.message || 'server error' });
  }
});

module.exports = router;

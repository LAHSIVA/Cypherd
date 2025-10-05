// backend/src/routes/transfer.js
const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { parseEther, formatEther, verifyMessage } = require('ethers');
const crypto = require('crypto');
// const { sendTransactionNotification } = require('../services/notifications');

// Prepare transfer (creates message + nonce + short expiry)
router.post('/prepare', (req, res) => {
  try {
    const { sender, recipient, amount_eth } = req.body;

    if (!sender || !recipient) {
      return res.status(400).json({ error: 'sender and recipient required' });
    }

    // Allow 0 as valid amount
    if (amount_eth === undefined || amount_eth === null) {
      return res.status(400).json({ error: 'amount_eth required for prepare' });
    }

    const amountWei = parseEther(String(amount_eth)).toString();
    const nonce = crypto.randomUUID();
    const expiresAt = Date.now() + 30 * 1000; // 30 seconds expiry

    const messageObject = {
      action: 'transfer',
      from: sender,
      to: recipient,
      amount_wei: amountWei,
      nonce,
      expiresAt
    };
    const message = JSON.stringify(messageObject);

    db.prepare(`
      INSERT OR REPLACE INTO prepared_transfers
        (nonce, message, sender, recipient, amount_wei, quoted_at, expires_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(nonce, message, sender, recipient, amountWei, Date.now(), expiresAt);

    return res.json({ nonce, message });
  } catch (err) {
    console.error('transfer.prepare err', err);
    return res.status(500).json({ error: err.message || 'server error' });
  }
});

// Execute transfer (verify signature + move balance)
router.post('/execute', (req, res) => {
  try {
    const { sender, signature, nonce } = req.body;
    if (!sender || !signature || !nonce) {
      return res.status(400).json({ error: 'missing sender/signature/nonce' });
    }

    const prepared = db.prepare('SELECT * FROM prepared_transfers WHERE nonce = ?').get(nonce);
    if (!prepared) return res.status(400).json({ error: 'prepared transfer not found' });
    if (Date.now() > prepared.expires_at) return res.status(400).json({ error: 'transfer expired' });

    const message = prepared.message;
    const recovered = verifyMessage(message, signature);
    if (recovered.toLowerCase() !== sender.toLowerCase()) return res.status(401).json({ error: 'invalid signature' });

    // Balance checks
    const balRow = db.prepare('SELECT balance_wei FROM balances WHERE address = ?').get(sender);
    if (!balRow) return res.status(400).json({ error: 'sender balance not found' });

    const senderBalBN = BigInt(balRow.balance_wei);
    const amountBN = BigInt(prepared.amount_wei);

    if (senderBalBN < amountBN) return res.status(400).json({ error: 'insufficient funds' });

    const recipientRow = db.prepare('SELECT balance_wei FROM balances WHERE address = ?').get(prepared.recipient);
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
      upsertRecipient.run(prepared.recipient, newRecipientBal);
      txInsert.run(sender, prepared.recipient, prepared.amount_wei, nonce, signature, message, 'success');
      db.prepare('DELETE FROM prepared_transfers WHERE nonce = ?').run(nonce);
    });

    perform();

    // Send notification (async, don't wait for it) - disabled for now
    // sendTransactionNotification('eth', {
    //   sender,
    //   recipient: prepared.recipient,
    //   amount_eth: formatEther(prepared.amount_wei),
    //   status: 'success'
    // }).catch(err => console.error('Notification failed:', err));

    console.log(`✅ Transfer completed: ${formatEther(prepared.amount_wei)} ETH from ${sender} to ${prepared.recipient}`);

    return res.json({
      status: 'success',
      new_balance_eth: formatEther(newSenderBal)
    });
  } catch (err) {
    console.error('transfer.execute err', err);
    return res.status(500).json({ error: err.message || 'server error' });
  }
});

module.exports = router;

// backend/src/routes/usd-transfer.js
const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { parseEther, formatEther, verifyMessage } = require('ethers');
const crypto = require('crypto');
const axios = require('axios');
// const { sendTransactionNotification } = require('../services/notifications');

// Skip API configuration
const SKIP_API_URL = 'https://api.skip.build/v2/fungible/msgs_direct';
const USDC_ADDRESS = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48';
const ETH_NATIVE = 'ethereum-native';
const CHAIN_ID = '1';
const WALLET_ADDRESS = '0x742d35Cc6634C0532925a3b8D4C9db96c728b0B4';

// Helper function to get ETH equivalent for USD amount
async function getEthForUsd(usdAmount) {
  try {
    const response = await axios.post(SKIP_API_URL, {
      source_asset_denom: USDC_ADDRESS,
      source_asset_chain_id: CHAIN_ID,
      dest_asset_denom: ETH_NATIVE,
      dest_asset_chain_id: CHAIN_ID,
      amount_in: Math.floor(usdAmount * 1000000).toString(), // Convert to USDC (6 decimals)
      chain_ids_to_addresses: {
        [CHAIN_ID]: WALLET_ADDRESS
      },
      slippage_tolerance_percent: "1",
      smart_swap_options: {
        evm_swaps: true
      },
      allow_unsafe: false
    });

    if (response.data && response.data.amount_out) {
      // Convert from wei to ETH (18 decimals)
      return formatEther(response.data.amount_out);
    }
    throw new Error('Invalid response from Skip API');
  } catch (error) {
    console.error('Skip API error:', error.response?.data || error.message);
    throw new Error('Failed to get ETH price quote');
  }
}

// Prepare USD transfer (gets ETH equivalent and creates message)
router.post('/prepare', async (req, res) => {
  try {
    const { sender, recipient, amount_usd } = req.body;

    if (!sender || !recipient || !amount_usd) {
      return res.status(400).json({ error: 'sender, recipient, and amount_usd required' });
    }

    // Get ETH equivalent from Skip API
    const ethAmount = await getEthForUsd(parseFloat(amount_usd));
    const amountWei = parseEther(ethAmount).toString();
    
    const nonce = crypto.randomUUID();
    const expiresAt = Date.now() + 30 * 1000; // 30 seconds expiry

    const messageObject = {
      action: 'usd_transfer',
      from: sender,
      to: recipient,
      amount_usd: amount_usd,
      amount_eth: ethAmount,
      amount_wei: amountWei,
      nonce,
      expiresAt
    };
    const message = `Transfer ${ethAmount} ETH ($${amount_usd} USD) to ${recipient} from ${sender}`;

    // Store the prepared transfer
    db.prepare(`
      INSERT OR REPLACE INTO prepared_transfers
        (nonce, message, sender, recipient, amount_wei, quoted_at, expires_at, amount_usd)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(nonce, message, sender, recipient, amountWei, Date.now(), expiresAt, amount_usd);

    return res.json({ 
      nonce, 
      message, 
      eth_amount: ethAmount,
      usd_amount: amount_usd
    });
  } catch (err) {
    console.error('usd-transfer.prepare err', err);
    return res.status(500).json({ error: err.message || 'server error' });
  }
});

// Execute USD transfer with price recheck
router.post('/execute', async (req, res) => {
  try {
    const { sender, signature, nonce } = req.body;
    if (!sender || !signature || !nonce) {
      return res.status(400).json({ error: 'missing sender/signature/nonce' });
    }

    const prepared = db.prepare('SELECT * FROM prepared_transfers WHERE nonce = ?').get(nonce);
    if (!prepared) return res.status(400).json({ error: 'prepared transfer not found' });
    if (Date.now() > prepared.expires_at) return res.status(400).json({ error: 'transfer expired' });

    // Verify signature
    const message = prepared.message;
    const recovered = verifyMessage(message, signature);
    if (recovered.toLowerCase() !== sender.toLowerCase()) {
      return res.status(401).json({ error: 'invalid signature' });
    }

    // Price recheck for USD transfers (security measure)
    if (prepared.amount_usd) {
      try {
        const currentEthAmount = await getEthForUsd(parseFloat(prepared.amount_usd));
        const originalEthAmount = formatEther(prepared.amount_wei);
        const priceDifference = Math.abs(parseFloat(currentEthAmount) - parseFloat(originalEthAmount)) / parseFloat(originalEthAmount);
        
        if (priceDifference > 0.01) { // More than 1% price change
          return res.status(400).json({ 
            error: 'Price changed significantly. Please retry the transaction.',
            original_eth: originalEthAmount,
            current_eth: currentEthAmount
          });
        }
      } catch (priceError) {
        console.warn('Price recheck failed, proceeding with original amount:', priceError.message);
      }
    }

    // Balance checks and transfer execution (same as regular transfer)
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
        (sender, recipient, amount_wei, nonce, signature, message, status, amount_usd)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const perform = db.transaction(() => {
      updateSender.run(newSenderBal, sender);
      upsertRecipient.run(prepared.recipient, newRecipientBal);
      txInsert.run(sender, prepared.recipient, prepared.amount_wei, nonce, signature, message, 'success', prepared.amount_usd || null);
      db.prepare('DELETE FROM prepared_transfers WHERE nonce = ?').run(nonce);
    });

    perform();

    // Send notification (async, don't wait for it) - disabled for now
    // sendTransactionNotification('usd', {
    //   sender,
    //   recipient: prepared.recipient,
    //   amount_eth: formatEther(prepared.amount_wei),
    //   amount_usd: prepared.amount_usd,
    //   status: 'success'
    // }).catch(err => console.error('Notification failed:', err));

    console.log(`✅ USD Transfer completed: $${prepared.amount_usd} (${formatEther(prepared.amount_wei)} ETH) from ${sender} to ${prepared.recipient}`);

    return res.json({
      status: 'success',
      new_balance_eth: formatEther(newSenderBal),
      transferred_eth: formatEther(prepared.amount_wei),
      transferred_usd: prepared.amount_usd
    });
  } catch (err) {
    console.error('usd-transfer.execute err', err);
    return res.status(500).json({ error: err.message || 'server error' });
  }
});

module.exports = router;

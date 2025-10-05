// backend/src/server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { db } = require('./db');

const walletRouter = require('./routes/wallet');
const transferRouter = require('./routes/transfer');
const usdTransferRouter = require('./routes/usd-transfer');
const hdWalletRouter = require('./routes/hd-wallet');
const txRouter = require('./routes/txs');
const transactionRouter = require('./routes/transaction');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Simple request logger
app.use((req, res, next) => {
  console.log(new Date().toISOString(), req.method, req.url);
  next();
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Cypherd Wallet Backend is running',
    timestamp: new Date().toISOString()
  });
});

// Routes
app.use('/api/wallet', walletRouter);
app.use('/api/transfer', transferRouter);
app.use('/api/usd-transfer', usdTransferRouter);
app.use('/api/hd-wallet', hdWalletRouter);
app.use('/api/transaction', transactionRouter);
app.use('/api/txs', txRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err && err.stack ? err.stack : err);
  res.status(500).json({ error: err && err.message ? err.message : 'Internal Server Error' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Backend listening on ${PORT}`));

module.exports = app;

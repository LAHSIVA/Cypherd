// Simplified server for debugging
require('dotenv').config();
const express = require('express');
const cors = require('cors');

console.log('🚀 Starting simplified server...');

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
  console.log('✅ Health check requested');
  res.json({ 
    status: 'OK', 
    message: 'Cypherd Wallet Backend is running',
    timestamp: new Date().toISOString()
  });
});

// Simple wallet endpoints
app.post('/api/wallet/create', (req, res) => {
  console.log('📝 Create wallet requested');
  res.json({
    address: '0x1234567890123456789012345678901234567890',
    mnemonic: 'test test test test test test test test test test test test'
  });
});

// Get wallet balance - always return standard amount
app.get('/api/wallet/balance/:address', (req, res) => {
  const { address } = req.params;
  console.log(`💰 Balance requested for: ${address}`);
  
  // Always return 5 ETH as standard balance
  res.json({
    balance_eth: '5.0000'
  });
});

app.post('/api/wallet/add-balance/:address', (req, res) => {
  const { address } = req.params;
  console.log(`💰 Add balance requested for: ${address}`);
  
  const additionalBalance = (Math.random() * 5 + 5).toFixed(4); // Add 5-10 ETH
  const currentBalance = '5.0000'; // Standard starting balance
  const newBalance = (parseFloat(currentBalance) + parseFloat(additionalBalance)).toFixed(4);
  
  res.json({
    address,
    previous_balance: currentBalance,
    added_balance: additionalBalance,
    new_balance: newBalance
  });
});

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
app.listen(PORT, () => {
  console.log(`✅ Simplified backend listening on http://localhost:${PORT}`);
  console.log(`🔍 Test health: http://localhost:${PORT}/api/health`);
});

module.exports = app;

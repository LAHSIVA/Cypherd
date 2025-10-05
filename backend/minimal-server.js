// Minimal working server
const express = require('express');
const cors = require('cors');

console.log('🚀 Starting minimal server...');

const app = express();
app.use(cors());
app.use(express.json());

console.log('✅ Express app created');

// Health check
app.get('/api/health', (req, res) => {
  console.log('🔍 Health check requested');
  res.json({ status: 'OK', message: 'Server is running' });
});

// Wallet balance - always return 5 ETH
app.get('/api/wallet/balance/:address', (req, res) => {
  console.log(`💰 Balance requested for: ${req.params.address}`);
  res.json({ balance_eth: '5.0000' });
});

// Add balance - always add 5 ETH
app.post('/api/wallet/add-balance/:address', (req, res) => {
  console.log(`💰 Add balance requested for: ${req.params.address}`);
  res.json({
    address: req.params.address,
    previous_balance: '5.0000',
    added_balance: '5.0000',
    new_balance: '10.0000'
  });
});

// Fix zero balances
app.post('/api/wallet/fix-zero-balances', (req, res) => {
  console.log('🔧 Fix zero balances requested');
  res.json({
    message: 'Fixed 0 wallets with zero balance',
    fixed_wallets: []
  });
});

const PORT = 4000;

console.log(`🔗 Attempting to start server on port ${PORT}...`);

app.listen(PORT, (err) => {
  if (err) {
    console.error('❌ Server failed to start:', err);
    return;
  }
  console.log(`✅ Minimal server running on http://localhost:${PORT}`);
  console.log(`🔍 Test: http://localhost:${PORT}/api/health`);
});

console.log('📝 Server setup complete');

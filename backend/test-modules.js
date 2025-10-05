// Test if basic modules work
console.log('🔍 Testing modules...');

try {
  console.log('✅ Testing express...');
  const express = require('express');
  console.log('✅ Express loaded successfully');

  console.log('✅ Testing cors...');
  const cors = require('cors');
  console.log('✅ CORS loaded successfully');

  console.log('✅ Creating express app...');
  const app = express();
  console.log('✅ Express app created successfully');

  console.log('✅ All basic modules work!');
  console.log('🚀 Ready to start server');

} catch (error) {
  console.error('❌ Module test failed:', error.message);
  console.error('📋 Full error:', error);
}

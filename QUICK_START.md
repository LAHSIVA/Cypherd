# 🚀 Quick Start Guide - Cypherd Wallet

## 📋 Prerequisites
- Node.js (v16 or higher)
- npm package manager

## ⚡ Quick Setup (3 steps)

### 1. Install Dependencies
```bash
# Navigate to project root
cd Cypherd-wallet

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Start Backend Server
```bash
# From backend directory
cd backend
npm start
```
✅ Backend will start on http://localhost:4000

### 3. Start Frontend (New Terminal)
```bash
# From frontend directory
cd frontend
npm run dev
```
✅ Frontend will start on http://localhost:5173

## 🎯 First Use

1. **Open Browser**: Navigate to http://localhost:5173
2. **Create Wallet**: Click "Create Wallet" → "Create New Wallet"
3. **Save Seed Phrase**: Copy and securely store your 12-word seed phrase
4. **Start Using**: Your wallet is ready! You can now send transactions and view history

## 🔧 Alternative Startup (Windows)

Double-click `start.bat` in the project root to start both servers automatically.

## 🧪 Test the Application

### Test Wallet Creation
1. Create a new wallet
2. Note the generated address and seed phrase
3. Check that balance shows 0 ETH

### Test Wallet Import
1. Go to "Import Wallet"
2. Enter the seed phrase from step above
3. Verify the same address is restored

### Test Transfers
1. Create two wallets (Wallet A and Wallet B)
2. Add some test balance to Wallet A (you can manually add to database for testing)
3. Send a transfer from A to B
4. Check transaction history

## 🐛 Troubleshooting

### Backend Issues
- **Port 4000 in use**: Change PORT in backend/.env or kill the process
- **Database errors**: Delete backend/data/ folder and restart
- **Module errors**: Run `npm install` in backend folder

### Frontend Issues
- **Port 5173 in use**: Vite will automatically use next available port
- **Tailwind not working**: Run `npm run build` in frontend folder
- **API errors**: Ensure backend is running on port 4000

### Common Fixes
```bash
# Reset everything
rm -rf backend/node_modules frontend/node_modules
rm -rf backend/data
cd backend && npm install
cd ../frontend && npm install
```

## 📱 Features to Test

- ✅ Wallet Creation with seed phrase
- ✅ Wallet Import from seed phrase  
- ✅ Balance display and refresh
- ✅ Transfer preparation and execution
- ✅ Transaction history with filtering
- ✅ Responsive design on mobile
- ✅ Error handling and validation
- ✅ Copy to clipboard functionality

## 🔒 Security Notes

⚠️ **This is a development application**
- Do not use with real cryptocurrency
- Suitable for testnet and educational purposes
- Always backup your seed phrases securely

## 📞 Need Help?

Check the full README.md for detailed documentation and debugging guide.

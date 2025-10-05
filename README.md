# 🔐 Cypherd Wallet - Full-Stack Cryptocurrency Wallet

A modern, full-stack cryptocurrency wallet application built with React, Node.js, and SQLite. Create wallets, send transactions, and manage your cryptocurrency with a beautiful, responsive interface.

## ✨ Features

### Backend Features
- **Wallet Management**: Create new wallets or import existing ones using mnemonic phrases
- **Secure Transactions**: Prepare and execute signed transactions with proper validation
- **Balance Tracking**: Real-time balance management and updates
- **Transaction History**: Complete transaction logging and retrieval
- **Database Integration**: SQLite database with proper schema and relationships
- **Error Handling**: Comprehensive error handling and validation

### Frontend Features
- **Modern UI**: Beautiful, responsive design with Tailwind CSS
- **Wallet Creation**: Generate new wallets with secure seed phrases
- **Wallet Import**: Import existing wallets using mnemonic phrases
- **Transfer Interface**: Intuitive transfer form with validation and confirmation
- **Transaction History**: Detailed transaction history with filtering options
- **Real-time Updates**: Live balance updates and transaction status
- **Local Storage**: Secure wallet persistence in browser

## 🏗️ Architecture

### Backend Stack
- **Node.js + Express**: RESTful API server
- **SQLite + better-sqlite3**: Fast, embedded database
- **ethers.js**: Ethereum wallet operations and cryptography
- **CORS**: Cross-origin resource sharing

### Frontend Stack
- **React 19**: Modern React with hooks
- **Vite**: Fast build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework
- **Axios**: HTTP client for API calls
- **ethers.js**: Client-side wallet operations

## 📁 Project Structure

```
Cypherd-wallet/
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── wallet.js          # Wallet creation/import APIs
│   │   │   ├── transfer.js        # Transaction preparation/execution
│   │   │   ├── transaction.js     # Transaction history API
│   │   │   └── txs.js            # Legacy transaction API
│   │   ├── db.js                 # Database setup and schema
│   │   └── server.js             # Express server configuration
│   ├── data/                     # SQLite database files
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── Components/
│   │   │   ├── WalletCreate.jsx   # Wallet creation component
│   │   │   ├── WalletImport.jsx   # Wallet import component
│   │   │   ├── WalletInfo.jsx     # Wallet information display
│   │   │   ├── TransferForm.jsx   # Transaction form
│   │   │   └── TransactionHistory.jsx # Transaction history
│   │   ├── services/
│   │   │   └── api.js            # API service layer
│   │   ├── App.jsx               # Main application component
│   │   └── main.jsx              # Application entry point
│   └── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Cypherd-wallet
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

### Running the Application

#### Start the Backend Server
```bash
cd backend
npm start
# or for development with auto-reload
npm run dev
```
The backend server will start on `http://localhost:4000`

#### Start the Frontend Development Server
```bash
cd frontend
npm run dev
```
The frontend will start on `http://localhost:5173`

### Building for Production

#### Build the Frontend
```bash
cd frontend
npm run build
```

## 🔧 API Endpoints

### Wallet Management
- `POST /api/wallet/create` - Create a new wallet
- `POST /api/wallet/import` - Import wallet from mnemonic
- `GET /api/wallet/balance/:address` - Get wallet balance

### Transactions
- `POST /api/transfer/prepare` - Prepare a transaction
- `POST /api/transfer/execute` - Execute a signed transaction
- `GET /api/transaction/history` - Get transaction history
- `GET /api/transaction/history?address=<address>` - Get transactions for specific address

## 🎯 Usage Guide

### 1. Creating a New Wallet
1. Open the application in your browser
2. Click on "Create Wallet" in the sidebar
3. Click "Create New Wallet" button
4. **Important**: Save your seed phrase securely!
5. Your wallet is now ready to use

### 2. Importing an Existing Wallet
1. Click on "Import Wallet" in the sidebar
2. Enter your 12-word seed phrase
3. Click "Import Wallet"
4. Your wallet will be restored with your existing balance

### 3. Sending a Transaction
1. Navigate to the "Transfer" tab
2. Enter the recipient's address
3. Enter the amount in ETH
4. Click "Prepare Transfer"
5. Review the transaction details
6. Click "Sign & Send" to execute

### 4. Viewing Transaction History
1. Click on "History" in the sidebar
2. Use filters to view specific transaction types
3. Click on addresses or signatures to copy them

## 🐛 Debugging Guide

### Common Issues and Solutions

#### Backend Issues

1. **Database Connection Errors**
   ```bash
   # Check if data directory exists
   ls backend/data/
   
   # If missing, restart the server to auto-create
   cd backend && npm start
   ```

2. **Port Already in Use**
   ```bash
   # Kill process on port 4000
   npx kill-port 4000
   
   # Or change port in backend/.env
   echo "PORT=4001" > backend/.env
   ```

3. **Module Import Errors**
   ```bash
   # Reinstall dependencies
   cd backend
   rm -rf node_modules package-lock.json
   npm install
   ```

#### Frontend Issues

1. **Tailwind CSS Not Working**
   ```bash
   # Ensure Tailwind is properly configured
   cd frontend
   npm run build
   ```

2. **API Connection Errors**
   - Ensure backend is running on port 4000
   - Check browser console for CORS errors
   - Verify API endpoints in `frontend/src/services/api.js`

3. **Component Import Errors**
   ```bash
   # Check file paths and extensions
   # Ensure all components are properly exported
   ```

#### Transaction Issues

1. **Signature Validation Failures**
   - Ensure the mnemonic is correct
   - Check that the wallet address matches
   - Verify the message format in transfer preparation

2. **Insufficient Balance Errors**
   - Check wallet balance before sending
   - Ensure amount is within available balance

### Debug Mode

Enable debug logging by setting environment variables:

**Backend Debug**
```bash
cd backend
DEBUG=* npm start
```

**Frontend Debug**
Open browser developer tools and check:
- Console logs for API requests/responses
- Network tab for HTTP status codes
- Application tab for localStorage data

## 🔒 Security Considerations

### Important Security Notes

1. **Seed Phrase Security**
   - Never share your seed phrase with anyone
   - Store it securely offline
   - The application stores it locally in your browser

2. **Local Storage**
   - Wallet data is stored in browser localStorage
   - Clear browser data will remove your wallet
   - Always backup your seed phrase

3. **Development Environment**
   - This is a development application
   - Do not use with real cryptocurrency on mainnet
   - Suitable for testnet and educational purposes

## 🧪 Testing

### Manual Testing Checklist

#### Wallet Operations
- [ ] Create new wallet generates valid address and mnemonic
- [ ] Import wallet works with valid mnemonic
- [ ] Balance displays correctly
- [ ] Wallet info shows proper address truncation

#### Transaction Operations
- [ ] Transfer preparation validates inputs
- [ ] Signature generation works correctly
- [ ] Transaction execution updates balances
- [ ] Transaction history displays properly

#### UI/UX Testing
- [ ] Responsive design works on mobile
- [ ] Loading states display correctly
- [ ] Error messages are clear and helpful
- [ ] Navigation between tabs works smoothly

### API Testing

Test the backend APIs directly:

```bash
# Create wallet
curl -X POST http://localhost:4000/api/wallet/create

# Import wallet
curl -X POST http://localhost:4000/api/wallet/import \
  -H "Content-Type: application/json" \
  -d '{"mnemonic":"your twelve word seed phrase here"}'

# Get balance
curl http://localhost:4000/api/wallet/balance/0x...

# Prepare transfer
curl -X POST http://localhost:4000/api/transfer/prepare \
  -H "Content-Type: application/json" \
  -d '{"sender":"0x...","recipient":"0x...","amount_eth":"0.1"}'
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

If you encounter any issues:

1. Check the debugging guide above
2. Review the browser console for errors
3. Check the backend logs
4. Ensure all dependencies are installed correctly

---

**⚠️ Disclaimer**: This is a development application for educational purposes. Do not use with real cryptocurrency on mainnet without proper security audits.

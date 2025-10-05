import { useState, useEffect } from 'react';
import WalletCreate from './Components/WalletCreate';
import WalletImport from './Components/WalletImport';
import TransferForm from './Components/TransferForm';
import TransactionHistory from './Components/TransactionHistory';
import WalletInfo from './Components/WalletInfo';

function App() {
  const [currentWallet, setCurrentWallet] = useState(null);
  const [activeTab, setActiveTab] = useState('create');
  const [walletBalance, setWalletBalance] = useState('0');

  // Load wallet from localStorage on app start
  useEffect(() => {
    const savedWallet = localStorage.getItem('cypherd_wallet');
    if (savedWallet) {
      try {
        const wallet = JSON.parse(savedWallet);
        setCurrentWallet(wallet);
        setActiveTab('transfer');
      } catch (error) {
        console.error('Error loading saved wallet:', error);
      }
    }
  }, []);

  const handleWalletCreated = (walletData) => {
    setCurrentWallet(walletData);
    localStorage.setItem('cypherd_wallet', JSON.stringify(walletData));
    setActiveTab('transfer');
  };

  const handleWalletImported = (walletData) => {
    setCurrentWallet(walletData);
    localStorage.setItem('cypherd_wallet', JSON.stringify(walletData));
    setActiveTab('transfer');
  };

  const handleLogout = () => {
    setCurrentWallet(null);
    localStorage.removeItem('cypherd_wallet');
    setActiveTab('create');
    setWalletBalance('0');
  };

  const fixAllZeroBalances = async () => {
    try {
      console.log('🔍 Testing backend connection...');
      
      // First test backend health
      const healthResponse = await fetch('http://localhost:4000/api/health');
      if (!healthResponse.ok) {
        throw new Error('Backend not responding');
      }
      
      const healthData = await healthResponse.json();
      console.log('✅ Backend health:', healthData);
      
      // Now fix zero balances
      const response = await fetch('http://localhost:4000/api/wallet/fix-zero-balances', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        const result = await response.json();
        console.log('Fixed zero balances:', result);
        alert(`✅ Fixed ${result.fixed_wallets?.length || 0} wallets with zero balance`);
        
        // Refresh current wallet balance if it exists
        if (currentWallet) {
          const balanceResponse = await fetch(`http://localhost:4000/api/wallet/balance/${currentWallet.address}`);
          if (balanceResponse.ok) {
            const balanceData = await balanceResponse.json();
            setWalletBalance(balanceData.balance_eth);
          }
        }
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fix balances');
      }
    } catch (error) {
      console.error('❌ Error fixing zero balances:', error);
      alert(`❌ Error: ${error.message}`);
    }
  };

  const tabs = [
    { id: 'create', label: 'Create Wallet', icon: '🔐' },
    { id: 'import', label: 'Import Wallet', icon: '📥' },
    { id: 'transfer', label: 'Transfer', icon: '💸', requiresWallet: true },
    { id: 'history', label: 'History', icon: '📋', requiresWallet: true },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-soft border-b border-gray-200/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-primary-500 via-secondary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-medium transform hover:scale-105 transition-transform">
                <span className="text-white font-bold text-lg">₿</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-600 via-secondary-600 to-primary-700 bg-clip-text text-transparent">
                  Cypherd Wallet
                </h1>
                <p className="text-xs text-gray-500 font-medium">Secure • Modern • Decentralized</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              {/* Development: Fix Zero Balances Button */}
              <button
                onClick={fixAllZeroBalances}
                className="px-3 py-2 text-xs font-medium text-green-700 hover:text-white hover:bg-green-600 rounded-lg transition-all duration-200 border border-green-200 hover:border-green-600 shadow-soft hover:shadow-medium transform hover:scale-105"
                title="Fix all wallets with 0 balance (Development)"
              >
                💰 Fix Balances
              </button>
              
              {currentWallet && (
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-white hover:bg-gradient-to-r hover:from-error-500 hover:to-error-600 rounded-lg transition-all duration-200 border border-gray-200 hover:border-error-500 shadow-soft hover:shadow-medium transform hover:scale-105"
                >
                  🚪 Logout
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-medium border border-gray-200/50 p-6 animate-fade-in">
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Navigation</h3>
                <div className="h-1 w-12 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full"></div>
              </div>
              
              <nav className="space-y-3">
                {tabs.map((tab, index) => {
                  const isDisabled = tab.requiresWallet && !currentWallet;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => !isDisabled && setActiveTab(tab.id)}
                      disabled={isDisabled}
                      className={`w-full flex items-center space-x-3 px-4 py-4 rounded-xl text-left transition-all duration-300 transform hover:scale-[1.02] ${
                        isActive
                          ? 'bg-gradient-to-r from-primary-500 to-secondary-500 text-white shadow-large border-0'
                          : isDisabled
                          ? 'text-gray-400 cursor-not-allowed bg-gray-50/50'
                          : 'text-gray-700 hover:bg-white hover:shadow-soft hover:text-gray-900 border border-gray-200/50'
                      }`}
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      <span className={`text-xl ${isActive ? 'animate-bounce-soft' : ''}`}>
                        {tab.icon}
                      </span>
                      <span className="font-semibold">{tab.label}</span>
                      {isActive && (
                        <div className="ml-auto">
                          <div className="w-2 h-2 bg-white rounded-full animate-pulse-soft"></div>
                        </div>
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* Wallet Info */}
              {currentWallet && (
                <WalletInfo 
                  wallet={currentWallet} 
                  balance={walletBalance}
                  onBalanceUpdate={setWalletBalance}
                />
              )}
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-large border border-gray-200/50 p-8 animate-slide-up">
              <div className="relative overflow-hidden">
                {/* Background Pattern */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary-50/30 to-secondary-50/30 rounded-2xl"></div>
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary-200/20 to-secondary-200/20 rounded-full blur-3xl"></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-secondary-200/20 to-primary-200/20 rounded-full blur-2xl"></div>
                
                {/* Content */}
                <div className="relative z-10">
                  {activeTab === 'create' && (
                    <div className="animate-fade-in">
                      <WalletCreate onWalletCreated={handleWalletCreated} />
                    </div>
                  )}
                  {activeTab === 'import' && (
                    <div className="animate-fade-in">
                      <WalletImport onWalletImported={handleWalletImported} />
                    </div>
                  )}
                  {activeTab === 'transfer' && currentWallet && (
                    <div className="animate-fade-in">
                      <TransferForm 
                        wallet={currentWallet} 
                        balance={walletBalance}
                        onBalanceUpdate={setWalletBalance}
                      />
                    </div>
                  )}
                  {activeTab === 'history' && currentWallet && (
                    <div className="animate-fade-in">
                      <TransactionHistory wallet={currentWallet} />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;

import { useState, useEffect } from 'react';
import { walletAPI } from '../services/api';

function WalletInfo({ wallet, balance, onBalanceUpdate }) {
  const [loading, setLoading] = useState(false);
  const [showMnemonic, setShowMnemonic] = useState(false);

  const refreshBalance = async () => {
    if (!wallet?.address) return;
    
    setLoading(true);
    try {
      const balanceData = await walletAPI.getBalance(wallet.address);
      onBalanceUpdate(balanceData.balance_eth);
    } catch (error) {
      console.error('Error refreshing balance:', error);
    } finally {
      setLoading(false);
    }
  };

  // Auto-refresh balance on component mount
  useEffect(() => {
    refreshBalance();
  }, [wallet?.address]);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    // You could add a toast notification here
  };

  const truncateAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="mt-6 pt-6 border-t border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Wallet Info</h3>
      
      {/* Address */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Address
        </label>
        <div className="flex items-center space-x-2">
          <div className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm font-mono">
            {truncateAddress(wallet?.address)}
          </div>
          <button
            onClick={() => copyToClipboard(wallet?.address)}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
            title="Copy address"
          >
            📋
          </button>
        </div>
      </div>

      {/* Balance */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-gray-700">
            Balance
          </label>
          <button
            onClick={refreshBalance}
            disabled={loading}
            className="text-xs text-blue-600 hover:text-blue-800 disabled:text-gray-400 transition-colors"
          >
            {loading ? '🔄' : '↻'} Refresh
          </button>
        </div>
        <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md">
          <span className="text-lg font-semibold text-gray-900">
            {balance} ETH
          </span>
        </div>
      </div>

      {/* Mnemonic (if available) */}
      {wallet?.mnemonic && (
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">
              Seed Phrase
            </label>
            <button
              onClick={() => setShowMnemonic(!showMnemonic)}
              className="text-xs text-blue-600 hover:text-blue-800 transition-colors"
            >
              {showMnemonic ? '🙈 Hide' : '👁️ Show'}
            </button>
          </div>
          {showMnemonic && (
            <div className="flex items-center space-x-2">
              <div className="flex-1 px-3 py-2 bg-yellow-50 border border-yellow-200 rounded-md text-sm font-mono text-yellow-800">
                {wallet.mnemonic}
              </div>
              <button
                onClick={() => copyToClipboard(wallet.mnemonic)}
                className="p-2 text-yellow-600 hover:text-yellow-800 hover:bg-yellow-100 rounded-md transition-colors"
                title="Copy mnemonic"
              >
                📋
              </button>
            </div>
          )}
          {showMnemonic && (
            <p className="text-xs text-yellow-600 mt-2">
              ⚠️ Keep your seed phrase secure and never share it!
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default WalletInfo;

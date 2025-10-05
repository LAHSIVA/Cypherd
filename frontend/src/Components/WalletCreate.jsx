import { useState } from 'react';
import { walletAPI } from '../services/api';

function WalletCreate({ onWalletCreated }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [createdWallet, setCreatedWallet] = useState(null);

  const createWallet = async () => {
    setLoading(true);
    setError('');
    
    try {
      const walletData = await walletAPI.createWallet();
      setCreatedWallet(walletData);
      onWalletCreated(walletData);
    } catch (err) {
      setError(err.message);
      console.error('Error creating wallet:', err);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center space-x-4 mb-8">
        <div className="w-14 h-14 bg-gradient-to-r from-primary-100 to-secondary-100 rounded-2xl flex items-center justify-center shadow-soft">
          <span className="text-3xl animate-bounce-soft">🔐</span>
        </div>
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
            Create New Wallet
          </h2>
          <p className="text-gray-600 text-lg">Generate a secure cryptocurrency wallet with seed phrase</p>
        </div>
      </div>

      {!createdWallet ? (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-primary-50 to-secondary-50 border border-primary-200/50 rounded-2xl p-6 shadow-soft">
            <div className="flex items-center space-x-3 mb-4">
              <span className="text-2xl">✨</span>
              <h3 className="font-bold text-primary-900 text-lg">What happens when you create a wallet?</h3>
            </div>
            <ul className="text-primary-800 space-y-3">
              <li className="flex items-center space-x-3">
                <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
                <span>A new Ethereum address will be generated</span>
              </li>
              <li className="flex items-center space-x-3">
                <span className="w-2 h-2 bg-secondary-500 rounded-full"></span>
                <span>A 12-word seed phrase will be created for recovery</span>
              </li>
              <li className="flex items-center space-x-3">
                <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
                <span>Your wallet will start with 0 ETH balance</span>
              </li>
              <li className="flex items-center space-x-3">
                <span className="w-2 h-2 bg-secondary-500 rounded-full"></span>
                <span>The wallet will be saved locally in your browser</span>
              </li>
            </ul>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <span className="text-red-500">❌</span>
                <span className="text-red-800 font-medium">Error</span>
              </div>
              <p className="text-red-700 mt-1">{error}</p>
            </div>
          )}

          <button
            onClick={createWallet}
            disabled={loading}
            className="w-full bg-gradient-to-r from-primary-500 via-secondary-500 to-primary-600 hover:from-primary-600 hover:via-secondary-600 hover:to-primary-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-4 px-8 rounded-2xl transition-all duration-300 transform hover:scale-105 hover:shadow-large disabled:scale-100 disabled:cursor-not-allowed shadow-medium"
          >
            {loading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Creating Wallet...</span>
              </div>
            ) : (
              'Create New Wallet'
            )}
          </button>
        </div>
      ) : (
        <div className="space-y-6 animate-slide-up">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-green-500 text-xl">✅</span>
              <h3 className="font-semibold text-green-900">Wallet Created Successfully!</h3>
            </div>
            <p className="text-green-800">Your new wallet has been generated and saved locally.</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Wallet Address
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={createdWallet.address}
                  readOnly
                  className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm font-mono"
                />
                <button
                  onClick={() => copyToClipboard(createdWallet.address)}
                  className="px-3 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors"
                  title="Copy address"
                >
                  📋
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Seed Phrase (Keep this secure!)
              </label>
              <div className="flex items-center space-x-2">
                <textarea
                  value={createdWallet.mnemonic}
                  readOnly
                  rows={3}
                  className="flex-1 px-3 py-2 bg-yellow-50 border border-yellow-200 rounded-md text-sm font-mono resize-none"
                />
                <button
                  onClick={() => copyToClipboard(createdWallet.mnemonic)}
                  className="px-3 py-2 text-yellow-600 hover:text-yellow-800 hover:bg-yellow-100 rounded-md transition-colors"
                  title="Copy seed phrase"
                >
                  📋
                </button>
              </div>
              <p className="text-xs text-yellow-600 mt-2">
                ⚠️ Store this seed phrase safely. It's the only way to recover your wallet!
              </p>
            </div>
          </div>

          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <p className="text-sm text-gray-700">
              <strong>Next steps:</strong> Your wallet is now ready to use! You can now send and receive cryptocurrency, 
              and view your transaction history using the navigation menu.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default WalletCreate;

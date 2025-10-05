import { useState } from 'react';
import { walletAPI } from '../services/api';

function WalletImport({ onWalletImported }) {
  const [mnemonic, setMnemonic] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [importedWallet, setImportedWallet] = useState(null);

  const importWallet = async () => {
    if (!mnemonic.trim()) {
      setError('Please enter a valid seed phrase');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const walletData = await walletAPI.importWallet(mnemonic.trim());
      // Add the mnemonic to the wallet data for display
      const walletWithMnemonic = { ...walletData, mnemonic: mnemonic.trim() };
      setImportedWallet(walletWithMnemonic);
      onWalletImported(walletWithMnemonic);
    } catch (err) {
      setError(err.message);
      console.error('Error importing wallet:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMnemonicChange = (e) => {
    setMnemonic(e.target.value);
    if (error) setError(''); // Clear error when user starts typing
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
          <span className="text-purple-600 text-xl">📥</span>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Import Existing Wallet</h2>
          <p className="text-gray-600">Restore your wallet using your 12-word seed phrase</p>
        </div>
      </div>

      {!importedWallet ? (
        <div className="space-y-6">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h3 className="font-semibold text-yellow-900 mb-2">⚠️ Security Notice</h3>
            <ul className="text-sm text-yellow-800 space-y-1">
              <li>• Only enter your seed phrase on trusted devices</li>
              <li>• Make sure no one is watching your screen</li>
              <li>• Never share your seed phrase with anyone</li>
              <li>• This application runs locally and doesn't send your seed phrase anywhere</li>
            </ul>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Seed Phrase (12 words)
            </label>
            <textarea
              value={mnemonic}
              onChange={handleMnemonicChange}
              placeholder="Enter your 12-word seed phrase separated by spaces..."
              rows={4}
              className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors resize-none font-mono text-sm"
            />
            <p className="text-xs text-gray-500 mt-1">
              Example: word1 word2 word3 word4 word5 word6 word7 word8 word9 word10 word11 word12
            </p>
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
            onClick={importWallet}
            disabled={loading || !mnemonic.trim()}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 disabled:scale-100 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Importing Wallet...</span>
              </div>
            ) : (
              'Import Wallet'
            )}
          </button>
        </div>
      ) : (
        <div className="space-y-6 animate-slide-up">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-green-500 text-xl">✅</span>
              <h3 className="font-semibold text-green-900">Wallet Imported Successfully!</h3>
            </div>
            <p className="text-green-800">Your wallet has been restored and is ready to use.</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Wallet Address
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={importedWallet.address}
                  readOnly
                  className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm font-mono"
                />
                <button
                  onClick={() => copyToClipboard(importedWallet.address)}
                  className="px-3 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors"
                  title="Copy address"
                >
                  📋
                </button>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <p className="text-sm text-gray-700">
              <strong>Welcome back!</strong> Your wallet has been successfully imported. You can now access 
              your funds, send transactions, and view your transaction history.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default WalletImport;

import { useState } from 'react';
import { Wallet } from 'ethers';
import { transferAPI } from '../services/api';

function TransferForm({ wallet, balance, onBalanceUpdate }) {
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [transferType, setTransferType] = useState('ETH'); // 'ETH' or 'USD'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [preparedTransfer, setPreparedTransfer] = useState(null);
  const [signing, setSigning] = useState(false);

  const validateForm = () => {
    if (!recipient.trim()) {
      setError('Please enter a recipient address');
      return false;
    }
    if (!amount || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount greater than 0');
      return false;
    }
    if (transferType === 'ETH' && parseFloat(amount) > parseFloat(balance)) {
      setError('Insufficient balance');
      return false;
    }
    return true;
  };

  const prepareTransfer = async () => {
    if (!validateForm()) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      let transferData;
      if (transferType === 'USD') {
        // Use USD transfer API
        const response = await fetch('http://localhost:4000/api/usd-transfer/prepare', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sender: wallet.address,
            recipient: recipient.trim(),
            amount_usd: amount
          })
        });
        if (!response.ok) throw new Error('Failed to prepare USD transfer');
        transferData = await response.json();
      } else {
        // Use regular ETH transfer API
        transferData = await transferAPI.prepareTransfer(
          wallet.address,
          recipient.trim(),
          amount
        );
      }
      setPreparedTransfer({ ...transferData, type: transferType });
      setSuccess(`${transferType} transfer prepared successfully! Please sign the transaction.`);
    } catch (err) {
      setError(err.message);
      console.error('Error preparing transfer:', err);
    } finally {
      setLoading(false);
    }
  };

  const signAndExecuteTransfer = async () => {
    if (!preparedTransfer) return;

    setSigning(true);
    setError('');

    try {
      // Create wallet instance from mnemonic to sign the message
      const walletInstance = Wallet.fromPhrase(wallet.mnemonic);
      
      // Sign the prepared message
      const signature = await walletInstance.signMessage(preparedTransfer.message);
      
      // Execute the transfer
      let result;
      if (preparedTransfer.type === 'USD') {
        const response = await fetch('http://localhost:4000/api/usd-transfer/execute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sender: wallet.address,
            signature,
            nonce: preparedTransfer.nonce
          })
        });
        if (!response.ok) throw new Error('Failed to execute USD transfer');
        result = await response.json();
      } else {
        result = await transferAPI.executeTransfer(
          wallet.address,
          signature,
          preparedTransfer.nonce
        );
      }

      setSuccess(`Transfer completed successfully! New balance: ${result.new_balance_eth} ETH`);
      onBalanceUpdate(result.new_balance_eth);
      
      // Reset form
      setRecipient('');
      setAmount('');
      setPreparedTransfer(null);
      
    } catch (err) {
      setError(err.message);
      console.error('Error executing transfer:', err);
    } finally {
      setSigning(false);
    }
  };

  const cancelTransfer = () => {
    setPreparedTransfer(null);
    setError('');
    setSuccess('');
  };

  const handleAmountChange = (e) => {
    const value = e.target.value;
    // Allow only numbers and decimal point
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setAmount(value);
      if (error) setError(''); // Clear error when user starts typing
    }
  };

  const handleRecipientChange = (e) => {
    setRecipient(e.target.value);
    if (error) setError(''); // Clear error when user starts typing
  };

  const setMaxAmount = () => {
    setAmount(balance);
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
          <span className="text-green-600 text-xl">💸</span>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Send Transfer</h2>
          <p className="text-gray-600">Send ETH or USD to another wallet address</p>
        </div>
      </div>

      {/* Balance Display */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-blue-900">Available Balance</span>
          <span className="text-lg font-bold text-blue-900">{balance} ETH</span>
        </div>
      </div>

      {!preparedTransfer ? (
        <div className="space-y-6">
          {/* Transfer Type Selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Transfer Type
            </label>
            <div className="flex space-x-4">
              <button
                type="button"
                onClick={() => setTransferType('ETH')}
                className={`flex-1 py-3 px-4 rounded-lg border-2 transition-all ${
                  transferType === 'ETH'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="text-center">
                  <div className="text-lg font-semibold">ETH</div>
                  <div className="text-xs text-gray-500">Send Ethereum</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setTransferType('USD')}
                className={`flex-1 py-3 px-4 rounded-lg border-2 transition-all ${
                  transferType === 'USD'
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="text-center">
                  <div className="text-lg font-semibold">USD</div>
                  <div className="text-xs text-gray-500">Send US Dollars</div>
                </div>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Recipient Address
            </label>
            <input
              type="text"
              value={recipient}
              onChange={handleRecipientChange}
              placeholder="0x1234567890abcdef1234567890abcdef12345678"
              className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors font-mono text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount ({transferType})
            </label>
            <div className="relative">
              <input
                type="text"
                value={amount}
                onChange={handleAmountChange}
                placeholder="0.0"
                className="w-full px-3 py-3 pr-16 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-lg"
              />
              <button
                type="button"
                onClick={setMaxAmount}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 px-2 py-1 text-xs font-medium text-green-600 hover:text-green-800 hover:bg-green-50 rounded transition-colors"
              >
                MAX
              </button>
            </div>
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

          {success && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <span className="text-green-500">✅</span>
                <span className="text-green-800 font-medium">Success</span>
              </div>
              <p className="text-green-700 mt-1">{success}</p>
            </div>
          )}

          <button
            onClick={prepareTransfer}
            disabled={loading || !recipient.trim() || !amount}
            className="w-full bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 disabled:scale-100 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Preparing Transfer...</span>
              </div>
            ) : (
              'Prepare Transfer'
            )}
          </button>
        </div>
      ) : (
        <div className="space-y-6 animate-slide-up">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h3 className="font-semibold text-yellow-900 mb-2">⚠️ Confirm Transfer</h3>
            <p className="text-yellow-800">Please review the transfer details and sign the transaction.</p>
          </div>

          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">From:</span>
              <span className="font-mono text-sm">{wallet.address.slice(0, 10)}...{wallet.address.slice(-8)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">To:</span>
              <span className="font-mono text-sm">{recipient.slice(0, 10)}...{recipient.slice(-8)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Amount:</span>
              <span className="font-semibold text-lg">
                {transferType === 'USD' ? `$${amount} USD` : `${amount} ETH`}
              </span>
            </div>
            {preparedTransfer?.type === 'USD' && preparedTransfer?.eth_amount && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Equivalent ETH:</span>
                <span className="text-gray-700">{preparedTransfer.eth_amount} ETH</span>
              </div>
            )}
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

          {success && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <span className="text-green-500">✅</span>
                <span className="text-green-800 font-medium">Success</span>
              </div>
              <p className="text-green-700 mt-1">{success}</p>
            </div>
          )}

          <div className="flex space-x-4">
            <button
              onClick={cancelTransfer}
              disabled={signing}
              className="flex-1 bg-gray-500 hover:bg-gray-600 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              onClick={signAndExecuteTransfer}
              disabled={signing}
              className="flex-1 bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 disabled:cursor-not-allowed"
            >
              {signing ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Signing & Executing...</span>
                </div>
              ) : (
                'Sign & Send'
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default TransferForm;

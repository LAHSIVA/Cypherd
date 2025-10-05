import { useEffect, useState } from 'react';
import { transactionAPI } from '../services/api';

function TransactionHistory({ wallet }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // 'all', 'sent', 'received'

  useEffect(() => {
    fetchTransactions();
  }, [wallet?.address]);

  const fetchTransactions = async () => {
    setLoading(true);
    setError('');
    
    try {
      const data = await transactionAPI.getHistory(wallet?.address);
      setTransactions(data);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching transactions:', err);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredTransactions = () => {
    if (!wallet?.address) return transactions;
    
    switch (filter) {
      case 'sent':
        return transactions.filter(tx => tx.sender.toLowerCase() === wallet.address.toLowerCase());
      case 'received':
        return transactions.filter(tx => tx.recipient.toLowerCase() === wallet.address.toLowerCase());
      default:
        return transactions;
    }
  };

  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const getTransactionType = (tx) => {
    if (!wallet?.address) return 'unknown';
    const isReceived = tx.recipient.toLowerCase() === wallet.address.toLowerCase();
    return isReceived ? 'received' : 'sent';
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const filteredTransactions = getFilteredTransactions();

  return (
    <div className="animate-fade-in">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
          <span className="text-indigo-600 text-xl">📋</span>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Transaction History</h2>
          <p className="text-gray-600">View all your wallet transactions</p>
        </div>
      </div>

      {/* Filter Buttons */}
      <div className="flex space-x-2 mb-6">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === 'all'
              ? 'bg-indigo-100 text-indigo-700 border border-indigo-200'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          All Transactions
        </button>
        <button
          onClick={() => setFilter('sent')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === 'sent'
              ? 'bg-red-100 text-red-700 border border-red-200'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Sent
        </button>
        <button
          onClick={() => setFilter('received')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === 'received'
              ? 'bg-green-100 text-green-700 border border-green-200'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Received
        </button>
        <button
          onClick={fetchTransactions}
          disabled={loading}
          className="ml-auto px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors disabled:opacity-50"
        >
          {loading ? '🔄' : '↻'} Refresh
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="ml-3 text-gray-600">Loading transactions...</span>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <span className="text-red-500">❌</span>
            <span className="text-red-800 font-medium">Error</span>
          </div>
          <p className="text-red-700 mt-1">{error}</p>
        </div>
      )}

      {/* Transactions List */}
      {!loading && !error && (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          {filteredTransactions.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-gray-400 text-2xl">📭</span>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No transactions found</h3>
              <p className="text-gray-600">
                {filter === 'all' 
                  ? 'You haven\'t made any transactions yet.'
                  : `No ${filter} transactions found.`
                }
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      From / To
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredTransactions.map((tx, idx) => {
                    const txType = getTransactionType(tx);
                    const isReceived = txType === 'received';
                    
                    return (
                      <tr key={tx.id || idx} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              isReceived 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {isReceived ? '↓ Received' : '↑ Sent'}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 font-mono">
                            {isReceived ? formatAddress(tx.sender) : formatAddress(tx.recipient)}
                          </div>
                          <div className="text-xs text-gray-500">
                            {isReceived ? 'From' : 'To'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-semibold text-gray-900">
                            {tx.amount_eth} ETH
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            tx.status === 'success' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {tx.status === 'success' ? '✅ Success' : '⏳ Pending'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(tx.created_at)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => copyToClipboard(isReceived ? tx.sender : tx.recipient)}
                              className="text-indigo-600 hover:text-indigo-900 transition-colors"
                              title="Copy address"
                            >
                              📋
                            </button>
                            {tx.signature && (
                              <button
                                onClick={() => copyToClipboard(tx.signature)}
                                className="text-indigo-600 hover:text-indigo-900 transition-colors"
                                title="Copy signature"
                              >
                                🔏
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Transaction Summary */}
      {!loading && !error && filteredTransactions.length > 0 && (
        <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-gray-900">{filteredTransactions.length}</div>
              <div className="text-sm text-gray-600">Total Transactions</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">
                {filteredTransactions.filter(tx => getTransactionType(tx) === 'received').length}
              </div>
              <div className="text-sm text-gray-600">Received</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-red-600">
                {filteredTransactions.filter(tx => getTransactionType(tx) === 'sent').length}
              </div>
              <div className="text-sm text-gray-600">Sent</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TransactionHistory;

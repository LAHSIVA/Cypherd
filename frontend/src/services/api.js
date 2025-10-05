import axios from 'axios';

const API_BASE_URL = 'http://localhost:4000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for debugging
api.interceptors.request.use((config) => {
  console.log('API Request:', config.method?.toUpperCase(), config.url, config.data);
  return config;
});

// Add response interceptor for debugging
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.data);
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.status, error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const walletAPI = {
  // Create a new wallet
  createWallet: async () => {
    try {
      const response = await api.post('/wallet/create');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to create wallet');
    }
  },

  // Import wallet from mnemonic
  importWallet: async (mnemonic) => {
    try {
      const response = await api.post('/wallet/import', { mnemonic });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to import wallet');
    }
  },

  // Get wallet balance
  getBalance: async (address) => {
    try {
      const response = await api.get(`/wallet/balance/${address}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to get balance');
    }
  },
};

export const transferAPI = {
  // Prepare a transfer
  prepareTransfer: async (sender, recipient, amount_eth) => {
    try {
      const response = await api.post('/transfer/prepare', {
        sender,
        recipient,
        amount_eth,
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to prepare transfer');
    }
  },

  // Execute a transfer
  executeTransfer: async (sender, signature, nonce) => {
    try {
      const response = await api.post('/transfer/execute', {
        sender,
        signature,
        nonce,
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to execute transfer');
    }
  },
};

export const transactionAPI = {
  // Get transaction history
  getHistory: async (address = null) => {
    try {
      const url = address ? `/transaction/history?address=${address}` : '/transaction/history';
      const response = await api.get(url);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to get transaction history');
    }
  },
};

export default api;

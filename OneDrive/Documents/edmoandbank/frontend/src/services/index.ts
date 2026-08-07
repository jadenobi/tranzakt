import api from './api';

export const authService = {
  register: async (email: string, password: string, firstName: string, lastName: string) => {
    return api.post('/auth/register', { email, password, firstName, lastName });
  },

  login: async (email: string, password: string) => {
    return api.post('/auth/login', { email, password });
  },

  logout: () => {
    localStorage.removeItem('token');
  },

  getProfile: async () => {
    return api.get('/auth/profile');
  },

  setup2FA: async () => {
    return api.post('/auth/2fa/setup');
  },

  verify2FA: async (code: string) => {
    return api.post('/auth/2fa/verify', { code });
  },
};

export const accountService = {
  getAccounts: async () => {
    return api.get('/accounts');
  },

  getAccountDetails: async (id: string) => {
    return api.get(`/accounts/${id}`);
  },

  createAccount: async (accountType: string, currency: string) => {
    return api.post('/accounts', { accountType, currency });
  },
};

export const transactionService = {
  getTransactions: async (params?: any) => {
    return api.get('/transactions', { params });
  },

  getTransactionDetails: async (id: string) => {
    return api.get(`/transactions/${id}`);
  },

  transfer: async (fromAccount: string, toAccount: string, amount: number, description: string) => {
    return api.post('/transactions/transfer', { fromAccount, toAccount, amount, description });
  },

  withdraw: async (accountId: string, amount: number) => {
    return api.post('/transactions/withdraw', { accountId, amount });
  },

  deposit: async (accountId: string, amount: number) => {
    return api.post('/transactions/deposit', { accountId, amount });
  },
};

export const loanService = {
  applyForLoan: async (amount: number, loanType: string, term: number) => {
    return api.post('/loans/apply', { amount, loanType, term });
  },

  getLoans: async () => {
    return api.get('/loans');
  },

  getLoanDetails: async (id: string) => {
    return api.get(`/loans/${id}`);
  },

  payLoan: async (id: string, amount: number) => {
    return api.post(`/loans/${id}/pay`, { amount });
  },
};

export const investmentService = {
  getFunds: async () => {
    return api.get('/investments/funds');
  },

  buyFund: async (fundId: string, shares: number) => {
    return api.post('/investments/buy', { fundId, shares });
  },

  sellFund: async (fundId: string, shares: number) => {
    return api.post('/investments/sell', { fundId, shares });
  },

  getPortfolio: async () => {
    return api.get('/investments/portfolio');
  },
};

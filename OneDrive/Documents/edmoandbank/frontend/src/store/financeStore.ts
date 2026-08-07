import { create } from 'zustand';
import api from '../utils/api';

interface Loan {
  id: string;
  type: string;
  amount: number;
  interestRate: number;
  term: number;
  monthlyPayment: number;
  remainingBalance: number;
  status: string;
  appliedDate: string;
  disbursedDate: string | null;
}

interface Fund {
  id: string;
  name: string;
  type: string;
  price: number;
  risk: string;
  return: number;
  minInvestment: number;
}

interface Investment {
  id: string;
  fundId: string;
  quantity: number;
  purchasePrice: number;
  currentPrice: number;
  totalValue: number;
  purchaseDate: string;
  gain: number;
}

interface FinanceState {
  loans: Loan[];
  availableFunds: Fund[];
  portfolio: Investment[];
  isLoading: boolean;
  error: string | null;

  // Loan actions
  fetchLoans: () => Promise<void>;
  applyForLoan: (amount: number, loanType: string, term: number) => Promise<void>;
  payLoan: (loanId: string, amount: number) => Promise<void>;

  // Investment actions
  fetchFunds: () => Promise<void>;
  fetchPortfolio: () => Promise<void>;
  buyFund: (fundId: string, quantity: number) => Promise<void>;
  sellFund: (fundId: string, quantity: number) => Promise<void>;

  clearError: () => void;
}

export const useFinanceStore = create<FinanceState>((set) => ({
  loans: [],
  availableFunds: [],
  portfolio: [],
  isLoading: false,
  error: null,

  fetchLoans: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/loans');
      set({ 
        loans: response.data.data.loans,
        isLoading: false 
      });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to fetch loans';
      set({ 
        error: message,
        isLoading: false 
      });
    }
  },

  applyForLoan: async (amount: number, loanType: string, term: number) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/loans', {
        amount,
        loanType,
        term,
      });
      set((state) => ({ 
        loans: [...state.loans, response.data.data],
        isLoading: false 
      }));
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to apply for loan';
      set({ 
        error: message,
        isLoading: false 
      });
      throw new Error(message);
    }
  },

  payLoan: async (loanId: string, amount: number) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post(`/loans/${loanId}/pay`, { amount });
      set((state) => ({ 
        loans: state.loans.map(l => l.id === loanId ? response.data.data : l),
        isLoading: false 
      }));
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to process payment';
      set({ 
        error: message,
        isLoading: false 
      });
      throw new Error(message);
    }
  },

  fetchFunds: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/investments/funds');
      set({ 
        availableFunds: response.data.data.funds,
        isLoading: false 
      });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to fetch funds';
      set({ 
        error: message,
        isLoading: false 
      });
    }
  },

  fetchPortfolio: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/investments/portfolio');
      set({ 
        portfolio: response.data.data.portfolio,
        isLoading: false 
      });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to fetch portfolio';
      set({ 
        error: message,
        isLoading: false 
      });
    }
  },

  buyFund: async (fundId: string, quantity: number) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/investments/buy', {
        fundId,
        quantity,
      });
      set((state) => ({ 
        portfolio: [...state.portfolio, response.data.data],
        isLoading: false 
      }));
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to buy fund';
      set({ 
        error: message,
        isLoading: false 
      });
      throw new Error(message);
    }
  },

  sellFund: async (fundId: string, quantity: number) => {
    set({ isLoading: true, error: null });
    try {
      await api.post('/investments/sell', {
        fundId,
        quantity,
      });
      set((state) => ({ 
        portfolio: state.portfolio.filter(p => !(p.fundId === fundId && p.quantity === 0)),
        isLoading: false 
      }));
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to sell fund';
      set({ 
        error: message,
        isLoading: false 
      });
      throw new Error(message);
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));

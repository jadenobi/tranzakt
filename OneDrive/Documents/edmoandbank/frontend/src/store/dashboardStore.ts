import { create } from 'zustand';
import api from '../utils/api';

interface DashboardUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  status: string;
  role: string;
  balance: number;
  createdAt: string;
}

interface Transaction {
  id: string;
  type: 'transfer' | 'deposit' | 'withdraw';
  from: string;
  to: string;
  amount: number;
  date: string;
  status: string;
  description: string;
}

interface DashboardState {
  users: DashboardUser[];
  transactions: Transaction[];
  analytics: any;
  auditLogs: any[];
  settings: any;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchUsers: (page?: number, limit?: number) => Promise<void>;
  fetchTransactions: (page?: number, limit?: number) => Promise<void>;
  fetchAnalytics: () => Promise<void>;
  fetchAuditLogs: (page?: number) => Promise<void>;
  fetchSettings: () => Promise<void>;
  clearError: () => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  users: [],
  transactions: [],
  analytics: null,
  auditLogs: [],
  settings: null,
  isLoading: false,
  error: null,

  fetchUsers: async (page = 1, limit = 10) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/admin/users', {
        params: { page, limit },
      });
      set({ 
        users: response.data.data.users,
        isLoading: false 
      });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to fetch users';
      set({ 
        error: message,
        isLoading: false 
      });
    }
  },

  fetchTransactions: async (page = 1, limit = 10) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/transactions', {
        params: { page, limit },
      });
      set({ 
        transactions: response.data.data.transactions,
        isLoading: false 
      });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to fetch transactions';
      set({ 
        error: message,
        isLoading: false 
      });
    }
  },

  fetchAnalytics: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/admin/analytics');
      set({ 
        analytics: response.data.data,
        isLoading: false 
      });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to fetch analytics';
      set({ 
        error: message,
        isLoading: false 
      });
    }
  },

  fetchAuditLogs: async (page = 1) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/admin/audit-logs', {
        params: { page, limit: 20 },
      });
      set({ 
        auditLogs: response.data.data.logs,
        isLoading: false 
      });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to fetch audit logs';
      set({ 
        error: message,
        isLoading: false 
      });
    }
  },

  fetchSettings: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/admin/settings');
      set({ 
        settings: response.data.data,
        isLoading: false 
      });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to fetch settings';
      set({ 
        error: message,
        isLoading: false 
      });
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));

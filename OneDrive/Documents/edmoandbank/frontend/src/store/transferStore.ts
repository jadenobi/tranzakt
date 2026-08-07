import { create } from 'zustand';
import api from '../services/api';

interface Transfer {
  id: string;
  fromAccountId: string;
  fromAccountName: string;
  toAccountNumber: string;
  toAccountName: string;
  recipientName: string;
  amount: number;
  description: string;
  status: 'pending' | 'completed' | 'cancelled';
  timestamp: string;
  receiptNumber: string;
}

interface TransferStore {
  transfers: Transfer[];
  currentTransfer: Transfer | null;
  loading: boolean;
  error: string | null;

  initiateTransfer: (data: any) => Promise<void>;
  confirmTransfer: (transferId: string, otp: string) => Promise<void>;
  getTransferHistory: (accountId?: string) => Promise<void>;
  getTransferReceipt: (transferId: string) => Promise<void>;
  cancelTransfer: (transferId: string) => Promise<void>;
  clearError: () => void;
}

export const useTransferStore = create<TransferStore>((set, get) => ({
  transfers: [],
  currentTransfer: null,
  loading: false,
  error: null,

  initiateTransfer: async (data: any) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/transfers/initiate', data);
      if (response.data.success) {
        set({ currentTransfer: response.data.data });
      } else {
        set({ error: response.data.message });
      }
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Transfer initiation failed' });
    } finally {
      set({ loading: false });
    }
  },

  confirmTransfer: async (transferId: string, otp: string) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/transfers/confirm', { transferId, otp });
      if (response.data.success) {
        set({ currentTransfer: response.data.data });
      } else {
        set({ error: response.data.message });
      }
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Confirmation failed' });
    } finally {
      set({ loading: false });
    }
  },

  getTransferHistory: async (accountId?: string) => {
    set({ loading: true, error: null });
    try {
      const params = accountId ? `?accountId=${accountId}` : '';
      const response = await api.get(`/transfers/history${params}`);
      if (response.data.success) {
        set({ transfers: response.data.data });
      } else {
        set({ error: response.data.message });
      }
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to fetch history' });
    } finally {
      set({ loading: false });
    }
  },

  getTransferReceipt: async (transferId: string) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get(`/transfers/receipt/${transferId}`);
      if (response.data.success) {
        set({ currentTransfer: response.data.data });
      } else {
        set({ error: response.data.message });
      }
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to fetch receipt' });
    } finally {
      set({ loading: false });
    }
  },

  cancelTransfer: async (transferId: string) => {
    set({ loading: true, error: null });
    try {
      const response = await api.delete(`/transfers/${transferId}`);
      if (response.data.success) {
        set({ currentTransfer: response.data.data });
      } else {
        set({ error: response.data.message });
      }
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to cancel transfer' });
    } finally {
      set({ loading: false });
    }
  },

  clearError: () => set({ error: null }),
}));

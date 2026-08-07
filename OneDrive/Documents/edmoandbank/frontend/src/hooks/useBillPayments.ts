import { useState, useCallback } from 'react';
import apiClient from '../services/api';

interface BillPayment {
  id: string;
  userId: string;
  accountId: string;
  billerName: string;
  billNumber: string;
  category: string;
  amount: number | string;
  dueDate: string;
  paidDate?: string;
  status: string;
  description?: string;
  reference?: string;
  reminderDays: number;
  isRecurring: boolean;
  notes?: string;
}

interface BillPaymentStats {
  total: number;
  pending: number;
  paid: number;
  overdue: number;
  totalPendingAmount: number | string;
}

export const useBillPayments = () => {
  const [bills, setBills] = useState<BillPayment[]>([]);
  const [stats, setStats] = useState<BillPaymentStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getAllBills = useCallback(
    async (page = 1, limit = 10, status = '', category = '') => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        params.append('page', page.toString());
        params.append('limit', limit.toString());
        if (status) params.append('status', status);
        if (category) params.append('category', category);

        const response = await apiClient.get(`/bills?${params.toString()}`);
        if (response.data?.success) {
          setBills(response.data.data || []);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch bills');
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const getBillStats = useCallback(async () => {
    try {
      const response = await apiClient.get('/bills/stats/overview');
      if (response.data?.success) {
        setStats(response.data.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch stats');
    }
  }, []);

  const createBill = useCallback(
    async (billData: {
      accountId: string;
      billerName: string;
      billNumber: string;
      category: string;
      amount: number;
      dueDate: string;
      reminderDays: number;
      description: string;
    }) => {
      try {
        const response = await apiClient.post('/bills', billData);
        if (response.data?.success) {
          await getAllBills();
          return response.data.data;
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create bill');
      }
    },
    [getAllBills]
  );

  const payBill = useCallback(async (billId: string) => {
    try {
      const response = await apiClient.post(`/bills/${billId}/pay`);
      if (response.data?.success) {
        await getAllBills();
        return response.data.data;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to pay bill');
    }
  }, [getAllBills]);

  const updateBill = useCallback(
    async (billId: string, billData: any) => {
      try {
        const response = await apiClient.put(`/bills/${billId}`, billData);
        if (response.data?.success) {
          await getAllBills();
          return response.data.data;
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update bill');
      }
    },
    [getAllBills]
  );

  const deleteBill = useCallback(
    async (billId: string) => {
      try {
        const response = await apiClient.delete(`/bills/${billId}`);
        if (response.data?.success) {
          await getAllBills();
          return response.data;
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete bill');
      }
    },
    [getAllBills]
  );

  return {
    bills,
    stats,
    loading,
    error,
    getAllBills,
    getBillStats,
    createBill,
    payBill,
    updateBill,
    deleteBill,
  };
};

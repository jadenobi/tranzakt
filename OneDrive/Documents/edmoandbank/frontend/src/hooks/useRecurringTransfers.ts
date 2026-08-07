import { useState, useCallback } from 'react';
import apiClient from '../services/api';

interface RecurringTransfer {
  id: string;
  userId: string;
  fromAccountId: string;
  toAccountId: string;
  recipientName: string;
  amount: number | string;
  frequency: string;
  startDate: string;
  endDate?: string;
  status: string;
  description?: string;
  nextTransferDate?: string;
  totalExecuted: number;
  failedCount: number;
  lastExecutedDate?: string;
}

interface RecurringTransferStats {
  total: number;
  active: number;
  paused: number;
  completed: number;
  totalMonthlyAmount: number | string;
}

export const useRecurringTransfers = () => {
  const [transfers, setTransfers] = useState<RecurringTransfer[]>([]);
  const [stats, setStats] = useState<RecurringTransferStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getAllTransfers = useCallback(
    async (page = 1, limit = 10, status = '') => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        params.append('page', page.toString());
        params.append('limit', limit.toString());
        if (status) params.append('status', status);

        const response = await apiClient.get(`/recurring-transfers?${params.toString()}`);
        if (response.data?.success) {
          setTransfers(response.data.data || []);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch transfers');
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const getTransferStats = useCallback(async () => {
    try {
      const response = await apiClient.get('/recurring-transfers/stats/overview');
      if (response.data?.success) {
        setStats(response.data.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch stats');
    }
  }, []);

  const createTransfer = useCallback(
    async (transferData: {
      fromAccountId: string;
      toAccountId: string;
      recipientName: string;
      amount: number;
      frequency: string;
      startDate: string;
      endDate?: string;
      description: string;
    }) => {
      try {
        const response = await apiClient.post('/recurring-transfers', transferData);
        if (response.data?.success) {
          await getAllTransfers();
          return response.data.data;
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create transfer');
      }
    },
    [getAllTransfers]
  );

  const updateTransfer = useCallback(
    async (transferId: string, transferData: any) => {
      try {
        const response = await apiClient.put(`/recurring-transfers/${transferId}`, transferData);
        if (response.data?.success) {
          await getAllTransfers();
          return response.data.data;
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update transfer');
      }
    },
    [getAllTransfers]
  );

  const pauseTransfer = useCallback(
    async (transferId: string) => {
      try {
        const response = await apiClient.put(`/recurring-transfers/${transferId}/pause`);
        if (response.data?.success) {
          await getAllTransfers();
          return response.data.data;
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to pause transfer');
      }
    },
    [getAllTransfers]
  );

  const resumeTransfer = useCallback(
    async (transferId: string) => {
      try {
        const response = await apiClient.put(`/recurring-transfers/${transferId}/resume`);
        if (response.data?.success) {
          await getAllTransfers();
          return response.data.data;
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to resume transfer');
      }
    },
    [getAllTransfers]
  );

  const cancelTransfer = useCallback(
    async (transferId: string) => {
      try {
        const response = await apiClient.delete(`/recurring-transfers/${transferId}`);
        if (response.data?.success) {
          await getAllTransfers();
          return response.data;
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to cancel transfer');
      }
    },
    [getAllTransfers]
  );

  const executeNextTransfer = useCallback(async (transferId: string) => {
    try {
      const response = await apiClient.post(`/recurring-transfers/${transferId}/execute`);
      if (response.data?.success) {
        await getAllTransfers();
        return response.data.data;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to execute transfer');
    }
  }, [getAllTransfers]);

  return {
    transfers,
    stats,
    loading,
    error,
    getAllTransfers,
    getTransferStats,
    createTransfer,
    updateTransfer,
    pauseTransfer,
    resumeTransfer,
    cancelTransfer,
    executeNextTransfer,
  };
};

import { useState, useCallback } from 'react';
import apiClient from '../services/api';

interface Budget {
  id: string;
  userId: string;
  category: string;
  limit: number | string;
  period: string;
  spent: number | string;
  startDate: string;
  endDate: string;
  alert: number;
  alertEnabled: boolean;
  notes?: string;
}

interface BudgetSummary {
  totalBudgeted: number | string;
  totalSpent: number | string;
  totalRemaining: number | string;
  categoriesOverBudget: number;
  categoriesOnTrack: number;
  percentageUsed?: number;
}

export const useBudgets = () => {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [summary, setSummary] = useState<BudgetSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getAllBudgets = useCallback(
    async (category = '', period = '') => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        if (category) params.append('category', category);
        if (period) params.append('period', period);

        const response = await apiClient.get(`/budgets?${params.toString()}`);
        if (response.data?.success) {
          setBudgets(response.data.data || []);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch budgets');
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const getBudgetSummary = useCallback(async () => {
    try {
      const response = await apiClient.get('/budgets/stats/summary');
      if (response.data?.success) {
        setSummary(response.data.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch summary');
    }
  }, []);

  const createBudget = useCallback(
    async (budgetData: {
      category: string;
      limit: number;
      period: string;
      alert: number;
      alertEnabled: boolean;
      notes: string;
    }) => {
      try {
        const response = await apiClient.post('/budgets', budgetData);
        if (response.data?.success) {
          await getAllBudgets();
          return response.data.data;
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create budget');
      }
    },
    [getAllBudgets]
  );

  const updateBudget = useCallback(
    async (budgetId: string, budgetData: any) => {
      try {
        const response = await apiClient.put(`/budgets/${budgetId}`, budgetData);
        if (response.data?.success) {
          await getAllBudgets();
          return response.data.data;
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update budget');
      }
    },
    [getAllBudgets]
  );

  const updateSpendingAmount = useCallback(
    async (userId: string, category: string, amount: number) => {
      try {
        const response = await apiClient.post('/budgets/internal/update-spending', {
          userId,
          category,
          amount,
        });
        if (response.data?.success) {
          return response.data.data;
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update spending');
      }
    },
    []
  );

  const resetExpiredBudgets = useCallback(async (userId: string) => {
    try {
      const response = await apiClient.post(`/budgets/internal/reset-expired/${userId}`);
      if (response.data?.success) {
        await getAllBudgets();
        return response.data.data;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset budgets');
    }
  }, [getAllBudgets]);

  const deleteBudget = useCallback(
    async (budgetId: string) => {
      try {
        const response = await apiClient.delete(`/budgets/${budgetId}`);
        if (response.data?.success) {
          await getAllBudgets();
          return response.data;
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete budget');
      }
    },
    [getAllBudgets]
  );

  return {
    budgets,
    summary,
    loading,
    error,
    getAllBudgets,
    getBudgetSummary,
    createBudget,
    updateBudget,
    updateSpendingAmount,
    resetExpiredBudgets,
    deleteBudget,
  };
};

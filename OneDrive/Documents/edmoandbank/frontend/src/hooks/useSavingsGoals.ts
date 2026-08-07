import { useState, useCallback } from 'react';
import apiClient from '../services/api';

interface SavingsGoal {
  id: string;
  userId: string;
  goalName: string;
  targetAmount: number | string;
  currentAmount: number | string;
  deadline: string;
  status: string;
  category: string;
  priority: number;
  monthlyContribution?: number | string;
  description?: string;
  completedDate?: string;
  notes?: string;
  progressPercentage?: number;
  remainingAmount?: number;
  daysRemaining?: number;
  isOnTrack?: boolean;
}

interface SavingsGoalSummary {
  totalGoals: number;
  activeGoals: number;
  completedGoals: number;
  pausedGoals: number;
  totalTargetAmount: number | string;
  totalSavedAmount: number | string;
  totalRemaining: number | string;
  highPriorityGoals: number;
  percentageCompleted?: number;
}

export const useSavingsGoals = () => {
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [summary, setSummary] = useState<SavingsGoalSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getAllGoals = useCallback(
    async (status = '') => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        if (status) params.append('status', status);

        const response = await apiClient.get(`/savings-goals?${params.toString()}`);
        if (response.data?.success) {
          setGoals(response.data.data || []);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch goals');
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const getGoalsSummary = useCallback(async () => {
    try {
      const response = await apiClient.get('/savings-goals/stats/summary');
      if (response.data?.success) {
        setSummary(response.data.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch summary');
    }
  }, []);

  const createGoal = useCallback(
    async (goalData: {
      goalName: string;
      targetAmount: number;
      deadline: string;
      category: string;
      priority: number;
      monthlyContribution: number;
      description: string;
    }) => {
      try {
        const response = await apiClient.post('/savings-goals', goalData);
        if (response.data?.success) {
          await getAllGoals();
          return response.data.data;
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create goal');
      }
    },
    [getAllGoals]
  );

  const addFunds = useCallback(
    async (goalId: string, amount: number) => {
      try {
        const response = await apiClient.post(`/savings-goals/${goalId}/contribute`, { amount });
        if (response.data?.success) {
          await getAllGoals();
          return response.data.data;
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to add funds');
      }
    },
    [getAllGoals]
  );

  const updateGoal = useCallback(
    async (goalId: string, goalData: any) => {
      try {
        const response = await apiClient.put(`/savings-goals/${goalId}`, goalData);
        if (response.data?.success) {
          await getAllGoals();
          return response.data.data;
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update goal');
      }
    },
    [getAllGoals]
  );

  const updateStatus = useCallback(
    async (goalId: string, status: string) => {
      try {
        const response = await apiClient.put(`/savings-goals/${goalId}/status`, { status });
        if (response.data?.success) {
          await getAllGoals();
          return response.data.data;
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update status');
      }
    },
    [getAllGoals]
  );

  const deleteGoal = useCallback(
    async (goalId: string) => {
      try {
        const response = await apiClient.delete(`/savings-goals/${goalId}`);
        if (response.data?.success) {
          await getAllGoals();
          return response.data;
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete goal');
      }
    },
    [getAllGoals]
  );

  const getGoalsNearingDeadline = useCallback(async (days = 30) => {
    try {
      const response = await apiClient.get(`/savings-goals/stats/nearing-deadline?days=${days}`);
      if (response.data?.success) {
        return response.data.data;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch goals');
    }
  }, []);

  return {
    goals,
    summary,
    loading,
    error,
    getAllGoals,
    getGoalsSummary,
    createGoal,
    addFunds,
    updateGoal,
    updateStatus,
    deleteGoal,
    getGoalsNearingDeadline,
  };
};

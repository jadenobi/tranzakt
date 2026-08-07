import { useState, useCallback, useEffect } from 'react';
import api from '../utils/api';

// Dashboard Stats Hook
export const useAdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/dashboard');
      if (response.data.success) {
        setData(response.data.data);
        setError(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, loading, error, refresh: fetch };
};

// Users Hook
export const useAdminUsers = (page = 1, limit = 10, status?: string) => {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/users', {
        params: { page, limit, status },
      });
      if (response.data.success) {
        setUsers(response.data.data.users || []);
        setTotal(response.data.data.total || 0);
        setError(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [page, limit, status]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const updateUserStatus = useCallback(
    async (userId: string, newStatus: string) => {
      try {
        const response = await api.patch(`/admin/users/${userId}/status`, { status: newStatus });
        if (response.data.success) {
          fetch();
          return { success: true };
        }
      } catch (err) {
        return {
          success: false,
          error: err instanceof Error ? err.message : 'Failed to update user',
        };
      }
    },
    [fetch]
  );

  const deleteUser = useCallback(
    async (userId: string) => {
      try {
        const response = await api.delete(`/admin/users/${userId}`);
        if (response.data.success) {
          fetch();
          return { success: true };
        }
      } catch (err) {
        return {
          success: false,
          error: err instanceof Error ? err.message : 'Failed to delete user',
        };
      }
    },
    [fetch]
  );

  const resetPassword = useCallback(
    async (userId: string, newPassword: string) => {
      try {
        const response = await api.post(`/admin/users/${userId}/reset-password`, {
          newPassword,
        });
        if (response.data.success) {
          return { success: true };
        }
      } catch (err) {
        return {
          success: false,
          error: err instanceof Error ? err.message : 'Failed to reset password',
        };
      }
    },
    []
  );

  return {
    users,
    total,
    loading,
    error,
    refresh: fetch,
    updateUserStatus,
    deleteUser,
    resetPassword,
  };
};

// Audit Logs Hook
interface AuditLog {
  createdAt: string | Date;
  admin?: { firstName: string; lastName: string };
  action: string;
  targetType: string;
  status: string;
  ipAddress: string;
}

export const useAuditLogs = (page = 1, limit = 20, action?: string, days = 7) => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/logs/audit', {
        params: { page, limit, action, days },
      });
      if (response.data.success) {
        setLogs(response.data.data.logs || []);
        setTotal(response.data.data.total || 0);
        setError(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  }, [page, limit, action, days]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const exportCSV = useCallback(() => {
    const csv = [
      ['Timestamp', 'Admin', 'Action', 'Target Type', 'Status', 'IP Address'],
      ...logs.map((log) => [
        new Date(log.createdAt).toLocaleString(),
        log.admin ? `${log.admin.firstName} ${log.admin.lastName}` : 'Unknown',
        log.action,
        log.targetType,
        log.status,
        log.ipAddress,
      ]),
    ]
      .map((row) => row.join(','))
      .join('\n');

    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv));
    element.setAttribute('download', `audit-logs-${new Date().toISOString()}.csv`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  }, [logs]);

  return { logs, total, loading, error, refresh: fetch, exportCSV };
};

// System Settings Hook
export const useSystemSettings = (category?: string) => {
  const [settings, setSettings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/settings', {
        params: { category },
      });
      if (response.data.success) {
        setSettings(response.data.data || []);
        setError(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const updateSetting = useCallback(
    async (key: string, value: string) => {
      try {
        const response = await api.patch(`/admin/settings/${key}`, { value });
        if (response.data.success) {
          fetch();
          return { success: true };
        }
      } catch (err) {
        return {
          success: false,
          error: err instanceof Error ? err.message : 'Failed to update setting',
        };
      }
    },
    [fetch]
  );

  return { settings, loading, error, refresh: fetch, updateSetting };
};

// Transaction Reports Hook
export const useTransactionReport = (startDate?: string, endDate?: string) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/reports/transactions', {
        params: { startDate, endDate },
      });
      if (response.data.success) {
        setData(response.data.data);
        setError(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load report');
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    if (startDate && endDate) {
      fetch();
    }
  }, [fetch, startDate, endDate]);

  const exportCSV = useCallback((data: any) => {
    if (!data || !data.length) return;

    const csv = [
      Object.keys(data[0]),
      ...data.map((row: any) => Object.values(row)),
    ]
      .map((row) => row.join(','))
      .join('\n');

    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv));
    element.setAttribute('download', `transaction-report-${new Date().toISOString()}.csv`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  }, []);

  return { data, loading, error, refresh: fetch, exportCSV };
};

// User Report Hook
export const useUserReport = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/reports/users');
      if (response.data.success) {
        setData(response.data.data);
        setError(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load user report');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, loading, error, refresh: fetch };
};

// Accounts Hook
export const useAdminAccounts = (page = 1, limit = 10) => {
  const [accounts, setAccounts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/accounts', {
        params: { page, limit },
      });
      if (response.data.success) {
        setAccounts(response.data.data.accounts || []);
        setTotal(response.data.data.total || 0);
        setError(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load accounts');
    } finally {
      setLoading(false);
    }
  }, [page, limit]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const closeAccount = useCallback(
    async (accountId: string) => {
      try {
        const response = await api.post(`/admin/accounts/${accountId}/close`);
        if (response.data.success) {
          fetch();
          return { success: true };
        }
      } catch (err) {
        return {
          success: false,
          error: err instanceof Error ? err.message : 'Failed to close account',
        };
      }
    },
    [fetch]
  );

  return { accounts, total, loading, error, refresh: fetch, closeAccount };
};

// Batch Operations Hook
export const useBatchOperations = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const blockUsers = useCallback(async (userIds: string[]) => {
    try {
      setLoading(true);
      const promises = userIds.map((id) => api.patch(`/admin/users/${id}/status`, { status: 'blocked' }));
      await Promise.all(promises);
      setError(null);
      return { success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to block users';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  const unblockUsers = useCallback(async (userIds: string[]) => {
    try {
      setLoading(true);
      const promises = userIds.map((id) => api.patch(`/admin/users/${id}/status`, { status: 'active' }));
      await Promise.all(promises);
      setError(null);
      return { success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to unblock users';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, error, blockUsers, unblockUsers };
};

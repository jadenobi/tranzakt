import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertCircle, CheckCircle, Info, Bell, TrendingUp } from 'lucide-react';
import { useWebSocket } from '../hooks/useWebSocket';
import { useTheme } from '../hooks/useTheme';

export interface Notification {
  id: string;
  type: 'transaction' | 'security' | 'alert' | 'promotion' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  data?: Record<string, any>;
}

interface NotificationDisplayProps {
  notifications?: Notification[];
  maxVisible?: number;
}

const getIcon = (type: string) => {
  switch (type) {
    case 'transaction':
      return <TrendingUp className="w-5 h-5" />;
    case 'security':
      return <AlertCircle className="w-5 h-5" />;
    case 'alert':
      return <AlertCircle className="w-5 h-5" />;
    case 'promotion':
      return <Bell className="w-5 h-5" />;
    default:
      return <Info className="w-5 h-5" />;
  }
};

const getTypeColor = (type: string) => {
  switch (type) {
    case 'transaction':
      return { bg: 'bg-blue-500/10', border: 'border-blue-500/30', text: 'text-blue-500', icon: 'text-blue-500' };
    case 'security':
      return { bg: 'bg-red-500/10', border: 'border-red-500/30', text: 'text-red-500', icon: 'text-red-500' };
    case 'alert':
      return { bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', text: 'text-yellow-500', icon: 'text-yellow-500' };
    case 'promotion':
      return { bg: 'bg-green-500/10', border: 'border-green-500/30', text: 'text-green-500', icon: 'text-green-500' };
    default:
      return { bg: 'bg-slate-500/10', border: 'border-slate-500/30', text: 'text-slate-500', icon: 'text-slate-500' };
  }
};

export const NotificationDisplay: React.FC<NotificationDisplayProps> = ({ 
  notifications = [], 
  maxVisible = 3 
}) => {
  const { isDark } = useTheme();
  const [displayNotifications, setDisplayNotifications] = useState<Notification[]>(notifications);

  useEffect(() => {
    setDisplayNotifications(notifications.slice(0, maxVisible));
  }, [notifications, maxVisible]);

  const removeNotification = (id: string) => {
    setDisplayNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <div className="fixed top-20 right-6 z-50 space-y-3 max-w-sm">
      <AnimatePresence mode="popLayout">
        {displayNotifications.map((notification) => {
          const colors = getTypeColor(notification.type);
          
          return (
            <motion.div
              key={notification.id}
              initial={{ opacity: 0, x: 400 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 400 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className={`rounded-lg border-l-4 p-4 shadow-lg ${
                isDark
                  ? `${colors.bg} ${colors.border} bg-slate-800`
                  : `${colors.bg} ${colors.border} bg-white`
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`flex-shrink-0 ${colors.icon} mt-0.5`}>
                  {getIcon(notification.type)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className={`font-semibold text-sm ${
                    isDark ? 'text-white' : 'text-gray-900'
                  }`}>
                    {notification.title}
                  </h3>
                  <p className={`text-sm mt-1 ${
                    isDark ? 'text-slate-400' : 'text-gray-600'
                  }`}>
                    {notification.message}
                  </p>
                  
                  {notification.data && (
                    <div className={`text-xs mt-2 ${
                      isDark ? 'text-slate-500' : 'text-gray-500'
                    }`}>
                      {Object.entries(notification.data).map(([key, value]) => (
                        <div key={key}>
                          <strong>{key}:</strong> {String(value)}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => removeNotification(notification.id)}
                  className={`flex-shrink-0 ${colors.icon} hover:opacity-70 transition`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

/**
 * Hook for managing real-time notifications with WebSocket
 */
export const useNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const { subscribe } = useWebSocket();

  useEffect(() => {
    // Subscribe to transaction updates
    const unsubTransaction = subscribe?.('transaction:updated', (data) => {
      const notification: Notification = {
        id: Math.random().toString(36).substr(2, 9),
        type: 'transaction',
        title: 'Transaction Completed',
        message: `${data.description || 'Transfer'} of $${data.amount.toFixed(2)} ${data.status}`,
        timestamp: new Date(),
        read: false,
        data: {
          accountId: data.accountId,
          amount: `$${data.amount.toFixed(2)}`,
          status: data.status,
        },
      };
      setNotifications(prev => [notification, ...prev].slice(0, 50));
    });

    // Subscribe to balance updates
    const unsubBalance = subscribe?.('balance:updated', (data) => {
      const notification: Notification = {
        id: Math.random().toString(36).substr(2, 9),
        type: 'alert',
        title: 'Balance Updated',
        message: `Your account balance is now $${data.balance.toFixed(2)}`,
        timestamp: new Date(),
        read: false,
        data: {
          accountId: data.accountId,
          balance: `$${data.balance.toFixed(2)}`,
        },
      };
      setNotifications(prev => [notification, ...prev].slice(0, 50));
    });

    // Subscribe to security alerts
    const unsubSecurity = subscribe?.('security:alert', (data) => {
      const notification: Notification = {
        id: Math.random().toString(36).substr(2, 9),
        type: 'security',
        title: 'Security Alert',
        message: data.message || 'Unusual activity detected',
        timestamp: new Date(),
        read: false,
        data: data.details,
      };
      setNotifications(prev => [notification, ...prev].slice(0, 50));
    });

    // Subscribe to notifications
    const unsubNotif = subscribe?.('notification:new', (data) => {
      const notification: Notification = {
        id: Math.random().toString(36).substr(2, 9),
        type: data.type || 'info',
        title: data.title,
        message: data.message,
        timestamp: new Date(data.timestamp),
        read: false,
        data: data.data,
      };
      setNotifications(prev => [notification, ...prev].slice(0, 50));
    });

    // Cleanup
    return () => {
      unsubTransaction?.();
      unsubBalance?.();
      unsubSecurity?.();
      unsubNotif?.();
    };
  }, [subscribe]);

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  const clear = () => {
    setNotifications([]);
  };

  return {
    notifications,
    markAsRead,
    clear,
    unreadCount: notifications.filter(n => !n.read).length,
  };
};

export default NotificationDisplay;

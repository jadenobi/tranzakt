import React, { useState } from 'react';
import { Bell, Check, X, AlertCircle, TrendingUp, DollarSign, Target } from 'lucide-react';

export const Notifications = () => {
  const [notifications, setNotifications] = useState<any[]>([]);

  const [filter, setFilter] = useState('all');

  const handleMarkAsRead = (id: number) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleDismiss = (id: number) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  const filteredNotifications = filter === 'all' ? notifications : notifications.filter(n => n.type === filter);
  const unreadCount = notifications.filter(n => !n.read).length;

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'transaction':
        return 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30';
      case 'alert':
        return 'bg-red-500/10 text-red-300 border-red-500/30';
      case 'goal':
        return 'bg-blue-500/10 text-blue-300 border-blue-500/30';
      case 'bill':
        return 'bg-yellow-500/10 text-yellow-300 border-yellow-500/30';
      case 'security':
        return 'bg-purple-500/10 text-purple-300 border-purple-500/30';
      default:
        return 'bg-slate-500/10 text-slate-300 border-slate-500/30';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900 to-slate-900 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold text-white flex items-center gap-2">
              <Bell className="w-8 h-8 text-emerald-400" />
              Notifications
              {unreadCount > 0 && <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">{unreadCount}</span>}
            </h1>
            <button className="text-slate-400 hover:text-white transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>
          <p className="text-slate-400">Stay updated with your account activity</p>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition-all ${filter === 'all' ? 'bg-emerald-500 text-white' : 'bg-slate-700 hover:bg-slate-600 text-slate-300'}`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('transaction')}
            className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition-all ${filter === 'transaction' ? 'bg-emerald-500 text-white' : 'bg-slate-700 hover:bg-slate-600 text-slate-300'}`}
          >
            Transactions
          </button>
          <button
            onClick={() => setFilter('alert')}
            className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition-all ${filter === 'alert' ? 'bg-emerald-500 text-white' : 'bg-slate-700 hover:bg-slate-600 text-slate-300'}`}
          >
            Alerts
          </button>
          <button
            onClick={() => setFilter('goal')}
            className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition-all ${filter === 'goal' ? 'bg-emerald-500 text-white' : 'bg-slate-700 hover:bg-slate-600 text-slate-300'}`}
          >
            Goals
          </button>
          <button
            onClick={() => setFilter('bill')}
            className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition-all ${filter === 'bill' ? 'bg-emerald-500 text-white' : 'bg-slate-700 hover:bg-slate-600 text-slate-300'}`}
          >
            Bills
          </button>
        </div>

        {/* Notifications List */}
        <div className="space-y-4">
          {filteredNotifications.length === 0 ? (
            <div className="bg-slate-800/50 border border-slate-700/50 rounded-lg p-12 text-center">
              <Bell className="w-12 h-12 text-slate-600 mx-auto mb-4 opacity-50" />
              <p className="text-slate-400">No notifications</p>
            </div>
          ) : (
            filteredNotifications.map(notification => (
              <div
                key={notification.id}
                className={`bg-slate-800/50 border rounded-lg p-4 flex gap-4 transition-all ${notification.read ? 'border-slate-700/50 opacity-75' : 'border-emerald-500/50 bg-emerald-500/5'}`}
              >
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 text-xl ${getTypeColor(notification.type)}`}>
                  {notification.icon}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-white font-semibold flex items-center gap-2">
                        {notification.title}
                        {!notification.read && <span className="w-2 h-2 bg-emerald-400 rounded-full"></span>}
                      </h3>
                      <p className="text-slate-400 text-sm mt-1">{notification.message}</p>
                      <p className="text-slate-500 text-xs mt-2">{notification.time}</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 flex-shrink-0">
                  {!notification.read && (
                    <button
                      onClick={() => handleMarkAsRead(notification.id)}
                      className="p-2 hover:bg-slate-700 rounded-lg transition-all text-slate-400 hover:text-emerald-400"
                      title="Mark as read"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => handleDismiss(notification.id)}
                    className="p-2 hover:bg-slate-700 rounded-lg transition-all text-slate-400 hover:text-red-400"
                    title="Dismiss"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Notification Settings */}
        <div className="mt-12 bg-slate-800/50 border border-slate-700/50 rounded-lg p-6">
          <h2 className="text-white font-bold mb-4">Notification Preferences</h2>
          <div className="space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-4 h-4 rounded accent-emerald-500" />
              <span className="text-slate-300">Transaction alerts</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-4 h-4 rounded accent-emerald-500" />
              <span className="text-slate-300">Budget alerts</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-4 h-4 rounded accent-emerald-500" />
              <span className="text-slate-300">Goal milestones</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-4 h-4 rounded accent-emerald-500" />
              <span className="text-slate-300">Bill reminders</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 rounded accent-emerald-500" />
              <span className="text-slate-300">Security alerts</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notifications;

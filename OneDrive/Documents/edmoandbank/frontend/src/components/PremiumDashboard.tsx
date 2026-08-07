import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Zap, TrendingUp, Send, Plus, Settings, Bell, LogOut, Sun, Moon, ShieldCheck } from 'lucide-react';
import axios from 'axios';
import { useAuthStore } from '../store/authStore';

interface DashboardData {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  dailyChange: number;
  accounts: Account[];
  recentTransactions: Transaction[];
}

interface Account {
  id: string;
  name: string;
  balance: number;
  type: string;
}

interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  date: string;
}

const PremiumDashboard: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDark, setIsDark] = useState(true);
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get('/api/dashboard', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setData(response.data);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDark ? 'bg-slate-950' : 'bg-white'}`}>
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity }}>
          <Zap className="w-12 h-12 text-purple-500" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDark ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950' : 'bg-gradient-to-br from-white via-gray-50 to-white'}`}>
      {/* Navigation Header */}
      <motion.nav 
        className={`backdrop-blur-md ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-white/50 border-gray-200'} border-b sticky top-0 z-50`}
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <motion.h1 
            className="text-3xl font-bold bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-500 bg-clip-text text-transparent"
            whileHover={{ scale: 1.05 }}
          >
            ✨ EliteBank
          </motion.h1>
          
          <div className="flex items-center gap-4">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsDark(!isDark)}
              className={`p-2 rounded-lg transition ${isDark ? 'bg-slate-800 hover:bg-slate-700' : 'bg-gray-200 hover:bg-gray-300'}`}
            >
              {isDark ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-slate-700" />}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={`p-2 rounded-lg transition ${isDark ? 'bg-slate-800 hover:bg-slate-700' : 'bg-gray-200 hover:bg-gray-300'}`}
            >
              <Bell className={`w-5 h-5 ${isDark ? 'text-cyan-400' : 'text-cyan-600'}`} />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={`p-2 rounded-lg transition ${isDark ? 'bg-slate-800 hover:bg-slate-700' : 'bg-gray-200 hover:bg-gray-300'}`}
            >
              <Settings className={`w-5 h-5 ${isDark ? 'text-purple-400' : 'text-purple-600'}`} />
            </motion.button>
          </div>
        </div>
      </motion.nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Welcome Card */}
        <motion.div
          className={`p-8 rounded-3xl backdrop-blur-md mb-8 ${
            isDark 
              ? 'bg-gradient-to-br from-purple-600/20 to-pink-600/20 border border-purple-500/30' 
              : 'bg-gradient-to-br from-purple-100/50 to-pink-100/50 border border-purple-200/50'
          }`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <p className={`text-sm mb-2 flex items-center ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            Welcome back{user?.firstName ? `, ${user.firstName}` : ''}! 
            {user?.kycStatus === 'verified' && (
              <span className="ml-2 inline-flex items-center text-blue-500 bg-blue-500/10 px-2 py-0.5 rounded-full text-xs font-bold" title="Verified Account">
                <ShieldCheck className="w-3 h-3 mr-1" /> Verified
              </span>
            )}
          </p>
          <h2 className={`text-2xl font-bold mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Your Financial Overview
          </h2>
          <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
            📊 You're on track! Your net worth increased by <span className="text-green-400 font-semibold">{data?.dailyChange}%</span> this week.
          </p>
        </motion.div>

        {/* Account Cards Grid */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1, staggerChildren: 0.1 }}
        >
          {[
            { label: 'Total Balance', value: `$${data?.totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, change: '+5.2%', icon: '💰', color: 'from-blue-500 to-cyan-500' },
            { label: 'Monthly Income', value: `$${data?.monthlyIncome.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, change: '+12.5%', icon: '📈', color: 'from-green-500 to-emerald-500' },
            { label: 'Monthly Expenses', value: `$${data?.monthlyExpenses.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, change: '-2.1%', icon: '💸', color: 'from-orange-500 to-red-500' },
          ].map((card, i) => (
            <motion.div
              key={i}
              className={`p-6 rounded-2xl backdrop-blur-md cursor-pointer transition ${
                isDark
                  ? 'bg-gradient-to-br from-slate-800/50 to-slate-800/50 hover:from-slate-800 hover:to-slate-700 border border-slate-700/50 hover:border-slate-600'
                  : 'bg-gradient-to-br from-gray-100/50 to-gray-100/50 hover:from-gray-100 hover:to-gray-50 border border-gray-200/50 hover:border-gray-300'
              }`}
              whileHover={{ scale: 1.02, y: -5 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className={`text-sm font-medium mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{card.label}</p>
                  <p className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{card.value}</p>
                </div>
                <span className="text-3xl">{card.icon}</span>
              </div>
              <div className={`flex items-center gap-2 text-sm font-semibold ${card.change.startsWith('+') ? 'text-green-400' : 'text-red-400'}`}>
                <TrendingUp className="w-4 h-4" />
                {card.change}
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Charts Section */}
        <motion.div 
          className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {/* Spending Trend */}
          <motion.div 
            className={`p-6 rounded-2xl backdrop-blur-md ${isDark ? 'bg-slate-800/50 border border-slate-700/50' : 'bg-gray-100/50 border border-gray-200/50'}`}
            whileHover={{ y: -5 }}
          >
            <h3 className={`text-lg font-semibold mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>Spending Trend</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={generateMonthlyData(data?.recentTransactions || [])}>
                <XAxis stroke={isDark ? '#666' : '#ccc'} />
                <YAxis stroke={isDark ? '#666' : '#ccc'} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: isDark ? '#1f2937' : '#f9fafb',
                    border: `1px solid ${isDark ? '#374151' : '#e5e7eb'}`,
                    borderRadius: '8px',
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#8b5cf6" 
                  strokeWidth={3}
                  dot={{ fill: '#06b6d4', r: 5 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Category Breakdown */}
          <motion.div 
            className={`p-6 rounded-2xl backdrop-blur-md ${isDark ? 'bg-slate-800/50 border border-slate-700/50' : 'bg-gray-100/50 border border-gray-200/50'}`}
            whileHover={{ y: -5 }}
          >
            <h3 className={`text-lg font-semibold mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>Category Breakdown</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={generateCategoryData(data?.recentTransactions || [])}>
                <XAxis stroke={isDark ? '#666' : '#ccc'} />
                <YAxis stroke={isDark ? '#666' : '#ccc'} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: isDark ? '#1f2937' : '#f9fafb',
                    border: `1px solid ${isDark ? '#374151' : '#e5e7eb'}`,
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="value" fill="#06b6d4" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </motion.div>

        {/* Accounts & Quick Actions */}
        <motion.div 
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {/* Accounts List */}
          <div className={`lg:col-span-2 p-6 rounded-2xl backdrop-blur-md ${isDark ? 'bg-slate-800/50 border border-slate-700/50' : 'bg-gray-100/50 border border-gray-200/50'}`}>
            <h3 className={`text-lg font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>Your Accounts</h3>
            <div className="space-y-3">
              {data?.accounts.map((account, i) => (
                <motion.div
                  key={account.id}
                  className={`p-4 rounded-lg cursor-pointer transition ${
                    selectedAccount === account.id
                      ? isDark ? 'bg-purple-600/30 border border-purple-500' : 'bg-purple-100/50 border border-purple-300'
                      : isDark ? 'bg-slate-700/50 hover:bg-slate-700' : 'bg-gray-200/50 hover:bg-gray-300/50'
                  }`}
                  onClick={() => setSelectedAccount(account.id)}
                  whileHover={{ x: 5 }}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{account.name}</p>
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{account.type}</p>
                    </div>
                    <p className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      ${account.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <motion.div className={`p-6 rounded-2xl backdrop-blur-md ${isDark ? 'bg-slate-800/50 border border-slate-700/50' : 'bg-gray-100/50 border border-gray-200/50'}`}>
            <h3 className={`text-lg font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>Quick Actions</h3>
            <div className="space-y-3">
              <motion.button
                className={`w-full p-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition ${isDark ? 'bg-purple-600 hover:bg-purple-700 text-white' : 'bg-purple-600 hover:bg-purple-700 text-white'}`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Send className="w-4 h-4" /> Transfer
              </motion.button>
              <motion.button
                className={`w-full p-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition ${isDark ? 'bg-cyan-600 hover:bg-cyan-700 text-white' : 'bg-cyan-600 hover:bg-cyan-700 text-white'}`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Plus className="w-4 h-4" /> Deposit
              </motion.button>
              <motion.button
                className={`w-full p-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition ${isDark ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-green-600 hover:bg-green-700 text-white'}`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <TrendingUp className="w-4 h-4" /> Invest
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

function generateMonthlyData(transactions: Transaction[] = []) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  if (!transactions.length) {
    return months.map(month => ({ month, value: 0 }));
  }

  const monthlySums: Record<string, number> = {};
  months.forEach(m => { monthlySums[m] = 0; });

  transactions.forEach(t => {
    try {
      const date = new Date(t.date);
      const monthName = months[date.getMonth()];
      if (monthName && t.type === 'expense') {
        monthlySums[monthName] += t.amount;
      }
    } catch (e) {
      // Ignore invalid date
    }
  });

  return months.map(month => ({
    month,
    value: monthlySums[month],
  }));
}

function generateCategoryData(transactions: Transaction[] = []) {
  if (!transactions.length) {
    return [
      { category: 'Food', value: 0 },
      { category: 'Transport', value: 0 },
      { category: 'Entertainment', value: 0 },
      { category: 'Shopping', value: 0 },
      { category: 'Bills', value: 0 },
    ];
  }

  const categories: Record<string, number> = {};
  transactions.forEach(t => {
    if (t.type === 'expense') {
      let category = 'Others';
      const desc = t.description.toLowerCase();
      if (desc.includes('food') || desc.includes('restaurant') || desc.includes('uber eats') || desc.includes('groceries')) {
        category = 'Food';
      } else if (desc.includes('transport') || desc.includes('uber') || desc.includes('taxi') || desc.includes('fuel')) {
        category = 'Transport';
      } else if (desc.includes('entertainment') || desc.includes('netflix') || desc.includes('spotify') || desc.includes('cinema') || desc.includes('game')) {
        category = 'Entertainment';
      } else if (desc.includes('shopping') || desc.includes('amazon') || desc.includes('clothes')) {
        category = 'Shopping';
      } else if (desc.includes('bill') || desc.includes('rent') || desc.includes('electricity') || desc.includes('water') || desc.includes('internet')) {
        category = 'Bills';
      }
      categories[category] = (categories[category] || 0) + t.amount;
    }
  });

  const keys = Object.keys(categories);
  if (keys.length === 0) {
    return [
      { category: 'Food', value: 0 },
      { category: 'Transport', value: 0 },
      { category: 'Entertainment', value: 0 },
      { category: 'Shopping', value: 0 },
      { category: 'Bills', value: 0 },
    ];
  }

  return keys.map(key => ({
    category: key,
    value: categories[key],
  }));
}

export default PremiumDashboard;

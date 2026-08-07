import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Confetti from 'react-confetti';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { useAuthStore } from '../store/authStore';
import {
  FiEye, FiEyeOff, FiArrowUpRight, FiArrowDownLeft,
  FiSend, FiPlusCircle
} from 'react-icons/fi';
import {
  TrendingUp, ArrowRight, Zap, CreditCard, BarChart3,
  ArrowLeftRight, Receipt, Target
} from 'lucide-react';
import { AIAnalyticsDashboard } from '../components';
import LimitedDashboard from './LimitedDashboard';

/* ─── Skeleton ──────────────────────────────────────────────────────────── */
const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`skeleton rounded-xl ${className}`} />
);

/* ─── Quick Action Button ───────────────────────────────────────────────── */
const QuickAction: React.FC<{ icon: React.ReactNode; label: string; to: string; accent?: string }> = ({
  icon, label, to, accent = 'rgba(0,229,160,0.12)'
}) => (
  <Link
    to={to}
    className="flex flex-col items-center gap-2.5 p-4 rounded-2xl transition-all group hover:scale-105 active:scale-95"
    style={{ background: accent, border: '1px solid rgba(255,255,255,0.06)' }}
  >
    <div className="w-11 h-11 rounded-2xl bg-white/8 flex items-center justify-center group-hover:scale-110 transition-transform text-white">
      {icon}
    </div>
    <span className="text-xs font-bold text-slate-300 group-hover:text-white transition-colors tracking-wide">{label}</span>
  </Link>
);

/* ─── Dashboard ─────────────────────────────────────────────────────────── */
const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();

  const [showBalance, setShowBalance] = useState(true);
  const [showConfetti, setShowConfetti] = useState(true);
  const [customerAccount, setCustomerAccount] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) { navigate('/login'); return; }
    const timer = setTimeout(() => setShowConfetti(false), 4500);
    // Redirect newly-verified users to the welcome page (once per session)
    if (user?.kycStatus === 'verified' && !sessionStorage.getItem('welcome_shown')) {
      navigate('/welcome', { replace: true });
      return;
    }
    return () => clearTimeout(timer);
  }, [isAuthenticated, navigate, user?.kycStatus]);

  useEffect(() => {
    const fetchAccount = async () => {
      if (!user?.email) return;
      try {
        const res = await fetch(`/api/admin/transfers/customers/${user.email}`, {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('auth_token') || localStorage.getItem('token')}` },
        });
        if (res.ok) setCustomerAccount((await res.json()).data);
      } catch (_) {}
      finally { setLoading(false); }
    };
    fetchAccount();
  }, [user?.email]);

  const isAdmin = user?.role === 'admin';

  const accounts = customerAccount?.accounts || [];

  const transactions = customerAccount?.transactions || [];

  const balanceHistory = customerAccount?.balanceHistory || [];

  const spendingByCategory = customerAccount?.spendingByCategory || [];

  const totalBalance = accounts.reduce((sum: number, acc: any) => sum + Number(acc.balance), 0);
  const monthlyIncome = customerAccount?.transactions?.filter((t: any) => t.type === 'income').reduce((s: number, t: any) => s + Number(t.amount), 0) || 0;
  const monthlyExpense = customerAccount?.transactions?.filter((t: any) => t.type === 'expense').reduce((s: number, t: any) => s + Math.abs(Number(t.amount)), 0) || 0;

  const savingsRate = monthlyIncome > 0 ? Math.max(0, Math.round(((monthlyIncome - monthlyExpense) / monthlyIncome) * 100)) : 0;
  const growthRate = balanceHistory.length > 1 && balanceHistory[0].balance > 0 
    ? (((balanceHistory[balanceHistory.length - 1].balance - balanceHistory[0].balance) / balanceHistory[0].balance) * 100).toFixed(1) 
    : '0.0';

  const QUICK_ACTIONS = [
    { icon: <ArrowLeftRight size={20} />, label: 'Move Money', to: '/transfer', accent: 'rgba(79,142,247,0.10)' },
    { icon: <CreditCard size={20} />, label: 'Cards', to: '/cards', accent: 'rgba(0,229,160,0.10)' },
    { icon: <Target size={20} />, label: 'Vaults', to: '/savings-goals', accent: 'rgba(245,200,66,0.10)' },
    { icon: <BarChart3 size={20} />, label: 'Health', to: '/financial-health', accent: 'rgba(139,92,246,0.10)' },
  ];

  const tooltipStyle = {
    background: '#0f1629',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '12px',
    color: '#f0f4ff',
  };

  if (user?.kycStatus !== 'verified') {
    return <LimitedDashboard />;
  }

  return (
    <div className="space-y-8">
      {showConfetti && <Confetti recycle={false} numberOfPieces={120} gravity={0.25} />}

      {loading && (
        <div className="fixed inset-0 z-[100] bg-[#04060f]/80 backdrop-blur-md flex items-center justify-center">
          <motion.div
            animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="flex flex-col items-center"
          >
            <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-blue-500 rounded-2xl flex items-center justify-center text-brand-black font-black text-3xl shadow-[0_0_30px_rgba(0,229,160,0.2)] mb-4">
              E
            </div>
            <div className="text-xs font-black uppercase tracking-[0.3em] text-emerald-400 animate-pulse">Syncing Vault...</div>
          </motion.div>
        </div>
      )}

      {/* ── Welcome ────────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
          <p className="text-sm text-slate-500 font-medium mb-1">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-bold">
            Welcome back,{' '}
            <span className="text-gradient-em">{user?.firstName || 'there'}</span> 👋
          </h1>
        </motion.div>
        {isAdmin && (
          <Link to="/faithningmai/dashboard" className="eb-btn eb-btn-secondary text-sm" style={{ borderRadius: '12px' }}>
            Admin Panel <ArrowRight size={14} className="ml-1" />
          </Link>
        )}
      </div>

      {/* ── Hero Balance Card ─────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="eb-card relative overflow-hidden p-8 md:p-10"
        style={{ borderColor: 'rgba(0,229,160,0.15)', background: 'linear-gradient(135deg, #0f1629 0%, #0a1228 100%)' }}
      >
        {/* Glow */}
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-emerald-500/8 blur-[80px] pointer-events-none rounded-full" />
        <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-blue-500/8 blur-[60px] pointer-events-none rounded-full" />

        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 mb-3">Total Portfolio Value</p>
              <div className="flex items-center gap-4">
                <p className="font-display text-5xl md:text-6xl font-bold">
                  {showBalance
                    ? <span className="text-gradient-em">${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                    : <span className="text-slate-600">••••••••</span>
                  }
                </p>
                <button
                  onClick={() => setShowBalance(!showBalance)}
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 transition-colors"
                >
                  {showBalance ? <FiEye size={18} /> : <FiEyeOff size={18} />}
                </button>
              </div>
              <div className="flex items-center gap-2 mt-3">
                <span className="eb-stat-badge up"><FiArrowUpRight size={10} /> {growthRate}% this month</span>
              </div>
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            {[
              { label: 'Monthly Income', value: `+$${monthlyIncome.toLocaleString()}`, color: 'text-emerald-400' },
              { label: 'Monthly Spending', value: `-$${monthlyExpense.toLocaleString()}`, color: 'text-rose-400' },
              { label: 'Savings Rate', value: `${savingsRate}%`, color: 'text-blue-400' },
              { label: 'Net Worth Growth', value: `+${growthRate}%`, color: 'text-emerald-400' },
            ].map((s) => (
              <div key={s.label} className="p-4 rounded-2xl bg-white/4 border border-white/5">
                <p className="text-xs text-slate-500 mb-1">{s.label}</p>
                <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-slate-600 mb-4">Quick Actions</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {QUICK_ACTIONS.map((a) => (
                <QuickAction key={a.label} {...a} />
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Main Grid ────────────────────────────────────────────────── */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left Col */}
        <div className="lg:col-span-8 space-y-6">

          {/* Accounts */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-display text-xl font-bold">Your Accounts</h2>
              <Link to="/account/create-account" className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors">
                + Add Account
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {loading
                ? [1, 2, 3].map((i) => <Skeleton key={i} className="h-40" />)
                : accounts.map((account, idx) => (
                  <motion.div
                    key={account.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.08 }}
                    className="eb-card p-6 group cursor-pointer"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
                        <CreditCard size={18} />
                      </div>
                      <span className="text-[9px] font-black uppercase tracking-widest bg-white/5 text-slate-500 px-2 py-1 rounded-lg border border-white/5">
                        {account.type}
                      </span>
                    </div>
                    <p className="text-slate-400 text-xs mb-1">{account.name}</p>
                    <p className="font-bold text-xl mb-4 text-white">
                      ${account.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </p>
                    <div className="flex justify-between items-center text-xs text-slate-600">
                      <span>{account.number}</span>
                      <span className="text-emerald-400 font-bold">{account.apr}% APR</span>
                    </div>
                  </motion.div>
                ))}
            </div>
          </div>

          {/* Balance Chart */}
          <div className="eb-card p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-display text-xl font-bold">Net Worth Growth</h2>
              <select className="bg-white/5 border border-white/8 rounded-xl px-3 py-1.5 text-xs text-slate-400 focus:outline-none focus:border-emerald-500/50 cursor-pointer">
                <option>Last 6 Months</option>
                <option>Year to Date</option>
              </select>
            </div>
            {balanceHistory.length > 0 ? (
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={balanceHistory}>
                    <defs>
                      <linearGradient id="balanceGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#00e5a0" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#00e5a0" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="month" stroke="#475569" fontSize={11} axisLine={false} tickLine={false} />
                    <YAxis stroke="#475569" fontSize={11} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Area type="monotone" dataKey="balance" stroke="#00e5a0" strokeWidth={2.5} fillOpacity={1} fill="url(#balanceGrad)" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[260px] flex flex-col items-center justify-center text-slate-600">
                <BarChart3 size={40} className="mb-3 opacity-40" />
                <p className="text-sm font-medium">Chart will appear once you start transacting</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Col */}
        <div className="lg:col-span-4 space-y-6">

          {/* AI Insights */}
          <div className="eb-card p-6" style={{ borderColor: 'rgba(0,229,160,0.1)', background: 'linear-gradient(180deg, rgba(0,229,160,0.04) 0%, transparent 100%)' }}>
            <div className="flex items-center gap-2 mb-5">
              <div className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
              </div>
              <h3 className="font-display font-bold text-base">AI Insights</h3>
            </div>
            <AIAnalyticsDashboard
              transactions={transactions}
              balance={totalBalance}
              monthlyIncome={monthlyIncome}
            />
          </div>

          {/* Spending Breakdown */}
          <div className="eb-card p-6">
            <h3 className="font-display font-bold text-base mb-5">Spending</h3>
            {spendingByCategory.length > 0 ? (
              <>
                <div className="h-[180px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={spendingByCategory} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={4} dataKey="value">
                        {spendingByCategory.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2.5 mt-4">
                  {spendingByCategory.map((cat) => (
                    <div key={cat.name} className="flex justify-between items-center text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
                        <span className="text-slate-400">{cat.name}</span>
                      </div>
                      <span className="font-bold text-white">${cat.value.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-[180px] flex flex-col items-center justify-center text-slate-600">
                <TrendingUp size={32} className="mb-2 opacity-30" />
                <p className="text-xs text-center">Spending breakdown appears after your first transactions</p>
              </div>
            )}
          </div>

          {/* Recent Transactions */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-display font-bold text-base">Recent Activity</h3>
              <Link to="/financial-health" className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors font-bold">Health Dashboard</Link>
            </div>
            <div className="space-y-2">
              {transactions.length === 0 ? (
                <div className="eb-card p-6 text-center text-slate-600">
                  <p className="text-sm">No transactions yet</p>
                </div>
              ) : (
                transactions.slice(0, 5).map((tx, idx) => (
                  <motion.div
                    key={tx.id}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + idx * 0.07 }}
                    className="flex items-center justify-between p-4 rounded-2xl bg-white/3 border border-white/5 hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        tx.type === 'income' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-white/5 text-slate-400'
                      }`}>
                        {tx.type === 'income' ? <FiArrowDownLeft size={16} /> : <FiArrowUpRight size={16} />}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white truncate max-w-[110px]">{tx.merchant}</p>
                        <p className="text-xs text-slate-600">{tx.date}</p>
                      </div>
                    </div>
                    <p className={`text-sm font-bold ${tx.type === 'income' ? 'text-emerald-400' : 'text-white'}`}>
                      {tx.type === 'income' ? '+' : '−'}${Math.abs(tx.amount).toLocaleString()}
                    </p>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

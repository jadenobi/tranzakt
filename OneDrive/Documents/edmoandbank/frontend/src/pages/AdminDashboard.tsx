import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import api from '../utils/api';
import { 
  BarChart, Bar, AreaChart, Area, XAxis, YAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { 
  FiUsers, FiTrendingUp, FiDollarSign, FiActivity, 
  FiArrowUpRight, FiArrowDownLeft, FiZap, FiShield, FiAlertTriangle, FiArrowRight
} from 'react-icons/fi';
import { PremiumCard, PremiumGradientText, PremiumButton } from '../components';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any[]>([]);
  const [pendingKyc, setPendingKyc] = useState<any[]>([]);
  const [pendingDeposits, setPendingDeposits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsRes, kycRes, depositsRes] = await Promise.all([
          api.get('/admin/dashboard'),
          api.get('/kyc/admin/pending'),
          api.get('/admin/transactions/pending')
        ]);
        
        const data = statsRes.data.data;
        setStats([
          { icon: <FiUsers />, label: 'Active Users', value: data.users.active.toString(), change: '+12%', color: 'emerald' },
          { icon: <FiDollarSign />, label: 'Total Deposits', value: `$${(data.accounts.totalBalance).toLocaleString()}`, change: '+5.4%', color: 'blue' },
          { icon: <FiTrendingUp />, label: 'Transactions', value: data.transactions.total.toString(), change: '+18%', color: 'amber' },
          { icon: <FiActivity />, label: 'System Status', value: '100%', change: 'Nominal', color: 'emerald' },
        ]);
        
        setPendingKyc(kycRes.data.submissions || []);
        setPendingDeposits(depositsRes.data.data || []);
      } catch (err: any) {
        toast.error('Failed to sync network map');
        setStats([
          { icon: <FiUsers />, label: 'Active Users', value: '0', change: '0%', color: 'slate' },
          { icon: <FiUsers />, label: 'Active Users', value: '0', change: '0%', color: 'slate' },
          { icon: <FiDollarSign />, label: 'Total Deposits', value: '$0', change: '0%', color: 'slate' },
          { icon: <FiTrendingUp />, label: 'Transactions', value: '0', change: '0%', color: 'slate' },
          { icon: <FiActivity />, label: 'System Status', value: '0%', change: 'Fail', color: 'rose' },
        ]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchDashboardData();
  }, []);

  const chartData: { month: string; users: number; revenue: number }[] = [];

  const recentActivity: { id: number; user: string; action: string; time: string; status: string }[] = [];

  const handleActionDeposit = async (txId: string, action: 'approve' | 'reject') => {
      setActionLoading(txId);
      try {
        const response = await api.post(`/admin/transactions/${txId}/${action}`);
        if(response.data.success) {
           toast.success(`Deposit ${action === 'approve'? 'Approved' : 'Rejected'}!`, { description: response.data.message });
           setPendingDeposits(prev => prev.filter(tx => tx.id !== txId));
        }
      } catch (err: any) {
        toast.error('Network Rejection', { description: err.response?.data?.message || err.message });
      } finally {
        setActionLoading(null);
      }
  };

  return (
    <div className="space-y-10">
      <div className="flex justify-between items-end">
         <div>
            <h1 className="text-4xl font-black tracking-tighter mb-2">Admin Dashboard</h1>
            <p className="text-slate-400">Overview of the EdmoandBank platform.</p>
         </div>
         <div className="flex gap-4">
            <div className="px-4 py-2 bg-white/5 border border-white/5 rounded-xl text-xs font-bold text-slate-500 uppercase tracking-widest cursor-default">Real-time Feed</div>
         </div>
      </div>

      {pendingKyc.length > 0 && (
        <AnimatePresence>
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="relative bg-gradient-to-r from-amber-500/20 to-amber-900/20 border border-amber-500/30 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-amber-500 to-transparent opacity-50" />
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 shrink-0 border border-amber-500/30 shadow-[0_0_30px_rgba(245,158,11,0.2)]">
                <FiShield size={28} />
              </div>
               <div>
                 <h2 className="text-xl font-bold text-white flex items-center gap-2">
                   Action Required: Pending KYC Verifications
                   <span className="px-2 py-0.5 bg-amber-500 text-black text-[10px] font-black rounded-md">{pendingKyc.length}</span>
                 </h2>
                 <p className="text-sm text-slate-300 mt-1">There are {pendingKyc.length} users waiting for identity audits and compliance onboarding.</p>
              </div>
            </div>
            <PremiumButton onClick={() => navigate('/faithningmai/verifications')} className="!bg-amber-500 hover:!bg-amber-400 !text-black font-bold whitespace-nowrap gap-2 shadow-[0_0_20px_rgba(245,158,11,0.4)]">
              Review Submissions <FiArrowRight />
            </PremiumButton>
          </motion.div>
        </AnimatePresence>
      )}

      {pendingDeposits.length > 0 && (
        <AnimatePresence>
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="relative bg-gradient-to-r from-emerald-500/10 to-emerald-900/20 border border-emerald-500/30 rounded-3xl p-6 md:p-8 overflow-hidden space-y-6">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-emerald-500 to-transparent opacity-50" />
            
            <div className="flex items-center gap-5 mb-6">
              <div className="w-14 h-14 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0 border border-emerald-500/30 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                <FiDollarSign size={28} />
              </div>
               <div>
                 <h2 className="text-xl font-bold text-white flex items-center gap-2">
                   Action Required: Pending Deposits
                   <span className="px-2 py-0.5 bg-emerald-500 text-black text-[10px] font-black rounded-md">{pendingDeposits.length}</span>
                 </h2>
                 <p className="text-sm text-slate-300 mt-1">Users have manually transferred capital to the Treasury address. Validate transactions below.</p>
              </div>
            </div>

            <div className="space-y-4">
               {pendingDeposits.map(tx => (
                  <div key={tx.id} className="p-5 rounded-2xl bg-black/40 border border-white/5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                     <div className="space-y-2 flex-1">
                        <div className="flex gap-2 items-center">
                           <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-500/20 text-emerald-400 uppercase tracking-widest">{tx.description}</span>
                           <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">{tx.User?.email}</span>
                        </div>
                        <div className="flex items-center gap-4 text-xs font-mono">
                           <p className="text-white">Amount: <span className="font-bold text-emerald-400">${Number(tx.amount).toLocaleString(undefined, {minimumFractionDigits: 2})}</span></p>
                           <p className="text-slate-400 border-l border-white/10 pl-4">{tx.Account?.accountNumber}</p>
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono pt-1">
                           TxID Proof: <span className="text-blue-400">{tx.reference}</span>
                        </div>
                     </div>
                     <div className="flex gap-3 pt-4 border-t border-white/5 lg:border-t-0 lg:pt-0 shrink-0">
                        <button 
                          onClick={() => handleActionDeposit(tx.id, 'reject')}
                          disabled={actionLoading === tx.id}
                          className="px-4 py-2 rounded-xl border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 text-xs font-bold transition-all disabled:opacity-50"
                        >
                           Reject Invalid
                        </button>
                        <button 
                          onClick={() => handleActionDeposit(tx.id, 'approve')}
                          disabled={actionLoading === tx.id}
                          className="px-4 py-2 rounded-xl bg-emerald-500 text-black hover:bg-emerald-400 text-xs font-bold transition-all disabled:opacity-50 shadow-[0_0_15px_rgba(16,185,129,0.3)] flex gap-2 items-center"
                        >
                           {actionLoading === tx.id ? 'Processing...' : '✔ Authorize & Fund Account'}
                        </button>
                     </div>
                  </div>
               ))}
            </div>
          </motion.div>
        </AnimatePresence>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <PremiumCard
            key={i}
            delay={i * 0.1}
            className="p-6 border-white/5 group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
                {stat.icon}
              </div>
              <span className={`text-[10px] font-black px-2 py-1 rounded bg-white/5 uppercase tracking-widest ${
                stat.change.includes('+') ? 'text-emerald-400' : 'text-slate-400'
              }`}>
                {stat.change}
              </span>
            </div>
            <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-1">
              {stat.label}
            </p>
            <p className="text-3xl font-bold">
              {stat.value}
            </p>
          </PremiumCard>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* User Growth Chart */}
        <PremiumCard
          delay={0.4}
          className="lg:col-span-8 p-8 border-white/5"
        >
          <div className="flex justify-between items-center mb-10">
             <h2 className="text-xl font-bold">User Growth</h2>
             <div className="flex gap-2">
                <div className="w-3 h-3 bg-emerald-500 rounded-full" />
                <span className="text-xs text-slate-400 font-bold">Verified Users</span>
             </div>
          </div>
          
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" stroke="#475569" fontSize={12} axisLine={false} tickLine={false} />
                <YAxis stroke="#475569" fontSize={12} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#0F172A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#f8fafc' }}
                />
                <Area type="monotone" dataKey="users" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorUsers)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </PremiumCard>

        {/* Global Distribution - Using a Bar chart for variety */}
        <PremiumCard
           delay={0.5}
           className="lg:col-span-4 p-8 border-white/5"
        >
           <h2 className="text-xl font-bold mb-10">Revenue Overview</h2>
           <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="month" hide />
                  <Tooltip
                     contentStyle={{ background: '#0F172A', border: 'none', borderRadius: '12px' }}
                  />
                  <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
           </div>
           <div className="mt-6 p-4 bg-white/5 rounded-2xl border border-white/5">
              <div className="flex items-center gap-3">
                 <FiZap className="text-amber-400" />
                 <p className="text-xs text-slate-400">Peak performance achieved during Q2 expansion.</p>
              </div>
           </div>
        </PremiumCard>
      </div>

      {/* Recent Activity Log */}
      <PremiumCard
        delay={0.6}
        className="p-8 border-white/5"
      >
        <div className="flex justify-between items-center mb-8">
           <h2 className="text-xl font-bold">Recent Activity</h2>
           <button className="text-sm text-blue-400 font-bold hover:text-blue-300 transition-colors">Export .CSV</button>
        </div>
        
        <div className="divide-y divide-white/5">
          {recentActivity.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">No recent activity recorded.</p>
            </div>
          ) : (
            recentActivity.map((activity) => (
              <div key={activity.id} className="py-4 flex items-center justify-between group hover:bg-white/5 transition px-2 rounded-xl">
                <div className="flex items-center gap-4">
                  <div className={`w-2 h-2 rounded-full ${
                    activity.status === 'verified' ? 'bg-emerald-500' : 
                    activity.status === 'pending' ? 'bg-amber-500' : 
                    activity.status === 'system' ? 'bg-blue-500' : 'bg-slate-500'
                  }`} />
                  <div>
                    <p className="font-bold text-sm tracking-tight">{activity.user}</p>
                    <p className="text-xs text-slate-500 uppercase tracking-widest font-black">{activity.action}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400 font-bold">{activity.time}</p>
                  <div className="flex items-center justify-end text-[10px] text-emerald-400 font-black uppercase tracking-tighter">
                     <FiArrowDownLeft className="mr-1" /> Logged
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </PremiumCard>
    </div>
  );
};

export default AdminDashboard;

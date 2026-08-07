import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { FiDownload, FiFilter, FiRefreshCw, FiActivity, FiUsers, FiDollarSign } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../utils/api';
import { PremiumCard, PremiumButton } from '../components';

interface TransactionReport {
  date: string;
  totalDeposits: number;
  totalWithdrawals: number;
  totalTransfers: number;
  count: number;
}

interface UserReport {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  blockedUsers: number;
  totalBalance: number;
}

const AnalyticsPage: React.FC = () => {
  const [transactionData, setTransactionData] = useState<TransactionReport[]>([]);
  const [userReport, setUserReport] = useState<UserReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [reportType, setReportType] = useState<'transaction' | 'user'>('transaction');

  useEffect(() => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 30);

    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(end.toISOString().split('T')[0]);
  }, []);

  useEffect(() => {
    if (startDate && endDate) {
      fetchReportData();
    }
  }, [startDate, endDate, reportType]);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      setError(null);

      if (reportType === 'transaction') {
        const response = await api.get('/admin/reports/transactions', {
          params: { startDate, endDate },
        });

        if (response.data.success) {
          setTransactionData(response.data.data || []);
        }
      } else {
        const response = await api.get('/admin/reports/users');
        if (response.data.success) {
          setUserReport(response.data.data || null);
        }
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err.message || 'Failed to load report data');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (reportType === 'transaction' && transactionData.length > 0) {
      const csv = [
        ['Date', 'Total Deposits', 'Total Withdrawals', 'Total Transfers', 'Transaction Count'],
        ...transactionData.map((d) => [d.date, d.totalDeposits, d.totalWithdrawals, d.totalTransfers, d.count]),
      ].map((row) => row.join(',')).join('\n');
      downloadFile(csv, `transaction-report-${startDate}-${endDate}.csv`);
    } else if (reportType === 'user' && userReport) {
      const csv = [
        ['Metric', 'Value'],
        ['Total Users', userReport.totalUsers],
        ['Active Users', userReport.activeUsers],
        ['Inactive Users', userReport.inactiveUsers],
        ['Blocked Users', userReport.blockedUsers],
        ['Total Balance', userReport.totalBalance],
      ].map((row) => row.join(',')).join('\n');
      downloadFile(csv, `user-report-${new Date().toISOString().split('T')[0]}.csv`);
    }
  };

  const downloadFile = (content: string, filename: string) => {
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(content));
    element.setAttribute('download', filename);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', minimumFractionDigits: 0 }).format(amount);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12 relative">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-4">
        <div>
          <h1 className="font-display text-3xl font-bold mb-2">Platform Analytics</h1>
          <p className="text-slate-400 text-sm">Deep-dive insights into system metrics and operational volumes.</p>
        </div>
      </div>

      <PremiumCard className="relative overflow-hidden z-10 bg-[#0f1629]/80 border-white/5 backdrop-blur-2xl">
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
           {/* Report Type */}
           <div>
             <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1 mb-2 block">Report Subject</label>
             <select
               value={reportType}
               onChange={(e) => setReportType(e.target.value as 'transaction' | 'user')}
               className="w-full bg-slate-900/50 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors"
             >
               <option value="transaction">Transaction Flows</option>
               <option value="user">User Demographics</option>
             </select>
           </div>

           {/* Start Date */}
           {reportType === 'transaction' && (
             <div>
               <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1 mb-2 block">Origin Date</label>
               <input
                 type="date"
                 value={startDate}
                 onChange={(e) => setStartDate(e.target.value)}
                 className="w-full bg-slate-900/50 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors input-transparent-calendar"
               />
             </div>
           )}

           {/* End Date */}
           {reportType === 'transaction' && (
             <div>
               <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1 mb-2 block">Horizon Date</label>
               <input
                 type="date"
                 value={endDate}
                 onChange={(e) => setEndDate(e.target.value)}
                 className="w-full bg-slate-900/50 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors input-transparent-calendar"
               />
             </div>
           )}

           {/* Action Buttons */}
           <div className="flex items-end gap-3 lg:col-start-4">
             <PremiumButton onClick={() => fetchReportData()} variant="secondary" className="flex-1 justify-center whitespace-nowrap" disabled={loading}>
               <FiRefreshCw className={loading ? 'animate-spin' : ''} /> {loading ? 'Syncing' : 'Refresh'}
             </PremiumButton>
             <PremiumButton onClick={handleExportCSV} className="flex-1 justify-center whitespace-nowrap">
               <FiDownload /> Export
             </PremiumButton>
           </div>
         </div>

         <AnimatePresence>
           {error && (
             <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-4 text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 p-3 rounded-lg flex items-center gap-2">
               {error}
             </motion.div>
           )}
         </AnimatePresence>
      </PremiumCard>

      <AnimatePresence mode="wait">
        {loading ? (
             <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-64 flex flex-col items-center justify-center text-emerald-500">
               <FiRefreshCw className="animate-spin text-3xl mb-4" />
               <p className="text-sm font-bold uppercase tracking-widest text-slate-500">Aggregating Datasets</p>
             </motion.div>
        ) : reportType === 'transaction' ? (
          <motion.div key="transaction" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
               <PremiumCard className="bg-gradient-to-br from-emerald-900/20 to-transparent border-emerald-500/10">
                 <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center"><FiActivity /></div>
                    <p className="text-xs font-black uppercase tracking-widest text-emerald-500">Inflows</p>
                 </div>
                 <p className="text-2xl font-bold font-display text-white">{formatCurrency(transactionData.reduce((sum, d) => sum + d.totalDeposits, 0))}</p>
               </PremiumCard>

               <PremiumCard className="bg-gradient-to-br from-rose-900/20 to-transparent border-rose-500/10">
                 <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center"><FiActivity /></div>
                    <p className="text-xs font-black uppercase tracking-widest text-rose-500">Outflows</p>
                 </div>
                 <p className="text-2xl font-bold font-display text-white">{formatCurrency(transactionData.reduce((sum, d) => sum + d.totalWithdrawals, 0))}</p>
               </PremiumCard>

               <PremiumCard className="bg-gradient-to-br from-blue-900/20 to-transparent border-blue-500/10">
                 <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center"><FiActivity /></div>
                    <p className="text-xs font-black uppercase tracking-widest text-blue-500">Internal Transfers</p>
                 </div>
                 <p className="text-2xl font-bold font-display text-white">{formatCurrency(transactionData.reduce((sum, d) => sum + d.totalTransfers, 0))}</p>
               </PremiumCard>

               <PremiumCard className="bg-gradient-to-br from-purple-900/20 to-transparent border-purple-500/10">
                 <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center"><FiActivity /></div>
                    <p className="text-xs font-black uppercase tracking-widest text-purple-500">Volume</p>
                 </div>
                 <p className="text-2xl font-bold font-display text-white">{transactionData.reduce((sum, d) => sum + d.count, 0).toLocaleString()} <span className="text-sm font-normal text-slate-500">operations</span></p>
               </PremiumCard>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <PremiumCard className="h-96">
                <h3 className="font-display font-bold text-lg mb-6">Capital Velocity (Volume)</h3>
                <ResponsiveContainer width="100%" height="85%">
                  <LineChart data={transactionData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="date" stroke="#64748b" tick={{fill: '#64748b', fontSize: 12}} axisLine={false} tickLine={false} />
                    <YAxis stroke="#64748b" tick={{fill: '#64748b', fontSize: 12}} axisLine={false} tickLine={false} tickFormatter={(value) => `₦${(value/1000000).toFixed(1)}M`} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f1629', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }} />
                    <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                    <Line type="monotone" dataKey="totalDeposits" stroke="#10B981" strokeWidth={3} dot={false} name="Deposits" />
                    <Line type="monotone" dataKey="totalWithdrawals" stroke="#F43F5E" strokeWidth={3} dot={false} name="Withdrawals" />
                    <Line type="monotone" dataKey="totalTransfers" stroke="#3B82F6" strokeWidth={3} dot={false} name="Transfers" />
                  </LineChart>
                </ResponsiveContainer>
              </PremiumCard>

              <PremiumCard className="h-96">
                <h3 className="font-display font-bold text-lg mb-6">Execution Trajectory</h3>
                <ResponsiveContainer width="100%" height="85%">
                  <BarChart data={transactionData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="date" stroke="#64748b" tick={{fill: '#64748b', fontSize: 12}} axisLine={false} tickLine={false} />
                    <YAxis stroke="#64748b" tick={{fill: '#64748b', fontSize: 12}} axisLine={false} tickLine={false} />
                    <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ backgroundColor: '#0f1629', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }} />
                    <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                    <Bar dataKey="count" fill="url(#colorCount)" name="Execution Count" radius={[4, 4, 0, 0]} />
                    <defs>
                      <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.2}/>
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              </PremiumCard>
            </div>

            <PremiumCard noPadding>
               <div className="p-6 border-b border-white/5">
                 <h3 className="font-display font-bold text-lg">Ledger Extract</h3>
               </div>
               <div className="overflow-x-auto">
                 <table className="w-full text-sm text-left">
                   <thead className="text-xs uppercase bg-white/5 text-slate-400">
                     <tr>
                       <th className="px-6 py-4 rounded-tl-xl">Settlement Date</th>
                       <th className="px-6 py-4">Inflow</th>
                       <th className="px-6 py-4">Outflow</th>
                       <th className="px-6 py-4">Internal Routes</th>
                       <th className="px-6 py-4 rounded-tr-xl text-right">Executions</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-white/5">
                     {transactionData.map((row, i) => (
                       <tr key={i} className="hover:bg-white/5 transition-colors">
                         <td className="px-6 py-4 text-white font-medium">{row.date}</td>
                         <td className="px-6 py-4 text-emerald-400 font-mono">{formatCurrency(row.totalDeposits)}</td>
                         <td className="px-6 py-4 text-rose-400 font-mono">{formatCurrency(row.totalWithdrawals)}</td>
                         <td className="px-6 py-4 text-blue-400 font-mono">{formatCurrency(row.totalTransfers)}</td>
                         <td className="px-6 py-4 text-slate-300 font-mono text-right">{row.count}</td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
            </PremiumCard>
          </motion.div>
        ) : (
          userReport && (
            <motion.div key="user" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <PremiumCard className="relative overflow-hidden group">
                   <div className="absolute right-0 top-0 w-32 h-32 bg-blue-500/10 rounded-bl-full group-hover:scale-110 transition-transform origin-top-right mix-blend-screen" />
                   <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center mb-4"><FiUsers size={20} /></div>
                   <p className="text-xs font-black uppercase text-slate-500 tracking-widest mb-1">Global Accounts</p>
                   <p className="text-4xl font-display font-black text-white">{userReport.totalUsers.toLocaleString()}</p>
                 </PremiumCard>

                 <PremiumCard className="relative overflow-hidden group">
                   <div className="absolute right-0 top-0 w-32 h-32 bg-emerald-500/10 rounded-bl-full group-hover:scale-110 transition-transform origin-top-right mix-blend-screen" />
                   <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4"><FiActivity size={20} /></div>
                   <p className="text-xs font-black uppercase text-slate-500 tracking-widest mb-1">Active Accounts</p>
                   <p className="text-4xl font-display font-black text-white">{userReport.activeUsers.toLocaleString()}</p>
                   <p className="text-xs text-emerald-500 font-bold mt-2">+{((userReport.activeUsers / userReport.totalUsers) * 100).toFixed(1)}% Penetration</p>
                 </PremiumCard>

                 <PremiumCard className="relative overflow-hidden group">
                   <div className="absolute right-0 top-0 w-32 h-32 bg-amber-500/10 rounded-bl-full group-hover:scale-110 transition-transform origin-top-right mix-blend-screen" />
                   <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mb-4"><FiDollarSign size={20} /></div>
                   <p className="text-xs font-black uppercase text-slate-500 tracking-widest mb-1">AUM Holding</p>
                   <p className="text-4xl font-display font-black text-white">₦{(userReport.totalBalance / 1000000).toFixed(1)}M</p>
                 </PremiumCard>
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                <PremiumCard>
                  <h3 className="font-display font-bold text-lg mb-6">User Demographics</h3>
                  <div className="space-y-6">
                    {[
                      { label: 'Active', value: userReport.activeUsers, color: 'bg-emerald-500', bg: 'bg-emerald-500/20' },
                      { label: 'Dormant', value: userReport.inactiveUsers, color: 'bg-amber-500', bg: 'bg-amber-500/20' },
                      { label: 'Suspended (KYC/AML)', value: userReport.blockedUsers, color: 'bg-rose-500', bg: 'bg-rose-500/20' },
                    ].map((stat, i) => (
                      <div key={i}>
                        <div className="flex justify-between items-end mb-2">
                           <span className="text-sm font-bold text-white">{stat.label}</span>
                           <span className="text-sm text-slate-400 font-mono">{stat.value.toLocaleString()} <span className="text-xs text-slate-600">({((stat.value / userReport.totalUsers) * 100).toFixed(1)}%)</span></span>
                        </div>
                        <div className={`w-full h-2 rounded-full ${stat.bg} overflow-hidden`}>
                           <motion.div initial={{ width: 0 }} animate={{ width: `${(stat.value / userReport.totalUsers) * 100}%` }} transition={{ duration: 1, delay: i * 0.1 }} className={`h-full ${stat.color} rounded-full`} />
                        </div>
                      </div>
                    ))}
                  </div>
                </PremiumCard>

                <PremiumCard className="flex flex-col justify-center">
                  <h3 className="font-display font-bold text-lg mb-6">System Health</h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 rounded-2xl border border-white/5 bg-white/3">
                       <span className="text-sm font-medium text-slate-300">Mean Capital per Node</span>
                       <span className="text-lg font-mono font-bold text-white">{formatCurrency(userReport.totalBalance / userReport.activeUsers || 1)}</span>
                    </div>
                    <div className="flex items-center justify-between p-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/5">
                       <span className="text-sm font-medium text-emerald-100">Global Liquidity Pool</span>
                       <span className="text-lg font-mono font-bold text-emerald-400">{formatCurrency(userReport.totalBalance)}</span>
                    </div>
                    <div className="flex items-center justify-between p-4 rounded-2xl border border-blue-500/20 bg-blue-500/5">
                       <span className="text-sm font-medium text-blue-100">Engagement Ratio</span>
                       <span className="text-lg font-mono font-bold text-blue-400">{((userReport.activeUsers / userReport.totalUsers) * 100).toFixed(2)}%</span>
                    </div>
                  </div>
                </PremiumCard>
              </div>

            </motion.div>
          )
        )}
      </AnimatePresence>
    </div>
  );
};

export default AnalyticsPage;

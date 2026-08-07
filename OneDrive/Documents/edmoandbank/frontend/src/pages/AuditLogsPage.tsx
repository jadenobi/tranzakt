import React, { useState, useEffect } from 'react';
import { FiDownload, FiFilter, FiRefreshCw, FiSearch, FiChevronDown, FiActivity } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../utils/api';
import { PremiumCard, PremiumButton, PremiumInput } from '../components';

interface AuditLog {
  id: string;
  adminId: string;
  admin?: { email: string; firstName: string; lastName: string };
  action: string;
  targetType: string;
  targetId?: string;
  details: string;
  ipAddress: string;
  status: 'success' | 'failure';
  createdAt: string;
}

const AuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalLogs, setTotalLogs] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAction, setSelectedAction] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [daysBack, setDaysBack] = useState(7);
  const [expandedLog, setExpandedLog] = useState<string | null>(null);

  const actions = [
    'all',
    'USER_CREATED', 'USER_UPDATED', 'USER_DELETED', 'USER_BLOCKED', 'USER_UNBLOCKED',
    'ACCOUNT_CLOSED', 'PASSWORD_RESET', 'SETTINGS_CHANGED', 'ADMIN_LOGIN', 'ADMIN_LOGOUT',
  ];

  useEffect(() => {
    fetchLogs();
  }, [currentPage, pageSize, selectedAction, daysBack]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/admin/logs/audit', {
        params: { page: currentPage, limit: pageSize, action: selectedAction !== 'all' ? selectedAction : undefined, days: daysBack },
      });
      if (response.data.success) {
        setLogs(response.data.data.logs || []);
        setTotalLogs(response.data.data.total || 0);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err.message || 'Failed to sync interceptor logs');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    const csv = [
      ['Timestamp', 'Admin', 'Action', 'Target Type', 'Status', 'IP Address', 'Details'],
      ...logs.map((log) => [
        new Date(log.createdAt).toLocaleString(),
        log.admin ? `${log.admin.firstName} ${log.admin.lastName}` : 'System',
        log.action,
        log.targetType,
        log.status,
        log.ipAddress,
        log.details,
      ]),
    ].map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');

    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(csv));
    element.setAttribute('download', `audit-matrix-${new Date().toISOString().split('T')[0]}.csv`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const getActionBadgeStyle = (action: string) => {
    if (action.includes('CREATED') || action.includes('UNBLOCKED')) return 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20';
    if (action.includes('DELETED') || action.includes('BLOCKED') || action.includes('CLOSED')) return 'bg-rose-500/20 text-rose-400 border border-rose-500/20';
    if (action.includes('UPDATED') || action.includes('CHANGED') || action.includes('RESET')) return 'bg-blue-500/20 text-blue-400 border border-blue-500/20';
    return 'bg-slate-500/20 text-slate-400 border border-slate-500/20';
  };

  const totalPages = Math.ceil(totalLogs / pageSize);

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12 relative min-h-screen">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-4">
        <div>
          <h1 className="font-display text-3xl font-bold mb-2">Audit Logs</h1>
          <p className="text-slate-400 text-sm">Real-time immutable ledger of all administrative matrix overrides.</p>
        </div>
        <div className="flex gap-3">
          <PremiumButton onClick={() => fetchLogs()} variant="secondary" className="whitespace-nowrap" disabled={loading}>
            <FiRefreshCw className={loading ? 'animate-spin' : ''} /> {loading ? 'Syncing' : 'Refresh Matrix'}
          </PremiumButton>
          <PremiumButton onClick={handleExportCSV} className="whitespace-nowrap">
            <FiDownload /> Extract CSV
          </PremiumButton>
        </div>
      </div>

      <PremiumCard className="relative overflow-hidden z-10 bg-[#0f1629]/80 border-white/5 backdrop-blur-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1 mb-2 block">Operator Origin</label>
            <PremiumInput
              icon={<FiSearch size={18} />}
              placeholder="Admin Signature..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div>
            <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1 mb-2 block">Action Vector</label>
            <select
              value={selectedAction}
              onChange={(e) => { setSelectedAction(e.target.value); setCurrentPage(1); }}
              className="w-full bg-slate-900 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition-colors h-[46px]"
            >
              {actions.map((act) => (
                <option key={act} value={act}>{act === 'all' ? 'All Trajectories' : act.replace(/_/g, ' ')}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1 mb-2 block">Execution Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition-colors h-[46px]"
            >
              <option value="all">Global</option>
              <option value="success">Successful Commits</option>
              <option value="failure">Rejections</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1 mb-2 block">Chronological Horizon</label>
            <select
              value={daysBack}
              onChange={(e) => { setDaysBack(Number(e.target.value)); setCurrentPage(1); }}
              className="w-full bg-slate-900 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition-colors h-[46px]"
            >
              <option value={1}>T-Minus 24h</option>
              <option value={7}>T-Minus 7d</option>
              <option value={30}>T-Minus 30d</option>
              <option value={90}>T-Minus 90d</option>
            </select>
          </div>
        </div>

        <AnimatePresence>
          {error && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-4 text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 p-3 rounded-lg">
              {error}
            </motion.div>
          )}
        </AnimatePresence>
      </PremiumCard>

      <div className="space-y-4">
        <AnimatePresence mode="wait">
           {loading && logs.length === 0 ? (
             <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-64 flex flex-col items-center justify-center text-blue-500">
               <FiRefreshCw className="animate-spin text-3xl mb-4" />
               <p className="text-sm font-bold uppercase tracking-widest text-slate-500">Decrypting Ledgers</p>
             </motion.div>
           ) : logs.length > 0 ? (
             <motion.div key="logs" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
               {logs.map((log) => (
                 <PremiumCard key={log.id} noPadding className="overflow-hidden bg-white/3 border-white/5 transition-colors hover:border-white/10 group cursor-pointer" onClick={() => setExpandedLog(expandedLog === log.id ? null : log.id)}>
                    <div className="p-5 flex items-center justify-between">
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-10 h-10 rounded-xl bg-white/5 text-slate-400 flex items-center justify-center border border-white/5 group-hover:border-white/10 transition-colors"><FiActivity size={18} /></div>
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${getActionBadgeStyle(log.action)}`}>
                               {log.action.replace('_', ' ')}
                            </span>
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${log.status === 'success' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/20 text-rose-400 border border-rose-500/20'}`}>
                               {log.status === 'success' ? 'COMMITTED' : 'REJECTED'}
                            </span>
                          </div>
                          <div className="text-xs text-slate-400">
                            <span className="font-bold text-white uppercase tracking-widest mr-2">{log.admin ? `${log.admin.firstName} ${log.admin.lastName}` : 'SYSTEM'}</span> 
                            // <span className="font-mono text-blue-400 mx-2">{log.targetType}</span> 
                            // <span className="text-slate-500 ml-2">{new Date(log.createdAt).toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                      <FiChevronDown className={`text-slate-500 transition-transform duration-300 ${expandedLog === log.id ? 'rotate-180 text-white' : ''}`} />
                    </div>

                    <AnimatePresence>
                      {expandedLog === log.id && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="border-t border-white/5 bg-slate-900/50">
                          <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-6">
                             <div>
                               <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Operator Alias</p>
                               <p className="text-sm font-bold text-white">{log.admin ? `${log.admin.firstName} ${log.admin.lastName}` : 'SYSTEM_ROOT'}</p>
                               <p className="text-xs text-slate-500 font-mono mt-1">{log.admin?.email || 'N/A'}</p>
                             </div>
                             <div>
                               <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Target Node</p>
                               <p className="text-sm font-bold text-white">{log.targetType}</p>
                               <p className="text-xs text-slate-500 font-mono mt-1">{log.targetId || 'N/A'}</p>
                             </div>
                             <div>
                               <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Client Origin IP</p>
                               <p className="text-sm font-mono text-blue-400">{log.ipAddress}</p>
                             </div>
                             <div className="col-span-2 md:col-span-4 mt-2">
                               <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Payload Directive</p>
                               <div className="bg-slate-950 rounded-xl p-3 border border-white/5 font-mono text-sm text-emerald-400/80">
                                  {log.details}
                               </div>
                             </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                 </PremiumCard>
               ))}
             </motion.div>
           ) : (
             <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white/5 border border-white/5 rounded-2xl p-12 text-center backdrop-blur-sm">
               <FiActivity className="mx-auto text-4xl text-slate-500 mb-4" />
               <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">No intersecting events mapped in this timeline.</p>
             </motion.div>
           )}
        </AnimatePresence>
      </div>

      {totalPages > 1 && (
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-4">
          <div className="text-xs font-black uppercase text-slate-500 tracking-widest">
            Exposing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, totalLogs)} of {totalLogs} blocks
          </div>
          <div className="flex gap-2">
            <PremiumButton variant="secondary" onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1}>
              &larr; Reverse
            </PremiumButton>
            <div className="flex items-center gap-1 mx-2">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const page = i + 1;
                return (
                  <button key={page} onClick={() => setCurrentPage(page)} className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-colors ${currentPage === page ? 'bg-blue-500 text-white' : 'bg-white/5 text-slate-400 border border-white/5 hover:border-white/10'}`}>
                    {page}
                  </button>
                );
              })}
            </div>
            <PremiumButton variant="secondary" onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages}>
              Forward &rarr;
            </PremiumButton>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditLogsPage;

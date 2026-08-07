import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Filter, Download, ChevronLeft, ChevronRight,
  ArrowUpRight, ArrowDownLeft, ArrowLeftRight, Receipt,
  X, Calendar, TrendingUp, TrendingDown, DollarSign,
  CheckCircle2, Clock, XCircle, Eye, ChevronDown
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';

/* ─── Types ─────────────────────────────────────────────────────────────── */
interface Transaction {
  id: string;
  type: 'transfer' | 'deposit' | 'withdrawal' | 'bill_payment' | 'income';
  merchant: string;
  description: string;
  amount: number;
  date: string;
  status: 'completed' | 'pending' | 'failed';
  category: string;
  account: string;
  reference: string;
  balance_after?: number;
}

/* ─── Mock Data ──────────────────────────────────────────────────────────── */
const ALL_TRANSACTIONS: Transaction[] = [];

/* ─── Helpers ─────────────────────────────────────────────────────────────── */
const typeIcon = (type: Transaction['type']) => {
  switch (type) {
    case 'deposit': case 'income': return <ArrowDownLeft size={16} />;
    case 'withdrawal': case 'bill_payment': return <ArrowUpRight size={16} />;
    case 'transfer': return <ArrowLeftRight size={16} />;
    default: return <Receipt size={16} />;
  }
};

const typeColor = (type: Transaction['type']) => {
  switch (type) {
    case 'deposit': case 'income': return 'bg-emerald-500/12 text-emerald-400';
    case 'withdrawal': return 'bg-slate-500/12 text-slate-400';
    case 'bill_payment': return 'bg-orange-500/12 text-orange-400';
    case 'transfer': return 'bg-blue-500/12 text-blue-400';
    default: return 'bg-white/8 text-slate-400';
  }
};

const statusBadge = (status: Transaction['status']) => {
  switch (status) {
    case 'completed': return <span className="flex items-center gap-1 text-emerald-400 text-xs font-bold"><CheckCircle2 size={11} /> Completed</span>;
    case 'pending':   return <span className="flex items-center gap-1 text-yellow-400 text-xs font-bold"><Clock size={11} /> Pending</span>;
    case 'failed':    return <span className="flex items-center gap-1 text-rose-400 text-xs font-bold"><XCircle size={11} /> Failed</span>;
  }
};

const isIncoming = (t: Transaction) => t.type === 'deposit' || t.type === 'income';

/* ─── Transaction Detail Modal ───────────────────────────────────────────── */
const TransactionModal: React.FC<{ tx: Transaction; onClose: () => void }> = ({ tx, onClose }) => (
  <AnimatePresence>
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92 }}
        onClick={e => e.stopPropagation()}
        className="eb-card w-full max-w-md p-8 relative"
      >
        <button onClick={onClose} className="absolute top-5 right-5 p-2 rounded-xl hover:bg-white/8 text-slate-500 transition-colors">
          <X size={18} />
        </button>

        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-5 ${typeColor(tx.type)}`}>
          {typeIcon(tx.type)}
        </div>

        <p className="text-xs font-black uppercase tracking-widest text-slate-600 mb-1">{tx.category}</p>
        <h2 className="font-display text-2xl font-bold mb-1">{tx.merchant}</h2>
        <p className={`text-3xl font-bold mb-6 ${isIncoming(tx) ? 'text-emerald-400' : 'text-white'}`}>
          {isIncoming(tx) ? '+' : '−'}${tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
        </p>

        {[
          { label: 'Date', value: new Date(tx.date).toLocaleString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }) },
          { label: 'Account', value: tx.account },
          { label: 'Reference', value: tx.reference },
          { label: 'Type', value: tx.type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) },
          { label: 'Status', value: tx.status },
          ...(tx.balance_after !== undefined ? [{ label: 'Balance After', value: `$${tx.balance_after.toLocaleString()}` }] : []),
        ].map(({ label, value }) => (
          <div key={label} className="flex justify-between items-start py-3 border-b border-white/5 last:border-0 text-sm">
            <span className="text-slate-500">{label}</span>
            <span className="font-medium text-white text-right max-w-[55%]">{value}</span>
          </div>
        ))}

        <button
          onClick={onClose}
          className="w-full mt-6 py-3 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-300 font-bold transition-colors"
        >
          Close
        </button>
      </motion.div>
    </motion.div>
  </AnimatePresence>
);

/* ─── Main Page ──────────────────────────────────────────────────────────── */
const TransactionHistory: React.FC = () => {
  const { user } = useAuthStore();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const PER_PAGE = 10;

  const filtered = useMemo(() => {
    let txs = ALL_TRANSACTIONS;
    if (search) txs = txs.filter(t => t.merchant.toLowerCase().includes(search.toLowerCase()) || t.reference.toLowerCase().includes(search.toLowerCase()));
    if (filterType !== 'all') txs = txs.filter(t => t.type === filterType);
    if (filterStatus !== 'all') txs = txs.filter(t => t.status === filterStatus);
    if (dateFrom) txs = txs.filter(t => new Date(t.date) >= new Date(dateFrom));
    if (dateTo) txs = txs.filter(t => new Date(t.date) <= new Date(dateTo + 'T23:59:59'));
    return txs;
  }, [search, filterType, filterStatus, dateFrom, dateTo]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  useEffect(() => { setPage(1); }, [search, filterType, filterStatus, dateFrom, dateTo]);

  const totalIn  = filtered.filter(t => isIncoming(t)).reduce((s, t) => s + t.amount, 0);
  const totalOut = filtered.filter(t => !isIncoming(t)).reduce((s, t) => s + t.amount, 0);

  const exportCSV = () => {
    const header = 'Date,Merchant,Type,Category,Amount,Status,Account,Reference\n';
    const rows = filtered.map(t =>
      `"${new Date(t.date).toLocaleDateString()}","${t.merchant}","${t.type}","${t.category}","${t.amount}","${t.status}","${t.account}","${t.reference}"`
    ).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Transaction History</h1>
          <p className="text-slate-400 text-sm mt-1">Complete record of all your account activity</p>
        </div>
        <button
          onClick={exportCSV}
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/8 text-sm font-bold text-slate-300 transition-colors"
        >
          <Download size={15} /> Export CSV
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Transactions', value: filtered.length.toString(), icon: <Receipt size={18} />, color: 'text-slate-300' },
          { label: 'Money In', value: `+$${totalIn.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, icon: <TrendingUp size={18} />, color: 'text-emerald-400' },
          { label: 'Money Out', value: `-$${totalOut.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, icon: <TrendingDown size={18} />, color: 'text-rose-400' },
          { label: 'Net Flow', value: `${(totalIn - totalOut) >= 0 ? '+' : ''}$${(totalIn - totalOut).toLocaleString('en-US', { minimumFractionDigits: 2 })}`, icon: <DollarSign size={18} />, color: (totalIn - totalOut) >= 0 ? 'text-emerald-400' : 'text-rose-400' },
        ].map(s => (
          <div key={s.label} className="eb-card p-5">
            <div className={`mb-2 ${s.color}`}>{s.icon}</div>
            <p className="text-xs text-slate-500 mb-1">{s.label}</p>
            <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Search + Filters */}
      <div className="eb-card p-5 space-y-4">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search by merchant, reference..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="eb-input pl-11 w-full"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl border text-sm font-bold transition-colors ${showFilters ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' : 'bg-white/5 border-white/8 text-slate-400 hover:text-white'}`}
          >
            <Filter size={15} /> Filters
            <ChevronDown size={14} className={`transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-white/5">
                {/* Type */}
                <div>
                  <label className="text-xs font-black uppercase text-slate-600 tracking-widest mb-2 block">Type</label>
                  <select value={filterType} onChange={e => setFilterType(e.target.value)} className="eb-input w-full text-sm">
                    <option value="all">All Types</option>
                    <option value="deposit">Deposit</option>
                    <option value="income">Income</option>
                    <option value="withdrawal">Withdrawal</option>
                    <option value="transfer">Transfer</option>
                    <option value="bill_payment">Bill Payment</option>
                  </select>
                </div>
                {/* Status */}
                <div>
                  <label className="text-xs font-black uppercase text-slate-600 tracking-widest mb-2 block">Status</label>
                  <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="eb-input w-full text-sm">
                    <option value="all">All Statuses</option>
                    <option value="completed">Completed</option>
                    <option value="pending">Pending</option>
                    <option value="failed">Failed</option>
                  </select>
                </div>
                {/* Date From */}
                <div>
                  <label className="text-xs font-black uppercase text-slate-600 tracking-widest mb-2 block">From Date</label>
                  <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="eb-input w-full text-sm" />
                </div>
                {/* Date To */}
                <div>
                  <label className="text-xs font-black uppercase text-slate-600 tracking-widest mb-2 block">To Date</label>
                  <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="eb-input w-full text-sm" />
                </div>
              </div>
              {(filterType !== 'all' || filterStatus !== 'all' || dateFrom || dateTo) && (
                <button
                  onClick={() => { setFilterType('all'); setFilterStatus('all'); setDateFrom(''); setDateTo(''); }}
                  className="mt-3 text-xs text-rose-400 hover:text-rose-300 font-bold flex items-center gap-1"
                >
                  <X size={12} /> Clear all filters
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Table */}
      <div className="eb-card overflow-hidden">
        {/* Desktop Header */}
        <div className="hidden md:grid grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 px-6 py-4 border-b border-white/5 text-xs font-black uppercase tracking-widest text-slate-600">
          <span>Transaction</span>
          <span>Type</span>
          <span>Date</span>
          <span>Amount</span>
          <span></span>
        </div>

        <div className="divide-y divide-white/4">
          {paginated.length === 0 ? (
            <div className="py-16 text-center text-slate-500">
              <Receipt size={36} className="mx-auto mb-3 opacity-30" />
              <p className="font-medium">No transactions found</p>
              <p className="text-xs mt-1">Try adjusting your filters</p>
            </div>
          ) : (
            paginated.map((tx, idx) => (
              <motion.div
                key={tx.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                className="flex flex-col md:grid md:grid-cols-[2fr_1fr_1fr_1fr_auto] gap-2 md:gap-4 px-6 py-4 hover:bg-white/3 transition-colors cursor-pointer group"
                onClick={() => setSelectedTx(tx)}
              >
                {/* Merchant */}
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${typeColor(tx.type)}`}>
                    {typeIcon(tx.type)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-white truncate">{tx.merchant}</p>
                    <p className="text-xs text-slate-600 truncate">{tx.account}</p>
                  </div>
                </div>
                {/* Type */}
                <div className="flex items-center">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${typeColor(tx.type)}`}>
                    {tx.type.replace('_', ' ')}
                  </span>
                </div>
                {/* Date */}
                <div className="flex items-center">
                  <div>
                    <p className="text-sm text-slate-300">{new Date(tx.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                    <p className="text-xs text-slate-600">{new Date(tx.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
                {/* Amount + Status */}
                <div className="flex items-center justify-between md:flex-col md:items-start md:justify-center">
                  <p className={`text-sm font-bold ${isIncoming(tx) ? 'text-emerald-400' : 'text-white'}`}>
                    {isIncoming(tx) ? '+' : '−'}${tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </p>
                  <div className="mt-0.5">{statusBadge(tx.status)}</div>
                </div>
                {/* Action */}
                <div className="hidden md:flex items-center">
                  <button className="p-2 rounded-xl opacity-0 group-hover:opacity-100 hover:bg-white/8 text-slate-500 hover:text-white transition-all">
                    <Eye size={15} />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-white/5">
            <p className="text-xs text-slate-500">
              Showing {((page - 1) * PER_PAGE) + 1}–{Math.min(page * PER_PAGE, filtered.length)} of {filtered.length}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 rounded-xl hover:bg-white/8 text-slate-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              <div className="flex gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const pageNum = totalPages <= 5 ? i + 1 : Math.max(1, Math.min(totalPages - 4, page - 2)) + i;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setPage(pageNum)}
                      className={`w-8 h-8 rounded-xl text-xs font-bold transition-colors ${page === pageNum ? 'bg-emerald-500 text-black' : 'text-slate-400 hover:bg-white/8'}`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-2 rounded-xl hover:bg-white/8 text-slate-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedTx && <TransactionModal tx={selectedTx} onClose={() => setSelectedTx(null)} />}
    </div>
  );
};

export default TransactionHistory;

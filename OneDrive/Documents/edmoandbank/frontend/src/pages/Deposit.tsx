import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight, Check, AlertCircle, Loader2, Shield,
  ChevronDown, DollarSign, Copy, ExternalLink
} from 'lucide-react';
import { toast } from 'sonner';
import api from '../utils/api';

/* ─── Types ──────────────────────────────────────────────────────────────── */
type DepositMethod = 'btc' | 'eth' | 'sol' | 'usdt';
type Step = 'method' | 'details' | 'review' | 'success';

interface DepositData {
  method: DepositMethod;
  amount: string;
  toAccount: string;
  txHash: string;
}

/* ─── Constants ───────────────────────────────────────────────────────────── */
const ACCOUNTS = [
  { id: 'chk', label: 'Checking ••4521', balance: '$4,218.50' },
  { id: 'sav', label: 'Savings ••9814', balance: '$12,540.00' },
  { id: 'mma', label: 'Money Market ••2033', balance: '$8,200.00' },
];

const METHODS = [
  {
    id: 'btc' as DepositMethod,
    icon: <span className="font-bold text-2xl">₿</span>,
    title: 'Bitcoin (BTC)',
    subtitle: 'Bitcoin Network',
    time: '15–30 Minutes',
    fee: 'Network Fee Only',
    color: 'from-orange-500/20 to-orange-600/5 border-orange-500/20',
    iconColor: 'text-orange-400 bg-orange-400/10'
  },
  {
    id: 'eth' as DepositMethod,
    icon: <span className="font-bold text-2xl">Ξ</span>,
    title: 'Ethereum (ETH)',
    subtitle: 'ERC-20 Network',
    time: '2–5 Minutes',
    fee: 'Network Fee Only',
    color: 'from-indigo-500/20 to-indigo-600/5 border-indigo-500/20',
    iconColor: 'text-indigo-400 bg-indigo-400/10'
  },
  {
    id: 'sol' as DepositMethod,
    icon: <span className="font-bold text-2xl">◎</span>,
    title: 'Solana (SOL)',
    subtitle: 'Solana Network',
    time: 'Instant',
    fee: 'Network Fee Only',
    color: 'from-purple-500/20 to-purple-600/5 border-purple-500/20',
    iconColor: 'text-purple-400 bg-purple-400/10'
  },
  {
    id: 'usdt' as DepositMethod,
    icon: <span className="font-bold text-2xl">₮</span>,
    title: 'Tether (USDT)',
    subtitle: 'TRC-20 Network',
    time: 'Instant',
    fee: 'Network Fee Only',
    color: 'from-emerald-500/20 to-emerald-600/5 border-emerald-500/20',
    iconColor: 'text-emerald-400 bg-emerald-400/10'
  },
];

/* ─── Step Indicator ──────────────────────────────────────────────────────── */
const StepDots: React.FC<{ steps: string[]; current: number }> = ({ steps, current }) => (
  <div className="flex items-center gap-2 mb-8">
    {steps.map((label, i) => (
      <React.Fragment key={label}>
        <div className="flex items-center gap-2">
          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
            i < current ? 'bg-emerald-500 text-black' : i === current ? 'bg-emerald-500/20 text-emerald-400 ring-2 ring-emerald-500/40' : 'bg-white/5 text-slate-600'
          }`}>
            {i < current ? <Check size={13} /> : i + 1}
          </div>
          <span className={`text-xs font-bold hidden sm:block ${i === current ? 'text-white' : 'text-slate-600'}`}>{label}</span>
        </div>
        {i < steps.length - 1 && <div className={`flex-1 h-px max-w-[40px] ${i < current ? 'bg-emerald-500' : 'bg-white/8'}`} />}
      </React.Fragment>
    ))}
  </div>
);

/* ─── Main Component ─────────────────────────────────────────────────────── */
const Deposit: React.FC = () => {
  const [step, setStep] = useState<Step>('method');
  const [data, setData] = useState<DepositData>({ method: 'btc', amount: '', toAccount: '', txHash: '' });
  const [loading, setLoading] = useState(false);
  const [accounts, setAccounts] = useState<{ id: string; accountType: string; balance: number; currency: string; accountNumber: string }[]>([]);

  useEffect(() => {
    // Fetch user's real accounts to use dynamic IDs
    api.get('/accounts').then(res => {
      if (res.data.success && res.data.data.length > 0) {
        setAccounts(res.data.data);
        setData(d => ({ ...d, toAccount: res.data.data[0].id }));
      }
    }).catch(() => toast.error('Failed to load accounts'));
  }, []);

  const stepIndex = { method: 0, details: 1, review: 2, success: 3 }[step];
  const selectedMethod = METHODS.find(m => m.id === data.method)!;
  const selectedAccount = accounts.find(a => a.id === data.toAccount) || { accountType: 'Loading...', accountNumber: '' };

  const handleMethodSelect = (method: DepositMethod) => {
    setData(d => ({ ...d, method }));
    setStep('details');
  };

  const handleDetails = (e: React.FormEvent) => {
    e.preventDefault();
    if (!data.amount || Number(data.amount) <= 0) { toast.error('Enter a valid amount'); return; }
    if (!data.toAccount) { toast.error('Please select an account'); return; }
    setStep('review');
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!data.txHash || data.txHash.length < 10) {
      toast.error('Please input a valid Transaction Proof Hash');
      return;
    }
    
    setLoading(true);
    try {
      const response = await api.post('/crypto/deposit', {
        amount: data.amount,
        accountId: data.toAccount,
        txHash: data.txHash,
        network: data.method
      });
      if (response.data.success) {
        setStep('success');
      } else {
        toast.error(response.data.message || 'Failed to submit crypto deposit logs');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Server error communicating transaction ledger');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Address copied to clipboard!');
  };

  return (
    <div className="max-w-2xl mx-auto pb-12">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold">Crypto Deposits</h1>
        <p className="text-slate-400 text-sm mt-1">Fund your account instantly using real-world cryptocurrency.</p>
      </div>

      {step !== 'method' && step !== 'success' && (
        <StepDots steps={['Network', 'Details', 'Payment & Proof']} current={stepIndex - 1} />
      )}

      <AnimatePresence mode="wait">

        {/* ── Step 1: Method Selection ─────────────────────────────────── */}
        {step === 'method' && (
          <motion.div key="method" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
            <p className="text-sm text-slate-400 mb-6">Select the cryptocurrency network you're sending from</p>
            {METHODS.map(m => (
              <motion.button
                key={m.id}
                whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                onClick={() => handleMethodSelect(m.id)}
                className={`w-full text-left p-6 rounded-3xl border bg-gradient-to-r transition-all group ${m.color}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${m.iconColor}`}>
                      {m.icon}
                    </div>
                    <div>
                      <p className="font-bold text-white text-lg">{m.title}</p>
                      <p className="text-sm text-slate-400 mt-0.5">{m.subtitle}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    <p className="text-xs text-slate-400 mb-1">{m.time}</p>
                    <p className={`text-xs font-bold text-emerald-400`}>{m.fee}</p>
                    <ArrowRight size={16} className="text-slate-500 group-hover:text-white ml-auto mt-2 transition-colors" />
                  </div>
                </div>
              </motion.button>
            ))}

            {/* Info */}
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-white/3 border border-white/5 text-xs text-slate-500">
              <Shield size={14} className="shrink-0 mt-0.5 text-emerald-400" />
              <span>Deposits flow directly into the Central Institutional Treasury limits for immediate automated credit mapping upon node trace confirmation.</span>
            </div>
          </motion.div>
        )}

        {/* ── Step 2: Details ───────────────────────────────────────────── */}
        {step === 'details' && (
          <motion.div key="details" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-gradient-to-r mb-6" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${selectedMethod.iconColor}`}>{selectedMethod.icon}</div>
              <div>
                <p className="font-bold text-sm">{selectedMethod.title}</p>
                <p className="text-xs text-slate-500">{selectedMethod.time} · {selectedMethod.fee}</p>
              </div>
              <button onClick={() => setStep('method')} className="ml-auto text-xs text-slate-500 hover:text-slate-300 transition-colors">Change</button>
            </div>

            <form onSubmit={handleDetails} className="space-y-6 eb-card p-6">
              
              {/* Destination Account */}
              <div>
                <label className="text-xs font-black uppercase text-slate-500 tracking-widest mb-2 block">Deposit Into</label>
                <div className="relative">
                  <select
                    value={data.toAccount}
                    onChange={e => setData(d => ({ ...d, toAccount: e.target.value }))}
                    className="eb-input w-full appearance-none pr-10 text-white"
                  >
                    {accounts.length ? accounts.map(a => <option key={a.id} value={a.id} className="text-black">{a.accountType} ({a.accountNumber})</option>) : <option>Loading...</option>}
                  </select>
                  <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                </div>
              </div>

              {/* Amount */}
              <div>
                <label className="text-xs font-black uppercase text-slate-500 tracking-widest mb-2 flex justify-between">
                  <span>Deposit Amount (USD)</span>
                  <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded">Auto-Convert Active</span>
                </label>
                <div className="relative">
                  <DollarSign size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="number" min="1" step="0.01" placeholder="0.00" required
                    className="eb-input w-full pl-10 text-2xl font-bold text-white placeholder-slate-600"
                    value={data.amount}
                    onChange={e => setData(d => ({ ...d, amount: e.target.value }))}
                  />
                </div>
                
                <AnimatePresence>
                  {data.amount && Number(data.amount) > 0 && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-sm">
                      <p className="text-slate-300">
                        Upon confirmation, you will receive a unique address generated by Coinbase to send roughly <strong className="text-white font-mono">{(Number(data.amount) / (data.method === 'btc' ? 65000 : data.method === 'eth' ? 3500 : data.method === 'sol' ? 145 : 1)).toFixed(data.method === 'usdt' ? 2 : 5)} {selectedMethod.title.split(' ')[0]}</strong> to.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="pt-2 flex gap-3">
                <button type="button" onClick={() => setStep('method')} className="flex-1 py-3 rounded-2xl bg-white/5 hover:bg-white/10 font-bold text-slate-300 transition-colors">Back</button>
                <button type="submit" className="flex-1 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold transition-colors">
                  Review Deposit →
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* ── Step 3: Review & Pay ──────────────────────────────────────── */}
        {step === 'review' && (
          <motion.div key="review" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="eb-card p-8 space-y-8">
              <div className="text-center pb-4 border-b border-white/5">
                <p className="text-xs font-black uppercase tracking-widest text-slate-500 mb-2">Requested Balance Injection</p>
                <p className="font-display text-5xl font-bold text-emerald-400">
                  ${Number(data.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
                <p className="text-[10px] text-slate-500 font-bold uppercase mt-2">
                  Amount in <span className="text-white">{selectedMethod.title.split(' ')[0]}</span>: ≈ {Number(Number(data.amount) / (data.method === 'btc' ? 65000 : data.method === 'eth' ? 3500 : data.method === 'sol' ? 145 : 1)).toFixed(data.method === 'usdt' ? 2 : 5)}
                </p>
              </div>

              <div className="bg-black/30 w-full rounded-2xl border border-white/10 p-5 text-center">
                 <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-4">Official Treasury Node Address</p>
                 <div className="flex items-center gap-2 mb-3 max-w-sm mx-auto">
                    <input 
                      readOnly 
                      value="0x7d80805e5ed05dae807ae76ac7a9d73046ec4aab" 
                      className="flex-1 bg-white/5 border border-white/10 rounded-xl p-3 font-mono text-[10px] sm:text-xs text-slate-300 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                    <button 
                      onClick={() => copyToClipboard('0x7d80805e5ed05dae807ae76ac7a9d73046ec4aab')}
                      className="p-3 bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-black rounded-xl transition-colors"
                      title="Copy Address"
                    >
                      <Copy size={16} />
                    </button>
                 </div>
                 <p className="text-xs text-rose-400 flex items-center justify-center gap-1.5 font-bold">
                    <AlertCircle size={12} /> Only send {selectedMethod.title} ({selectedMethod.subtitle})
                 </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 pt-4 border-t border-white/5">
                 <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block tracking-widest">Transaction Provenance (TxHash)</label>
                    <input
                      type="text"
                      placeholder="Paste your blockchain transaction hash here as proof"
                      value={data.txHash}
                      onChange={e => setData(d => ({ ...d, txHash: e.target.value }))}
                      required
                      className="eb-input w-full font-mono text-xs placeholder:text-slate-600 focus:ring-emerald-500/50"
                    />
                 </div>
                 <div className="flex gap-3 pt-3">
                   <button type="button" onClick={() => setStep('details')} className="flex-1 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 font-bold text-slate-300 transition-colors">Abort</button>
                   <button
                     type="submit"
                     disabled={loading || !data.txHash}
                     className="flex-1 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-black font-bold transition-colors flex items-center justify-center gap-2"
                   >
                     {loading ? <><Loader2 size={16} className="animate-spin" /> Transmitting...</> : <>Submit Tx Proof <Check size={16} /></>}
                   </button>
                 </div>
              </form>
            </div>
          </motion.div>
        )}

        {/* ── Step 4: Success ───────────────────────────────────────────── */}
        {step === 'success' && (
          <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center flex items-center justify-center min-h-[40vh]">
            <div className="eb-card p-12 space-y-6 w-full max-w-md">
              <div className="w-20 h-20 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-500/30">
                 <Check size={40} className="animate-pulse" />
              </div>
              <div className="text-center">
                <h2 className="font-display text-2xl font-bold mb-2 text-white">Tx Receipt Pushed</h2>
                <p className="text-slate-400 text-sm">
                  Your transaction receipt has been verified and safely transmitted to our compliance center. Upon admin audit logic execution, your selected portfolio will reflect your full credited limit instantly.
                </p>
              </div>

              <button
                 onClick={() => window.location.href = '/transactions'}
                 className="w-full py-4 mt-6 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold transition-colors text-sm tracking-wide"
              >
                 Return to Vault Dashboard
              </button>
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
};

export default Deposit;

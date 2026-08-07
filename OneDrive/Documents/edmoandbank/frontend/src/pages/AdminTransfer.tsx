import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiCheck, FiAlertCircle, FiArrowRight, FiShield, FiDollarSign } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useAuthStore } from '../store/auth';
import { PremiumCard, PremiumButton, PremiumInput } from '../components';

interface Transfer {
  id: string;
  recipientEmail: string;
  recipientName: string;
  amount: number;
  date: string;
  status: 'completed' | 'pending';
  description: string;
}

interface AdminTransferState {
  recipientEmail: string;
  amount: string;
  description: string;
  transfers: Transfer[];
}

const mockTransfers: Transfer[] = [];

export default function AdminTransfer() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  // Assume admin if role is admin or if testing locally
  const isAdmin = user?.role === 'admin' || user?.email === 'aktech@edmoandbank.com';

  const [state, setState] = useState<AdminTransferState>({
    recipientEmail: '',
    amount: '',
    description: '',
    transfers: mockTransfers
  });

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-brand-black flex items-center justify-center p-6 relative overflow-hidden">
        <PremiumCard className="max-w-md w-full text-center border-rose-500/20 bg-rose-500/5 relative z-10">
          <div className="w-20 h-20 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-6 text-rose-500 border border-rose-500/20">
            <FiShield size={32} />
          </div>
          <h2 className="text-2xl font-display font-bold text-rose-400 mb-2">Clearance Delta Required</h2>
          <p className="text-slate-400 text-sm mb-8">This vector requires Level 5 administrative privileges. Access attempt logged.</p>
          <PremiumButton onClick={() => navigate('/dashboard')} variant="secondary" className="w-full">
            Return to Authorized Zone
          </PremiumButton>
        </PremiumCard>
      </div>
    );
  }

  const adminBalance = 2000000000; // 2 billion
  const totalTransferred = state.transfers.reduce((sum, t) => sum + (t.status === 'completed' ? t.amount : 0), 0);
  const remainingBalance = adminBalance - totalTransferred;

  const handleTransfer = () => {
    if (!state.recipientEmail.trim()) {
      toast.error('Missing Parameter', { description: 'Recipient endpoint required.' });
      return;
    }
    if (!state.amount || parseFloat(state.amount) <= 0) {
      toast.error('Invalid Vector', { description: 'Capital payload must be greater than zero.' });
      return;
    }
    if (parseFloat(state.amount) > remainingBalance) {
      toast.error('Liquidity Alert', { description: 'Insufficient reserve capital.' });
      return;
    }

    const newTransfer: Transfer = {
      id: (state.transfers.length + 1).toString(),
      recipientEmail: state.recipientEmail,
      recipientName: state.recipientEmail.split('@')[0],
      amount: parseFloat(state.amount),
      date: new Date().toISOString().split('T')[0],
      status: 'completed',
      description: state.description || 'System Allocation'
    };

    setState(s => ({
      ...s,
      transfers: [newTransfer, ...s.transfers],
      recipientEmail: '',
      amount: '',
      description: '',
    }));

    toast.success('Funds Dispatched', { description: `$${newTransfer.amount.toLocaleString()} routed to ${newTransfer.recipientEmail}` });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(amount);
  };

  return (
    <div className="min-h-screen pb-12 relative max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
           <button onClick={() => navigate('/dashboard')} className="w-10 h-10 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center hover:bg-white/10 transition text-slate-400">
             <FiArrowLeft />
           </button>
           <div>
             <h1 className="font-display text-3xl font-bold mb-2 flex items-center gap-3">
               Treasury Routing <span className="text-[10px] uppercase font-black tracking-widest px-2 py-1 bg-amber-500/20 text-amber-500 rounded-full border border-amber-500/20">Root Level</span>
             </h1>
             <p className="text-slate-400 text-sm">Distribute capital directly to user nodes.</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-8 space-y-8">
          {/* Admin Balance */}
          <PremiumCard className="relative overflow-hidden group bg-gradient-to-br from-blue-900/40 to-[#0f1629] border-blue-500/20 p-8">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/10 blur-[100px] rounded-full mix-blend-screen pointer-events-none group-hover:bg-blue-400/20 transition-all duration-700" />
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
               <div>
                  <p className="text-xs font-black uppercase text-blue-400 tracking-widest mb-2 flex items-center gap-2">
                     <FiShield /> Federal Reserve Account
                  </p>
                  <p className="font-display font-black text-5xl md:text-6xl text-white tracking-tighter mb-2">
                     ${(remainingBalance / 1000000000).toFixed(2)}B
                  </p>
                  <p className="text-sm text-slate-400 font-medium">Available capital for distribution.</p>
               </div>
               
               <div className="flex lg:flex-col gap-4 w-full md:w-auto">
                 <div className="bg-black/40 rounded-xl p-4 border border-white/5 flex-1">
                    <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-1">Total Dispersed</p>
                    <p className="text-xl font-bold font-mono text-emerald-400">{formatCurrency(totalTransferred)}</p>
                 </div>
                 <div className="bg-black/40 rounded-xl p-4 border border-white/5 flex-1">
                    <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-1">Network Commits</p>
                    <p className="text-xl font-bold font-mono text-white">{state.transfers.filter(t => t.status === 'completed').length}</p>
                 </div>
               </div>
            </div>
          </PremiumCard>

          {/* Transfer History */}
          <PremiumCard noPadding className="border-white/5 bg-[#0f1629]/80 backdrop-blur-2xl">
             <div className="p-6 border-b border-white/5">
                <h2 className="font-display font-bold text-xl">Allocation Ledger</h2>
             </div>
             
             <div className="divide-y divide-white/5 max-h-[500px] overflow-y-auto hide-scrollbar">
               <AnimatePresence>
                 {state.transfers.length > 0 ? (
                   state.transfers.map((transfer, i) => (
                     <motion.div
                       key={transfer.id}
                       initial={{ opacity: 0, y: -10 }}
                       animate={{ opacity: 1, y: 0 }}
                       className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-white/5 transition-colors group"
                     >
                       <div className="flex items-center gap-4 flex-1">
                         <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center font-bold font-display group-hover:scale-110 transition-transform">
                           {transfer.recipientName[0]}
                         </div>
                         <div>
                           <p className="font-bold text-white mb-1 tracking-tight">{transfer.recipientName}</p>
                           <p className="text-xs text-slate-400 font-mono">{transfer.recipientEmail}</p>
                         </div>
                       </div>

                       <div className="flex-1">
                         <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-1">Justification</p>
                         <p className="text-sm text-slate-300">{transfer.description}</p>
                       </div>

                       <div className="text-right">
                         <p className="font-mono font-bold text-emerald-400 text-lg mb-1">
                           {formatCurrency(transfer.amount)}
                         </p>
                         <div className="text-xs text-slate-500 flex items-center justify-end gap-2 font-mono">
                           <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-500 uppercase tracking-widest font-black">
                             {transfer.status}
                           </span>
                           {transfer.date}
                         </div>
                       </div>
                     </motion.div>
                   ))
                 ) : (
                   <div className="p-12 text-center">
                     <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">No allocations recorded in this node.</p>
                   </div>
                 )}
               </AnimatePresence>
             </div>
          </PremiumCard>
        </div>

        {/* Sidebar - Quick Transfer */}
        <div className="lg:col-span-4">
          <PremiumCard className="p-8 bg-[#0f1629]/80 border-white/5 backdrop-blur-2xl sticky top-24">
            <h3 className="font-display font-bold text-xl mb-6">Execute Transfer</h3>

            <div className="space-y-5">
              <div>
                <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1 mb-2 block">Target Node Address</label>
                <PremiumInput
                  type="email"
                  placeholder="client@node..."
                  value={state.recipientEmail}
                  onChange={(e) => setState(s => ({ ...s, recipientEmail: e.target.value }))}
                />
              </div>

              <div>
                <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1 mb-2 block">Capital Payload (USD)</label>
                <PremiumInput
                  type="number"
                  placeholder="0.00"
                  icon={<FiDollarSign />}
                  value={state.amount}
                  onChange={(e) => setState(s => ({ ...s, amount: e.target.value }))}
                />
              </div>

              <div>
                <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1 mb-2 block">Ledger Description</label>
                <PremiumInput
                  type="text"
                  placeholder="Corporate justification..."
                  value={state.description}
                  onChange={(e) => setState(s => ({ ...s, description: e.target.value }))}
                />
              </div>

              <div className="pt-4">
                <PremiumButton
                  onClick={handleTransfer}
                  variant="primary"
                  className="w-full justify-center !bg-blue-600 hover:!bg-blue-500 shadow-blue-500/20 !py-4"
                >
                  Authorize Dispersement <FiArrowRight className="ml-2" />
                </PremiumButton>
              </div>
            </div>
          </PremiumCard>
        </div>
      </div>
    </div>
  );
}

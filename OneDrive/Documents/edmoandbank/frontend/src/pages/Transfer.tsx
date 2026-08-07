import React, { useState, useEffect } from 'react';
import { useTransferStore } from '../store/transferStore';
import { useAuthStore } from '../store/authStore';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeftRight, History, AlertCircle, Check, Loader2, DollarSign, Copy, User as UserIcon, Wallet, ArrowUpRight, ArrowRight } from 'lucide-react';
import { PremiumButton, PremiumCard, PremiumInput } from '../components';
import api from '../utils/api';

/* ─── Crypto Types ───────────────────────────────────────────────────────── */
type CryptoNetwork = 'btc' | 'eth' | 'sol' | 'usdt';

const CRYPTO_NETWORKS = [
  { id: 'btc', name: 'Bitcoin (BTC)', fee: '$2.50', time: '15-30m' },
  { id: 'eth', name: 'Ethereum (ERC-20)', fee: '$4.20', time: '2-5m' },
  { id: 'sol', name: 'Solana (SPL)', fee: '$0.01', time: 'Instant' },
  { id: 'usdt', name: 'Tether (TRC-20)', fee: '$1.00', time: 'Instant' },
];

export const Transfer = () => {
  const { initiateTransfer, confirmTransfer, getTransferHistory, transfers, currentTransfer, loading, error } = useTransferStore();
  const { user } = useAuthStore();
  
  // Tabs for transfer types
  const [activeTab, setActiveTab] = useState<'internal' | 'crypto'>('crypto');

  // Internal Transfer State
  const [step, setStep] = useState<'select' | 'confirm' | 'success'>('select');
  const [transferData, setTransferData] = useState({
    fromAccountId: '',
    toAccountNumber: '',
    amount: '',
    description: '',
    recipientName: '',
  });
  const [otp, setOtp] = useState('');
  
  // Crypto Withdrawal State
  const [cryptoStep, setCryptoStep] = useState<'select' | 'confirm' | 'success'>('select');
  const [cryptoData, setCryptoData] = useState({
    network: 'btc' as CryptoNetwork,
    walletAddress: '',
    amount: '',
  });
  const [cryptoLoading, setCryptoLoading] = useState(false);
  const [cryptoReceipt] = useState(`TX-${Math.random().toString(36).substr(2, 9).toUpperCase()}`);
  
  const [accounts, setAccounts] = useState<{ id: string; accountType: string; balance: number; currency: string; accountNumber: string }[]>([]);
  const [fetchingAccounts, setFetchingAccounts] = useState(true);

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const response = await api.get('/accounts');
        if (response.data.success) {
          setAccounts(response.data.data);
          if (response.data.data.length > 0) {
            setTransferData(prev => ({ ...prev, fromAccountId: response.data.data[0].id }));
          }
        }
      } catch (err) {
        toast.error('Failed to load accounts');
      } finally {
        setFetchingAccounts(false);
      }
    };

    fetchAccounts();
    getTransferHistory();
  }, [getTransferHistory]);

  const handleInitiateInternal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferData.toAccountNumber || !transferData.amount) {
      toast.error('Please fill all required fields');
      return;
    }
    await initiateTransfer(transferData);
    if (!error) {
       setStep('confirm');
    }
  };

  const handleConfirmInternal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp) {
      toast.error('Please enter the verification code');
      return;
    }
    if (currentTransfer) {
      await confirmTransfer(currentTransfer.id, otp);
      if (!error) {
         setStep('success');
         toast.success('Funds have been transferred successfully.', { icon: '💸' });
      }
    }
  };

  const handleInitiateCrypto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cryptoData.walletAddress || cryptoData.walletAddress.length < 10) {
      toast.error('Enter a valid wallet address');
      return;
    }
    if (!cryptoData.amount || Number(cryptoData.amount) <= 0) {
      toast.error('Enter a valid amount');
      return;
    }
    setCryptoStep('confirm');
  };

  const handleConfirmCrypto = async () => {
    setCryptoLoading(true);
    try {
      const response = await api.post('/crypto/withdraw', {
        amount: cryptoData.amount,
        accountId: transferData.fromAccountId,
        network: cryptoData.network,
        walletAddress: cryptoData.walletAddress
      });
      if (response.data.success) {
        setCryptoStep('success');
        toast.success('Crypto withdrawal initiated!');
      } else {
        toast.error(response.data.message || 'Withdrawal failed');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Server error processing withdrawal');
    } finally {
      setCryptoLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Account number copied!');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold mb-2">Transfers & Withdrawals</h1>
          <p className="text-slate-400 text-sm">Send funds internally or withdraw via cryptocurrency networks.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-white/5 rounded-2xl p-1 gap-1 w-full md:max-w-md">
        <button
          onClick={() => setActiveTab('crypto')}
          className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${activeTab === 'crypto' ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
        >
          <Wallet size={16} /> Crypto Withdrawal
        </button>
        <button
          onClick={() => setActiveTab('internal')}
          className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${activeTab === 'internal' ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
        >
          <ArrowLeftRight size={16} /> Internal Transfer
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Main Action Area */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            
            {/* ─── CRYPTO WITHDRAWAL FLOW ────────────────────────────────────────────── */}
            {activeTab === 'crypto' && cryptoStep === 'select' && (
              <motion.div key="crypto-select" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
                <PremiumCard className="space-y-6">
                  <div className="flex items-center gap-3 border-b border-white/10 pb-4 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                      <ArrowUpRight size={20} />
                    </div>
                    <div>
                      <h2 className="font-display font-bold text-lg">Withdraw to Wallet</h2>
                      <p className="text-xs text-slate-400">Send your USD balance to any crypto wallet.</p>
                    </div>
                  </div>

                  <form id="crypto-form" onSubmit={handleInitiateCrypto} className="space-y-5">
                    {/* Source Account */}
                    <div className="space-y-2">
                       <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">From Account (USD Balance)</label>
                       <select 
                         className="eb-input appearance-none block w-full cursor-pointer h-12 bg-white/5 text-white"
                         value={transferData.fromAccountId}
                         onChange={(e) => setTransferData({ ...transferData, fromAccountId: e.target.value })}
                       >
                         {accounts.map(acc => (
                           <option key={acc.id} value={acc.id} className="text-black bg-white">
                             {acc.accountType} — ${acc.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                           </option>
                         ))}
                       </select>
                    </div>

                    {/* Network Selector */}
                    <div className="grid grid-cols-2 gap-3">
                      {CRYPTO_NETWORKS.map(net => (
                        <div 
                          key={net.id} 
                          onClick={() => setCryptoData({ ...cryptoData, network: net.id as CryptoNetwork })}
                          className={`p-3 rounded-2xl border cursor-pointer transition-all ${cryptoData.network === net.id ? 'bg-emerald-500/10 border-emerald-500/50' : 'bg-white/3 border-white/10 hover:border-white/20'}`}
                        >
                          <p className={`font-bold text-sm ${cryptoData.network === net.id ? 'text-emerald-400' : 'text-white'}`}>{net.name}</p>
                          <p className="text-xs text-slate-500 mt-1 flex justify-between">
                            <span>Fee: {net.fee}</span>
                            <span>{net.time}</span>
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Wallet Address */}
                    <div className="space-y-2 pt-2">
                       <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Destination Address</label>
                       <PremiumInput
                         type="text"
                         placeholder={`Enter ${CRYPTO_NETWORKS.find(n => n.id === cryptoData.network)?.name.split(' ')[0]} address`}
                         value={cryptoData.walletAddress}
                         onChange={(e) => setCryptoData({ ...cryptoData, walletAddress: e.target.value })}
                         required
                       />
                    </div>

                    {/* Amount */}
                    <div className="space-y-2">
                       <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Amount (USD)</label>
                       <PremiumInput
                         type="number"
                         placeholder="0.00"
                         min="10"
                         step="0.01"
                         icon={<DollarSign size={16} />}
                         value={cryptoData.amount}
                         onChange={(e) => setCryptoData({ ...cryptoData, amount: e.target.value })}
                         required
                       />
                       <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">Min. withdrawal $10.00. Converted at market rate upon execution.</p>
                    </div>
                  </form>
                  
                  <div className="pt-4 border-t border-white/5">
                     <PremiumButton type="submit" form="crypto-form" className="w-full bg-emerald-500 hover:bg-emerald-400 text-black">
                        Review Withdrawal <ArrowRight size={16} className="ml-2" />
                     </PremiumButton>
                  </div>
                </PremiumCard>
              </motion.div>
            )}

            {activeTab === 'crypto' && cryptoStep === 'confirm' && (
              <motion.div key="crypto-confirm" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-4">
                <PremiumCard className="space-y-6">
                  <div className="flex items-center gap-3 border-b border-white/10 pb-5 mb-5">
                    <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-400">
                      <AlertCircle size={20} />
                    </div>
                    <div>
                      <h2 className="font-display font-bold text-lg">Review Crypto Transfer</h2>
                      <p className="text-xs text-slate-400">Blockchain transfers are irreversible.</p>
                    </div>
                  </div>

                  <div className="bg-white/3 border border-white/5 rounded-2xl p-5 space-y-4">
                     <div className="flex justify-between items-center text-sm pb-4 border-b border-white/5">
                        <span className="text-slate-400">Network</span>
                        <span className="font-medium text-emerald-400">{CRYPTO_NETWORKS.find(n => n.id === cryptoData.network)?.name}</span>
                     </div>
                     <div className="flex justify-between items-center text-sm pb-4 border-b border-white/5">
                        <span className="text-slate-400">Recipient Address</span>
                        <span className="font-mono text-xs text-white max-w-[200px] truncate">{cryptoData.walletAddress}</span>
                     </div>
                     <div className="flex justify-between items-center text-sm pb-4 border-b border-white/5">
                        <span className="text-slate-400">Network Fee</span>
                        <span className="font-medium text-white">{CRYPTO_NETWORKS.find(n => n.id === cryptoData.network)?.fee}</span>
                     </div>
                     <div className="flex justify-between items-center">
                        <span className="text-slate-400 font-medium">Total Deduction</span>
                        <span className="font-display font-bold text-2xl text-emerald-400">${Number(cryptoData.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                     </div>
                  </div>

                  <div className="pt-4 flex gap-3">
                     <PremiumButton variant="secondary" onClick={() => setCryptoStep('select')} className="flex-1">
                        Back
                     </PremiumButton>
                     <PremiumButton onClick={handleConfirmCrypto} className="flex-1 bg-emerald-500 text-black hover:bg-emerald-400" loading={cryptoLoading}>
                        Confirm Send
                     </PremiumButton>
                  </div>
                </PremiumCard>
              </motion.div>
            )}

            {activeTab === 'crypto' && cryptoStep === 'success' && (
              <motion.div key="crypto-success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                <PremiumCard className="text-center py-12 md:py-16 border-emerald-500/20">
                  <div className="w-20 h-20 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-6">
                    <Check size={40} className="stroke-[3]" />
                  </div>
                  <h2 className="font-display text-3xl font-bold mb-2">Withdrawal Initiated</h2>
                  <p className="text-slate-400 max-w-sm mx-auto mb-8">
                     <span className="font-bold text-white">${Number(cryptoData.amount).toLocaleString()}</span> is being sent to your crypto wallet.
                  </p>
                  
                  <div className="bg-white/3 border border-white/5 rounded-2xl p-4 max-w-xs mx-auto mb-8 text-left text-xs text-slate-400 space-y-2">
                     <div className="flex justify-between"><span>Tx Reference:</span> <span className="text-white font-mono">{cryptoReceipt}</span></div>
                     <div className="flex justify-between"><span>Network:</span> <span className="text-emerald-400">{CRYPTO_NETWORKS.find(n => n.id === cryptoData.network)?.name}</span></div>
                     <div className="flex justify-between"><span>Status:</span> <span className="text-white">Broadcasting...</span></div>
                  </div>

                  <PremiumButton onClick={() => { setCryptoStep('select'); setCryptoData({ ...cryptoData, amount: '', walletAddress: '' }); }}>
                     Make Another Withdrawal
                  </PremiumButton>
                </PremiumCard>
              </motion.div>
            )}
            {/* ──────────────────────────────────────────────────────────────────────── */}

            {/* ─── INTERNAL TRANSFER FLOW ────────────────────────────────────────────── */}
            {activeTab === 'internal' && step === 'select' && (
              <motion.div
                 key="internal-select"
                 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}
              >
                <PremiumCard className="space-y-6">
                  {error && (
                    <div className="flex items-center gap-2 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-2xl text-sm mb-6">
                      <AlertCircle size={16} />
                      <p>{error}</p>
                    </div>
                  )}

                  <form id="transfer-form" onSubmit={handleInitiateInternal} className="space-y-5">
                    {/* From Account */}
                    <div className="space-y-2">
                       <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">From Account</label>
                       <div className="relative">
                          {fetchingAccounts ? (
                            <div className="eb-input flex items-center gap-2 text-slate-500">
                               <Loader2 size={16} className="animate-spin" /> Loading accounts...
                            </div>
                          ) : (
                            <select
                              value={transferData.fromAccountId}
                              onChange={(e) => setTransferData({ ...transferData, fromAccountId: e.target.value })}
                              className="eb-input appearance-none block w-full pr-10 cursor-pointer text-white"
                            >
                              {accounts.map(acc => (
                                <option key={acc.id} value={acc.id} className="text-black bg-white">
                                  {acc.accountType} ({acc.accountNumber}) — ${acc.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })} Available
                                </option>
                              ))}
                            </select>
                          )}
                       </div>
                    </div>

                    {/* To Account */}
                    <div className="space-y-2">
                       <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Recipient Account / Edmoand ID</label>
                       <PremiumInput
                         type="text"
                         placeholder="Enter account number or ID"
                         value={transferData.toAccountNumber}
                         onChange={(e) => setTransferData({ ...transferData, toAccountNumber: e.target.value })}
                         required
                       />
                    </div>

                    {/* Amount & Description Row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                       <div className="space-y-2">
                          <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Amount</label>
                          <PremiumInput
                            type="number"
                            placeholder="0.00"
                            min="1"
                            step="0.01"
                            icon={<DollarSign size={16} />}
                            value={transferData.amount}
                            onChange={(e) => setTransferData({ ...transferData, amount: e.target.value })}
                            required
                          />
                       </div>
                       <div className="space-y-2">
                          <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1 flex justify-between">
                            Message <span className="text-slate-600 font-medium tracking-normal normal-case">Optional</span>
                          </label>
                          <PremiumInput
                            type="text"
                            placeholder="e.g. Dinner split"
                            value={transferData.description}
                            onChange={(e) => setTransferData({ ...transferData, description: e.target.value })}
                          />
                       </div>
                    </div>
                  </form>
                  
                  <div className="pt-4 border-t border-white/5 flex gap-4">
                     <PremiumButton type="submit" form="transfer-form" className="w-full bg-blue-500 hover:bg-blue-400" loading={loading} disabled={accounts.length === 0}>
                        Continue <ArrowLeftRight size={16} className="ml-2" />
                     </PremiumButton>
                  </div>
                </PremiumCard>
              </motion.div>
            )}

            {activeTab === 'internal' && step === 'confirm' && currentTransfer && (
              <motion.div
                 key="internal-confirm"
                 initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3 }}
              >
                <PremiumCard className="space-y-6">
                  <div className="flex items-center gap-3 border-b border-white/10 pb-5 mb-5">
                    <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-400">
                      <AlertCircle size={20} />
                    </div>
                    <div>
                      <h2 className="font-display font-bold text-lg">Verification Required</h2>
                      <p className="text-xs text-slate-400">Please review and confirm to execute transfer.</p>
                    </div>
                  </div>

                  <div className="bg-white/3 border border-white/5 rounded-2xl p-5 space-y-4">
                     <div className="flex justify-between items-center text-sm pb-4 border-b border-white/5">
                        <span className="text-slate-400">From</span>
                        <span className="font-medium text-white">{currentTransfer.fromAccountName}</span>
                     </div>
                     <div className="flex justify-between items-center text-sm pb-4 border-b border-white/5">
                        <span className="text-slate-400">To</span>
                        <span className="font-medium text-white">{currentTransfer.toAccountName}</span>
                     </div>
                     <div className="flex justify-between items-center text-sm pb-4 border-b border-white/5">
                        <span className="text-slate-400">Description</span>
                        <span className="font-medium text-white">{currentTransfer.description || '—'}</span>
                     </div>
                     <div className="flex justify-between items-center">
                        <span className="text-slate-400 font-medium">Total Transfer</span>
                        <span className="font-display font-bold text-2xl text-blue-400">${currentTransfer.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                     </div>
                  </div>

                  <form id="otp-form" onSubmit={handleConfirmInternal} className="space-y-3 pt-4">
                     <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Authentication Code</label>
                     <PremiumInput
                       type="text"
                       placeholder="Enter 6-digit OTP"
                       maxLength={6}
                       value={otp}
                       onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                       required
                       className="text-center tracking-[0.5em] font-mono text-xl"
                     />
                  </form>

                  <div className="pt-4 flex gap-3">
                     <PremiumButton variant="secondary" onClick={() => setStep('select')} className="flex-1">
                        Back
                     </PremiumButton>
                     <PremiumButton type="submit" form="otp-form" className="flex-1 bg-blue-500 hover:bg-blue-400" loading={loading}>
                        Approve Transfer
                     </PremiumButton>
                  </div>
                </PremiumCard>
              </motion.div>
            )}

            {activeTab === 'internal' && step === 'success' && currentTransfer && (
              <motion.div key="internal-success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                <PremiumCard className="text-center py-12 md:py-16">
                  <div className="w-20 h-20 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center mx-auto mb-6">
                    <Check size={40} className="stroke-[3]" />
                  </div>
                  <h2 className="font-display text-3xl font-bold mb-2">Transfer Complete</h2>
                  <p className="text-slate-400 max-w-sm mx-auto mb-8">
                     <span className="font-bold text-white">${currentTransfer.amount.toLocaleString()}</span> has been securely sent to {currentTransfer.toAccountName}.
                  </p>
                  
                  <div className="bg-white/3 border border-white/5 rounded-2xl p-4 max-w-xs mx-auto mb-8 text-left text-xs text-slate-400 space-y-2">
                     <div className="flex justify-between"><span>Reference:</span> <span className="text-white font-mono">{currentTransfer.receiptNumber}</span></div>
                     <div className="flex justify-between"><span>Time:</span> <span className="text-white">{new Date(currentTransfer.timestamp).toLocaleString()}</span></div>
                     <div className="flex justify-between"><span>Fee:</span> <span className="text-blue-400 uppercase font-bold">Waived</span></div>
                  </div>

                  <PremiumButton onClick={() => { setStep('select'); setOtp(''); setTransferData({ ...transferData, amount: '', toAccountNumber: '', description: '' }); }} className="bg-blue-500 hover:bg-blue-400">
                     Make Another Transfer
                  </PremiumButton>
                </PremiumCard>
              </motion.div>
            )}
            {/* ──────────────────────────────────────────────────────────────────────── */}

          </AnimatePresence>
        </div>

        {/* Sidebar constraints */}
        <div className="lg:col-span-5 space-y-6">
          <PremiumCard noPadding glowColor="none" className="bg-[#0f1629]/50">
             <div className="p-5 border-b border-white/5 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                   <History size={16} />
                </div>
                <h3 className="font-display font-bold">Recent Activity</h3>
             </div>
             
             <div className="p-2">
               {transfers.length > 0 ? (
                 <div className="space-y-1">
                   {transfers.slice(0, 4).map(tx => (
                     <div key={tx.id} className="flex justify-between items-center p-3 rounded-xl hover:bg-white/5 transition-colors">
                       <div>
                         <p className="text-sm font-semibold text-white">{tx.toAccountName}</p>
                         <p className="text-xs text-slate-500">{new Date(tx.timestamp).toLocaleDateString()}</p>
                       </div>
                       <div className="text-right">
                         <p className="text-sm font-bold text-white">${tx.amount.toLocaleString()}</p>
                         <p className="text-[10px] uppercase tracking-wider font-bold text-emerald-400">{tx.status}</p>
                       </div>
                     </div>
                   ))}
                 </div>
               ) : (
                 <div className="p-6 text-center text-slate-500 text-sm">
                   No recent history found.
                 </div>
               )}
             </div>
          </PremiumCard>
        </div>
      </div>
    </div>
  );
};

export default Transfer;

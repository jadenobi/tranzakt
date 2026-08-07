import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiArrowLeft, FiCheck, FiAlertCircle, FiLoader, FiTrendingUp, FiPlus, FiMinus, FiCreditCard, FiActivity, FiShield, FiDollarSign } from 'react-icons/fi';
import Confetti from 'react-confetti';
import { PremiumButton, PremiumCard, PremiumInput } from '../components';
import { toast } from 'sonner';
import api from '../utils/api';

interface InvestmentFund {
  id: string;
  name: string;
  symbol: string;
  currentPrice: number;
  performance: number;
  riskLevel: string;
  description: string;
}

interface PaymentMethod {
  id: string;
  type: 'account' | 'card';
  label: string;
  sublabel: string;
}

export default function Investments() {
  const navigate = useNavigate();
  const [step, setStep] = useState<'browse' | 'details' | 'payment' | 'review' | 'success'>('browse');
  const [funds, setFunds] = useState<InvestmentFund[]>([]);
  const [selectedFund, setSelectedFund] = useState<InvestmentFund | null>(null);
  const [shares, setShares] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setIsLoading(true);
    try {
      const [fundsRes, accountsRes, cardsRes] = await Promise.all([
        api.get('/investments/funds'),
        api.get('/accounts'),
        api.get('/cards/linked')
      ]);

      setFunds(fundsRes.data.data);
      
      const methods: PaymentMethod[] = [
        ...accountsRes.data.data.map((acc: any) => ({
          id: acc.id,
          type: 'account' as const,
          label: `${acc.accountType} Account`,
          sublabel: `Balance: $${acc.balance.toLocaleString()}`
        })),
        ...cardsRes.data.data.map((card: any) => ({
          id: card.id,
          type: 'card' as const,
          label: `${card.bankName} Card`,
          sublabel: `**** ${card.lastFourDigits}`
        }))
      ];
      setPaymentMethods(methods);
      if (methods.length > 0) setSelectedPaymentMethodId(methods[0].id);

    } catch (err) {
      toast.error('Failed to load investment data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBuy = async () => {
    if (!selectedFund || !selectedPaymentMethodId) return;
    setIsActionLoading(true);
    try {
      const selectedMethod = paymentMethods.find(m => m.id === selectedPaymentMethodId);
      const response = await api.post('/investments/buy', {
        fundId: selectedFund.id,
        quantity: shares,
        paymentMethodId: selectedPaymentMethodId,
        paymentMethodType: selectedMethod?.type
      });

      if (response.data.success) {
        setShowConfetti(true);
        setStep('success');
        toast.success(response.data.message);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Investment failed');
    } finally {
      setIsActionLoading(false);
    }
  };

  const totalCost = selectedFund ? selectedFund.currentPrice * shares : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {showConfetti && <Confetti recycle={false} numberOfPieces={200} gravity={0.1} />}

      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div>
          <h1 className="font-display text-3xl font-bold mb-2">Crypto Portfolio</h1>
          <p className="text-slate-400">Buy, sell, and hold top cryptocurrencies directly in your account.</p>
        </div>
        {step !== 'browse' && (
          <PremiumButton variant="secondary" onClick={() => setStep('browse')}>
            <FiArrowLeft /> Back to Market
          </PremiumButton>
        )}
      </div>

      <AnimatePresence mode="wait">
        {step === 'browse' && (
          <motion.div 
            key="browse" 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {isLoading ? (
               Array(6).fill(0).map((_, i) => <div key={i} className="eb-skeleton h-64 rounded-3xl" />)
            ) : (
              funds.map(fund => (
                <PremiumCard key={fund.id} className="group hover:border-blue-500/30 transition-all">
                   <div className="space-y-6">
                      <div className="flex justify-between items-start">
                         <div>
                            <p className="text-xs text-blue-400 font-black uppercase tracking-widest mb-1">{fund.symbol}</p>
                            <h3 className="text-lg font-bold text-white group-hover:text-blue-300 transition-colors">{fund.name}</h3>
                         </div>
                         <div className={`p-2 rounded-xl ${fund.performance >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                            <FiTrendingUp size={20} />
                         </div>
                      </div>

                      <div className="space-y-1">
                         <p className="text-3xl font-display font-black text-white">${fund.currentPrice.toLocaleString()}</p>
                         <p className={`text-sm font-bold ${fund.performance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                           {fund.performance >= 0 ? '+' : ''}{fund.performance}% (1Y)
                         </p>
                      </div>

                      <div className="pt-4 flex items-center justify-between">
                         <div className="px-3 py-1 bg-white/5 rounded-full text-[10px] font-bold uppercase text-slate-500">
                            {fund.riskLevel} Risk
                         </div>
                         <PremiumButton size="sm" onClick={() => { setSelectedFund(fund); setStep('details'); }}>
                            View Fund
                         </PremiumButton>
                      </div>
                   </div>
                </PremiumCard>
              ))
            )}
          </motion.div>
        )}

        {step === 'details' && selectedFund && (
          <motion.div 
            key="details" 
            initial={{ opacity: 0, scale: 0.98 }} 
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-4xl mx-auto"
          >
             <PremiumCard className="grid md:grid-cols-2 gap-12 p-8 md:p-12">
                <div className="space-y-8">
                   <div>
                      <h2 className="text-3xl font-display font-black text-white mb-2">{selectedFund.name}</h2>
                      <p className="text-slate-400 leading-relaxed text-sm">{selectedFund.description}</p>
                   </div>

                   <div className="bg-blue-600/5 border border-blue-500/10 rounded-2xl p-6 space-y-4">
                      <div className="flex justify-between">
                         <span className="text-slate-500 text-xs font-bold uppercase tracking-widest">Share Price</span>
                         <span className="text-xl font-bold text-white">${selectedFund.currentPrice}</span>
                      </div>
                      <div className="flex justify-between">
                         <span className="text-slate-500 text-xs font-bold uppercase tracking-widest">Yearly Return</span>
                         <span className="text-xl font-bold text-emerald-400">+{selectedFund.performance}%</span>
                      </div>
                   </div>
                </div>

                <div className="bg-white/3 border border-white/5 rounded-3xl p-8 space-y-8">
                   <div className="space-y-4">
                      <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Quantity</label>
                      <div className="flex items-center gap-4">
                         <button onClick={() => setShares(Math.max(1, shares - 1))} className="w-12 h-12 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-white transition-all"><FiMinus /></button>
                         <input 
                           type="number" 
                           value={shares} 
                           onChange={(e) => setShares(Math.max(1, parseInt(e.target.value) || 1))}
                           className="flex-1 bg-transparent border-b-2 border-white/10 text-center text-3xl font-display font-black text-white focus:border-blue-500 outline-none p-2"
                         />
                         <button onClick={() => setShares(shares + 1)} className="w-12 h-12 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-white transition-all"><FiPlus /></button>
                      </div>
                   </div>

                   <div className="pt-4 border-t border-white/5 flex justify-between items-end">
                      <div>
                         <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Total Investment</p>
                         <p className="text-4xl font-display font-black text-blue-400">${totalCost.toLocaleString()}</p>
                      </div>
                   </div>

                   <PremiumButton className="w-full py-4 text-lg" onClick={() => setStep('payment')}>
                      Invest Now
                   </PremiumButton>
                </div>
             </PremiumCard>
          </motion.div>
        )}

        {step === 'payment' && (
          <motion.div 
            key="payment" 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }}
            className="max-w-xl mx-auto"
          >
             <PremiumCard className="space-y-8">
                <div>
                   <h2 className="text-2xl font-bold font-display text-white">Select Payment Method</h2>
                   <p className="text-sm text-slate-500 mt-1">Choose how you'd like to fund this investment.</p>
                </div>

                <div className="space-y-3">
                   {paymentMethods.map(method => (
                     <button 
                       key={method.id}
                       onClick={() => setSelectedPaymentMethodId(method.id)}
                       className={`w-full flex items-center justify-between p-5 rounded-2xl border transition-all text-left ${selectedPaymentMethodId === method.id ? 'bg-blue-600/10 border-blue-500' : 'bg-white/3 border-white/5 hover:border-white/10'}`}
                     >
                        <div className="flex items-center gap-4">
                           <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${method.type === 'account' ? 'bg-blue-500/10 text-blue-400' : 'bg-purple-500/10 text-purple-400'}`}>
                              {method.type === 'account' ? <FiActivity /> : <FiCreditCard />}
                           </div>
                           <div>
                              <p className={`font-bold ${selectedPaymentMethodId === method.id ? 'text-white' : 'text-slate-300'}`}>{method.label}</p>
                              <p className="text-xs text-slate-500">{method.sublabel}</p>
                           </div>
                        </div>
                        {selectedPaymentMethodId === method.id && <FiCheck className="text-blue-400" size={20} />}
                     </button>
                   ))}
                </div>

                <div className="flex gap-4 pt-4">
                   <PremiumButton variant="secondary" className="flex-1" onClick={() => setStep('details')}>Back</PremiumButton>
                   <PremiumButton className="flex-1" onClick={() => setStep('review')}>Review Order</PremiumButton>
                </div>
             </PremiumCard>
          </motion.div>
        )}

        {step === 'review' && selectedFund && (
          <motion.div 
            key="review" 
            initial={{ opacity: 0, scale: 0.95 }} 
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-xl mx-auto"
          >
             <PremiumCard className="space-y-8">
                <div className="text-center">
                   <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto mb-4">
                      <FiShield size={32} />
                   </div>
                   <h2 className="text-2xl font-bold text-white">Investment Review</h2>
                   <p className="text-sm text-slate-500">Please confirm your purchase details.</p>
                </div>

                <div className="bg-white/3 border border-white/5 rounded-2xl divide-y divide-white/5 overflow-hidden">
                    <div className="p-4 flex justify-between">
                      <span className="text-xs text-slate-500 uppercase font-bold tracking-widest">Digital Asset</span>
                      <span className="text-sm font-bold text-white">{selectedFund.name}</span>
                   </div>
                   <div className="p-4 flex justify-between">
                      <span className="text-xs text-slate-500 uppercase font-bold tracking-widest">Quantity</span>
                      <span className="text-sm font-bold text-white">{shares} Units</span>
                   </div>
                   <div className="p-4 flex justify-between">
                      <span className="text-xs text-slate-500 uppercase font-bold tracking-widest">Payment Method</span>
                      <span className="text-sm font-bold text-white">{paymentMethods.find(m => m.id === selectedPaymentMethodId)?.label}</span>
                   </div>
                   <div className="p-6 flex justify-between bg-white/5">
                      <span className="text-sm text-white font-bold uppercase tracking-widest">Total Due</span>
                      <span className="text-2xl font-display font-black text-blue-400">${totalCost.toLocaleString()}</span>
                   </div>
                </div>

                <div className="space-y-4">
                   <p className="text-[10px] text-slate-600 leading-relaxed text-center italic">
                      By clicking "Execute Order", you authorize the transfer of funds and acknowledge that crypto investments carry risks including loss of principal due to market volatility.
                   </p>
                   <div className="flex gap-4">
                      <PremiumButton variant="secondary" className="flex-1" onClick={() => setStep('payment')}>Cancel</PremiumButton>
                      <PremiumButton className="flex-1" loading={isActionLoading} onClick={handleBuy}>Execute Order</PremiumButton>
                   </div>
                </div>
             </PremiumCard>
          </motion.div>
        )}

        {step === 'success' && (
          <motion.div 
            key="success" 
            initial={{ opacity: 0, scale: 0.9 }} 
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-xl mx-auto text-center space-y-8"
          >
             <PremiumCard className="py-20 space-y-6">
                <div className="w-24 h-24 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto shadow-[0_0_50px_rgba(16,185,129,0.2)]">
                   <FiCheck size={48} />
                </div>
                <div className="space-y-2">
                   <h2 className="text-3xl font-display font-black text-white">Investment Active!</h2>
                   <p className="text-slate-400">Your order has been executed and is now in your portfolio.</p>
                </div>
                <div className="flex justify-center pt-8">
                   <PremiumButton onClick={() => navigate('/dashboard')}>
                      Return to Dashboard <FiArrowLeft className="rotate-180" />
                   </PremiumButton>
                </div>
             </PremiumCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

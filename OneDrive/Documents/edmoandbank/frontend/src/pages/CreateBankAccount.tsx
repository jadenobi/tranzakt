import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { PremiumButton, PremiumCard, PremiumInput } from '../components';
import { FiCheck, FiShield, FiTrendingUp, FiCreditCard, FiActivity, FiArrowRight, FiLock } from 'react-icons/fi';

interface AccountType {
  id: string;
  name: string;
  description: string;
  minBalance: number;
  apy: number;
  monthlyFee: number;
  benefits: string[];
  icon: React.ReactNode;
  accent: 'emerald' | 'blue' | 'violet';
}

const accountTypes: AccountType[] = [
  {
    id: 'checking',
    name: 'Priority Checking',
    description: 'The foundation of your daily financial matrix.',
    minBalance: 0,
    apy: 0.01,
    monthlyFee: 0,
    benefits: ['Zero fees on institutional transfers', 'Unlimited Instant Transfer access', 'Elite Physical Debit Core'],
    icon: <FiCreditCard />,
    accent: 'emerald',
  },
  {
    id: 'savings',
    name: 'Elite Savings',
    description: 'Preserve and expand your capital at scale.',
    minBalance: 100,
    apy: 4.85,
    monthlyFee: 0,
    benefits: ['4.85% APY compounded daily', 'Unlimited liquidity withdrawals', 'Direct ledger integration'],
    icon: <FiTrendingUp />,
    accent: 'blue',
  },
  {
    id: 'money_market',
    name: 'Growth Market',
    description: 'Institutional-grade yields for premium balances.',
    minBalance: 2500,
    apy: 5.45,
    monthlyFee: 0,
    benefits: ['Bespoke high-yield curve', 'Check-writing privileges', 'Priority support tier'],
    icon: <FiActivity />,
    accent: 'violet',
  },
];

const CreateBankAccount = () => {
  const navigate = useNavigate();
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [accountName, setAccountName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!selectedType || !accountName) {
      toast.error('Requirement matrix incomplete.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success('Account Protocol Initialized.');
      navigate('/dashboard');
    }, 2000);
  };

  return (
    <div className="min-h-screen px-4 py-20 bg-brand-black noise-overlay">
      {/* Background Physics */}
      <div className="absolute inset-0 pointer-events-none opacity-10">
         <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] rounded-full bg-emerald-500/20 blur-[120px]" />
         <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full bg-blue-500/20 blur-[100px]" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-16 px-4">
           <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-[10px] font-black uppercase tracking-[0.2em] text-blue-400 mb-6 font-mono">
              <FiLock /> Secure Vault Creation
           </motion.div>
           <h1 className="font-display text-5xl md:text-6xl font-bold mb-4 tracking-tight">Expand Your <span className="text-gradient-em">Portfolio</span></h1>
           <p className="text-slate-400 max-w-xl mx-auto text-lg">Select an asset class to begin your capital deployment within EdmoandBank.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {accountTypes.map((acc, i) => (
            <motion.div
               key={acc.id}
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ delay: i * 0.1 }}
               onClick={() => setSelectedType(acc.id)}
            >
               <PremiumCard 
                 glowColor={acc.accent === 'emerald' ? 'emerald' : acc.accent === 'blue' ? 'blue' : 'violet'}
                 className={`h-full cursor-pointer transition-all duration-500 ring-2 ${selectedType === acc.id ? 'ring-emerald-500/50 bg-emerald-500/5' : 'ring-transparent opacity-70 hover:opacity-100'}`}
               >
                 <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-8 ${selectedType === acc.id ? 'bg-emerald-500 text-slate-900 shadow-[0_0_20px_rgba(16,185,129,0.4)]' : 'bg-slate-800 text-slate-400'}`}>
                   {acc.icon}
                 </div>
                 
                 <h3 className="font-display text-2xl font-bold mb-3 tracking-tight">{acc.name}</h3>
                 <p className="text-slate-500 text-sm mb-8 leading-relaxed h-12">{acc.description}</p>
                 
                 <div className="space-y-4 pt-6 border-t border-white/5">
                    <div className="flex justify-between items-end">
                       <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">Growth Rate</span>
                       <span className="text-xl font-display font-black text-white">{acc.apy}% APY</span>
                    </div>
                    <div className="space-y-3 pt-2">
                       {acc.benefits.map((b, bi) => (
                         <div key={bi} className="flex items-center gap-3 text-xs text-slate-400">
                           <FiCheck className="text-emerald-500 shrink-0" />
                           {b}
                         </div>
                       ))}
                    </div>
                 </div>
               </PremiumCard>
            </motion.div>
          ))}
        </div>

        <AnimatePresence>
          {selectedType && (
            <motion.div
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               className="max-w-md mx-auto"
            >
               <PremiumCard className="bg-[#0f1629]/80 backdrop-blur-3xl border-emerald-500/20">
                  <div className="space-y-6">
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1 mb-2 block">Vault Name</label>
                      <PremiumInput 
                        placeholder="e.g. Strategic Opportunity Reserve"
                        value={accountName}
                        onChange={(e) => setAccountName(e.target.value)}
                      />
                    </div>
                    <PremiumButton onClick={handleCreate} loading={loading} className="w-full h-14 text-lg shadow-[0_0_30px_rgba(16,185,129,0.3)]">
                      {loading ? 'Initializing...' : 'Initialize Account Protocol'} <FiArrowRight className="ml-2" />
                    </PremiumButton>
                  </div>
               </PremiumCard>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-20 grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <PremiumCard glowColor="none" className="bg-white/3 border-white/5">
             <div className="flex gap-5">
               <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0"><FiShield size={24} /></div>
               <div>
                  <h4 className="font-display font-bold text-lg mb-2">FDIC Protection</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">All capital deployments are protected up to $250,000 per institution, backed by full sovereign credit.</p>
               </div>
             </div>
          </PremiumCard>
          <PremiumCard glowColor="none" className="bg-white/3 border-white/5">
             <div className="flex gap-5">
               <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0"><FiCheck size={24} /></div>
               <div>
                  <h4 className="font-display font-bold text-lg mb-2">Zero Fee Matrix</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">Transparent liquidation and movement protocols with no hidden overhead or maintenance friction.</p>
               </div>
             </div>
          </PremiumCard>
        </div>
      </div>
    </div>
  );
};

export default CreateBankAccount;

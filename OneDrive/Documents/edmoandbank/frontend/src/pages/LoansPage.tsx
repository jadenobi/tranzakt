import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { PremiumCard, PremiumButton, PremiumInput } from '../components';
import {
  TrendingUp, Shield, Zap, ChevronRight, Check, X,
  CreditCard, Building2, Car, Home, GraduationCap,
  Plus, ArrowRight, Info, Banknote, Star
} from 'lucide-react';

/* ── Credit Score Ring ── */
const ScoreRing: React.FC<{ score: number }> = ({ score }) => {
  const pct = score === 0 ? 0 : (score - 300) / 550;
  const r = 54, circ = 2 * Math.PI * r;
  const dash = circ * pct;
  const color = score === 0 ? '#64748b' : score >= 750 ? '#10b981' : score >= 670 ? '#4f8ef7' : score >= 580 ? '#f59e0b' : '#ef4444';
  const label = score === 0 ? 'No History' : score >= 750 ? 'Excellent' : score >= 670 ? 'Good' : score >= 580 ? 'Fair' : 'Poor';
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-36 h-36">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
          {score > 0 && (
            <motion.circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="10"
              strokeLinecap="round" strokeDasharray={`${dash} ${circ}`}
              initial={{ strokeDasharray: `0 ${circ}` }}
              animate={{ strokeDasharray: `${dash} ${circ}` }}
              transition={{ duration: 1.5, ease: 'easeOut' }} />
          )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span className="text-3xl font-black text-white"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
            {score === 0 ? '---' : score}
          </motion.span>
          <span className="text-xs font-bold" style={{ color }}>{label}</span>
        </div>
      </div>
      <p className="text-xs text-slate-500 mt-2 uppercase tracking-widest">Credit Score</p>
    </div>
  );
};

const LOAN_PRODUCTS = [
  { id: 'personal', icon: Banknote, label: 'Personal Loan', rate: '6.99%', max: '$50,000', term: '12–84 mo', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
  { id: 'auto',     icon: Car,       label: 'Auto Loan',    rate: '4.49%', max: '$80,000', term: '24–72 mo', color: 'text-blue-400',    bg: 'bg-blue-500/10',    border: 'border-blue-500/20' },
  { id: 'mortgage', icon: Home,      label: 'Mortgage',     rate: '3.99%', max: '$2M',     term: '15–30 yr', color: 'text-violet-400',  bg: 'bg-violet-500/10',  border: 'border-violet-500/20' },
  { id: 'business', icon: Building2, label: 'Business Loan',rate: '7.99%', max: '$500K',   term: '6–60 mo',  color: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/20' },
  { id: 'student',  icon: GraduationCap, label: 'Student Loan', rate: '3.49%', max: '$150K', term: '10–25 yr', color: 'text-pink-400', bg: 'bg-pink-500/10',    border: 'border-pink-500/20' },
  { id: 'emergency',icon: Zap,       label: 'Emergency',    rate: '9.99%', max: '$5,000',  term: '3–24 mo',  color: 'text-rose-400',   bg: 'bg-rose-500/10',    border: 'border-rose-500/20' },
];

interface ConnectForm { routingNumber: string; accountNumber: string; bankName: string; }
interface CardForm { cardNumber: string; expiry: string; last4: string; cardType: string; }

const LoansPage: React.FC = () => {
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [showConnect, setShowConnect] = useState<'bank' | 'card' | null>(null);
  const [connectedBank, setConnectedBank] = useState(false);
  const [connectedCard, setConnectedCard] = useState(false);
  const [bankForm, setBankForm] = useState<ConnectForm>({ routingNumber: '', accountNumber: '', bankName: '' });
  const [cardForm, setCardForm] = useState<CardForm>({ cardNumber: '', expiry: '', last4: '', cardType: 'visa' });
  const [applying, setApplying] = useState(false);
  const [amount, setAmount] = useState('');
  const [term, setTerm] = useState('36');

  const connectBank = () => {
    if (!bankForm.routingNumber || !bankForm.accountNumber || !bankForm.bankName) {
      toast.error('All fields required'); return;
    }
    setConnectedBank(true);
    setShowConnect(null);
    const boost = 15;
    setScore(s => s === 0 ? 620 + boost : Math.min(850, s + boost));
    toast.success(`+${boost} pts added!`, { description: 'Bank account verified and linked.' });
  };

  const connectCard = () => {
    if (!cardForm.cardNumber || !cardForm.expiry || !cardForm.last4) {
      toast.error('All fields required'); return;
    }
    setConnectedCard(true);
    setShowConnect(null);
    const boost = 15;
    setScore(s => s === 0 ? 620 + boost : Math.min(850, s + boost));
    toast.success(`+${boost} pts added!`, { description: 'Credit card linked to your profile.' });
  };

  const handleApply = async () => {
    if (!amount) { toast.error('Enter a loan amount'); return; }
    setApplying(true);
    await new Promise(r => setTimeout(r, 1800));
    setApplying(false);
    setSelected(null);
    toast.success('Application submitted!', { description: 'We\'ll review and respond within 1 business day.' });
  };

  const product = LOAN_PRODUCTS.find(p => p.id === selected);

  return (
    <div className="max-w-5xl mx-auto pb-16 space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl font-bold mb-1">Loan Center</h1>
        <p className="text-slate-400 text-sm">Competitive rates, instant decisions, zero hidden fees.</p>
      </div>

      {/* Top Section: Score + Boost */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Score Card */}
        <PremiumCard className="flex flex-col items-center text-center py-8">
          <ScoreRing score={score} />
          <div className="mt-6 w-full">
            <div className="flex justify-between items-center text-xs text-slate-500 mb-1 px-2">
              <span>300</span><span>850</span>
            </div>
            <div className="h-1.5 rounded-full bg-gradient-to-r from-rose-500 via-amber-400 via-blue-400 to-emerald-500 mx-2" />
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-white/3 border border-white/5">
                <p className="text-xs text-slate-500 mb-0.5">Linked Accounts</p>
                <p className="font-bold text-white">{(connectedBank ? 1 : 0) + (connectedCard ? 1 : 0)}</p>
              </div>
              <div className="p-3 rounded-xl bg-white/3 border border-white/5">
                <p className="text-xs text-slate-500 mb-0.5">Score Range</p>
                <p className="font-bold text-white">
                  {score === 0 ? 'N/A' : score >= 750 ? 'Excellent' : score >= 670 ? 'Good' : score >= 580 ? 'Fair' : 'Poor'}
                </p>
              </div>
            </div>
          </div>
        </PremiumCard>

        {/* Boost Credit Score */}
        <PremiumCard>
          <div className="flex items-center gap-2 mb-1">
            <Star size={16} className="text-amber-400" />
            <h2 className="font-bold text-white">Boost Your Credit Score</h2>
          </div>
          <p className="text-xs text-slate-500 mb-5">Link accounts to earn +15 pts each and unlock better rates.</p>

          <div className="space-y-3">
            {/* Bank Account */}
            <div className={`p-4 rounded-xl border transition-all ${connectedBank ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-white/10 bg-white/3'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-500/15 flex items-center justify-center"><Building2 size={16} className="text-blue-400" /></div>
                  <div>
                    <p className="text-sm font-bold text-white">Bank Account</p>
                    <p className="text-xs text-slate-500">{connectedBank ? 'Connected ✓' : '+15 credit pts'}</p>
                  </div>
                </div>
                {connectedBank
                  ? <Check size={16} className="text-emerald-400" />
                  : <button onClick={() => setShowConnect('bank')} className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors">Connect <Plus size={12} /></button>
                }
              </div>
            </div>

            {/* Credit Card */}
            <div className={`p-4 rounded-xl border transition-all ${connectedCard ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-white/10 bg-white/3'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-violet-500/15 flex items-center justify-center"><CreditCard size={16} className="text-violet-400" /></div>
                  <div>
                    <p className="text-sm font-bold text-white">Credit Card</p>
                    <p className="text-xs text-slate-500">{connectedCard ? 'Connected ✓' : '+15 credit pts'}</p>
                  </div>
                </div>
                {connectedCard
                  ? <Check size={16} className="text-emerald-400" />
                  : <button onClick={() => setShowConnect('card')} className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors">Connect <Plus size={12} /></button>
                }
              </div>
            </div>

            <div className="flex items-start gap-2 p-3 rounded-xl bg-blue-500/5 border border-blue-500/15">
              <Info size={13} className="text-blue-400 mt-0.5 flex-shrink-0" />
              <p className="text-[11px] text-slate-400">Your account data is encrypted and used only for credit scoring. We never store full card numbers.</p>
            </div>
          </div>
        </PremiumCard>
      </div>

      {/* Connect Modal */}
      <AnimatePresence>
        {showConnect && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowConnect(null)}>
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-md bg-[#0f1629] border border-white/10 rounded-3xl p-8 shadow-2xl">

              {showConnect === 'bank' ? (
                <>
                  <h3 className="text-xl font-bold text-white mb-1">Link Bank Account</h3>
                  <p className="text-sm text-slate-400 mb-6">Enter your bank details to verify and link your account.</p>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-black uppercase text-slate-500 tracking-widest">Bank Name</label>
                      <PremiumInput value={bankForm.bankName} onChange={e => setBankForm(p => ({ ...p, bankName: e.target.value }))} placeholder="e.g. Chase, Wells Fargo" className="mt-1.5" />
                    </div>
                    <div>
                      <label className="text-xs font-black uppercase text-slate-500 tracking-widest">Routing Number</label>
                      <PremiumInput value={bankForm.routingNumber} onChange={e => setBankForm(p => ({ ...p, routingNumber: e.target.value }))} placeholder="9 digits" maxLength={9} className="mt-1.5" />
                    </div>
                    <div>
                      <label className="text-xs font-black uppercase text-slate-500 tracking-widest">Account Number</label>
                      <PremiumInput type="password" value={bankForm.accountNumber} onChange={e => setBankForm(p => ({ ...p, accountNumber: e.target.value }))} placeholder="••••••••••" className="mt-1.5" />
                    </div>
                  </div>
                  <div className="flex gap-3 mt-6">
                    <PremiumButton onClick={connectBank} className="flex-1">Link Account <Check size={15} className="ml-2" /></PremiumButton>
                    <button onClick={() => setShowConnect(null)} className="px-4 py-2 rounded-xl bg-white/5 text-slate-400 hover:bg-white/10 transition-colors"><X size={18} /></button>
                  </div>
                </>
              ) : (
                <>
                  <h3 className="text-xl font-bold text-white mb-1">Link Credit Card</h3>
                  <p className="text-sm text-slate-400 mb-6">Link your existing card to improve your credit profile.</p>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-black uppercase text-slate-500 tracking-widest">Card Type</label>
                      <select value={cardForm.cardType} onChange={e => setCardForm(p => ({ ...p, cardType: e.target.value }))}
                        className="mt-1.5 w-full bg-slate-900 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500">
                        <option value="visa">Visa</option>
                        <option value="mastercard">Mastercard</option>
                        <option value="amex">American Express</option>
                        <option value="discover">Discover</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-black uppercase text-slate-500 tracking-widest">Card Number (masked)</label>
                      <PremiumInput
                        value={cardForm.cardNumber}
                        onChange={e => setCardForm(p => ({ ...p, cardNumber: e.target.value }))}
                        placeholder="•••• •••• •••• ••••"
                        className="mt-1.5 font-mono tracking-widest"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-black uppercase text-slate-500 tracking-widest">Expiry</label>
                        <PremiumInput value={cardForm.expiry} onChange={e => setCardForm(p => ({ ...p, expiry: e.target.value }))} placeholder="MM/YY" maxLength={5} className="mt-1.5" />
                      </div>
                      <div>
                        <label className="text-xs font-black uppercase text-slate-500 tracking-widest">Last 4 Digits</label>
                        <PremiumInput value={cardForm.last4} onChange={e => setCardForm(p => ({ ...p, last4: e.target.value }))} placeholder="••••" maxLength={4} className="mt-1.5" />
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3 mt-6">
                    <PremiumButton onClick={connectCard} className="flex-1">Link Card <Check size={15} className="ml-2" /></PremiumButton>
                    <button onClick={() => setShowConnect(null)} className="px-4 py-2 rounded-xl bg-white/5 text-slate-400 hover:bg-white/10 transition-colors"><X size={18} /></button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loan Products */}
      <div>
        <h2 className="font-display text-2xl font-bold mb-2">Choose Your Loan</h2>
        <p className="text-slate-400 text-sm mb-6">Rates based on your current credit profile. Higher score = lower rate.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {LOAN_PRODUCTS.map(loan => {
            const Icon = loan.icon;
            return (
              <motion.button key={loan.id} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={() => setSelected(loan.id)}
                className={`text-left p-5 rounded-2xl border transition-all ${
                  selected === loan.id
                    ? `${loan.bg} ${loan.border} shadow-lg`
                    : 'bg-white/3 border-white/8 hover:bg-white/6'
                }`}>
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-11 h-11 rounded-xl ${loan.bg} border ${loan.border} flex items-center justify-center`}>
                    <Icon size={20} className={loan.color} />
                  </div>
                  {selected === loan.id && <Check size={16} className="text-emerald-400" />}
                </div>
                <h3 className="font-bold text-white mb-1">{loan.label}</h3>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">APR from</span>
                    <span className={`font-bold ${loan.color}`}>{loan.rate}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Up to</span>
                    <span className="font-bold text-white">{loan.max}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Term</span>
                    <span className="text-slate-300">{loan.term}</span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Application Panel */}
      <AnimatePresence>
        {selected && product && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}>
            <PremiumCard className="border-emerald-500/20">
              <div className="flex items-center gap-3 mb-6">
                <div className={`w-10 h-10 rounded-xl ${product.bg} border ${product.border} flex items-center justify-center`}>
                  <product.icon size={18} className={product.color} />
                </div>
                <div>
                  <h3 className="font-bold text-white">{product.label} Application</h3>
                  <p className="text-xs text-slate-400">APR from {product.rate} · Up to {product.max}</p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="text-xs font-black uppercase text-slate-500 tracking-widest">Loan Amount ($)</label>
                  <PremiumInput type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="e.g. 15000" className="mt-1.5" />
                </div>
                <div>
                  <label className="text-xs font-black uppercase text-slate-500 tracking-widest">Term (months)</label>
                  <select value={term} onChange={e => setTerm(e.target.value)}
                    className="mt-1.5 w-full bg-slate-900 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500">
                    {['12','24','36','48','60','84'].map(t => <option key={t} value={t}>{t} months</option>)}
                  </select>
                </div>
              </div>

              {amount && (
                <div className="mb-6 p-4 rounded-xl bg-white/3 border border-white/5 grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Monthly Payment</p>
                    <p className="font-bold text-white">${(Number(amount) / Number(term) * 1.07).toFixed(0)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Total Interest</p>
                    <p className="font-bold text-amber-400">${(Number(amount) * 0.07).toFixed(0)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Total Repaid</p>
                    <p className="font-bold text-white">${(Number(amount) * 1.07).toFixed(0)}</p>
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <PremiumButton onClick={handleApply} loading={applying} className="flex-1">
                  Submit Application <ArrowRight size={16} className="ml-2" />
                </PremiumButton>
                <button onClick={() => setSelected(null)} className="px-4 py-2 rounded-xl bg-white/5 text-slate-400 hover:bg-white/10 transition-colors"><X size={18} /></button>
              </div>
            </PremiumCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LoansPage;

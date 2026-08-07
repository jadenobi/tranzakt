import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiLock, FiUnlock, FiTrash2, FiEye, FiEyeOff, FiCopy, FiAlertCircle, FiCheck, FiArrowLeft, FiCreditCard, FiActivity, FiShield } from 'react-icons/fi';
import { PremiumButton, PremiumCard, PremiumInput } from '../components';
import { toast } from 'sonner';
import api from '../utils/api';

interface BankCard {
  id: string;
  productId: string;
  productName: string;
  status: 'approved' | 'pending' | 'rejected';
  cardNumber?: string;
  creditLimit: number;
  availableCredit: number;
  annualFee: number;
  expiryMonth?: number;
  expiryYear?: number;
}

interface LinkedCard {
  id: string;
  bankName: string;
  lastFourDigits: string;
  cardType: string;
  cardholderName: string;
}

interface CardProduct {
  productId: string;
  productName: string;
  description: string;
  issuanceFee: number;
  annualFee: number;
  monthlyFee: number;
  features: string[];
}

export default function Cards() {
  const [step, setStep] = useState<'list' | 'products' | 'apply' | 'link'>('list');
  const [bankCards, setBankCards] = useState<BankCard[]>([]);
  const [linkedCards, setLinkedCards] = useState<LinkedCard[]>([]);
  const [products, setProducts] = useState<CardProduct[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<CardProduct | null>(null);
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setIsLoading(true);
    try {
      const [bankRes, linkedRes, productsRes, accountsRes] = await Promise.all([
        api.get('/cards/bank'),
        api.get('/cards/linked'),
        api.get('/cards/bank/products'),
        api.get('/accounts')
      ]);
      setBankCards(bankRes.data.data);
      setLinkedCards(linkedRes.data.data);
      setProducts(productsRes.data.data);
      setAccounts(accountsRes.data.data);
      if (accountsRes.data.data.length > 0) {
        setSelectedAccountId(accountsRes.data.data[0].id);
      }
    } catch (err) {
      toast.error('Failed to load card data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = async () => {
    if (!selectedProduct || !selectedAccountId) return;
    setIsActionLoading(true);
    try {
      const response = await api.post('/cards/bank/apply', {
        productId: selectedProduct.productId,
        accountId: selectedAccountId
      });
      if (response.data.success) {
        toast.success(response.data.message);
        setStep('list');
        fetchInitialData();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Application failed');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleDeleteLinkedCard = async (cardId: string) => {
    if (!window.confirm('Are you sure you want to unlink this card?')) return;
    try {
      await api.delete(`/cards/linked/${cardId}`);
      toast.success('Card unlinked');
      fetchInitialData();
    } catch (err) {
      toast.error('Failed to unlink card');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div>
          <h1 className="font-display text-3xl font-bold mb-2">Card Management</h1>
          <p className="text-slate-400">Manage your EdmoandBank cards and linked external accounts.</p>
        </div>
        {step === 'list' && (
          <div className="flex gap-3">
             <PremiumButton variant="secondary" onClick={() => setStep('link')}>
               <FiPlus /> Link Card
             </PremiumButton>
             <PremiumButton onClick={() => setStep('products')}>
               <FiPlus /> New Card
             </PremiumButton>
          </div>
        )}
        {step !== 'list' && (
          <PremiumButton variant="secondary" onClick={() => setStep('list')}>
            <FiArrowLeft /> Back to Cards
          </PremiumButton>
        )}
      </div>

      <AnimatePresence mode="wait">
        {step === 'list' && (
          <motion.div 
            key="list"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-12"
          >
            {/* EdmoandBank Cards */}
            <section className="space-y-6">
               <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
                     <FiCreditCard size={20} />
                  </div>
                  <h2 className="text-xl font-bold font-display">My Edmoand Cards</h2>
               </div>

               {bankCards.length > 0 ? (
                 <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {bankCards.map(card => (
                      <PremiumCard key={card.id} className="relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4">
                           <div className={`px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${card.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-orange-500/10 text-orange-400'}`}>
                              {card.status}
                           </div>
                        </div>
                        <div className="space-y-6 mt-4">
                           <div>
                              <p className="text-xs text-slate-500 uppercase font-black tracking-widest mb-1">{card.productName}</p>
                              <p className="font-mono text-lg text-white tracking-widest">{card.cardNumber ? `**** **** **** ${card.cardNumber.slice(-4)}` : 'Processing...'}</p>
                           </div>
                           <div className="flex justify-between items-end">
                              <div>
                                 <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Credit Limit</p>
                                 <p className="font-bold text-white">${card.creditLimit.toLocaleString()}</p>
                              </div>
                              <div className="text-right">
                                 <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Available</p>
                                 <p className="font-bold text-emerald-400">${card.availableCredit.toLocaleString()}</p>
                              </div>
                           </div>
                        </div>
                      </PremiumCard>
                    ))}
                 </div>
               ) : (
                 <PremiumCard className="py-12 text-center text-slate-500 border-dashed bg-transparent">
                    <p>No active EdmoandBank cards. Apply for one to build credit and earn rewards.</p>
                 </PremiumCard>
               )}
            </section>

            {/* Linked Cards */}
            <section className="space-y-6">
               <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
                        <FiActivity size={20} />
                     </div>
                     <h2 className="text-xl font-bold font-display">Linked External Cards</h2>
                  </div>
               </div>

               <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {linkedCards.map(card => (
                    <PremiumCard key={card.id} className="bg-slate-900/40 border-slate-800">
                       <div className="flex justify-between items-start">
                          <div className="space-y-4">
                             <div className="flex items-center gap-2">
                                <div className="p-2 bg-white/5 rounded-lg text-xs font-bold uppercase">{card.cardType}</div>
                                <span className="text-sm font-bold text-white">{card.bankName}</span>
                             </div>
                             <p className="font-mono text-lg text-slate-300">**** **** **** {card.lastFourDigits}</p>
                             <p className="text-xs text-slate-500 uppercase font-bold tracking-widest">{card.cardholderName}</p>
                          </div>
                          <button 
                            onClick={() => handleDeleteLinkedCard(card.id)}
                            className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all"
                          >
                            <FiTrash2 size={16} />
                          </button>
                       </div>
                    </PremiumCard>
                  ))}
                  <button 
                    onClick={() => setStep('link')}
                    className="border-2 border-dashed border-slate-800 rounded-[2rem] p-8 flex flex-col items-center justify-center gap-3 text-slate-500 hover:border-slate-700 hover:text-slate-400 transition-all"
                  >
                    <FiPlus size={24} />
                    <span className="font-bold">Link Another Bank Card</span>
                  </button>
               </div>
            </section>
          </motion.div>
        )}

        {step === 'products' && (
          <motion.div 
            key="products"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="grid md:grid-cols-2 gap-8"
          >
             {products.map(product => (
               <PremiumCard key={product.productId} className="flex flex-col h-full bg-[#0f1629] overflow-hidden group">
                  <div className="p-8 space-y-6 flex-grow">
                     <div className="flex justify-between items-start">
                        <div>
                           <h3 className="text-2xl font-bold text-white mb-1 group-hover:text-blue-400 transition-colors uppercase italic">{product.productName}</h3>
                           <p className="text-sm text-slate-400">{product.description}</p>
                        </div>
                        <div className="text-right">
                           <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Issuance Fee</p>
                           <p className="text-2xl font-display font-black text-white">${product.issuanceFee}</p>
                        </div>
                     </div>

                     <div className="space-y-3">
                        {product.features.map((f, i) => (
                          <div key={i} className="flex items-center gap-3 text-sm text-slate-300">
                             <FiCheck className="text-emerald-400 shrink-0" />
                             <span>{f}</span>
                          </div>
                        ))}
                     </div>

                     <div className="grid grid-cols-2 gap-4 py-4 border-y border-white/5">
                        <div>
                           <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Monthly Fee</p>
                           <p className="font-bold text-white">${product.monthlyFee}</p>
                        </div>
                        <div>
                           <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Annual Fee</p>
                           <p className="font-bold text-white">${product.annualFee}</p>
                        </div>
                     </div>
                  </div>
                  <div className="p-6 bg-white/3 border-t border-white/5">
                     <PremiumButton 
                        className="w-full" 
                        onClick={() => { setSelectedProduct(product); setStep('apply'); }}
                     >
                        Choose Plan <FiPlus />
                     </PremiumButton>
                  </div>
               </PremiumCard>
             ))}
          </motion.div>
        )}

        {step === 'apply' && selectedProduct && (
          <motion.div 
            key="apply"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-xl mx-auto w-full"
          >
             <PremiumCard className="space-y-8">
               <div className="text-center">
                  <div className="w-16 h-16 rounded-3xl bg-blue-500/10 text-blue-400 flex items-center justify-center mx-auto mb-4">
                     <FiShield size={32} />
                  </div>
                  <h2 className="text-2xl font-bold text-white">Review & Apply</h2>
                  <p className="text-sm text-slate-400">Application for {selectedProduct.productName}</p>
               </div>

               <div className="bg-white/3 border border-white/5 rounded-2xl p-6 space-y-4">
                  <div className="flex justify-between items-center text-sm">
                     <span className="text-slate-500">Plan</span>
                     <span className="font-bold text-white uppercase italic">{selectedProduct.productName}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                     <span className="text-slate-500">Issuance Fee (Today)</span>
                     <span className="font-black text-rose-400">-${selectedProduct.issuanceFee}.00</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                     <span className="text-slate-500">Monthly Maintenance</span>
                     <span className="font-bold text-white">${selectedProduct.monthlyFee}/mo</span>
                  </div>
               </div>

               <div className="space-y-4">
                  <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Funding Account</label>
                  <select 
                    value={selectedAccountId}
                    onChange={(e) => setSelectedAccountId(e.target.value)}
                    className="w-full eb-input bg-white/5"
                  >
                    {accounts.map(acc => (
                      <option key={acc.id} value={acc.id}>
                        {acc.accountType} — ${acc.balance.toLocaleString()}
                      </option>
                    ))}
                  </select>
                  <p className="text-[10px] text-slate-600 leading-relaxed italic">
                    By clicking "Confirm Application", you authorize EdmoandBank to deduct the non-refundable issuance fee from your selected account and agree to the cardholder terms.
                  </p>
               </div>

               <div className="flex gap-4">
                  <PremiumButton variant="secondary" className="flex-1" onClick={() => setStep('products')}>
                    Cancel
                  </PremiumButton>
                  <PremiumButton className="flex-1" loading={isActionLoading} onClick={handleApply}>
                    Confirm Application
                  </PremiumButton>
               </div>
             </PremiumCard>
          </motion.div>
        )}

        {step === 'link' && (
          <motion.div 
            key="link"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-xl mx-auto w-full"
          >
             <PremiumCard className="space-y-6">
                <h2 className="text-2xl font-bold font-display">Link External Card</h2>
                <form onSubmit={async (e) => {
                  e.preventDefault();
                  setIsActionLoading(true);
                  const target = e.target as HTMLFormElement;
                  const data = {
                    cardNumber: (target.elements.namedItem('cardNumber') as HTMLInputElement).value,
                    cardholderName: (target.elements.namedItem('name') as HTMLInputElement).value,
                    expiryMonth: parseInt((target.elements.namedItem('expiry') as HTMLInputElement).value.split('/')[0]),
                    expiryYear: 2000 + parseInt((target.elements.namedItem('expiry') as HTMLInputElement).value.split('/')[1]),
                    cvv: (target.elements.namedItem('cvv') as HTMLInputElement).value,
                    bankName: (target.elements.namedItem('bank') as HTMLInputElement).value,
                    cardType: 'visa'
                  };

                  try {
                    await api.post('/cards/linked', data);
                    toast.success('Card linked successfully!');
                    setStep('list');
                    fetchInitialData();
                  } catch (err) {
                    toast.error('Failed to link card');
                  } finally {
                    setIsActionLoading(false);
                  }
                }} className="space-y-4">
                   <PremiumInput name="name" label="Cardholder Name" placeholder="JOHN DOE" required />
                   <PremiumInput name="cardNumber" label="Card Number" placeholder="**** **** **** ****" required />
                   <div className="grid grid-cols-2 gap-4">
                      <PremiumInput name="expiry" label="Expiry (MM/YY)" placeholder="MM/YY" required />
                      <PremiumInput name="cvv" label="CVV" placeholder="***" type="password" required />
                   </div>
                   <PremiumInput name="bank" label="Issuing Bank" placeholder="e.g. Chase" required />
                   
                   <div className="pt-4 flex gap-3">
                      <PremiumButton variant="secondary" className="flex-1" onClick={() => setStep('list')}>
                        Cancel
                      </PremiumButton>
                      <PremiumButton type="submit" className="flex-1" loading={isActionLoading}>
                        Save Card
                      </PremiumButton>
                   </div>
                </form>
             </PremiumCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

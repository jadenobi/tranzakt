import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CreditCard, Send, Search, Plus, Clock, 
  CheckCircle2, AlertCircle, Calendar, ChevronRight, 
  DollarSign, Loader2, ArrowRight, History, MoreVertical,
  Banknote, Smartphone, Globe, Shield, RefreshCw
} from 'lucide-react';
import { PremiumButton, PremiumCard, PremiumInput } from '../components';
import { toast } from 'sonner';
import api from '../utils/api';

interface Bill {
  id: string;
  billerName: string;
  billNumber: string;
  amount: number;
  dueDate: string;
  category: string;
  status: 'PENDING' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  description?: string;
}

interface Payee {
  id: string;
  name: string;
  accountNumber: string;
  category: string;
  nickname?: string;
}

export const BillPay = () => {
  const [bills, setBills] = useState<Bill[]>([]);
  const [payees, setPayees] = useState<Payee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPaying, setIsPaying] = useState<string | null>(null);
  const [isAddingPayee, setIsAddingPayee] = useState(false);
  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');

  const [accounts, setAccounts] = useState<any[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [billsRes, accRes] = await Promise.all([
        api.get('/bills'),
        api.get('/accounts')
      ]);
      
      setBills(billsRes.data.data.bills);
      setAccounts(accRes.data.data);
      if (accRes.data.data.length > 0) {
        setSelectedAccountId(accRes.data.data[0].id);
      }
      
      // Mock payees from bills for now since we don't have a separate payee endpoint yet
      const uniquePayees = Array.from(new Set(billsRes.data.data.bills.map((b: Bill) => b.billerName)))
        .map((name, index) => ({
          id: `p-${index}`,
          name: name as string,
          accountNumber: '****' + Math.floor(1000 + Math.random() * 9000),
          category: 'Service'
        }));
      setPayees(uniquePayees);
      
    } catch (err) {
      toast.error('Failed to load bill data');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePayBill = async (billId: string) => {
    setIsPaying(billId);
    try {
      const response = await api.post(`/bills/${billId}/pay`, { accountId: selectedAccountId });
      if (response.data.success) {
        toast.success('Bill paid successfully!');
        fetchData();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to pay bill');
    } finally {
      setIsPaying(null);
    }
  };

  const handleAddBill = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = e.target as HTMLFormElement;
    const amount = (target.elements.namedItem('amount') as HTMLInputElement).value;
    const billerName = (target.elements.namedItem('billerName') as HTMLInputElement).value;
    const billNumber = (target.elements.namedItem('billNumber') as HTMLInputElement).value;
    const dueDate = (target.elements.namedItem('dueDate') as HTMLInputElement).value;
    const category = (target.elements.namedItem('category') as HTMLSelectElement).value;

    try {
      const response = await api.post('/bills', {
        accountId: selectedAccountId,
        billerName,
        billNumber,
        category,
        amount: parseFloat(amount),
        dueDate,
      });

      if (response.data.success) {
        toast.success('Bill added successfully');
        setIsAddingPayee(false);
        fetchData();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to add bill');
    }
  };

  const pendingBills = bills.filter(b => b.status === 'PENDING' || b.status === 'OVERDUE');
  const pastBills = bills.filter(b => b.status === 'PAID');

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div>
          <h1 className="font-display text-3xl font-bold mb-2">Bill Pay</h1>
          <p className="text-slate-400">Manage your recurring expenses and one-time payments securely.</p>
        </div>
        <div className="flex gap-3">
          <PremiumButton variant="secondary" onClick={() => fetchData()}>
            <RefreshCw size={18} className={isLoading ? 'animate-spin' : ''} />
          </PremiumButton>
          <PremiumButton onClick={() => setIsAddingPayee(true)}>
            <Plus size={18} /> Add New Bill
          </PremiumButton>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-8 space-y-6">
          {/* Tabs */}
          <div className="flex gap-1 p-1 bg-white/5 rounded-2xl w-fit">
            <button 
              onClick={() => setActiveTab('pending')}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'pending' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:text-white'}`}
            >
              Pending Bills ({pendingBills.length})
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'history' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:text-white'}`}
            >
              Payment History
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-500 gap-4">
                  <Loader2 size={40} className="animate-spin text-blue-500" />
                  <p className="font-medium">Loading your bills...</p>
                </div>
              ) : (activeTab === 'pending' ? pendingBills : pastBills).length > 0 ? (
                <div className="grid gap-4">
                  {(activeTab === 'pending' ? pendingBills : pastBills).map((bill) => (
                    <PremiumCard key={bill.id} className="group hover:border-blue-500/30 transition-all p-5">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${bill.status === 'OVERDUE' ? 'bg-rose-500/10 text-rose-500' : 'bg-blue-500/10 text-blue-400'}`}>
                            {bill.category === 'Housing' ? <Banknote size={24} /> : 
                             bill.category === 'Phone' ? <Smartphone size={24} /> : 
                             bill.category === 'Internet' ? <Globe size={24} /> : <CreditCard size={24} />}
                          </div>
                          <div>
                            <h3 className="font-bold text-white group-hover:text-blue-400 transition-colors">{bill.billerName}</h3>
                            <p className="text-xs text-slate-500 font-mono tracking-tight">{bill.billNumber || 'No record ID'}</p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-8">
                          <div className="text-right">
                            <p className="text-xs text-slate-500 uppercase tracking-widest font-black mb-1">Due Date</p>
                            <p className={`text-sm font-bold ${bill.status === 'OVERDUE' ? 'text-rose-400' : 'text-slate-300'}`}>
                              {new Date(bill.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                            </p>
                          </div>
                          <div className="text-right min-w-[100px]">
                            <p className="text-xs text-slate-500 uppercase tracking-widest font-black mb-1">Amount</p>
                            <p className="text-xl font-display font-black text-white">${bill.amount.toLocaleString()}</p>
                          </div>
                          
                          {bill.status !== 'PAID' && (
                            <PremiumButton 
                              size="sm"
                              className="px-6"
                              loading={isPaying === bill.id}
                              onClick={() => handlePayBill(bill.id)}
                            >
                              Pay Now
                            </PremiumButton>
                          )}
                          {bill.status === 'PAID' && (
                            <div className="flex items-center gap-2 text-emerald-400 bg-emerald-500/10 px-4 py-2 rounded-xl text-sm font-bold">
                              <CheckCircle2 size={16} /> Paid
                            </div>
                          )}
                        </div>
                      </div>
                    </PremiumCard>
                  ))}
                </div>
              ) : (
                <PremiumCard className="py-20 text-center">
                  <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4 text-slate-600">
                    <History size={32} />
                  </div>
                  <h3 className="text-xl font-bold mb-2">No bills found</h3>
                  <p className="text-slate-500 max-w-xs mx-auto">
                    {activeTab === 'pending' ? "You're all caught up! No pending bills to pay right now." : "You haven't made any payments yet."}
                  </p>
                </PremiumCard>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          {/* Quick Pay Accounts */}
          <PremiumCard className="bg-blue-600/5 border-blue-500/20">
            <h3 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
              <Shield size={18} className="text-blue-400" /> Payment Account
            </h3>
            <div className="space-y-4">
              <p className="text-xs text-slate-400 font-medium leading-relaxed">
                Select the account you want to use for paying your bills. Ensure you have sufficient balance.
              </p>
              <select 
                value={selectedAccountId}
                onChange={(e) => setSelectedAccountId(e.target.value)}
                className="w-full eb-input bg-blue-500/10 border-blue-500/20 text-sm"
              >
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.id}>
                    {acc.accountType} — ${acc.balance.toLocaleString()}
                  </option>
                ))}
              </select>
            </div>
          </PremiumCard>

          {/* Tips */}
          <PremiumCard noPadding className="overflow-hidden border-indigo-500/20">
            <div className="bg-indigo-500/10 p-5">
              <h3 className="font-bold text-indigo-400 flex items-center gap-2">
                <AlertCircle size={18} /> Pro Tip
              </h3>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm text-slate-300 leading-relaxed">
                Set up <strong>Auto-Pay</strong> for bills with fixed monthly amounts to never miss a due date again.
              </p>
              <button className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors">
                Configure Auto-Pay <ChevronRight size={14} />
              </button>
            </div>
          </PremiumCard>
        </div>
      </div>

      {/* Add Bill Modal */}
      <AnimatePresence>
        {isAddingPayee && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
              onClick={() => setIsAddingPayee(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-xl"
            >
              <PremiumCard className="shadow-2xl shadow-blue-500/10">
                <h2 className="font-display text-2xl font-bold mb-6">Add New Bill</h2>
                <form onSubmit={handleAddBill} className="space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Biller Name</label>
                      <PremiumInput name="billerName" placeholder="e.g. Netflix" required />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Account Number</label>
                      <PremiumInput name="billNumber" placeholder="Acc # or ID" required />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Category</label>
                    <select name="category" className="eb-input w-full">
                      <option>Utilities</option>
                      <option>Housing</option>
                      <option>Insurance</option>
                      <option>Entertainment</option>
                      <option>Communication</option>
                      <option>Education</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Amount</label>
                      <PremiumInput name="amount" type="number" step="0.01" icon={<DollarSign size={16}/>} placeholder="0.00" required />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Due Date</label>
                      <PremiumInput name="dueDate" type="date" required />
                    </div>
                  </div>

                  <div className="pt-4 flex gap-3">
                    <PremiumButton type="button" variant="secondary" onClick={() => setIsAddingPayee(false)} className="flex-1">
                      Cancel
                    </PremiumButton>
                    <PremiumButton type="submit" className="flex-1">
                      Add Bill
                    </PremiumButton>
                  </div>
                </form>
              </PremiumCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BillPay;

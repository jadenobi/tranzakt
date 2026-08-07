import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiArrowLeft, FiPlus, FiAlertCircle, FiCheck, FiTarget, FiTrendingUp } from 'react-icons/fi';
import Confetti from 'react-confetti';
import { PremiumButton, PremiumCard, PremiumInput } from '../components';

interface Goal {
  id: string;
  name: string;
  emoji: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  category: string;
  monthlyDeposit: number;
}

interface GoalState {
  step: 'list' | 'create' | 'details';
  newGoal?: {
    name: string;
    emoji: string;
    targetAmount: string;
    deadline: string;
    monthlyDeposit: string;
  };
  selectedGoalId?: string;
  error?: string;
}

const GOAL_EMOJIS = ['🎯', '✈️', '🏠', '💻', '🎓', '🎸', '🚗', '💍', '🌍', '📚', '⛷️', '🎬'];

export default function SavingsGoals() {
  const navigate = useNavigate();
  const [state, setState] = useState<GoalState>({
    step: 'list',
    newGoal: {
      name: '',
      emoji: '🎯',
      targetAmount: '',
      deadline: '',
      monthlyDeposit: ''
    }
  });
  const [showConfetti, setShowConfetti] = useState(false);

  const [goals, setGoals] = useState<Goal[]>([]);

  const selectedGoal = goals.find(g => g.id === state.selectedGoalId);

  const calculateProgress = (goal: Goal) => {
    return Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
  };

  const calculateMonthsRemaining = (deadline: string) => {
    const end = new Date(deadline);
    const now = new Date(); // Use relative date if needed, keeping simple here
    const months = (end.getFullYear() - now.getFullYear()) * 12 + (end.getMonth() - now.getMonth());
    return Math.max(months, 0);
  };

  const handleCreateGoal = () => {
    if (!state.newGoal?.name.trim()) {
      setState(s => ({ ...s, error: 'Please enter a goal name.' }));
      return;
    }
    if (!state.newGoal?.targetAmount || parseFloat(state.newGoal.targetAmount) <= 0) {
      setState(s => ({ ...s, error: 'Please enter a valid target amount.' }));
      return;
    }
    if (!state.newGoal?.deadline) {
      setState(s => ({ ...s, error: 'Please select a deadline.' }));
      return;
    }
    if (!state.newGoal?.monthlyDeposit || parseFloat(state.newGoal.monthlyDeposit) <= 0) {
      setState(s => ({ ...s, error: 'Please enter a valid monthly deposit.' }));
      return;
    }

    const newGoal: Goal = {
      id: Date.now().toString(),
      name: state.newGoal.name,
      emoji: state.newGoal.emoji,
      targetAmount: parseFloat(state.newGoal.targetAmount),
      currentAmount: 0,
      deadline: state.newGoal.deadline,
      category: 'Custom',
      monthlyDeposit: parseFloat(state.newGoal.monthlyDeposit)
    };

    setGoals([...goals, newGoal]);
    setState({
      step: 'list',
      newGoal: {
        name: '',
        emoji: '🎯',
        targetAmount: '',
        deadline: '',
        monthlyDeposit: ''
      }
    });
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 4000);
  };

  const getTotalSavings = () => goals.reduce((sum, g) => sum + g.currentAmount, 0);
  const getTotalTargets = () => goals.reduce((sum, g) => sum + g.targetAmount, 0);

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12 relative">
      {showConfetti && <Confetti recycle={false} numberOfPieces={200} gravity={0.2} colors={['#00e5a0', '#4f8ef7', '#8b5cf6', '#f5c842']} />}

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-4">
        <div>
          <h1 className="font-display text-3xl font-bold mb-2">Savings Goals</h1>
          <p className="text-slate-400 text-sm">Visualize your ambitions and automate your wealth building.</p>
        </div>

        {state.step === 'list' && (
           <PremiumButton onClick={() => setState(s => ({ ...s, step: 'create', newGoal: { name: '', emoji: '🎯', targetAmount: '', deadline: '', monthlyDeposit: '' } }))}>
              <FiPlus /> New Goal
           </PremiumButton>
        )}
      </div>

      <AnimatePresence mode="wait">
        {state.step === 'list' && (
          <motion.div
             key="list"
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             exit={{ opacity: 0, y: -20 }}
             transition={{ duration: 0.3 }}
          >
            {/* Top Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
               <PremiumCard glowColor="none" className="bg-[#0f1629]/50">
                  <p className="text-xs font-black uppercase text-slate-500 tracking-widest mb-2">Total Accumulated</p>
                  <p className="font-display text-4xl font-black text-emerald-400">${getTotalSavings().toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
               </PremiumCard>
               <PremiumCard glowColor="none" className="bg-[#0f1629]/50">
                  <p className="text-xs font-black uppercase text-slate-500 tracking-widest mb-2">Active Targets</p>
                  <p className="font-display text-4xl font-black text-white">{goals.length}</p>
               </PremiumCard>
               <PremiumCard glowColor="none" className="bg-[#0f1629]/50">
                  <p className="text-xs font-black uppercase text-slate-500 tracking-widest mb-2">Portfolio Goal</p>
                  <p className="font-display text-4xl font-black text-blue-400">${getTotalTargets().toLocaleString('en-US', { minimumFractionDigits: 0 })}</p>
               </PremiumCard>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               {goals.map((goal) => {
                 const progress = calculateProgress(goal);
                 const isComplete = progress >= 100;

                 return (
                   <button
                     key={goal.id}
                     onClick={() => setState(s => ({ ...s, step: 'details', selectedGoalId: goal.id }))}
                     className="text-left focus:outline-none w-full"
                   >
                     <PremiumCard glowColor={isComplete ? 'emerald' : 'blue'} className="h-full flex flex-col justify-between group">
                       <div>
                         <div className="flex justify-between items-start mb-6">
                            <div>
                               <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">
                                 {goal.emoji}
                               </div>
                               <h3 className="font-display text-xl font-bold text-white mb-1 group-hover:text-emerald-400 transition-colors">{goal.name}</h3>
                            </div>
                            <div className={`px-2 py-1 rounded-md text-[10px] font-black tracking-widest uppercase ${isComplete ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'}`}>
                              {progress.toFixed(0)}%
                            </div>
                         </div>

                         <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden border border-white/5 mb-6">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${progress}%` }}
                              transition={{ duration: 1 }}
                              className={`h-full ${isComplete ? 'bg-gradient-to-r from-emerald-500 to-emerald-400' : 'bg-gradient-to-r from-blue-600 to-blue-400'}`}
                            />
                         </div>
                       </div>

                       <div className="space-y-4">
                          <div>
                             <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-1">Current Progress</p>
                             <p className="text-xl font-bold text-white">
                               ${goal.currentAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })} <span className="text-sm font-normal text-slate-500">/ ${goal.targetAmount.toLocaleString()}</span>
                             </p>
                          </div>
                          <div className="flex justify-between pt-4 border-t border-white/10">
                             <div>
                                <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-1">Time Left</p>
                                <p className="text-sm font-semibold text-white">{isComplete ? 'Finished' : `${calculateMonthsRemaining(goal.deadline)} mos`}</p>
                             </div>
                             <div className="text-right">
                                <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-1">Auto-Save</p>
                                <p className="text-sm font-semibold text-emerald-400">${goal.monthlyDeposit}/mo</p>
                             </div>
                          </div>
                       </div>
                     </PremiumCard>
                   </button>
                 );
               })}

               {goals.length === 0 && (
                 <PremiumCard className="col-span-1 md:col-span-2 lg:col-span-3 text-center py-20 border-dashed border-2">
                   <FiTarget className="mx-auto text-5xl text-slate-600 mb-4" />
                   <h3 className="font-display font-bold text-xl mb-2">No Active Goals</h3>
                   <p className="text-slate-400 mb-6">Start planning your future by creating your first savings target.</p>
                   <PremiumButton onClick={() => setState(s => ({ ...s, step: 'create' }))} className="mx-auto">
                     Launch Ambition
                   </PremiumButton>
                 </PremiumCard>
               )}
            </div>
          </motion.div>
        )}

        {state.step === 'create' && (
          <motion.div
             key="create"
             initial={{ opacity: 0, x: 20 }}
             animate={{ opacity: 1, x: 0 }}
             exit={{ opacity: 0, x: 20 }}
             transition={{ duration: 0.3 }}
             className="max-w-2xl mx-auto"
          >
             <PremiumCard className="space-y-8">
                <div className="flex items-center gap-4 pb-4 border-b border-white/5">
                   <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
                     <FiTarget size={20} />
                   </div>
                   <div>
                     <h2 className="font-display font-bold text-xl">Establish Target</h2>
                     <p className="text-xs text-slate-400">Configure parameters for your new financial milestone.</p>
                   </div>
                </div>

                {state.error && (
                  <div className="flex items-center gap-2 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-2xl text-sm mb-6">
                    <FiAlertCircle size={16} />
                    <p>{state.error}</p>
                  </div>
                )}

                <div className="space-y-3">
                   <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Select Icon</label>
                   <div className="grid grid-cols-6 gap-3">
                     {GOAL_EMOJIS.map((emoji) => (
                       <button
                         key={emoji}
                         onClick={() => setState(s => ({ ...s, newGoal: { ...s.newGoal!, emoji } }))}
                         className={`w-full aspect-square text-2xl rounded-2xl transition-all ${
                           state.newGoal?.emoji === emoji ? 'bg-white/10 border-2 border-emerald-500 scale-110' : 'bg-white/3 border border-white/5 hover:bg-white/10'
                         }`}
                       >
                         {emoji}
                       </button>
                     ))}
                   </div>
                </div>

                <div className="space-y-3">
                   <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Goal Designation</label>
                   <PremiumInput
                     type="text"
                     placeholder="e.g. Model 3 Downpayment"
                     value={state.newGoal?.name || ''}
                     onChange={(e) => setState(s => ({ ...s, newGoal: { ...s.newGoal!, name: e.target.value }, error: undefined }))}
                   />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                   <div className="space-y-3">
                      <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Target Capital</label>
                      <PremiumInput
                        type="number"
                        placeholder="0.00"
                        min="1"
                        icon={<span className="text-slate-400 font-bold">$</span>}
                        value={state.newGoal?.targetAmount || ''}
                        onChange={(e) => setState(s => ({ ...s, newGoal: { ...s.newGoal!, targetAmount: e.target.value }, error: undefined }))}
                      />
                   </div>
                   <div className="space-y-3">
                      <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Target Date</label>
                      <input
                        type="date"
                        value={state.newGoal?.deadline || ''}
                        onChange={(e) => setState(s => ({ ...s, newGoal: { ...s.newGoal!, deadline: e.target.value }, error: undefined }))}
                        className="w-full eb-input block focus:border-emerald-500 focus:shadow-[0_0_0_3px_rgba(0,199,133,0.12)] text-white"
                        style={{ colorScheme: 'dark' }}
                      />
                   </div>
                </div>

                <div className="space-y-3">
                   <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1 flex justify-between">
                      Monthly Auto-Save Contribution
                   </label>
                   <PremiumInput
                     type="number"
                     placeholder="0.00"
                     min="1"
                     icon={<span className="text-slate-400 font-bold">$</span>}
                     value={state.newGoal?.monthlyDeposit || ''}
                     onChange={(e) => setState(s => ({ ...s, newGoal: { ...s.newGoal!, monthlyDeposit: e.target.value }, error: undefined }))}
                   />
                   {state.newGoal?.targetAmount && state.newGoal?.deadline && (
                     <p className="text-xs text-emerald-400 font-medium ml-1">
                       AI Suggestion: ${(parseFloat(state.newGoal.targetAmount) / (calculateMonthsRemaining(state.newGoal.deadline) || 1)).toFixed(2)}/mo required to hit target.
                     </p>
                   )}
                </div>

                <div className="pt-4 flex gap-4 border-t border-white/5">
                   <PremiumButton variant="secondary" onClick={() => setState(s => ({ ...s, step: 'list', error: undefined }))} className="flex-1">
                      Cancel
                   </PremiumButton>
                   <PremiumButton onClick={handleCreateGoal} className="flex-[2]">
                      Initialize Goal <FiTrendingUp className="ml-1" />
                   </PremiumButton>
                </div>
             </PremiumCard>
          </motion.div>
        )}

        {state.step === 'details' && selectedGoal && (
          <motion.div
             key="details"
             initial={{ opacity: 0, scale: 0.98 }}
             animate={{ opacity: 1, scale: 1 }}
             exit={{ opacity: 0, scale: 0.98 }}
             transition={{ duration: 0.3 }}
             className="max-w-5xl mx-auto space-y-8"
          >
             <button
               onClick={() => setState(s => ({ ...s, step: 'list', selectedGoalId: undefined }))}
               className="flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-white transition-colors"
             >
               <FiArrowLeft /> Back to Dashboard
             </button>

             <div className="grid lg:grid-cols-12 gap-8">
                {/* Hero Circle */}
                <div className="lg:col-span-5">
                   <PremiumCard className="h-full flex flex-col items-center justify-center text-center py-12 bg-gradient-to-br from-blue-900/40 to-emerald-900/40 border-blue-500/20">
                      <div className="text-6xl mb-6">{selectedGoal.emoji}</div>
                      <h2 className="font-display text-3xl font-bold mb-8">{selectedGoal.name}</h2>
                      
                      {/* Fake Circular Progress */}
                      <div className="relative w-48 h-48 flex items-center justify-center mb-8">
                         <svg className="w-full h-full transform -rotate-90">
                           <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-800" />
                           <motion.circle 
                             cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" 
                             className={calculateProgress(selectedGoal) >= 100 ? 'text-emerald-500' : 'text-blue-500'}
                             strokeDasharray={2 * Math.PI * 88}
                             initial={{ strokeDashoffset: 2 * Math.PI * 88 }}
                             animate={{ strokeDashoffset: 2 * Math.PI * 88 * (1 - calculateProgress(selectedGoal) / 100) }}
                             transition={{ duration: 1.5, ease: 'easeOut' }}
                             strokeLinecap="round"
                           />
                         </svg>
                         <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="font-display text-4xl font-black">{calculateProgress(selectedGoal).toFixed(0)}%</span>
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Funded</span>
                         </div>
                      </div>

                      <div>
                         <p className="text-xs font-black uppercase tracking-widest text-slate-500 mb-1">Current Capital</p>
                         <p className="font-display text-4xl font-black text-emerald-400">
                           ${selectedGoal.currentAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                         </p>
                      </div>
                   </PremiumCard>
                </div>

                {/* Details list */}
                <div className="lg:col-span-7 space-y-6">
                   <PremiumCard className="space-y-6">
                      <div className="flex justify-between items-center pb-6 border-b border-white/5">
                         <div>
                            <p className="text-xs font-black uppercase tracking-widest text-slate-500 mb-1">Target Amount</p>
                            <p className="font-display font-bold text-3xl text-white">${selectedGoal.targetAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                         </div>
                         <div className="text-right">
                         <p className="text-xs font-black uppercase tracking-widest text-slate-500 mb-1">Remaining Gap</p>
                            <p className="font-bold text-lg text-slate-300">${(selectedGoal.targetAmount - selectedGoal.currentAmount).toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                         </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 pb-6 border-b border-white/5">
                         <div>
                            <p className="text-xs font-black uppercase tracking-widest text-slate-500 mb-1">Target Date</p>
                            <p className="font-bold text-lg text-white">{new Date(selectedGoal.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                            <p className="text-xs text-slate-400 mt-1">{calculateMonthsRemaining(selectedGoal.deadline)} months left</p>
                         </div>
                         <div>
                            <p className="text-xs font-black uppercase tracking-widest text-slate-500 mb-1">Monthly Auto-Save</p>
                            <p className="font-bold text-lg text-emerald-400">${selectedGoal.monthlyDeposit.toLocaleString('en-US', { minimumFractionDigits: 2 })} /mo</p>
                            <p className="text-xs text-emerald-500/70 mt-1 flex items-center gap-1"><FiCheck /> Active</p>
                         </div>
                      </div>

                      <div className="pt-2">
                         <div className="flex gap-4">
                            <PremiumButton variant="secondary" className="flex-1 text-slate-300">
                               Edit Settings
                            </PremiumButton>
                            <PremiumButton className="flex-[2]">
                               Inject Capital Now
                            </PremiumButton>
                         </div>
                      </div>
                   </PremiumCard>
                </div>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

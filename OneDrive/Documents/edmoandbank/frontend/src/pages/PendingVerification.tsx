import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { PremiumButton, PremiumCard } from '../components';
import { FiClock, FiShield, FiSearch, FiCheck, FiX, FiActivity } from 'react-icons/fi';
import api from '../utils/api';

const PendingVerification = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [hoursLeft, setHoursLeft] = useState(48);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await api.get('/kyc/status');
        if (response.data.hasSubmitted) {
          setStatus(response.data.status);
          
          // Calculate hours left based on submittedAt
          const submittedAt = new Date(response.data.submittedAt).getTime();
          const now = new Date().getTime();
          const elapsedHours = (now - submittedAt) / (1000 * 60 * 60);
          setHoursLeft(Math.max(0, Math.round(48 - elapsedHours)));
        } else {
          // If not submitted, redirect back to onboarding
          navigate('/onboarding/kyc');
        }
      } catch (error) {
        console.error('Failed to fetch KYC status');
      } finally {
        setIsLoading(false);
      }
    };

    fetchStatus();
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-brand-black noise-overlay selection:bg-emerald-500/30">
      {/* Background Phsyics */}
      <div className="absolute inset-0 pointer-events-none opacity-10">
         <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] rounded-full bg-emerald-500/20 blur-[120px]" />
         <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full bg-blue-500/20 blur-[100px]" />
      </div>

      <div className="max-w-md w-full relative z-10">
        <AnimatePresence mode="wait">
          {status === 'pending' && (
            <motion.div
              key="pending"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <PremiumCard className="text-center bg-[#0f1629]/60 backdrop-blur-3xl border-white/5 p-10">
                <div className="w-20 h-20 rounded-2xl bg-emerald-500/10 flex items-center justify-center mx-auto mb-8 relative border border-emerald-500/20 group">
                   <FiClock className="text-3xl text-emerald-400 group-hover:scale-110 transition-transform duration-500" />
                   <div className="absolute inset-0 border-2 border-emerald-500 rounded-2xl animate-ping opacity-10" />
                </div>
                
                <h1 className="font-display text-3xl font-bold mb-4 tracking-tight">Review in Progress</h1>
                <p className="text-slate-400 text-sm mb-10 leading-relaxed font-medium">
                  Our institutional verification matrix is currently vetting your credentials. This protocol typically concludes within 48 hours.
                </p>
                
                <div className="bg-white/3 border border-white/5 rounded-2xl p-6 mb-10">
                  <p className="text-4xl font-display font-black text-emerald-400 mb-1">{hoursLeft}</p>
                  <p className="text-[10px] uppercase font-black tracking-[0.2em] text-slate-500">Estimated Horizon (Hours)</p>
                </div>
                
                <div className="space-y-4 mb-10 text-left">
                  {[
                    { icon: <FiShield />, label: 'Credentials Received', sub: 'Sovereign ID data secured', done: true },
                    { icon: <FiSearch />, label: 'Registry Check', sub: 'Cross-referencing global ledgers', done: false, active: true },
                    { icon: <FiCheck />, label: 'Approvals Protocol', sub: 'Finalizing stature consensus', done: false },
                  ].map((p, i) => (
                    <div key={i} className={`flex items-start gap-4 p-3 rounded-xl transition-all ${p.active ? 'bg-emerald-500/5 ring-1 ring-emerald-500/20' : 'bg-transparent'}`}>
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${p.done ? 'bg-emerald-500 text-slate-900 shadow-[0_0_10px_rgba(16,185,129,0.3)]' : p.active ? 'bg-emerald-500/20 text-emerald-400 animate-pulse' : 'bg-slate-800 text-slate-600'}`}>
                        {p.done ? <FiCheck /> : p.icon}
                      </div>
                      <div>
                        <p className={`text-xs font-bold ${p.done ? 'text-white' : p.active ? 'text-emerald-400' : 'text-slate-500'}`}>{p.label}</p>
                        <p className="text-[10px] text-slate-600">{p.sub}</p>
                      </div>
                    </div>
                  ))}
                </div>
                
                <PremiumButton variant="secondary" onClick={() => navigate('/dashboard')} className="w-full">
                  Return to Dashboard
                </PremiumButton>
              </PremiumCard>
            </motion.div>
          )}

          {status === 'approved' && (
            <motion.div
              key="approved"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <PremiumCard className="text-center p-10 bg-gradient-to-br from-emerald-500/10 to-transparent border-emerald-500/20">
                <div className="w-20 h-20 rounded-full bg-emerald-500 text-slate-900 flex items-center justify-center mx-auto mb-8 shadow-[0_0_40px_rgba(16,185,129,0.4)]">
                   <FiCheck size={40} className="stroke-[3]" />
                </div>
                
                <h1 className="font-display text-3xl font-bold mb-4 tracking-tight">Accreditation Approved</h1>
                <p className="text-slate-400 mb-10 leading-relaxed">
                  Your identity has been verified. You now have full access to our financial ecosystem.
                </p>
                
                <div className="space-y-3">
                   <PremiumButton onClick={() => navigate('/account/create-account')} className="w-full shadow-lg shadow-emerald-500/25">
                     Activate Account Protocol
                   </PremiumButton>
                   <PremiumButton variant="glass" onClick={() => navigate('/dashboard')} className="w-full">
                     Enter Dashboard
                   </PremiumButton>
                </div>
              </PremiumCard>
            </motion.div>
          )}

          {status === 'rejected' && (
            <motion.div
              key="rejected"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <PremiumCard className="text-center p-10 border-rose-500/20 bg-rose-500/5">
                <div className="w-20 h-20 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto mb-8 border border-rose-500/20">
                   <FiX size={40} />
                </div>
                
                <h1 className="font-display text-3xl font-bold mb-4 tracking-tight text-white">Verification Failed</h1>
                <p className="text-slate-400 mb-10 leading-relaxed">
                  Our compliance matrix identified inconsistencies in your identity evidence. Please review your documents and resubmit.
                </p>
                
                <PremiumButton onClick={() => navigate('/onboarding/kyc')} className="w-full bg-rose-600 hover:bg-rose-500">
                  Restart Onboarding
                </PremiumButton>
              </PremiumCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default PendingVerification;

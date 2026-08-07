import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { FiMail, FiCheck, FiX, FiShield, FiArrowRight, FiRotateCcw, FiClock } from 'react-icons/fi';
import api from '../utils/api';
import { useAuthStore } from '../store/authStore';
import { PremiumButton, PremiumCard, PremiumInput } from '../components';

const EmailVerification: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuthStore();

  const [verificationCode, setVerificationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [canResend, setCanResend] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  const token = searchParams.get('token');

  useEffect(() => {
    // If token is provided in URL, auto-verify
    if (token) {
      handleAutoVerify(token);
    }
  }, [token]);

  useEffect(() => {
    // Resend timer countdown
    if (resendTimer > 0) {
      const interval = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(interval);
    } else if (resendTimer === 0) {
      setCanResend(true);
    }
  }, [resendTimer]);

  const handleAutoVerify = async (verificationToken: string) => {
    try {
      setLoading(true);
      const response = await api.post('/auth/verify-email', {
        token: verificationToken,
      });

      if (response.data.success) {
        setSuccess(true);
        setError('');
        toast.success('Signature Authenticated', { description: 'Your identity has been verified by the matrix.' });
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Verification failed. Token may be corrupted or expired.');
      toast.error('Verification Failure', { description: 'The provided cryptographic token is invalid.' });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyWithCode = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!verificationCode.trim()) {
      toast.error('Input Required', { description: 'Please enter the verification signature.' });
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await api.post('/auth/verify-email', {
        token: verificationCode,
      });

      if (response.data.success) {
        setSuccess(true);
        toast.success('Identity Secured', { description: 'Handshake complete. Vault access granted.' });
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to verify email signature.';
      setError(msg);
      toast.error('Handshake Error', { description: msg });
    } finally {
      setLoading(false);
    }
  };

  const handleResendEmail = async () => {
    try {
      setResendLoading(true);
      setError('');

      const email = user?.email || searchParams.get('email');
      if (!email) {
        setError('Reference email not found. Please sign in again.');
        return;
      }

      await api.post('/auth/resend-verification-email', { email });

      toast.success('Signal Transmitted', { description: 'A new verification link has been broadcasted to your inbox.' });
      setCanResend(false);
      setResendTimer(60); // 60 second cooldown
    } catch (err: any) {
      toast.error('Broadcast Failed', { description: 'Failed to resend verification signal.' });
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-black flex items-center justify-center px-4 relative overflow-hidden selection:bg-emerald-500/30">
      {/* Cinematic Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] rounded-full bg-emerald-500/10 blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[50%] h-[50%] rounded-full bg-blue-500/10 blur-[100px]" />
      </div>

      <div className="max-w-md w-full relative z-10">
        <AnimatePresence mode="wait">
          {success ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="text-center"
            >
              <PremiumCard className="p-10 border-emerald-500/20 bg-emerald-500/5 backdrop-blur-3xl">
                <div className="w-24 h-24 rounded-full bg-emerald-500 text-brand-black flex items-center justify-center mx-auto mb-8 shadow-[0_0_50px_rgba(16,185,129,0.35)]">
                  <FiCheck size={48} className="stroke-[3]" />
                </div>
                <h1 className="font-display text-3xl font-bold text-white mb-4">Identity Verified</h1>
                <p className="text-slate-400 leading-relaxed mb-8">
                  Your cryptographic signature has been successfully authenticated. Welcome to the elite network.
                </p>
                <div className="flex items-center justify-center gap-3 text-emerald-400 font-bold text-sm animate-pulse">
                   <FiClock size={16} /> Initializing dashboard session...
                </div>
              </PremiumCard>
            </motion.div>
          ) : token ? (
            <motion.div
              key="verifying"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center"
            >
              <div className="mb-8">
                 <div className="w-16 h-16 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mx-auto mb-6" />
                 <h2 className="text-2xl font-display font-bold text-white mb-2 tracking-tight">Authenticating Signal</h2>
                 <p className="text-slate-500 text-sm">Vetting your verification token through the global matrix...</p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="text-center mb-10">
                 <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400 mb-6">
                    <FiShield className="animate-pulse" /> Security Protocol 04-V
                 </div>
                 <h1 className="font-display text-4xl font-bold text-white mb-3">Activate Vault</h1>
                 <p className="text-slate-400 text-sm px-4">
                   Enter the verification signature sent to your registered communication link.
                 </p>
              </div>

              <PremiumCard className="p-8 border-white/5 bg-[#0F172A]/80 backdrop-blur-2xl">
                <form onSubmit={handleVerifyWithCode} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Cryptographic Token</label>
                    <PremiumInput
                      type="text"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                      placeholder="Paste your token here..."
                      icon={<FiMail />}
                      disabled={loading}
                    />
                  </div>

                  <PremiumButton type="submit" loading={loading} className="w-full shadow-lg shadow-emerald-500/10">
                    Verify Signature <FiArrowRight className="ml-2" />
                  </PremiumButton>

                  {error && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 flex gap-3 items-start text-rose-400 text-xs">
                       <FiX className="shrink-0 mt-0.5" /> {error}
                    </motion.div>
                  )}
                </form>

                <div className="mt-8 pt-8 border-t border-white/5 flex flex-col items-center">
                   <p className="text-slate-500 text-xs mb-4">Didn't receive the broadcast?</p>
                   <button
                     onClick={handleResendEmail}
                     disabled={!canResend || resendLoading || resendTimer > 0}
                     className="flex items-center gap-2 text-sm font-bold text-emerald-400 hover:text-emerald-300 disabled:text-slate-700 transition-colors"
                   >
                     {resendLoading ? (
                       <FiRotateCcw className="animate-spin" />
                     ) : (
                       <FiRotateCcw />
                     )}
                     {resendTimer > 0 ? `Retry Protocol in ${resendTimer}s` : 'Resend Verification Link'}
                   </button>
                </div>
              </PremiumCard>

              <div className="mt-8 flex justify-center">
                 <Link to="/login" className="text-xs font-bold text-slate-500 hover:text-white transition-colors">
                    Back to Terminal Access
                 </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default EmailVerification;

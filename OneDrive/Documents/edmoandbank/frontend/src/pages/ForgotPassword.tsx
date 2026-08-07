import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMail, FiArrowLeft, FiCheckCircle } from 'react-icons/fi';
import { toast } from 'sonner';
import api from '../utils/api';
import { PremiumCard, PremiumButton, PremiumInput } from '../components';

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email address');
      return;
    }

    setIsLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setIsSubmitted(true);
      toast.success('Reset link dispatched to your terminal');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to request reset');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#04060f] p-6 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute top-0 left-0 w-full h-full">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <span className="text-white font-black text-xl">E</span>
            </div>
            <span className="text-2xl font-black tracking-tighter text-white">Edmoand<span className="text-emerald-400">Bank</span></span>
          </div>
          <h1 className="text-3xl font-display font-bold text-white mb-3">Security Override</h1>
          <p className="text-slate-400">Initiate cryptographic key recovery sequence.</p>
        </div>

        <PremiumCard className="bg-[#0a0f1e]/80 border-white/5 backdrop-blur-xl">
          {!isSubmitted ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-black uppercase text-slate-500 tracking-[0.2em] ml-1">Identity Hook (Email)</label>
                <div className="relative">
                  <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                  <PremiumInput
                    type="email"
                    placeholder="agent@edmoandbank.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-12"
                    required
                  />
                </div>
              </div>

              <PremiumButton
                type="submit"
                className="w-full justify-center py-4"
                disabled={isLoading}
              >
                {isLoading ? 'Processing...' : 'Request Reset Link'}
              </PremiumButton>
            </form>
          ) : (
            <div className="text-center py-6 space-y-6">
              <div className="w-20 h-20 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center text-4xl mx-auto">
                <FiCheckCircle />
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-white">Transmission Successful</h2>
                <p className="text-slate-400 text-sm">
                  If an account is associated with <span className="text-emerald-400 font-medium">{email}</span>, 
                  you will receive reset instructions shortly. <br />
                  <span className="text-amber-500 font-medium">Please check your junk or spam folder if you do not see the email.</span>
                </p>
              </div>
              <Link to="/login">
                <PremiumButton variant="secondary" className="w-full justify-center">
                  Return to Portal
                </PremiumButton>
              </Link>
            </div>
          )}
        </PremiumCard>

        <div className="mt-8 text-center">
          <Link 
            to="/login" 
            className="inline-flex items-center gap-2 text-slate-500 hover:text-emerald-400 transition-colors text-sm font-bold uppercase tracking-widest"
          >
            <FiArrowLeft /> Back to Command Center
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default ForgotPassword;

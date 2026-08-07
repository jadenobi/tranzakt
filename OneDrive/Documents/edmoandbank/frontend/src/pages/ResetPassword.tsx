import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiLock, FiEye, FiEyeOff, FiCheckCircle } from 'react-icons/fi';
import { toast } from 'sonner';
import api from '../utils/api';
import { PremiumCard, PremiumButton, PremiumInput } from '../components';

const ResetPassword: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (!token) {
      toast.error('Invalid or missing security token');
      navigate('/login');
    }
  }, [token, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error('Passphrase mismatch detected');
      return;
    }

    if (password.length < 8) {
      toast.error('New key must be at least 8 characters');
      return;
    }

    setIsLoading(true);
    try {
      await api.post('/auth/reset-password', { token, newPassword: password });
      setIsSuccess(true);
      toast.success('Cryptographic keys rotated successfully');
      setTimeout(() => navigate('/login'), 3000);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to rotate keys');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#04060f] p-6 relative overflow-hidden">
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
          <h1 className="text-3xl font-display font-bold text-white mb-3">Key Rotation</h1>
          <p className="text-slate-400">Deploy new security signature for your vault.</p>
        </div>

        <PremiumCard className="bg-[#0a0f1e]/80 border-white/5 backdrop-blur-xl">
          {!isSuccess ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase text-slate-500 tracking-[0.2em] ml-1">New Signature</label>
                  <div className="relative">
                    <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                    <PremiumInput
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-12"
                      required
                    />
                    <button 
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-emerald-400"
                    >
                      {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black uppercase text-slate-500 tracking-[0.2em] ml-1">Verify Signature</label>
                  <div className="relative">
                    <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                    <PremiumInput
                      type="password"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="pl-12"
                      required
                    />
                  </div>
                </div>
              </div>

              <PremiumButton
                type="submit"
                className="w-full justify-center py-4"
                disabled={isLoading}
              >
                {isLoading ? 'Deploying...' : 'Rotate Security Keys'}
              </PremiumButton>
            </form>
          ) : (
            <div className="text-center py-6 space-y-6">
              <div className="w-20 h-20 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center text-4xl mx-auto">
                <FiCheckCircle />
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-white">Rotation Complete</h2>
                <p className="text-slate-400 text-sm">
                  Your security signature has been updated. Redirecting to portal...
                </p>
              </div>
              <Link to="/login">
                <PremiumButton className="w-full justify-center">
                  Access Portal Now
                </PremiumButton>
              </Link>
            </div>
          )}
        </PremiumCard>
      </motion.div>
    </div>
  );
};

export default ResetPassword;

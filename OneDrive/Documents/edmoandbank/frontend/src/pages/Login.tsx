import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useAuthStore } from '../store/authStore';
import { PremiumButton, PremiumCard, PremiumInput } from '../components';
import { FiMail, FiLock, FiArrowRight, FiAlertCircle } from 'react-icons/fi';

const ERROR_MAP: Record<string, { field: 'email' | 'password' | 'general'; message: string }> = {
  'invalid credentials': { field: 'password', message: 'Incorrect password. Please try again.' },
  'invalid password': { field: 'password', message: 'Incorrect password. Please try again.' },
  'user not found': { field: 'email', message: 'No account found with this email address.' },
  'email not found': { field: 'email', message: 'No account found with this email address.' },
  'account suspended': { field: 'general', message: 'Your account has been suspended. Contact support.' },
  'email not verified': { field: 'general', message: 'Please verify your email before signing in.' },
};

function mapError(msg: string): { field: 'email' | 'password' | 'general'; message: string } {
  const lower = msg.toLowerCase();
  for (const key of Object.keys(ERROR_MAP)) {
    if (lower.includes(key)) return ERROR_MAP[key];
  }
  return { field: 'general', message: msg || 'Login failed. Please check your credentials.' };
}

const FieldError: React.FC<{ message: string }> = ({ message }) => (
  <AnimatePresence>
    <motion.div
      key={message}
      initial={{ opacity: 0, y: -4, height: 0 }}
      animate={{ opacity: 1, y: 0, height: 'auto' }}
      exit={{ opacity: 0, y: -4, height: 0 }}
      transition={{ duration: 0.2 }}
      className="flex items-center gap-1.5 mt-1.5 px-1"
    >
      <FiAlertCircle size={12} className="text-rose-400 flex-shrink-0" />
      <p className="text-xs text-rose-400 font-medium">{message}</p>
    </motion.div>
  </AnimatePresence>
);

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);

  const clearError = (field: 'email' | 'password') => {
    setErrors(prev => ({ ...prev, [field]: undefined, general: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    try {
      const result = await login(email, password) as any;

      // Removed email verification required check

      toast.success('Welcome back! 👋', { description: 'Authenticated successfully.' });
      if (result.role === 'admin' || result.role === 'superadmin') {
        navigate('/faithningmai/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      const raw = err.message || '';
      const mapped = mapError(raw);

      if (mapped.field === 'general') {
        setErrors({ general: mapped.message });
        toast.error('Access Denied', { description: mapped.message });
      } else {
        setErrors({ [mapped.field]: mapped.message });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-black flex items-center justify-center px-4 relative overflow-hidden">
      <div className="mesh-bg">
        <div className="mesh-orb mesh-orb-em" style={{ width: '40vw', height: '40vw', top: '-10%', left: '-10%' }} />
        <div className="mesh-orb mesh-orb-bl" style={{ width: '40vw', height: '40vw', bottom: '-10%', right: '-10%', animationDelay: '4s' }} />
      </div>

      <div className="w-full max-w-md relative z-10">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="text-center mb-10">
            <Link to="/" className="inline-flex items-center gap-2 mb-4 group cursor-pointer">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-blue-500 rounded-xl flex items-center justify-center text-brand-black font-bold text-xl shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">E</div>
              <span className="text-2xl font-black text-white tracking-tighter font-display">Edmoand<span className="text-gradient-em">Bank</span></span>
            </Link>
          </div>

          <PremiumCard className="p-8 md:p-10 border-white/5 bg-[#0F172A]/80 backdrop-blur-2xl">
            <div className="mb-8">
              <h2 className="text-3xl font-display font-bold text-white mb-2">Welcome Back</h2>
              <p className="text-slate-400 text-sm">Enter your credentials to access your secure vault.</p>
            </div>

            {errors.general && (
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-5 flex items-center gap-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/25"
              >
                <FiAlertCircle className="text-rose-400 flex-shrink-0" size={18} />
                <p className="text-sm text-rose-300">{errors.general}</p>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1">
                <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Email</label>
                <PremiumInput
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); clearError('email'); }}
                  icon={<FiMail size={18} />}
                  className={errors.email ? '!border-rose-500/50 focus:!border-rose-500' : ''}
                  required
                />
                {errors.email && <FieldError message={errors.email} />}
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center px-1">
                  <label className="text-xs font-black uppercase text-slate-500 tracking-widest">Password</label>
                  <Link to="/forgot-password" className="text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors">Forgot?</Link>
                </div>
                <PremiumInput
                  type="password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); clearError('password'); }}
                  icon={<FiLock size={18} />}
                  className={errors.password ? '!border-rose-500/50 focus:!border-rose-500' : ''}
                  required
                />
                {errors.password && <FieldError message={errors.password} />}
              </div>

              <PremiumButton type="submit" variant="primary" size="lg" className="w-full mt-4" loading={loading}>
                Sign In <FiArrowRight className="ml-2" />
              </PremiumButton>
            </form>

            <div className="mt-8 pt-8 border-t border-white/5 text-center">
              <p className="text-slate-400 text-sm">
                Don't have an account? <br />
                <Link to="/register" className="text-emerald-400 font-bold hover:text-emerald-300 transition-colors inline-block mt-2">Open an Account</Link>
              </p>
            </div>
          </PremiumCard>

          <div className="mt-8 flex justify-center items-center gap-2 text-slate-500 text-[10px] font-black uppercase tracking-widest opacity-50">
            <FiLock className="text-emerald-500" size={14} /> AES-256 Bit Encryption
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;

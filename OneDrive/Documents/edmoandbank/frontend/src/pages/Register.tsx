import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useAuthStore } from '../store/authStore';
import { PremiumButton, PremiumCard, PremiumInput } from '../components';
import { FiUser, FiMail, FiLock, FiArrowRight, FiShield, FiAlertCircle, FiCheck } from 'react-icons/fi';
import { COUNTRIES } from '../utils/countries';

const FieldError: React.FC<{ message: string }> = ({ message }) => (
  <AnimatePresence>
    <motion.div
      key={message}
      initial={{ opacity: 0, y: -4, height: 0 }}
      animate={{ opacity: 1, y: 0, height: 'auto' }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="flex items-center gap-1.5 mt-1.5 px-1"
    >
      <FiAlertCircle size={12} className="text-rose-400 flex-shrink-0" />
      <p className="text-xs text-rose-400 font-medium">{message}</p>
    </motion.div>
  </AnimatePresence>
);

function getPasswordStrength(p: string): { score: number; label: string; color: string } {
  let score = 0;
  if (p.length >= 8) score++;
  if (p.length >= 12) score++;
  if (/[A-Z]/.test(p)) score++;
  if (/[0-9]/.test(p)) score++;
  if (/[^A-Za-z0-9]/.test(p)) score++;
  if (score <= 1) return { score, label: 'Weak', color: 'bg-rose-500' };
  if (score <= 2) return { score, label: 'Fair', color: 'bg-amber-500' };
  if (score <= 3) return { score, label: 'Good', color: 'bg-blue-500' };
  return { score, label: 'Strong', color: 'bg-emerald-500' };
}

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '', 
    lastName: '', 
    email: '', 
    password: '', 
    confirmPassword: '',
    country: 'US',
    bankType: 'personal' as 'personal' | 'business',
    accountTier: 'regular' as 'regular' | 'advanced',
    accountSubtype: 'standard',
    ssn: '',
    verificationDocs: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [showDuplicateEmailPrompt, setShowDuplicateEmailPrompt] = useState(false);
  const navigate = useNavigate();
  const registerAction = useAuthStore((s) => s.register);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: '', general: '' }));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required.';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required.';
    if (!formData.email.includes('@')) newErrors.email = 'Enter a valid email address.';
    if (formData.password.length < 8) newErrors.password = 'Password must be at least 8 characters.';
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match.';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);

    try {
      const result = await registerAction(
        formData.firstName, 
        formData.lastName, 
        formData.email, 
        formData.password,
        formData.bankType,
        formData.country,
        formData.country === 'US' ? formData.ssn : undefined,
        formData.country !== 'US' ? formData.verificationDocs : undefined,
        formData.accountTier,
        formData.accountSubtype
      ) as any;

      toast.success('Account Created! 🎉', { description: 'Welcome to your vault.' });
      navigate(`/dashboard`);
    } catch (err: any) {
      const msg: string = err.message || 'Registration failed';
      const lower = msg.toLowerCase();

      if (lower.includes('already exists') || lower.includes('already registered') || lower.includes('email') && lower.includes('taken')) {
        setErrors({ email: 'An account with this email already exists.' });
        setShowDuplicateEmailPrompt(true);
      } else if (lower.includes('password')) {
        setErrors({ password: msg });
        toast.error('Password Error', { description: msg });
      } else {
        setErrors({ general: msg });
        toast.error('Registration Failed', { description: msg });
      }
    } finally {
      setLoading(false);
    }
  };

  const strength = getPasswordStrength(formData.password);

  return (
    <div className="min-h-screen bg-brand-black flex items-center justify-center px-4 py-12 relative overflow-hidden">
      <div className="mesh-bg">
        <div className="mesh-orb mesh-orb-em" style={{ width: '40vw', height: '40vw', top: '-10%', right: '-10%' }} />
        <div className="mesh-orb mesh-orb-bl" style={{ width: '40vw', height: '40vw', bottom: '-10%', left: '-10%', animationDelay: '4s' }} />
      </div>

      {/* Duplicate Email Prompt Modal */}
      <AnimatePresence>
        {showDuplicateEmailPrompt && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowDuplicateEmailPrompt(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative w-full max-w-md z-50">
              <PremiumCard className="p-8 border-rose-500/20 bg-[#0F172A]">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 rounded-full bg-rose-500/10 flex items-center justify-center mx-auto mb-4 border border-rose-500/20 text-rose-500">
                    <FiAlertCircle size={28} />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">Account Already Exists</h3>
                  <p className="text-slate-400 text-sm">
                    The email address <span className="text-white font-mono">{formData.email}</span> is already registered to an active profile. 
                  </p>
                </div>
                <div className="flex flex-col gap-3">
                  <Link to="/login" className="w-full">
                    <PremiumButton className="w-full !bg-emerald-600 hover:!bg-emerald-500 text-white shadow-lg shadow-emerald-600/20">
                      Sign In to Vault
                    </PremiumButton>
                  </Link>
                  <PremiumButton onClick={() => setShowDuplicateEmailPrompt(false)} variant="secondary" className="w-full">
                    Use a Different Email
                  </PremiumButton>
                </div>
              </PremiumCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="w-full max-w-xl relative z-10">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="text-center mb-10">
            <Link to="/" className="inline-flex items-center gap-2 mb-4 group cursor-pointer">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-blue-500 rounded-xl flex items-center justify-center text-brand-black font-bold text-xl shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">E</div>
              <span className="text-2xl font-black text-white tracking-tighter font-display">Edmoand<span className="text-gradient-em">Bank</span></span>
            </Link>
          </div>

          <PremiumCard className="p-8 md:p-10 border-white/5 bg-[#0F172A]/80 backdrop-blur-2xl">
            <div className="mb-8">
              <h2 className="text-3xl font-display font-bold text-white mb-2">Create Account</h2>
              <p className="text-slate-400 text-sm">Join the elite platform for sophisticated wealth management.</p>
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1">
                  <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">First Name</label>
                  <PremiumInput name="firstName" value={formData.firstName} onChange={handleChange}
                    icon={<FiUser size={18} />}
                    className={errors.firstName ? '!border-rose-500/50' : ''}
                    required />
                  {errors.firstName && <FieldError message={errors.firstName} />}
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Last Name</label>
                  <PremiumInput name="lastName" value={formData.lastName} onChange={handleChange}
                    icon={<FiUser size={18} />}
                    className={errors.lastName ? '!border-rose-500/50' : ''}
                    required />
                  {errors.lastName && <FieldError message={errors.lastName} />}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Email Address</label>
                <PremiumInput type="email" name="email" value={formData.email} onChange={handleChange}
                  icon={<FiMail size={18} />}
                  className={errors.email ? '!border-rose-500/50' : ''}
                  required />
                {errors.email && <FieldError message={errors.email} />}
              </div>

              {/* Identity Verification Section */}
              <div className="pt-4 pb-2 border-t border-white/5">
                <h3 className="text-sm font-black uppercase text-emerald-400 tracking-[0.2em] mb-4 flex items-center gap-2">
                  <FiShield size={16} /> Identity Verification
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                  <div className="space-y-1">
                    <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Account Tier</label>
                    <select 
                      name="accountTier" 
                      value={formData.accountTier} 
                      onChange={(e: any) => {
                        const val = e.target.value;
                        setFormData(prev => ({ 
                          ...prev, 
                          accountTier: val,
                          accountSubtype: val === 'advanced' ? 'advanced' : 'standard'
                        }));
                      }}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 transition-colors appearance-none"
                      style={{ backgroundColor: '#0F172A' }}
                    >
                      <option value="regular" style={{ backgroundColor: '#0F172A', color: 'white' }}>Regular Account</option>
                      <option value="advanced" style={{ backgroundColor: '#0F172A', color: 'white' }}>Advanced Tier</option>
                    </select>
                  </div>
                  
                  {formData.accountTier === 'regular' && (
                    <div className="space-y-1">
                      <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Account Category</label>
                      <select 
                        name="bankType" 
                        value={formData.bankType} 
                        onChange={(e: any) => {
                          const val = e.target.value;
                          setFormData(prev => ({ 
                            ...prev, 
                            bankType: val,
                            accountSubtype: 'standard'
                          }));
                        }}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 transition-colors appearance-none"
                        style={{ backgroundColor: '#0F172A' }}
                      >
                        <option value="personal" style={{ backgroundColor: '#0F172A', color: 'white' }}>Personal</option>
                        <option value="business" style={{ backgroundColor: '#0F172A', color: 'white' }}>Business</option>
                      </select>
                    </div>
                  )}
                </div>

                {formData.accountTier === 'regular' && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-1 mb-5"
                  >
                    <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">
                      {formData.bankType === 'personal' ? 'Personal Subtype' : 'Business Subtype'}
                    </label>
                    <select 
                      name="accountSubtype" 
                      value={formData.accountSubtype} 
                      onChange={(e: any) => handleChange(e)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 transition-colors appearance-none"
                      style={{ backgroundColor: '#0F172A' }}
                    >
                      {formData.bankType === 'personal' ? (
                        <>
                          <option value="standard" style={{ backgroundColor: '#0F172A', color: 'white' }}>Standard Personal</option>
                          <option value="student" style={{ backgroundColor: '#0F172A', color: 'white' }}>Student Account</option>
                          <option value="savings" style={{ backgroundColor: '#0F172A', color: 'white' }}>Savings Account</option>
                        </>
                      ) : (
                        <>
                          <option value="standard" style={{ backgroundColor: '#0F172A', color: 'white' }}>Standard Business</option>
                          <option value="small-business" style={{ backgroundColor: '#0F172A', color: 'white' }}>Small Business</option>
                          <option value="corporate" style={{ backgroundColor: '#0F172A', color: 'white' }}>Corporate</option>
                        </>
                      )}
                    </select>
                  </motion.div>
                )}

                <div className="space-y-1 mb-5">
                  <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Country</label>
                  <select 
                    name="country" 
                    value={formData.country} 
                    onChange={(e: any) => handleChange(e)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 transition-colors appearance-none"
                    style={{ backgroundColor: '#0F172A' }}
                  >
                    {COUNTRIES.map(c => (
                      <option key={c.code} value={c.code} style={{ backgroundColor: '#0F172A', color: 'white' }}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <AnimatePresence mode="wait">
                  {formData.country === 'US' ? (
                    <motion.div 
                      key="ssn-field"
                      initial={{ opacity: 0, height: 0 }} 
                      animate={{ opacity: 1, height: 'auto' }} 
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-1"
                    >
                      <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">SSN (Social Security Number)</label>
                      <PremiumInput 
                        name="ssn" 
                        value={formData.ssn} 
                        onChange={handleChange}
                        placeholder="000-00-0000"
                        icon={<FiShield size={18} />}
                        required 
                      />
                    </motion.div>
                  ) : (
                    <motion.div 
                      key="docs-field"
                      initial={{ opacity: 0, height: 0 }} 
                      animate={{ opacity: 1, height: 'auto' }} 
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-1"
                    >
                      <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Passport / ID Document ID</label>
                      <PremiumInput 
                        name="verificationDocs" 
                        value={formData.verificationDocs} 
                        onChange={handleChange}
                        placeholder="Enter Document Reference Number"
                        icon={<FiShield size={18} />}
                        required 
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1">
                  <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Password</label>
                  <PremiumInput type="password" name="password" value={formData.password} onChange={handleChange}
                    icon={<FiLock size={18} />}
                    className={errors.password ? '!border-rose-500/50' : ''}
                    required />
                  {formData.password && (
                    <div className="mt-2 px-1">
                      <div className="flex gap-1 mb-1">
                        {[1,2,3,4].map(i => (
                          <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= strength.score ? strength.color : 'bg-white/10'}`} />
                        ))}
                      </div>
                      <p className={`text-[10px] font-bold ${strength.score >= 4 ? 'text-emerald-400' : strength.score >= 3 ? 'text-blue-400' : strength.score >= 2 ? 'text-amber-400' : 'text-rose-400'}`}>
                        {strength.label}
                      </p>
                    </div>
                  )}
                  {errors.password && <FieldError message={errors.password} />}
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Confirm</label>
                  <PremiumInput type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange}
                    icon={formData.confirmPassword && formData.password === formData.confirmPassword
                      ? <FiCheck size={18} className="text-emerald-400" />
                      : <FiShield size={18} />}
                    className={errors.confirmPassword ? '!border-rose-500/50' : formData.confirmPassword && formData.password === formData.confirmPassword ? '!border-emerald-500/50' : ''}
                    required />
                  {errors.confirmPassword && <FieldError message={errors.confirmPassword} />}
                </div>
              </div>

              <PremiumButton type="submit" variant="primary" size="lg" className="w-full mt-4" loading={loading}>
                Create Account <FiArrowRight className="ml-2" />
              </PremiumButton>
            </form>

            <div className="mt-8 pt-8 border-t border-white/5 text-center">
              <p className="text-slate-400 text-sm">
                Already part of the network? <br />
                <Link to="/login" className="text-emerald-400 font-bold hover:text-emerald-300 transition-colors inline-block mt-2">Sign in to your vault</Link>
              </p>
            </div>
          </PremiumCard>

          <div className="mt-8 text-center text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] opacity-40">
            Institutional Grade Security • Multi-Layer Encryption • 24/7 Monitoring
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;

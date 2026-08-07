import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuthStore } from '../store/authStore';
import { FiArrowRight, FiShield, FiCheck, FiZap } from 'react-icons/fi';

/* ─── Account configs ────────────────────────────────────────────────────── */
const ACCOUNT_CONFIG: Record<string, {
  emoji: string;
  headline: string;
  subheadline: string;
  tagline: string;
  features: { icon: string; label: string; desc: string }[];
  accent: string;
  accentText: string;
  cta: string;
}> = {
  advanced: {
    emoji: '🌟',
    headline: 'Your Advanced Account',
    subheadline: 'is Now Active',
    tagline: 'You have access to our complete suite of premium financial instruments. Welcome to the top tier.',
    accent: 'from-violet-500 to-purple-600',
    accentText: 'text-violet-400',
    features: [
      { icon: '⚡', label: 'Priority Wire Transfers', desc: 'Instant, fee-free international wires' },
      { icon: '📈', label: 'Investment Portfolio', desc: 'Advanced market access & analytics' },
      { icon: '🤝', label: 'Dedicated Relationship Manager', desc: 'Your personal banker, always available' },
      { icon: '💎', label: 'Premium Credit Facilities', desc: 'Elite credit lines & facilities' },
      { icon: '🔒', label: 'Vault Protection', desc: '256-bit encryption on every transaction' },
      { icon: '🌍', label: 'Global Access', desc: 'Bank from anywhere in the world' },
    ],
    cta: 'Enter My Premium Vault',
  },
  corporate: {
    emoji: '🏢',
    headline: 'Your Corporate Account',
    subheadline: 'is Fully Operational',
    tagline: "We're proud to be your organisation's financial partner. Everything is set up and ready for business.",
    accent: 'from-blue-500 to-indigo-600',
    accentText: 'text-blue-400',
    features: [
      { icon: '👥', label: 'Multi-User Access', desc: 'Manage team roles & permissions' },
      { icon: '📊', label: 'Corporate Expense Tracking', desc: 'Full visibility on every transaction' },
      { icon: '💸', label: 'Bulk Payment Processing', desc: 'Payroll, suppliers & invoices at scale' },
      { icon: '🏦', label: 'Business Credit Lines', desc: 'Flexible credit for operational needs' },
      { icon: '📞', label: 'Priority Corporate Support', desc: 'Dedicated SLA response times' },
      { icon: '🔐', label: 'Compliance Ready', desc: 'Full audit trail & reporting' },
    ],
    cta: 'Enter Corporate Dashboard',
  },
  'small-business': {
    emoji: '🚀',
    headline: 'Your Business Account',
    subheadline: 'is Ready to Launch',
    tagline: "Let's power your growth together. Everything an entrepreneur needs is now at your fingertips.",
    accent: 'from-emerald-500 to-teal-600',
    accentText: 'text-emerald-400',
    features: [
      { icon: '💳', label: 'Business Transfers', desc: 'Send & receive payments instantly' },
      { icon: '🧾', label: 'Invoice Management', desc: 'Create, send & track invoices' },
      { icon: '🏦', label: 'Business Savings Vaults', desc: 'Dedicated savings pots for your goals' },
      { icon: '📉', label: 'Expense Categorisation', desc: 'Know exactly where your money goes' },
      { icon: '📱', label: 'Merchant Tools', desc: 'Accept payments with ease' },
      { icon: '💡', label: 'Growth Insights', desc: 'AI-powered financial recommendations' },
    ],
    cta: 'Start Banking My Business',
  },
  student: {
    emoji: '🎓',
    headline: 'Your Student Account',
    subheadline: 'is Ready for You',
    tagline: 'Smart money management starts here. We built this account to support your journey — inside and outside the classroom.',
    accent: 'from-amber-500 to-orange-500',
    accentText: 'text-amber-400',
    features: [
      { icon: '🆓', label: 'Zero-Fee Transfers', desc: 'Send money without charges' },
      { icon: '🎯', label: 'Savings Goals', desc: 'Track what matters most to you' },
      { icon: '📊', label: 'Smart Budget Tracker', desc: 'Visual spending breakdowns' },
      { icon: '🏥', label: 'Financial Health Score', desc: 'Know and improve your money score' },
      { icon: '🎁', label: 'Student Perks', desc: 'Exclusive discounts & offers' },
      { icon: '🔔', label: 'Smart Alerts', desc: 'Spending notifications & tips' },
    ],
    cta: 'Enter My Student Vault',
  },
  savings: {
    emoji: '💰',
    headline: 'Your Savings Account',
    subheadline: 'is Live & Growing',
    tagline: 'Building wealth starts with the right tools. Everything you need to grow your money is now unlocked.',
    accent: 'from-emerald-400 to-green-600',
    accentText: 'text-emerald-400',
    features: [
      { icon: '🏦', label: 'High-Yield Savings Vaults', desc: 'Competitive rates, always growing' },
      { icon: '🔄', label: 'Automated Savings Rules', desc: 'Set it, forget it, watch it grow' },
      { icon: '📈', label: 'Net Worth Tracker', desc: 'Your complete financial picture' },
      { icon: '💡', label: 'Investment Access', desc: 'Grow beyond traditional savings' },
      { icon: '🎯', label: 'Goal-Based Banking', desc: 'Save for life milestones' },
      { icon: '📊', label: 'Financial Health Score', desc: 'AI-powered wealth insights' },
    ],
    cta: 'Start Growing My Wealth',
  },
  standard: {
    emoji: '✅',
    headline: 'Your Account',
    subheadline: 'is Fully Verified',
    tagline: "Your identity is confirmed and your account is fully active. You're in safe hands — let's get started.",
    accent: 'from-emerald-500 to-blue-600',
    accentText: 'text-emerald-400',
    features: [
      { icon: '💸', label: 'Instant Transfers', desc: 'Send & receive money in seconds' },
      { icon: '🧾', label: 'Bill Payments', desc: 'Pay any bill, anytime' },
      { icon: '💳', label: 'Smart Cards', desc: 'Virtual & physical card management' },
      { icon: '🎯', label: 'Savings Goals', desc: 'Reach your financial goals faster' },
      { icon: '📊', label: 'Financial Health Dashboard', desc: 'Understand your money better' },
      { icon: '🔒', label: 'Vault Security', desc: 'Bank-grade protection on every action' },
    ],
    cta: 'Enter My Vault',
  },
};

/* ─── WelcomePage ────────────────────────────────────────────────────────── */
const WelcomePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) navigate('/login', { replace: true });
    if (user?.kycStatus !== 'verified') navigate('/dashboard', { replace: true });
  }, [isAuthenticated, user, navigate]);

  const tier = user?.accountTier || 'regular';
  const subtype = user?.accountSubtype || 'standard';
  const key = tier === 'advanced' ? 'advanced' : (subtype in ACCOUNT_CONFIG ? subtype : 'standard');
  const cfg = ACCOUNT_CONFIG[key];

  const handleEnter = () => {
    setEntered(true);
    sessionStorage.setItem('welcome_shown', 'true');
    setTimeout(() => navigate('/dashboard'), 600);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: entered ? 0 : 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-[#04060f] text-white overflow-hidden relative selection:bg-emerald-500/30"
    >
      {/* Background glows */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-15%] right-[-10%] w-[600px] h-[600px] rounded-full bg-emerald-500/8 blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-blue-500/8 blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-emerald-500/3 blur-[150px]" />
      </div>

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-start px-6 pt-16 pb-12">

        {/* Logo bar */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-3 mb-14"
        >
          <img src="/logo.png" alt="EdmoandBank" className="w-10 h-10 rounded-xl object-cover" />
          <span className="font-bold text-xl tracking-tight">
            Edmoand<span className="bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">Bank</span>
          </span>
        </motion.div>

        {/* Verified badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15, type: 'spring', damping: 14 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-black uppercase tracking-[0.2em] mb-8"
        >
          <FiShield size={12} className="animate-pulse" />
          Identity Verified — Full Access Granted
        </motion.div>

        {/* Emoji */}
        <motion.div
          initial={{ scale: 0, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.25, type: 'spring', damping: 12, stiffness: 200 }}
          className="text-8xl mb-6 select-none"
        >
          {cfg.emoji}
        </motion.div>

        {/* Headline */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="text-center max-w-2xl mb-4"
        >
          {user?.firstName && (
            <p className="text-slate-400 text-lg font-medium mb-1">
              Welcome, <span className="text-white font-bold">{user.firstName}</span> 👋
            </p>
          )}
          <h1 className="font-display text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
            {cfg.headline}{' '}
            <span className={`bg-gradient-to-r ${cfg.accent} bg-clip-text text-transparent`}>
              {cfg.subheadline}
            </span>
          </h1>
        </motion.div>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45 }}
          className="text-slate-400 text-base max-w-xl text-center leading-relaxed mb-12"
        >
          {cfg.tagline}
        </motion.p>

        {/* Feature grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="grid grid-cols-2 md:grid-cols-3 gap-4 w-full max-w-2xl mb-12"
        >
          {cfg.features.map((f, i) => (
            <motion.div
              key={f.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 + i * 0.07 }}
              className="flex items-start gap-3 p-4 rounded-2xl bg-white/4 border border-white/6 hover:border-emerald-500/20 hover:bg-white/6 transition-all group"
            >
              <span className="text-2xl flex-shrink-0 group-hover:scale-110 transition-transform">{f.icon}</span>
              <div>
                <p className="text-sm font-bold text-white leading-snug">{f.label}</p>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Security trust bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.95 }}
          className="flex flex-wrap justify-center gap-6 mb-10 text-[11px] text-slate-600 font-medium"
        >
          {[
            { icon: <FiShield size={12} />, label: '256-bit Encryption' },
            { icon: <FiCheck size={12} />, label: 'Real-Time Fraud Monitoring' },
            { icon: <FiZap size={12} />, label: 'Instant Alerts' },
          ].map((t) => (
            <div key={t.label} className="flex items-center gap-1.5">
              <span className="text-emerald-600">{t.icon}</span>
              {t.label}
            </div>
          ))}
        </motion.div>

        {/* Main CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 1.0, type: 'spring', damping: 16 }}
        >
          <button
            onClick={handleEnter}
            className={`group relative flex items-center gap-3 px-10 py-5 rounded-2xl font-bold text-lg text-white bg-gradient-to-r ${cfg.accent} shadow-[0_0_40px_rgba(16,185,129,0.35)] hover:shadow-[0_0_60px_rgba(16,185,129,0.5)] transition-all duration-300 hover:scale-105 active:scale-95`}
          >
            {cfg.cta}
            <FiArrowRight size={20} className="group-hover:translate-x-1.5 transition-transform duration-200" />
          </button>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.15 }}
          className="mt-6 text-xs text-slate-700"
        >
          By proceeding, you agree to safe and responsible use of your EdmoandBank account.
        </motion.p>
      </div>
    </motion.div>
  );
};

export default WelcomePage;

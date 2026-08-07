import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FiCheck, FiArrowRight, FiX, FiStar, FiShield } from 'react-icons/fi';
import { PremiumButton } from './index';

interface WelcomeModalProps {
  user: {
    firstName?: string;
    accountTier?: string;
    accountSubtype?: string;
  };
  onDismiss: () => void;
}

const ACCOUNT_CONFIG: Record<string, {
  emoji: string;
  headline: string;
  tagline: string;
  features: { icon: string; label: string; desc: string }[];
  gradient: string;
  cta: string;
  ctaPath: string;
}> = {
  advanced: {
    emoji: '🌟',
    headline: 'Your Advanced Account is Live',
    tagline: 'You now have access to our complete suite of premium financial instruments.',
    gradient: 'from-violet-500/20 via-purple-500/10 to-transparent',
    features: [
      { icon: '⚡', label: 'Priority Transfers', desc: 'Instant wire transfers, globally' },
      { icon: '📈', label: 'Investment Portfolio', desc: 'Advanced investment access' },
      { icon: '🤝', label: 'Relationship Manager', desc: 'Dedicated personal banker' },
      { icon: '💎', label: 'Premium Credit', desc: 'Elite credit facilities' },
    ],
    cta: 'Explore Premium Features',
    ctaPath: '/investments',
  },
  corporate: {
    emoji: '🏢',
    headline: 'Your Corporate Account is Active',
    tagline: "We're proud to be your organisation's financial partner. Let's build something great together.",
    gradient: 'from-blue-500/20 via-indigo-500/10 to-transparent',
    features: [
      { icon: '👥', label: 'Multi-User Access', desc: 'Manage team permissions' },
      { icon: '📊', label: 'Expense Tracking', desc: 'Full corporate oversight' },
      { icon: '💸', label: 'Bulk Payments', desc: 'Process payroll & invoices' },
      { icon: '📞', label: 'Corporate Support', desc: 'Priority SLA response' },
    ],
    cta: 'Set Up Your Business',
    ctaPath: '/transfer',
  },
  'small-business': {
    emoji: '🚀',
    headline: 'Your Business Account is Ready',
    tagline: "Let's power your growth. Everything you need to run your business finances is now unlocked.",
    gradient: 'from-emerald-500/20 via-teal-500/10 to-transparent',
    features: [
      { icon: '💳', label: 'Business Transfers', desc: 'Send & receive payments' },
      { icon: '🧾', label: 'Invoice Tools', desc: 'Create & track invoices' },
      { icon: '🏦', label: 'Business Vaults', desc: 'Dedicated savings pots' },
      { icon: '📉', label: 'Expense Reports', desc: 'Categorised spending' },
    ],
    cta: 'Start Banking',
    ctaPath: '/dashboard',
  },
  student: {
    emoji: '🎓',
    headline: "Your Student Account is Ready!",
    tagline: 'Smart money management starts here. We built this account to support your journey.',
    gradient: 'from-amber-500/20 via-yellow-500/10 to-transparent',
    features: [
      { icon: '🆓', label: 'Zero-Fee Transfers', desc: 'Send money for free' },
      { icon: '🎯', label: 'Savings Goals', desc: 'Track what matters to you' },
      { icon: '📊', label: 'Budget Tracker', desc: 'Stay on top of spending' },
      { icon: '🏥', label: 'Financial Health', desc: 'Know your money score' },
    ],
    cta: 'Set a Savings Goal',
    ctaPath: '/savings-goals',
  },
  savings: {
    emoji: '💰',
    headline: 'Your Savings Account is Active!',
    tagline: "Building wealth starts with the right tools. Here's what you've just unlocked.",
    gradient: 'from-emerald-500/20 via-green-500/10 to-transparent',
    features: [
      { icon: '🏦', label: 'High-Yield Vaults', desc: 'Competitive savings rates' },
      { icon: '🔄', label: 'Auto-Save Rules', desc: 'Set and forget saving' },
      { icon: '📈', label: 'Net Worth Tracker', desc: 'Watch your wealth grow' },
      { icon: '💡', label: 'Invest from Savings', desc: 'Grow with investments' },
    ],
    cta: 'Open a Vault',
    ctaPath: '/savings-goals',
  },
  standard: {
    emoji: '✅',
    headline: 'Welcome — Full Access Granted!',
    tagline: "Your identity is verified and your account is fully active. You're in good hands.",
    gradient: 'from-emerald-500/20 via-blue-500/10 to-transparent',
    features: [
      { icon: '💸', label: 'Instant Transfers', desc: 'Send money in seconds' },
      { icon: '🧾', label: 'Bill Payments', desc: 'Pay anything, anytime' },
      { icon: '💳', label: 'Smart Cards', desc: 'Virtual & physical cards' },
      { icon: '📊', label: 'Financial Health', desc: 'Track & improve your score' },
    ],
    cta: 'Explore Dashboard',
    ctaPath: '/dashboard',
  },
};

const WelcomeModal: React.FC<WelcomeModalProps> = ({ user, onDismiss }) => {
  const navigate = useNavigate();
  const subtype = user?.accountSubtype || 'standard';
  const tier = user?.accountTier || 'regular';
  const key = tier === 'advanced' ? 'advanced' : (subtype in ACCOUNT_CONFIG ? subtype : 'standard');
  const config = ACCOUNT_CONFIG[key];

  const handleCTA = () => {
    onDismiss();
    navigate(config.ctaPath);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] flex items-center justify-center p-4"
        style={{ background: 'rgba(4, 6, 15, 0.85)', backdropFilter: 'blur(16px)' }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 30 }}
          transition={{ type: 'spring', damping: 24, stiffness: 280 }}
          className="relative w-full max-w-lg"
        >
          {/* Dismiss button */}
          <button
            onClick={onDismiss}
            className="absolute top-4 right-4 z-10 w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <FiX size={16} />
          </button>

          <div className={`relative overflow-hidden rounded-3xl border border-white/8 bg-gradient-to-br ${config.gradient} bg-[#0f1629]`}
            style={{ background: '#0f1629' }}
          >
            {/* Glow */}
            <div className={`absolute inset-0 bg-gradient-to-br ${config.gradient} pointer-events-none`} />

            <div className="relative z-10 p-8">
              {/* Header */}
              <div className="text-center mb-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', delay: 0.2, damping: 15 }}
                  className="text-6xl mb-4 inline-block"
                >
                  {config.emoji}
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <p className="text-emerald-400 text-xs font-black uppercase tracking-[0.2em] mb-3 flex items-center justify-center gap-2">
                    <FiShield size={10} /> Identity Verified
                  </p>
                  <h1 className="font-display text-2xl md:text-3xl font-bold text-white mb-3 leading-tight">
                    {user?.firstName ? `${user.firstName}, ` : ''}{config.headline}
                  </h1>
                  <p className="text-slate-400 text-sm leading-relaxed max-w-sm mx-auto">
                    {config.tagline}
                  </p>
                </motion.div>
              </div>

              {/* Feature highlights */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="grid grid-cols-2 gap-3 mb-8"
              >
                {config.features.map((f, i) => (
                  <motion.div
                    key={f.label}
                    initial={{ opacity: 0, x: i % 2 === 0 ? -10 : 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.45 + i * 0.06 }}
                    className="flex items-start gap-3 p-4 rounded-2xl bg-white/4 border border-white/5 hover:border-emerald-500/20 transition-colors"
                  >
                    <span className="text-xl flex-shrink-0">{f.icon}</span>
                    <div>
                      <p className="text-xs font-bold text-white">{f.label}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">{f.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>

              {/* Reassurance bar */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.65 }}
                className="flex items-center gap-2 bg-emerald-500/8 border border-emerald-500/15 rounded-2xl px-4 py-3 mb-6 text-xs text-slate-400"
              >
                <FiShield className="text-emerald-400 flex-shrink-0" size={14} />
                <span>Your account is protected by 256-bit encryption and real-time fraud monitoring. Explore safely.</span>
              </motion.div>

              {/* CTAs */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="flex gap-3"
              >
                <PremiumButton
                  onClick={handleCTA}
                  className="flex-1 shadow-[0_0_30px_rgba(16,185,129,0.25)]"
                >
                  {config.cta} <FiArrowRight className="ml-2" />
                </PremiumButton>
                <PremiumButton variant="secondary" onClick={onDismiss} className="px-4">
                  Go to Dashboard
                </PremiumButton>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default WelcomeModal;

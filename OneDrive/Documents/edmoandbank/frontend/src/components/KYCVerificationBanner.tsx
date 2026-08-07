import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Shield, AlertTriangle, Clock, X, ArrowRight, XCircle } from 'lucide-react';
import api from '../utils/api';

type KycStatus = 'none' | 'pending' | 'approved' | 'rejected';

const BANNER_KEY = 'kyc_banner_dismissed_v1';

const CONFIGS: Record<Exclude<KycStatus, 'approved'>, {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  cta: string;
  href: string;
  gradient: string;
  border: string;
  iconBg: string;
}> = {
  none: {
    icon: <Shield size={18} />,
    title: 'Verify Your Identity to Unlock Full Banking',
    subtitle: 'Complete identity verification to send money, apply for loans, and access all features.',
    cta: 'Start Verification',
    href: '/onboarding/kyc',
    gradient: 'from-amber-500/10 via-orange-500/5 to-transparent',
    border: 'border-amber-500/25',
    iconBg: 'bg-amber-500/20 text-amber-400',
  },
  pending: {
    icon: <Clock size={18} />,
    title: 'Identity Verification In Progress',
    subtitle: 'We\'re reviewing your documents. This usually takes 1–2 business days.',
    cta: 'Check Status',
    href: '/settings',
    gradient: 'from-blue-500/10 via-blue-500/5 to-transparent',
    border: 'border-blue-500/25',
    iconBg: 'bg-blue-500/20 text-blue-400',
  },
  rejected: {
    icon: <XCircle size={18} />,
    title: 'Verification Rejected — Action Required',
    subtitle: 'Your identity verification was not approved. Please resubmit with valid documents.',
    cta: 'Resubmit Now',
    href: '/onboarding/kyc',
    gradient: 'from-rose-500/10 via-rose-500/5 to-transparent',
    border: 'border-rose-500/25',
    iconBg: 'bg-rose-500/20 text-rose-400',
  },
};

const KYCVerificationBanner: React.FC = () => {
  const [status, setStatus] = useState<KycStatus>('none');
  const [dismissed, setDismissed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const isDismissed = sessionStorage.getItem(BANNER_KEY) === '1';
    if (isDismissed) { setDismissed(true); setLoaded(true); return; }

    api.get('/kyc/status')
      .then(res => {
        const s: KycStatus = res.data?.status || 'none';
        setStatus(s);
      })
      .catch(() => setStatus('none'))
      .finally(() => setLoaded(true));
  }, []);

  const handleDismiss = () => {
    sessionStorage.setItem(BANNER_KEY, '1');
    setDismissed(true);
  };

  if (!loaded || dismissed || status === 'approved') return null;

  const cfg = CONFIGS[status];

  return (
    <AnimatePresence>
      <motion.div
        key="kyc-banner"
        initial={{ opacity: 0, y: -16, height: 0 }}
        animate={{ opacity: 1, y: 0, height: 'auto' }}
        exit={{ opacity: 0, y: -16, height: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="overflow-hidden"
      >
        <div className={`mx-4 md:mx-8 mt-4 rounded-2xl border bg-gradient-to-r ${cfg.gradient} ${cfg.border} backdrop-blur-sm`}>
          <div className="flex items-center gap-4 px-5 py-3.5">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${cfg.iconBg}`}>
              {cfg.icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white">{cfg.title}</p>
              <p className="text-xs text-slate-400 truncate hidden sm:block">{cfg.subtitle}</p>
            </div>
            <Link
              to={cfg.href}
              className="flex items-center gap-1.5 text-xs font-bold text-white bg-white/10 hover:bg-white/15 border border-white/10 px-4 py-2 rounded-xl transition-all whitespace-nowrap flex-shrink-0"
            >
              {cfg.cta} <ArrowRight size={13} />
            </Link>
            <button
              onClick={handleDismiss}
              className="p-1.5 rounded-lg hover:bg-white/10 text-slate-500 hover:text-slate-300 transition-colors flex-shrink-0"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default KYCVerificationBanner;

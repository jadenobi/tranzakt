import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { PremiumCard, PremiumButton } from '../components';
import { 
  FiClock, FiShield, FiUploadCloud, FiPhone, 
  FiUser, FiFileText, FiCheck, FiX, FiAlertCircle 
} from 'react-icons/fi';
import api from '../utils/api';

const LimitedDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [kycData, setKycData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchKYC = async () => {
      try {
        const res = await api.get('/kyc/status');
        setKycData(res.data);
      } catch (err) {
        console.error('Failed to fetch KYC');
      } finally {
        setLoading(false);
      }
    };
    fetchKYC();
  }, []);

  const getStatusDisplay = () => {
    switch (user?.kycStatus) {
      case 'pending':
        return {
          title: 'Verification in Progress',
          icon: <FiClock className="text-emerald-400" />,
          color: 'text-emerald-400',
          bg: 'bg-emerald-500/10',
          desc: 'Our compliance team is currently reviewing your credentials. This typically takes 24-48 hours.'
        };
      case 'rejected':
        return {
          title: 'Verification Rejected',
          icon: <FiX className="text-rose-400" />,
          color: 'text-rose-400',
          bg: 'bg-rose-500/10',
          desc: 'Identification inconsistences detected. Please review your documents and resubmit.'
        };
      default:
        return {
          title: 'Action Required',
          icon: <FiAlertCircle className="text-amber-400" />,
          color: 'text-amber-400',
          bg: 'bg-amber-500/10',
          desc: 'Please complete your identity verification to unlock full banking features.'
        };
    }
  };

  const status = getStatusDisplay();

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl font-bold mb-2">
          Vault Status: <span className={status.color}>{status.title}</span>
        </h1>
        <p className="text-slate-400 text-sm max-w-2xl">
          Welcome, {user?.firstName}. Your account is currently in <span className="text-white font-bold">Limited Access Mode</span>. 
          Full features will be unlocked once your identity is verified.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Main Status Area */}
        <div className="lg:col-span-8 space-y-6">
          <PremiumCard className="relative overflow-hidden p-8 border-white/5 bg-gradient-to-br from-[#0f1629] to-[#0a1228]">
             <div className="relative z-10 flex flex-col md:flex-row gap-8 items-center md:items-start text-center md:text-left">
                <div className={`w-20 h-20 rounded-2xl ${status.bg} flex items-center justify-center text-3xl border border-white/5`}>
                   {status.icon}
                </div>
                <div className="flex-1">
                   <h2 className="text-2xl font-bold mb-3">{status.title}</h2>
                   <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                      {status.desc}
                   </p>
                   {user?.kycStatus === 'unverified' && (
                     <PremiumButton onClick={() => navigate('/onboarding/kyc')}>
                        Initialize Verification <FiShield className="ml-2" />
                     </PremiumButton>
                   )}
                   {user?.kycStatus === 'rejected' && (
                     <PremiumButton onClick={() => navigate('/onboarding/kyc')} className="bg-rose-600 hover:bg-rose-500">
                        Resubmit Credentials <FiUploadCloud className="ml-2" />
                     </PremiumButton>
                   )}
                </div>
             </div>
          </PremiumCard>

          {/* Account Overview (Limited) */}
          <div className="grid sm:grid-cols-2 gap-4">
             <PremiumCard className="p-6">
                <div className="flex items-center gap-3 mb-4">
                   <FiUser className="text-blue-400" />
                   <h3 className="font-bold text-sm uppercase tracking-widest text-slate-500">Identity Profile</h3>
                </div>
                <div className="space-y-3">
                   <div>
                      <p className="text-[10px] text-slate-600 uppercase font-black">Full Name</p>
                      <p className="text-white font-medium">{user?.firstName} {user?.lastName}</p>
                   </div>
                   <div>
                      <p className="text-[10px] text-slate-600 uppercase font-black">Account Tier</p>
                      <p className="text-white font-medium capitalize">{user?.accountTier || 'Regular'}</p>
                   </div>
                   <div>
                      <p className="text-[10px] text-slate-600 uppercase font-black">Country</p>
                      <p className="text-white font-medium">{user?.country || 'International'}</p>
                   </div>
                </div>
             </PremiumCard>

             <PremiumCard className="p-6">
                <div className="flex items-center gap-3 mb-4">
                   <FiShield className="text-emerald-400" />
                   <h3 className="font-bold text-sm uppercase tracking-widest text-slate-500">Security Stature</h3>
                </div>
                <div className="space-y-4">
                   <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-400">Email Verified</span>
                      <FiCheck className="text-emerald-500" />
                   </div>
                   <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-400">Identity Verification</span>
                      <span className={`text-[10px] uppercase font-black px-2 py-0.5 rounded ${status.bg} ${status.color}`}>
                        {user?.kycStatus || 'Incomplete'}
                      </span>
                   </div>
                   <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-400">2FA Matrix</span>
                      <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded bg-slate-800 text-slate-500">Inactive</span>
                   </div>
                </div>
             </PremiumCard>
          </div>
        </div>

        {/* Sidebar Actions */}
        <div className="lg:col-span-4 space-y-6">
           <PremiumCard className="p-6 bg-emerald-500/5 border-emerald-500/10">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                 <FiPhone className="text-emerald-400" /> Concierge Support
              </h3>
              <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                 Need assistance with your verification? Our elite support team is available 24/7 to guide you through the process.
              </p>
              <PremiumButton variant="secondary" className="w-full" onClick={() => window.open('mailto:support@edmoandbank.com?subject=Verification%20Support%20Request&body=Hello%20EdmoandBank%20Support%2C%0A%0AI%20need%20assistance%20with%20my%20account%20verification.%0A%0AName%3A%20' + encodeURIComponent((user?.firstName || '') + ' ' + (user?.lastName || '')) + '%0AEmail%3A%20' + encodeURIComponent(user?.email || ''), '_blank')}>
                 Contact Matrix Support
              </PremiumButton>
           </PremiumCard>

           <PremiumCard className="p-6">
              <h3 className="font-bold mb-4 flex items-center gap-2 text-rose-400">
                 <FiX className="text-rose-400" /> Restricted Features
              </h3>
              <ul className="space-y-3">
                 {['External Transfers', 'Bill Payments', 'Loan Access', 'Wealth & Investments'].map((f, i) => (
                   <li key={i} className="flex items-center gap-3 text-xs text-slate-600 opacity-60">
                      <FiX size={12} />
                      <span>{f}</span>
                   </li>
                 ))}
              </ul>
              <p className="text-[10px] text-slate-700 mt-6 italic">
                 Unlock these capabilities by completing identity verification.
              </p>
           </PremiumCard>
        </div>
      </div>
    </div>
  );
};

export default LimitedDashboard;

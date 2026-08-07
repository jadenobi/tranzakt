import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { PremiumCard, PremiumButton, PremiumInput } from '../components';
import {
  User, Shield, Bell, Palette, Lock, Settings2, Camera,
  Eye, EyeOff, Check, ChevronRight, Smartphone, Mail,
  MessageSquare, FileText, Moon, Sun, Monitor, Zap
} from 'lucide-react';
import api from '../utils/api';

const TABS = [
  { id: 'profile',       label: 'Profile',       icon: User },
  { id: 'identity',      label: 'Identity',       icon: Shield },
  { id: 'security',      label: 'Security',       icon: Lock },
  { id: 'notifications', label: 'Notifications',  icon: Bell },
  { id: 'appearance',    label: 'Appearance',     icon: Palette },
];

function pwStrength(p: string) {
  let s = 0;
  if (p.length >= 8) s++;
  if (p.length >= 12) s++;
  if (/[A-Z]/.test(p)) s++;
  if (/[0-9]/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Elite'];
  const colors = ['', 'bg-rose-500', 'bg-amber-500', 'bg-yellow-400', 'bg-blue-500', 'bg-emerald-500'];
  return { score: s, label: labels[Math.min(s, 5)], color: colors[Math.min(s, 5)] };
}

const Toggle: React.FC<{ value: boolean; onChange: () => void }> = ({ value, onChange }) => (
  <button onClick={onChange}
    className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${value ? 'bg-emerald-500' : 'bg-slate-700'}`}>
    <span className={`absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform duration-300 ${value ? 'translate-x-6' : ''}`} />
  </button>
);

const SettingsPage: React.FC = () => {
  const { user, updateProfile } = useAuthStore();
  const fileRef = useRef<HTMLInputElement>(null);

  const [tab, setTab] = useState('profile');
  const [avatarPreview, setAvatarPreview] = useState<string>(user?.avatarUrl || localStorage.getItem('avatar_url') || '');
  const [profile, setProfile] = useState({ firstName: user?.firstName || '', lastName: user?.lastName || '', phone: (user as any)?.phone || '', email: user?.email || '' });
  const [savingProfile, setSavingProfile] = useState(false);

  const [kycStatus, setKycStatus] = useState<'none'|'pending'|'approved'|'rejected'>('none');
  const [kycLoading, setKycLoading] = useState(true);

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [changingPw, setChangingPw] = useState(false);
  const [twoFA, setTwoFA] = useState(false);

  const [notifs, setNotifs] = useState({ email: true, sms: false, push: true, weekly: true, transactions: true, security: true });
  const [theme, setTheme] = useState<'dark'|'light'|'system'>('dark');

  useEffect(() => {
    if (user) {
      setProfile({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: (user as any).phone || '',
        email: user.email || ''
      });
      setAvatarPreview(user.avatarUrl || '');
    }
  }, [user]);

  useEffect(() => {
    api.get('/kyc/status').then(r => setKycStatus(r.data?.status || 'none')).catch(() => {}).finally(() => setKycLoading(false));
  }, []);

  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error('Image too large', { description: 'Max 2MB allowed.' }); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const url = ev.target?.result as string;
      setAvatarPreview(url);
      localStorage.setItem('avatar_url', url);
      toast.success('Avatar selected! Click Save Changes to apply.', { duration: 4000 });
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      await updateProfile({ 
        firstName: profile.firstName, 
        lastName: profile.lastName, 
        phone: profile.phone,
        email: profile.email,
        avatarUrl: avatarPreview 
      });
      toast.success('Profile saved', { description: 'Your changes have been applied.' });
    } catch (e: any) { toast.error('Failed to save', { description: e.message }); }
    finally { setSavingProfile(false); }
  };

  const handleChangePw = async () => {
    if (!currentPw || newPw.length < 8) { toast.error('Password too short', { description: 'Minimum 8 characters required.' }); return; }
    setChangingPw(true);
    try {
      await api.put('/auth/change-password', { currentPassword: currentPw, newPassword: newPw });
      toast.success('Password changed!');
      setCurrentPw(''); setNewPw('');
    } catch (e: any) { toast.error('Failed', { description: e.response?.data?.message || e.message }); }
    finally { setChangingPw(false); }
  };

  const strength = pwStrength(newPw);

  const KYC_BADGES: Record<string, { label: string; color: string; bg: string }> = {
    none:     { label: 'Not Started', color: 'text-amber-400', bg: 'bg-amber-500/15 border-amber-500/25' },
    pending:  { label: 'Under Review', color: 'text-blue-400',  bg: 'bg-blue-500/15 border-blue-500/25' },
    approved: { label: 'Verified ✓',   color: 'text-emerald-400', bg: 'bg-emerald-500/15 border-emerald-500/25' },
    rejected: { label: 'Rejected',     color: 'text-rose-400',  bg: 'bg-rose-500/15 border-rose-500/25' },
  };

  return (
    <div className="max-w-4xl mx-auto pb-16">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold mb-1">Settings</h1>
        <p className="text-slate-400 text-sm">Manage your profile, security, and preferences.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-4 mb-8 hide-scrollbar">
        {TABS.map(t => {
          const Icon = t.icon;
          return (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full whitespace-nowrap text-sm font-bold tracking-wide transition-all duration-200 ${
                tab === t.id
                  ? 'bg-emerald-500 text-slate-900 shadow-[0_0_20px_rgba(16,185,129,0.3)]'
                  : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white border border-white/5'
              }`}>
              <Icon size={15} />
              {t.label}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">

        {/* ── PROFILE TAB ── */}
        {tab === 'profile' && (
          <motion.div key="profile" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-6">
            <PremiumCard>
              <h2 className="font-bold text-lg mb-6 text-white">Profile Picture</h2>
              <div className="flex items-center gap-6">
                <div className="relative group">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-white/10 bg-gradient-to-br from-emerald-500/30 to-blue-500/30 flex items-center justify-center flex-shrink-0">
                    {avatarPreview
                      ? <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                      : <span className="text-3xl font-bold text-white">{user?.firstName?.[0] || 'U'}</span>}
                  </div>
                  <button onClick={() => fileRef.current?.click()}
                    className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity">
                    <Camera size={20} className="text-white" />
                  </button>
                  <input ref={fileRef} type="file" accept="image/*" onChange={handleAvatarFile} className="hidden" />
                </div>
                <div>
                  <p className="font-semibold text-white mb-1">{user?.firstName} {user?.lastName}</p>
                  <p className="text-sm text-slate-400 mb-3">{user?.email}</p>
                  <button onClick={() => fileRef.current?.click()}
                    className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors">
                    <Camera size={12} /> Change photo
                  </button>
                </div>
              </div>
            </PremiumCard>

            <PremiumCard>
              <h2 className="font-bold text-lg mb-6 text-white">Personal Information</h2>
              <div className="space-y-5 max-w-lg">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-500 tracking-widest">First Name</label>
                    <PremiumInput value={profile.firstName} onChange={e => setProfile(p => ({ ...p, firstName: e.target.value }))} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-500 tracking-widest">Last Name</label>
                    <PremiumInput value={profile.lastName} onChange={e => setProfile(p => ({ ...p, lastName: e.target.value }))} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-slate-500 tracking-widest">Phone</label>
                  <PremiumInput value={profile.phone} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} placeholder="+1 (000) 000-0000" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-slate-500 tracking-widest">Email</label>
                  <PremiumInput value={profile.email} onChange={e => setProfile(p => ({ ...p, email: e.target.value }))} />
                </div>
                <PremiumButton onClick={handleSaveProfile} loading={savingProfile} className="mt-2">
                  Save Changes <Check size={15} className="ml-2" />
                </PremiumButton>
              </div>
            </PremiumCard>
          </motion.div>
        )}

        {/* ── IDENTITY TAB ── */}
        {tab === 'identity' && (
          <motion.div key="identity" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-6">
            <PremiumCard>
              <h2 className="font-bold text-lg mb-2 text-white">Identity Verification (KYC)</h2>
              <p className="text-sm text-slate-400 mb-6">Verify your identity to unlock full banking features — transfers, loans, and higher limits.</p>
              {kycLoading ? (
                <div className="h-24 flex items-center justify-center"><div className="w-8 h-8 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" /></div>
              ) : (
                <div className="space-y-6">
                  <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-bold ${KYC_BADGES[kycStatus].bg} ${KYC_BADGES[kycStatus].color}`}>
                    <Shield size={14} />
                    {KYC_BADGES[kycStatus].label}
                  </div>

                  {kycStatus === 'approved' && (
                    <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                      <p className="font-bold text-emerald-400 mb-1">Identity Verified</p>
                      <p className="text-sm text-slate-400">You have full access to all banking features.</p>
                    </div>
                  )}

                  {kycStatus === 'pending' && (
                    <div className="p-5 rounded-2xl bg-blue-500/10 border border-blue-500/20">
                      <p className="font-bold text-blue-400 mb-1">Verification In Progress</p>
                      <p className="text-sm text-slate-400">We're reviewing your documents. Usually takes 1–2 business days.</p>
                    </div>
                  )}

                  {(kycStatus === 'none' || kycStatus === 'rejected') && (
                    <div className="space-y-4">
                      {kycStatus === 'rejected' && (
                        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20">
                          <p className="text-sm text-rose-300">Your previous submission was rejected. Please resubmit with valid documents.</p>
                        </div>
                      )}
                      <div className="grid sm:grid-cols-3 gap-4 text-center">
                        {[
                          { step: '1', label: 'Personal Info', desc: 'Name, DOB, SSN' },
                          { step: '2', label: 'Address', desc: 'Residential details' },
                          { step: '3', label: 'Documents', desc: 'Gov. ID + proof' },
                        ].map(s => (
                          <div key={s.step} className="p-4 rounded-2xl bg-white/3 border border-white/5">
                            <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 text-sm font-bold flex items-center justify-center mx-auto mb-2">{s.step}</div>
                            <p className="font-bold text-white text-sm">{s.label}</p>
                            <p className="text-xs text-slate-500">{s.desc}</p>
                          </div>
                        ))}
                      </div>
                      <Link to="/onboarding/kyc">
                        <PremiumButton className="w-full sm:w-auto">
                          {kycStatus === 'rejected' ? 'Resubmit Verification' : 'Start Identity Verification'} <ChevronRight size={15} className="ml-1" />
                        </PremiumButton>
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </PremiumCard>
          </motion.div>
        )}

        {/* ── SECURITY TAB ── */}
        {tab === 'security' && (
          <motion.div key="security" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-6">
            <PremiumCard>
              <h2 className="font-bold text-lg mb-6 text-white">Change Password</h2>
              <div className="space-y-4 max-w-md">
                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-slate-500 tracking-widest">Current Password</label>
                  <div className="relative">
                    <PremiumInput type={showCurrent ? 'text' : 'password'} value={currentPw} onChange={e => setCurrentPw(e.target.value)} />
                    <button onClick={() => setShowCurrent(v => !v)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors">
                      {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-slate-500 tracking-widest">New Password</label>
                  <div className="relative">
                    <PremiumInput type={showNew ? 'text' : 'password'} value={newPw} onChange={e => setNewPw(e.target.value)} />
                    <button onClick={() => setShowNew(v => !v)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors">
                      {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {newPw && (
                    <div className="mt-2">
                      <div className="flex gap-1 mb-1">{[1,2,3,4,5].map(i => (
                        <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i <= strength.score ? strength.color : 'bg-white/10'}`} />
                      ))}</div>
                      <p className="text-[10px] font-bold text-slate-400">Strength: <span className={strength.score >= 4 ? 'text-emerald-400' : strength.score >= 3 ? 'text-blue-400' : 'text-amber-400'}>{strength.label}</span></p>
                    </div>
                  )}
                </div>
                <PremiumButton onClick={handleChangePw} loading={changingPw}>Update Password</PremiumButton>
              </div>
            </PremiumCard>

            <PremiumCard>
              <h2 className="font-bold text-lg mb-4 text-white">Two-Factor Authentication</h2>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-300 mb-1">Add an extra layer of security to your account.</p>
                  <p className="text-xs text-slate-500">Requires a code from your authenticator app on each login.</p>
                </div>
                <Toggle value={twoFA} onChange={() => {
                  setTwoFA(v => !v);
                  toast.success(!twoFA ? '2FA Enabled' : '2FA Disabled');
                }} />
              </div>
            </PremiumCard>

            <PremiumCard>
              <h2 className="font-bold text-lg mb-4 text-white">Active Sessions</h2>
              <div className="space-y-3">
                {[
                  { device: 'Chrome on Windows', location: 'Lagos, NG', time: 'Now (current)', current: true },
                  { device: 'Safari on iPhone', location: 'Abuja, NG', time: '2 hours ago', current: false },
                ].map((s, i) => (
                  <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-white/3 border border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center"><Smartphone size={16} className="text-slate-400" /></div>
                      <div>
                        <p className="text-sm font-bold text-white">{s.device}</p>
                        <p className="text-xs text-slate-500">{s.location} · {s.time}</p>
                      </div>
                    </div>
                    {s.current
                      ? <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-full">Active</span>
                      : <button onClick={() => toast.success('Session revoked')} className="text-xs font-bold text-rose-400 hover:text-rose-300 transition-colors">Revoke</button>}
                  </div>
                ))}
              </div>
            </PremiumCard>
          </motion.div>
        )}

        {/* ── NOTIFICATIONS TAB ── */}
        {tab === 'notifications' && (
          <motion.div key="notifications" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            <PremiumCard>
              <h2 className="font-bold text-lg mb-6 text-white">Notification Preferences</h2>
              <div className="space-y-4 max-w-lg">
                {([
                  { key: 'email',        icon: Mail,          label: 'Email Alerts',        desc: 'Important account updates via email.' },
                  { key: 'sms',          icon: MessageSquare, label: 'SMS Alerts',           desc: 'High-priority alerts via text message.' },
                  { key: 'push',         icon: Smartphone,    label: 'Push Notifications',  desc: 'Instant alerts on your mobile device.' },
                  { key: 'transactions', icon: Zap,           label: 'Transaction Alerts',  desc: 'Every debit and credit on your account.' },
                  { key: 'weekly',       icon: FileText,      label: 'Weekly Summary',      desc: 'Curated 7-day financial report.' },
                  { key: 'security',     icon: Shield,        label: 'Security Alerts',     desc: 'Login attempts and suspicious activity.' },
                ] as Array<{ key: keyof typeof notifs; icon: any; label: string; desc: string }>).map(n => {
                  const Icon = n.icon;
                  return (
                    <div key={n.key} className="flex items-center justify-between p-4 rounded-xl bg-white/3 border border-white/5 hover:bg-white/5 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center"><Icon size={16} className="text-slate-400" /></div>
                        <div>
                          <p className="text-sm font-bold text-white">{n.label}</p>
                          <p className="text-xs text-slate-500">{n.desc}</p>
                        </div>
                      </div>
                      <Toggle value={notifs[n.key]} onChange={() => {
                        setNotifs(p => ({ ...p, [n.key]: !p[n.key] }));
                        toast.success(`${n.label} ${!notifs[n.key] ? 'enabled' : 'disabled'}`);
                      }} />
                    </div>
                  );
                })}
              </div>
            </PremiumCard>
          </motion.div>
        )}

        {/* ── APPEARANCE TAB ── */}
        {tab === 'appearance' && (
          <motion.div key="appearance" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            <PremiumCard>
              <h2 className="font-bold text-lg mb-6 text-white">Theme</h2>
              <div className="grid grid-cols-3 gap-4 max-w-sm">
                {([
                  { id: 'dark',   icon: Moon,    label: 'Dark' },
                  { id: 'light',  icon: Sun,     label: 'Light' },
                  { id: 'system', icon: Monitor, label: 'System' },
                ] as Array<{ id: typeof theme; icon: any; label: string }>).map(t => {
                  const Icon = t.icon;
                  return (
                    <button key={t.id} onClick={() => { setTheme(t.id); toast.success(`${t.label} mode activated`); }}
                      className={`p-4 rounded-2xl border text-center transition-all ${theme === t.id ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400' : 'border-white/5 bg-white/3 text-slate-400 hover:bg-white/5'}`}>
                      <Icon size={22} className="mx-auto mb-2" />
                      <p className="text-xs font-bold">{t.label}</p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-8">
                <h3 className="font-bold text-white mb-4">Accent Color</h3>
                <div className="flex gap-3">
                  {['#00e5a0', '#4f8ef7', '#8b5cf6', '#f59e0b', '#ef4444', '#ec4899'].map(c => (
                    <button key={c} onClick={() => toast.success('Accent updated')}
                      className="w-8 h-8 rounded-full border-2 border-transparent hover:border-white/40 transition-all hover:scale-110"
                      style={{ background: c }} />
                  ))}
                </div>
              </div>
            </PremiumCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SettingsPage;

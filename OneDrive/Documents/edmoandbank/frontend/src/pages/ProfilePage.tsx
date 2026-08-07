import React, { useState } from 'react';
import { FiUser, FiLock, FiBell, FiShield, FiLogOut, FiEye, FiEyeOff, FiCheck, FiX } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { PremiumCard, PremiumButton, PremiumInput } from '../components';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';

interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  accountType: string;
  createdAt: string;
}

const ProfilePage: React.FC = () => {
  const { user, updateProfile } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'profile' | 'password' | 'notifications'>('profile');
  const [editMode, setEditMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('All passphrase fields required.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passphrase mismatch! Re-verify matrix.', { icon: <FiX /> });
      return;
    }

    setIsLoading(true);
    try {
      await api.post('/auth/change-password', {
        currentPassword,
        newPassword
      });
      toast.success('Cryptographic keys rotated successfully.', { icon: <FiShield /> });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Key rotation failed. Verify current credentials.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const [formData, setFormData] = useState<UserProfile>({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    accountType: user?.role === 'admin' ? 'Institutional' : 'Personal',
    createdAt: user?.createdAt || new Date().toISOString()
  });

  const [profile, setProfile] = useState<UserProfile>(formData);

  // Sync with user data if it loads later
  React.useEffect(() => {
    if (user) {
      const initialData = {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone || '',
        accountType: user.role === 'admin' ? 'Institutional' : 'Personal',
        createdAt: user.createdAt
      };
      setFormData(initialData);
      setProfile(initialData);
    }
  }, [user]);

  const handleSaveProfile = async () => {
    setIsLoading(true);
    try {
      await updateProfile({
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
        email: formData.email
      });
      setProfile(formData);
      setEditMode(false);
      toast.success('Identity profile synchronized!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update identity profile');
    } finally {
      setIsLoading(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Identity Core', icon: FiUser },
    { id: 'password', label: 'Security Keys', icon: FiLock },
    { id: 'notifications', label: 'Event Horizon', icon: FiBell },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12 relative">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-4">
        <div>
          <h1 className="font-display text-3xl font-bold mb-2">Command Profile</h1>
          <p className="text-slate-400 text-sm">Manage your institutional identity parameters and notification hooks.</p>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-4 hide-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-6 py-3 rounded-full whitespace-nowrap text-sm font-bold tracking-widest uppercase transition-all duration-300 ${
                activeTab === tab.id 
                  ? 'bg-emerald-500 text-slate-900 shadow-[0_0_15px_rgba(16,185,129,0.3)]' 
                  : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white border border-white/5'
              }`}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      <PremiumCard className="relative overflow-hidden z-10 bg-[#0f1629]/80 border-white/5 backdrop-blur-2xl">
         <AnimatePresence mode="wait">
            {activeTab === 'profile' && (
              <motion.div key="profile" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                <div className="flex items-center justify-between pb-4 border-b border-white/5">
                  <h2 className="font-display text-xl font-bold">Constituent Data</h2>
                  <PremiumButton 
                    variant={editMode ? "danger" : "secondary"}
                    onClick={() => {
                       if (editMode) setFormData(profile);
                       setEditMode(!editMode);
                    }}
                  >
                    {editMode ? 'Abort Edits' : 'Modify Record'}
                  </PremiumButton>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Given Name</label>
                    <PremiumInput
                      disabled={!editMode}
                      value={editMode ? formData.firstName : profile.firstName}
                      onChange={(e) => editMode && setFormData({...formData, firstName: e.target.value})}
                      className={editMode ? '' : 'opacity-70'}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Surname</label>
                    <PremiumInput
                      disabled={!editMode}
                      value={editMode ? formData.lastName : profile.lastName}
                      onChange={(e) => editMode && setFormData({...formData, lastName: e.target.value})}
                      className={editMode ? '' : 'opacity-70'}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Comms Protocol (Email)</label>
                    <PremiumInput
                      disabled={!editMode}
                      value={editMode ? formData.email : profile.email}
                      onChange={(e) => editMode && setFormData({...formData, email: e.target.value})}
                      className={editMode ? '' : 'opacity-70'}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Terminal Dispatch (Phone)</label>
                    <PremiumInput
                      disabled={!editMode}
                      value={editMode ? formData.phone : profile.phone}
                      onChange={(e) => editMode && setFormData({...formData, phone: e.target.value})}
                      className={editMode ? '' : 'opacity-70'}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Tier Designation</label>
                    <PremiumInput disabled value={profile.accountType} className="opacity-50 !border-dashed" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Genesis Date</label>
                    <PremiumInput disabled value={new Date(profile.createdAt).toLocaleDateString()} className="opacity-50 !border-dashed" />
                  </div>
                </div>

                {editMode && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="pt-4 border-t border-white/5">
                    <PremiumButton onClick={handleSaveProfile} className="w-full" disabled={isLoading}>
                      {isLoading ? 'Synchronizing...' : 'Encode Changes'} <FiCheck className="ml-2" />
                    </PremiumButton>
                  </motion.div>
                )}
              </motion.div>
            )}

            {activeTab === 'password' && (
              <motion.div key="password" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8 max-w-xl mx-auto">
                <div className="text-center pb-6 border-b border-white/5">
                   <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-3xl mx-auto mb-4"><FiLock /></div>
                   <h2 className="font-display text-xl font-bold">Passphrase Rotation</h2>
                   <p className="text-sm text-slate-400 mt-2">Deploy new cryptographic keys for sector access.</p>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Current Signature</label>
                    <PremiumInput
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="••••••••"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">New Signature</label>
                    <div className="relative">
                      <PremiumInput
                        type={showPassword ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                      />
                      <button onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-400 transition-colors">
                        {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Confirm Signature</label>
                    <PremiumInput
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                    />
                  </div>

                  <PremiumButton onClick={handleChangePassword} className="w-full justify-center" disabled={isLoading}>
                     {isLoading ? 'Deploying...' : 'Deploy Sequence'}
                  </PremiumButton>
                </div>
              </motion.div>
            )}

            {activeTab === 'notifications' && (
              <motion.div key="notifications" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div className="pb-4 border-b border-white/5 flex justify-between items-end">
                   <div>
                     <h2 className="font-display text-xl font-bold">Telemetry Hooks</h2>
                     <p className="text-sm text-slate-400 mt-1">Configure event broadcasting streams.</p>
                   </div>
                </div>

                <div className="space-y-3">
                  {[
                    { label: 'Network Intercom (Email)', description: 'Receive end-of-day ledgers and login alerts.', active: true },
                    { label: 'Tactical SMS', description: 'Immediate warnings for outbound transactions.', active: false },
                    { label: 'Push Directives', description: 'Realtime mobile app notifications.', active: true },
                    { label: 'Market Horizons', description: 'Weekly AI-curated opportunity briefs.', active: true }
                  ].map((item, i) => (
                    <PremiumCard key={i} noPadding className="bg-white/3 border-white/5 hover:bg-white/5 transition-colors">
                       <div className="p-4 flex items-center justify-between">
                         <div>
                           <p className="font-bold text-white mb-1">{item.label}</p>
                           <p className="text-xs text-slate-400">{item.description}</p>
                         </div>
                         <button className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${item.active ? 'bg-emerald-500' : 'bg-slate-700'}`}>
                           <span className={`absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform duration-300 ${item.active ? 'translate-x-6' : 'translate-x-0'}`} />
                         </button>
                       </div>
                    </PremiumCard>
                  ))}
                </div>
              </motion.div>
            )}
         </AnimatePresence>
      </PremiumCard>
    </div>
  );
};

export default ProfilePage;

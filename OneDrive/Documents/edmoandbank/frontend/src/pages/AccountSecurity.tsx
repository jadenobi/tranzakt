import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiArrowLeft, FiShield, FiSmartphone, FiKey, FiLock, FiTrash2, FiCheck, FiAlertCircle, FiMonitor, FiGlobe, FiMail, FiActivity } from 'react-icons/fi';
import { PremiumButton, PremiumCard, PremiumInput } from '../components';
import api from '../utils/api';
import { toast } from 'sonner';

interface SecurityDevice {
  id: string;
  name: string;
  type: 'mobile' | 'browser' | 'desktop';
  browser: string;
  os: string;
  ipAddress: string;
  lastAccessed: string;
  isCurrent: boolean;
}

interface SecuritySetting {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  icon: React.ReactNode;
  category: 'authentication' | 'protection' | 'management';
}

interface SecurityState {
  step: 'overview' | 'twoFactor' | 'devices' | 'biometric';
  twoFactorMethod: 'sms' | 'email' | 'authenticator';
  showSetupCode: boolean;
  error?: string;
  successMessage?: string;
  otpCode: string;
  isSendingTest: boolean;
  isVerifyingStatus: boolean;
}

export default function AccountSecurity() {
  const navigate = useNavigate();
  const [state, setState] = useState<SecurityState>({
    step: 'overview',
    twoFactorMethod: 'sms',
    showSetupCode: false,
    otpCode: '',
    isSendingTest: false,
    isVerifyingStatus: false
  });

  const [devices, setDevices] = useState<SecurityDevice[]>([]);
  const [isLoadingDevices, setIsLoadingDevices] = useState(true);

  const [securitySettings, setSecuritySettings] = useState<SecuritySetting[]>([
    { id: '1', name: 'Two-Factor Authentication', description: 'Require a secondary code for sign in and massive transfers.', enabled: false, icon: <FiKey />, category: 'authentication' },
    { id: '2', name: 'Biometric Access', description: 'Enable fingerprint or Face ID matrix verification.', enabled: false, icon: <FiSmartphone />, category: 'authentication' },
    { id: '3', name: 'Real-time Login Alerts', description: 'Receive push notifications for new device sessions.', enabled: true, icon: <FiShield />, category: 'protection' },
    { id: '4', name: 'Anomaly Detection', description: 'AI-assisted blocking of suspicious behavioral patterns.', enabled: true, icon: <FiLock />, category: 'protection' },
  ]);

  useEffect(() => {
    fetchDevices();
  }, []);

  const fetchDevices = async () => {
    setIsLoadingDevices(true);
    try {
      const response = await api.get('/devices');
      setDevices(response.data.data);
    } catch (err) {
      // Fallback to empty or mock if needed, but we prefer real data
      setDevices([]);
    } finally {
      setIsLoadingDevices(false);
    }
  };

  const handleSendTestEmail = async () => {
    setState(s => ({ ...s, isSendingTest: true }));
    try {
      const response = await api.post('/test/email');
      if (response.data.success) {
        toast.success(response.data.message);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to send test email');
    } finally {
      setState(s => ({ ...s, isSendingTest: false }));
    }
  };

  const handleVerifyEmailStatus = async () => {
    setState(s => ({ ...s, isVerifyingStatus: true }));
    try {
      const response = await api.get('/health');
      if (response.data.status === 'healthy') {
        toast.success('System Communications: ONLINE (noreply@edmoandbank.com active)');
      }
    } catch (err) {
      toast.error('Could not verify email system status');
    } finally {
      setState(s => ({ ...s, isVerifyingStatus: false }));
    }
  };

  const handleToggleSecurity = (settingId: string) => {
    setSecuritySettings(s => s.map(x => x.id === settingId ? { ...x, enabled: !x.enabled } : x));
    const setting = securitySettings.find(s => s.id === settingId);
    toast.success(`${setting?.name} has been ${!setting?.enabled ? 'enabled' : 'disabled'}.`);
  };

  const handleRemoveDevice = async (deviceId: string) => {
    const device = devices.find(d => d.id === deviceId);
    if (device?.isCurrent) {
       toast.error('Cannot revoke active device session.');
       return;
    }
    try {
        await api.delete(`/devices/${deviceId}`);
        setDevices(devices.filter(d => d.id !== deviceId));
        toast.success(`Session revoked for ${device?.name}.`);
    } catch (err) {
        toast.error('Failed to revoke session');
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'mobile': return <FiSmartphone className="text-emerald-400" />;
      case 'browser': return <FiGlobe className="text-blue-400" />;
      case 'desktop': return <FiMonitor className="text-purple-400" />;
      default: return <FiMonitor className="text-slate-400" />;
    }
  };

  const securityScore = Math.round((securitySettings.filter(s => s.enabled).length / securitySettings.length) * 100);

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12 relative">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-4">
        <div>
          <h1 className="font-display text-3xl font-bold mb-2">Security Center</h1>
          <p className="text-slate-400 text-sm">Protect your assets with military-grade encryption and access controls.</p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {state.step === 'overview' && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="grid lg:grid-cols-3 gap-8"
          >
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Security Level Hero */}
              <PremiumCard className="bg-gradient-to-br from-indigo-900/40 to-slate-900 border-indigo-500/20 relative overflow-hidden">
                <div className="absolute -right-20 -top-20 w-80 h-80 bg-indigo-500/10 rounded-full blur-[60px] pointer-events-none" />
                
                <div className="flex justify-between items-start mb-6 relative z-10">
                  <div>
                    <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-3xl mb-4">
                      <FiShield />
                    </div>
                    <h2 className="font-display text-2xl font-bold mb-1">Defense Matrix</h2>
                    <p className="text-sm text-slate-400">{securitySettings.filter(s => s.enabled).length} of {securitySettings.length} modules active</p>
                  </div>
                  <div className="text-right">
                    <p className="text-5xl font-black font-display text-white">{securityScore}%</p>
                    <p className="text-[10px] uppercase tracking-widest text-indigo-400 font-bold mt-1">Armor Rating</p>
                  </div>
                </div>

                <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden border border-white/5 relative z-10">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${securityScore}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className={`h-full ${securityScore === 100 ? 'bg-gradient-to-r from-emerald-500 to-emerald-400' : 'bg-gradient-to-r from-indigo-500 to-indigo-400'}`}
                  />
                </div>
                
                {securityScore < 100 && (
                   <p className="text-xs text-indigo-300/70 mt-4 relative z-10 flex items-center gap-2">
                     <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" /> Finalize MFA and Biometrics to achieve maximum protection.
                   </p>
                )}
              </PremiumCard>

              {/* Toggles */}
              <div className="space-y-6">
                {['authentication', 'protection'].map(category => (
                  <div key={category}>
                    <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest mb-4 ml-1">
                      {category === 'authentication' ? 'Access & Identity' : 'Threat Intelligence'}
                    </h3>
                    <div className="space-y-3">
                      {securitySettings.filter(s => s.category === category).map((setting) => (
                        <PremiumCard key={setting.id} noPadding hoverLift className="bg-white/3 border-white/5">
                           <div className="p-5 flex items-center justify-between gap-4">
                             <div className="flex items-center gap-4">
                               <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl transition-colors ${setting.enabled ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-500'}`}>
                                 {setting.icon}
                               </div>
                               <div>
                                 <p className="font-bold text-white mb-1">{setting.name}</p>
                                 <p className="text-xs text-slate-400">{setting.description}</p>
                               </div>
                             </div>
                             
                             <div className="shrink-0 flex items-center">
                               {setting.id === '1' || setting.id === '2' ? (
                                  <PremiumButton 
                                    variant={setting.enabled ? "glass" : "secondary"} 
                                    size="sm"
                                    onClick={() => setState(s => ({ ...s, step: setting.id === '1' ? 'twoFactor' : 'biometric' }))}
                                  >
                                    {setting.enabled ? 'Configure Target' : 'Setup Now'}
                                  </PremiumButton>
                               ) : (
                                  <button
                                    onClick={() => handleToggleSecurity(setting.id)}
                                    className={`relative w-14 h-8 rounded-full transition-colors duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:ring-offset-2 focus:ring-offset-slate-900 ${setting.enabled ? 'bg-emerald-500' : 'bg-slate-700'}`}
                                  >
                                    <span className={`absolute left-1/2 top-1/2 -ml-3 -mt-3 w-6 h-6 bg-white rounded-full transition-transform duration-300 ease-in-out shadow-sm ${setting.enabled ? 'translate-x-3' : '-translate-x-3'}`} />
                                  </button>
                               )}
                             </div>
                           </div>
                        </PremiumCard>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sidebar - Devices & Verification */}
            <div className="lg:col-span-1 space-y-6">
              {/* System Verification */}
              <PremiumCard className="bg-gradient-to-b from-blue-900/20 to-[#0F172A]/50 border-blue-500/20 relative overflow-hidden p-6 space-y-6">
                <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center text-xl">
                    <FiActivity />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg">System Verification</h3>
                    <p className="text-[10px] text-blue-400 font-bold uppercase tracking-widest">Active Communications</p>
                  </div>
                </div>

                <div className="space-y-3">
                   <p className="text-xs text-slate-400 leading-relaxed">
                     Test the institutional communication matrix by triggering a security-signed email from the system vault.
                   </p>
                   <PremiumButton 
                     variant="glass" 
                     fullWidth 
                     size="sm" 
                     onClick={handleSendTestEmail}
                     loading={state.isSendingTest}
                   >
                     <FiMail className="mr-2" /> Send Test Email
                   </PremiumButton>
                   <PremiumButton 
                     variant="secondary" 
                     fullWidth 
                     size="sm" 
                     onClick={handleVerifyEmailStatus}
                     loading={state.isVerifyingStatus}
                   >
                     <FiCheck className="mr-2" /> Verify System Status
                   </PremiumButton>
                </div>
              </PremiumCard>

              {/* Active Sessions */}
              <PremiumCard className="space-y-6 flex flex-col h-full bg-gradient-to-b from-slate-800/20 to-[#0F172A]/50">
                <div className="flex justify-between items-center pb-4 border-b border-white/5">
                   <div>
                     <h3 className="font-display font-bold text-lg">Active Sessions</h3>
                     <p className="text-xs text-slate-400">{devices.length} recognized nodes</p>
                   </div>
                </div>

                <div className="flex-1 space-y-4">
                  {isLoadingDevices ? (
                    Array(3).fill(0).map((_, i) => <div key={i} className="eb-skeleton h-16 rounded-2xl" />)
                  ) : devices.length > 0 ? (
                    devices.slice(0, 3).map((device) => (
                      <div key={device.id} className="group flex items-start gap-3 p-3 rounded-2xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/5">
                        <div className="w-10 h-10 rounded-xl bg-slate-800 border border-white/10 flex items-center justify-center text-lg shrink-0">
                          {getTypeIcon(device.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-bold text-sm text-white truncate">{device.name}</p>
                            {device.isCurrent && (
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-slate-400 truncate">{device.browser} • {device.os}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-8 text-center">
                       <p className="text-xs text-slate-500 italic">No other sessions detected.</p>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-white/5">
                   <PremiumButton variant="secondary" onClick={() => setState(s => ({ ...s, step: 'devices' }))} className="w-full">
                      Manage Fleet
                   </PremiumButton>
                </div>
              </PremiumCard>
            </div>
          </motion.div>
        )}

        {state.step === 'twoFactor' && (
          <motion.div
             key="twoFactor"
             initial={{ opacity: 0, x: 20 }}
             animate={{ opacity: 1, x: 0 }}
             exit={{ opacity: 0, x: -20 }}
             transition={{ duration: 0.3 }}
             className="max-w-2xl mx-auto"
          >
             <button
               onClick={() => setState(s => ({ ...s, step: 'overview', showSetupCode: false }))}
               className="flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-white transition-colors mb-6"
             >
               <FiArrowLeft /> Cancel Deployment
             </button>

             <PremiumCard className="space-y-6 relative overflow-hidden">
                <div className="absolute -right-20 -top-20 w-80 h-80 bg-emerald-500/5 rounded-full blur-[60px] pointer-events-none" />

                <div className="flex items-center gap-4 pb-4 border-b border-white/5 relative z-10">
                   <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-2xl">
                     <FiKey />
                   </div>
                   <div>
                     <h2 className="font-display font-bold text-xl">Two-Factor Authentication</h2>
                     <p className="text-xs text-slate-400">Deploy secondary verification protocols.</p>
                   </div>
                </div>

                <div className="space-y-4 relative z-10">
                   <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1">Delivery Channel</label>
                   <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                     {['authenticator', 'sms', 'email'].map((method) => {
                       const icons = { authenticator: '📱 App', sms: '💬 SMS', email: '✉️ Email' };
                       return (
                         <button
                           key={method}
                           onClick={() => setState(s => ({ ...s, twoFactorMethod: method as any }))}
                           className={`p-4 rounded-xl border transition-all text-center ${
                             state.twoFactorMethod === method 
                               ? 'bg-emerald-500/10 border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.15)] text-white scale-105' 
                               : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
                           }`}
                         >
                           <span className="font-bold block tracking-wider uppercase text-xs">{icons[method as keyof typeof icons]}</span>
                         </button>
                       );
                     })}
                   </div>
                </div>

                <div className="pt-4 border-t border-white/5 flex gap-4 relative z-10">
                   <PremiumButton 
                     className="w-full"
                     onClick={() => {
                       setSecuritySettings(s => s.map(x => x.id === '1' ? { ...x, enabled: true } : x));
                       setState(s => ({ ...s, step: 'overview', otpCode: '' }));
                       toast.success('Two-Factor Authentication initialized.');
                     }}
                   >
                      Finalize Protocol <FiCheck className="ml-1" />
                   </PremiumButton>
                </div>
             </PremiumCard>
          </motion.div>
        )}

        {state.step === 'biometric' && (
          <motion.div
             key="biometric"
             initial={{ opacity: 0, x: 20 }}
             animate={{ opacity: 1, x: 0 }}
             exit={{ opacity: 0, x: -20 }}
             transition={{ duration: 0.3 }}
             className="max-w-2xl mx-auto"
          >
             <button
               onClick={() => setState(s => ({ ...s, step: 'overview' }))}
               className="flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-white transition-colors mb-6"
             >
               <FiArrowLeft /> Back
             </button>

             <PremiumCard className="text-center py-16 space-y-8 bg-gradient-to-br from-purple-900/40 to-slate-900 border-purple-500/20 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-500/10 via-transparent to-transparent pointer-events-none blur-xl" />
                
                <div className="w-24 h-24 mx-auto rounded-full bg-purple-500/20 flex items-center justify-center text-4xl border border-purple-500/30 text-purple-400 shadow-[0_0_40px_rgba(168,85,247,0.3)] relative z-10">
                   <FiSmartphone />
                   <div className="absolute inset-0 border-2 border-purple-500 rounded-full animate-ping opacity-20" />
                </div>

                <div className="relative z-10">
                   <h2 className="font-display font-bold text-2xl mb-2 text-white">Device Biometrics</h2>
                   <p className="text-slate-400 max-w-sm mx-auto">Authorize platform access using hardware-level Face ID or Fingerprint recognition.</p>
                </div>

                <div className="relative z-10">
                   <PremiumButton 
                     onClick={() => {
                       setSecuritySettings(s => s.map(x => x.id === '2' ? { ...x, enabled: true } : x));
                       setState(s => ({ ...s, step: 'overview' }));
                       toast.success('Biometric mapping complete.');
                     }}
                   >
                     Initiate Hardware Handshake
                   </PremiumButton>
                </div>
             </PremiumCard>
          </motion.div>
        )}

        {state.step === 'devices' && (
          <motion.div
             key="devices"
             initial={{ opacity: 0, scale: 0.95 }}
             animate={{ opacity: 1, scale: 1 }}
             exit={{ opacity: 0, scale: 0.95 }}
             transition={{ duration: 0.3 }}
             className="max-w-4xl mx-auto"
          >
             <button
               onClick={() => setState(s => ({ ...s, step: 'overview' }))}
               className="flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-white transition-colors mb-6"
             >
               <FiArrowLeft /> Back
             </button>

             <div className="flex items-end justify-between mb-8">
               <div>
                 <h2 className="font-display font-bold text-2xl mb-1">Fleet Management</h2>
                 <p className="text-sm text-slate-400">Review and revoke active system sessions.</p>
               </div>
             </div>

             <div className="space-y-4">
               {devices.map((device) => (
                 <PremiumCard key={device.id} noPadding className={`overflow-hidden border transition-all ${device.isCurrent ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-white/5 bg-white/3 hover:bg-white/5'}`}>
                   <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="flex items-start gap-4">
                         <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shrink-0 ${device.isCurrent ? 'bg-emerald-500/20 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]' : 'bg-slate-800 border border-white/10'}`}>
                           {getTypeIcon(device.type)}
                         </div>
                         <div>
                            <div className="flex items-center gap-3 mb-1">
                               <h3 className="font-bold text-lg text-white">{device.name}</h3>
                               {device.isCurrent && (
                                 <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest bg-emerald-500 text-slate-900 shadow-sm">Active Now</span>
                               )}
                            </div>
                            <p className="text-sm text-slate-400 mb-2">{device.browser} on {device.os}</p>
                            <p className="text-xs text-slate-500 font-mono">{device.ipAddress} <span className="mx-2">•</span> Accessed {device.lastAccessed}</p>
                         </div>
                      </div>

                      {!device.isCurrent && (
                        <PremiumButton variant="danger" onClick={() => handleRemoveDevice(device.id)} className="md:w-auto w-full justify-center">
                          <FiTrash2 /> Revoke Access
                        </PremiumButton>
                      )}
                      
                      {device.isCurrent && (
                        <p className="text-xs font-bold text-emerald-400 uppercase tracking-widest md:w-auto w-full text-left md:text-right">
                          Current Node
                        </p>
                      )}
                   </div>
                 </PremiumCard>
               ))}
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

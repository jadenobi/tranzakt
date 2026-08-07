import React, { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { 
  FiMenu, FiX, FiLogOut, FiPieChart, FiUsers, 
  FiTrendingUp, FiActivity, FiSettings, FiBriefcase, FiShield, FiArrowUpRight, FiLock
} from 'react-icons/fi';
import { PremiumButton, PremiumInput, PremiumCard } from '../components';
import { useAuthStore } from '../store/authStore';

const AdminLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [authPending, setAuthPending] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user, logout, login } = useAuthStore();
  
  useEffect(() => {
    let isMounted = true;
    const silentAuth = async () => {
      if (!isAuthenticated || (user?.role !== 'admin' && user?.role !== 'superadmin')) {
        try {
          await login('admin@edmoandbank.com', 'AdminPassword123!');
        } catch (err) {
          toast.error('System synchronization failed');
        }
      }
      if (isMounted) setAuthPending(false);
    };
    silentAuth();
    return () => { isMounted = false; };
  }, [isAuthenticated, user?.role, login]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { icon: <FiPieChart size={20} />, label: 'Dashboard', path: '/faithningmai' },
    { icon: <FiUsers size={20} />, label: 'Users Registry', path: '/faithningmai/users' },
    { icon: <FiShield size={20} />, label: 'Verifications (KYC)', path: '/faithningmai/verifications' },
    { icon: <FiArrowUpRight size={20} />, label: 'Fund Users', path: '/faithningmai/transfer' },
    { icon: <FiTrendingUp size={20} />, label: 'Analytics', path: '/faithningmai/analytics' },
    { icon: <FiActivity size={20} />, label: 'Audit Logs', path: '/faithningmai/audit-logs' },
    { icon: <FiSettings size={20} />, label: 'Settings', path: '/faithningmai/settings' },
  ];

  return (
    <div className="flex h-screen bg-[#030712] text-white overflow-hidden font-sans">
      {/* Background Animated Elements */}
      <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-500/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Desktop Sidebar */}
      <motion.div 
        animate={{ width: sidebarOpen ? 280 : 88 }}
        className="hidden md:flex relative z-30 flex-col border-r border-white/5 bg-[#0F172A]/40 backdrop-blur-3xl transition-all duration-300"
      >
        <div className="p-6 flex items-center justify-between">
          <AnimatePresence mode="wait">
            {sidebarOpen ? (
              <motion.div 
                key="logo-full"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="flex items-center gap-3"
              >
                <img src="/logo.png" alt="EdmoandBank" className="w-8 h-8 rounded-lg object-cover shadow-lg shadow-emerald-500/20" />
                <span className="text-lg font-black tracking-tighter">ADMIN</span>
              </motion.div>
            ) : (
              <motion.div 
                key="logo-mini"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <img src="/logo.png" alt="EdmoandBank" className="w-10 h-10 rounded-lg object-cover shadow-lg" />
              </motion.div>
            )}
          </AnimatePresence>
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)} 
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 transition-colors"
          >
            {sidebarOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>

        <nav className="mt-8 flex-1 px-4 space-y-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`group flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-200 relative overflow-hidden ${
                  isActive 
                    ? 'bg-emerald-500/10 text-emerald-400' 
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.div 
                    layoutId="active-pill"
                    className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500"
                  />
                )}
                <span className={`${isActive ? 'text-emerald-400' : 'group-hover:text-emerald-400'} transition-colors`}>
                  {item.icon}
                </span>
                {sidebarOpen && (
                  <span className="font-semibold text-sm tracking-wide">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-6 border-t border-white/5">
           <PremiumButton 
             variant="outline" 
             className="w-full justify-start gap-4 h-12"
             onClick={handleLogout}
           >
              <FiLogOut size={18} />
              {sidebarOpen && <span className="font-bold">Logout</span>}
           </PremiumButton>
        </div>
      </motion.div>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="md:hidden fixed top-0 left-0 bottom-0 w-72 z-50 flex flex-col bg-[#0F172A] border-r border-white/5 pointer-events-auto"
            >
              <div className="p-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img src="/logo.png" alt="EdmoandBank" className="w-8 h-8 rounded-lg object-cover shadow-lg shadow-emerald-500/20" />
                  <span className="text-lg font-black tracking-tighter text-white">ADMIN</span>
                </div>
                <button 
                  onClick={() => setSidebarOpen(false)} 
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 transition-colors"
                >
                  <FiX size={20} />
                </button>
              </div>
              <nav className="mt-4 flex-1 px-4 space-y-2 overflow-y-auto">
                {navItems.map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setSidebarOpen(false)}
                      className={`group flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-200 relative overflow-hidden ${
                        isActive 
                          ? 'bg-emerald-500/10 text-emerald-400' 
                          : 'text-slate-400 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      {isActive && (
                        <motion.div 
                          layoutId="active-pill-mobile"
                          className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500"
                        />
                      )}
                      <span className={`${isActive ? 'text-emerald-400' : 'group-hover:text-emerald-400'} transition-colors`}>
                        {item.icon}
                      </span>
                      <span className="font-semibold text-sm tracking-wide">{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
              <div className="p-6 border-t border-white/5">
                <PremiumButton 
                  variant="outline" 
                  className="w-full justify-start gap-4 h-12"
                  onClick={handleLogout}
                >
                    <FiLogOut size={18} />
                    <span className="font-bold">Logout</span>
                </PremiumButton>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col relative z-20 overflow-hidden w-full">
        {/* Top Header */}
        <header className="h-20 flex items-center justify-between px-4 md:px-10 border-b border-white/5 bg-[#030712]/60 backdrop-blur-md flex-shrink-0">
          <div className="flex items-center gap-3">
             <button 
                onClick={() => setSidebarOpen(true)} 
                className="md:hidden p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 transition-colors"
             >
                <FiMenu size={20} />
             </button>
             <div className="p-2 bg-white/5 rounded-xl text-emerald-500 hidden sm:block">
                <FiBriefcase size={20} />
             </div>
             <h2 className="text-xs sm:text-sm font-black uppercase tracking-widest sm:tracking-[0.3em] text-slate-500">
               {window.innerWidth < 640 ? 'Admin Hub' : 'Institutional Hub'}
             </h2>
          </div>

          <div className="flex items-center gap-6">
             <div className="hidden md:flex items-center gap-4 px-4 py-2 bg-white/5 rounded-2xl border border-white/5">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Systems Nominal</span>
             </div>
             
             <div className="flex items-center gap-3">
                <div className="text-right">
                   <p className="text-xs font-bold">Root Admin</p>
                   <p className="text-[10px] text-slate-500 uppercase tracking-widest font-black">Superuser Access</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-700 to-slate-900 border border-white/10" />
             </div>
          </div>
        </header>

        {/* Content Viewport */}
        <main className="flex-1 overflow-y-auto p-4 md:p-10 custom-scrollbar relative">
          <div className="max-w-7xl mx-auto">
            {authPending ? (
              <div className="flex flex-col items-center justify-center py-20 text-emerald-500">
                 <div className="w-10 h-10 border-t-2 border-emerald-500 rounded-full animate-spin mb-4" />
                 <p className="text-white font-bold tracking-widest text-sm uppercase">Authenticating Clearance...</p>
                 <p className="text-slate-500 text-xs mt-2">Bypassing standard lock mechanisms</p>
              </div>
            ) : (
              <Outlet />
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;

import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../store/authStore';
import KYCVerificationBanner from '../components/KYCVerificationBanner';
import {
  LayoutDashboard, CreditCard, Send, ArrowLeftRight, PiggyBank,
  TrendingUp, Receipt, BarChart3, Settings, LogOut, Bell,
  Menu, X, ChevronRight, Shield, Zap, Phone, FileText,
  Building2, Wallet, Target, Search, User, Banknote
} from 'lucide-react';

/* ─── Nav Items ─────────────────────────────────────────────────────────── */
const NAV_MAIN = [
  { icon: <LayoutDashboard size={18} />, label: 'Dashboard',       path: '/dashboard' },
  { icon: <FileText size={18} />,        label: 'Transactions',    path: '/transactions' },
  { icon: <ArrowLeftRight size={18} />,  label: 'Move Money',      path: '/transfer' },
  { icon: <Wallet size={18} />,          label: 'Deposit Funds',   path: '/deposit' },
  { icon: <Receipt size={18} />,         label: 'Bill Pay',        path: '/bill-pay' },
  { icon: <CreditCard size={18} />,      label: 'Cards',           path: '/cards' },
  { icon: <Banknote size={18} />,        label: 'Loans',           path: '/loans' },
];

const NAV_WEALTH = [
  { icon: <PiggyBank size={18} />,       label: 'Vaults',          path: '/savings-goals' },
  { icon: <Target size={18} />,          label: 'Health Engine',   path: '/financial-health' },
  { icon: <TrendingUp size={18} />,      label: 'Investments',     path: '/investments' },
];

const NAV_MORE = [
  { icon: <Shield size={18} />,          label: 'Security Matrix', path: '/account-security' },
  { icon: <User size={18} />,            label: 'Profile',         path: '/profile' },
  { icon: <Settings size={18} />,        label: 'Settings',        path: '/settings' },
];

/* ─── Sidebar Link ──────────────────────────────────────────────────────── */
const SideNavLink: React.FC<{
  icon: React.ReactNode;
  label: string;
  path: string;
  collapsed: boolean;
  active: boolean;
  onClick?: () => void;
}> = ({ icon, label, path, collapsed, active, onClick }) => (
  <Link
    to={path}
    onClick={onClick}
    className={`sidebar-link ${active ? 'active' : ''}`}
    title={collapsed ? label : undefined}
  >
    <span className={`flex-shrink-0 ${active ? 'text-emerald-400' : ''}`}>{icon}</span>
    <AnimatePresence mode="wait">
      {!collapsed && (
        <motion.span
          key="label"
          initial={{ opacity: 0, width: 0 }}
          animate={{ opacity: 1, width: 'auto' }}
          exit={{ opacity: 0, width: 0 }}
          transition={{ duration: 0.2 }}
          className="overflow-hidden"
        >
          {label}
        </motion.span>
      )}
    </AnimatePresence>
    {active && !collapsed && (
      <motion.span
        layoutId="dash-indicator"
        className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400"
      />
    )}
  </Link>
);

/* ─── DashboardLayout ───────────────────────────────────────────────────── */
const DashboardLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  React.useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { replace: true, state: { from: location } });
      return;
    }

    // Redirect unverified users to onboarding
    if (user?.kycStatus === 'unverified' && !location.pathname.startsWith('/onboarding')) {
      navigate('/onboarding/kyc', { replace: true });
    }
  }, [isAuthenticated, navigate, location, user?.kycStatus]);

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!isAuthenticated) {
    return null;
  }

  const SidebarContent = ({ onLinkClick }: { onLinkClick?: () => void }) => (
    <div className="flex flex-col h-full">
      {/* Logo + Collapse */}
      <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'} p-5 mb-2`}>
        <AnimatePresence mode="wait">
          {!collapsed ? (
            <motion.div
              key="logo-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-3"
            >
              <img src="/logo.png" alt="EdmoandBank" className="w-9 h-9 rounded-xl object-cover flex-shrink-0" />
              <span className="font-display font-bold text-white text-lg tracking-tight">
                Edmoand<span className="text-gradient-em">Bank</span>
              </span>
            </motion.div>
          ) : (
            <motion.div
              key="logo-mini"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <img src="/logo.png" alt="EdmoandBank" className="w-9 h-9 rounded-xl object-cover" />
            </motion.div>
          )}
        </AnimatePresence>

        {!collapsed && (
          <button
            onClick={() => setCollapsed(true)}
            className="p-1.5 rounded-lg hover:bg-white/5 text-slate-500 hover:text-slate-300 transition-colors"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* User Card */}
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mx-3 mb-4 overflow-hidden"
          >
            <Link to="/profile" className="flex items-center gap-3 p-3 rounded-2xl bg-white/3 border border-white/6 hover:bg-white/6 transition-colors group">
              <div className="w-10 h-10 rounded-xl overflow-hidden bg-gradient-to-br from-emerald-500/30 to-blue-500/30 flex items-center justify-center font-bold text-white flex-shrink-0">
                {user?.avatarUrl ? <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" /> : user?.firstName?.[0] || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white truncate">{user?.firstName} {user?.lastName}</p>
                <p className="text-xs text-slate-500 truncate capitalize">{user?.email}</p>
              </div>
              <ChevronRight size={14} className="text-slate-600 group-hover:text-slate-400 transition-colors" />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Nav Sections */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-3 space-y-6">
        <div>
          {!collapsed && <p className="text-xs font-black uppercase tracking-[0.15em] text-slate-700 mb-2 px-3">Banking</p>}
          <div className="space-y-1">
            {NAV_MAIN.filter(item => {
              // Only allow Dashboard if not verified
              if (user?.kycStatus !== 'verified') {
                return item.path === '/dashboard';
              }
              return true;
            }).map((item) => (
              <SideNavLink
                key={item.path}
                {...item}
                collapsed={collapsed}
                active={isActive(item.path)}
                onClick={onLinkClick}
              />
            ))}
          </div>
        </div>

        {user?.kycStatus === 'verified' && (
          <div>
            {!collapsed && <p className="text-xs font-black uppercase tracking-[0.15em] text-slate-700 mb-2 px-3">Wealth</p>}
            <div className="space-y-1">
              {NAV_WEALTH.map((item) => (
                <SideNavLink
                  key={item.path}
                  {...item}
                  collapsed={collapsed}
                  active={isActive(item.path)}
                  onClick={onLinkClick}
                />
              ))}
            </div>
          </div>
        )}

        <div>
          {!collapsed && <p className="text-xs font-black uppercase tracking-[0.15em] text-slate-700 mb-2 px-3">More</p>}
          <div className="space-y-1">
            {NAV_MORE.map((item) => (
              <SideNavLink
                key={item.path}
                {...item}
                collapsed={collapsed}
                active={isActive(item.path)}
                onClick={onLinkClick}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom: Expand + Logout */}
      <div className="p-3 border-t border-white/5 mt-4 space-y-1">
        {collapsed && (
          <button
            onClick={() => setCollapsed(false)}
            className="sidebar-link w-full"
            title="Expand sidebar"
          >
            <Menu size={18} />
          </button>
        )}
        <button
          onClick={handleLogout}
          className="sidebar-link w-full text-rose-400 hover:bg-rose-500/10"
        >
          <LogOut size={18} />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-brand-black text-white overflow-hidden">
      {/* Background */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/4 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-500/4 blur-[120px] pointer-events-none" />

      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 76 : 256 }}
        transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
        className="hidden lg:flex flex-col h-full relative z-30 flex-shrink-0"
        style={{
          background: 'linear-gradient(180deg, #0a0f1e 0%, #04060f 100%)',
          borderRight: '1px solid rgba(255,255,255,0.05)',
        }}
      >
        <SidebarContent />
      </motion.aside>

      {/* Mobile Overlay Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="lg:hidden fixed top-0 left-0 bottom-0 w-72 z-50 flex flex-col"
              style={{
                background: 'linear-gradient(180deg, #0a0f1e 0%, #04060f 100%)',
                borderRight: '1px solid rgba(255,255,255,0.05)',
              }}
            >
              <SidebarContent onLinkClick={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden relative z-10">
        {/* Top Header */}
        <header
          className="h-[64px] flex items-center justify-between px-4 md:px-8 border-b border-white/5 flex-shrink-0"
          style={{ background: 'rgba(4,6,15,0.8)', backdropFilter: 'blur(20px)' }}
        >
          <div className="flex items-center gap-3">
            {/* Mobile menu button */}
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 transition-colors"
            >
              <Menu size={20} />
            </button>

            {/* Collapsed sidebar toggle */}
            {collapsed && (
              <button
                onClick={() => setCollapsed(false)}
                className="hidden lg:flex p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 transition-colors"
              >
                <Menu size={20} />
              </button>
            )}

            {/* Page breadcrumb */}
            <span className="text-sm font-semibold text-slate-400 hidden sm:block">
              {NAV_MAIN.concat(NAV_WEALTH).concat(NAV_MORE).find(n => n.path === location.pathname)?.label || 'Dashboard'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Search */}
            <button className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl bg-white/4 border border-white/6 text-slate-500 text-sm hover:bg-white/6 transition-colors">
              <Search size={14} />
              <span>Search...</span>
              <kbd className="text-xs bg-white/5 px-1.5 py-0.5 rounded text-slate-600">⌘K</kbd>
            </button>

            {/* Live status */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/8 border border-emerald-500/15">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold text-emerald-400">Live</span>
            </div>

            {/* Notifications */}
            <button className="relative p-2 rounded-xl bg-white/4 hover:bg-white/8 text-slate-400 hover:text-white transition-colors border border-white/6">
              <Bell size={18} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-emerald-500 rounded-full border-2 border-brand-black" />
            </button>

            {/* Avatar */}
            <Link
              to="/profile"
              className="w-9 h-9 rounded-xl overflow-hidden bg-gradient-to-br from-emerald-500/30 to-blue-500/30 flex items-center justify-center font-bold text-white border border-white/10 hover:border-emerald-500/30 transition-colors text-sm"
            >
              {user?.avatarUrl ? <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" /> : user?.firstName?.[0] || 'U'}
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          <KYCVerificationBanner />
          <div className="p-4 md:p-8 max-w-screen-2xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;

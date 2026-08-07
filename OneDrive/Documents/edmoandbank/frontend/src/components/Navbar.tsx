import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../store/authStore';
import { PremiumButton } from './';
import {
  ChevronDown, Menu, X, ArrowRight, Shield, Zap, Globe,
  CreditCard, PiggyBank, TrendingUp, Building2, BarChart3,
  Lock, Home, Phone, LogOut, User
} from 'lucide-react';

/* ─── Menu Data ─────────────────────────────────────────────────────────── */
const PERSONAL_MENU = [
  { icon: <TrendingUp size={16} />, label: 'Investments', sub: 'Managed portfolios', href: '/investments', color: 'text-emerald-400' },
  { icon: <Shield size={16} />, label: 'Security', sub: 'Vault protection', href: '/account-security', color: 'text-blue-400' },
];

const BUSINESS_MENU = [
  { icon: <Globe size={16} />, label: 'Global Transfers', sub: '180+ countries', href: '/transfer', color: 'text-amber-400' },
];

/* ─── Mega Dropdown ─────────────────────────────────────────────────────── */
const MegaDropdown: React.FC<{ items: typeof PERSONAL_MENU; onClose: () => void }> = ({ items, onClose }) => (
  <motion.div
    initial={{ opacity: 0, y: -8, scale: 0.97 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0, y: -8, scale: 0.97 }}
    transition={{ duration: 0.18, ease: 'easeOut' }}
    className="absolute top-full left-0 mt-3 w-72 rounded-3xl glass-strong shadow-card-lg border border-white/6 overflow-hidden z-50"
    style={{ background: 'linear-gradient(135deg, rgba(10,15,30,0.96) 0%, rgba(15,22,41,0.96) 100%)' }}
  >
    <div className="p-3">
      {items.map((item) => (
        <Link
          key={item.href}
          to={item.href}
          onClick={onClose}
          className="flex items-center gap-4 p-3 rounded-2xl hover:bg-white/5 transition-all duration-150 group"
        >
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center bg-white/5 group-hover:bg-white/10 transition-colors ${item.color}`}>
            {item.icon}
          </div>
          <div>
            <p className="text-sm font-semibold text-white">{item.label}</p>
            <p className="text-xs text-slate-500 mt-0.5">{item.sub}</p>
          </div>
        </Link>
      ))}
    </div>
    <div className="px-5 py-4 border-t border-white/5 bg-white/2">
      <p className="text-xs text-slate-600 font-medium">Member FDIC · AES-256 Encrypted · 24/7 Support</p>
    </div>
  </motion.div>
);

/* ─── Component ─────────────────────────────────────────────────────────── */
const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const openDropdown = (name: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenMenu(name);
  };
  const scheduleClose = () => {
    closeTimer.current = setTimeout(() => setOpenMenu(null), 120);
  };
  const keepOpen = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'glass-strong border-b border-white/5 shadow-card'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 group flex-shrink-0">
              <img src="/logo.png" alt="EdmoandBank" className="w-10 h-10 rounded-xl object-cover shadow-lg shadow-emerald-500/30 group-hover:scale-105 transition-transform" />
              <span className="font-display text-xl font-bold tracking-tight text-white hidden sm:block">
                Edmoand<span className="text-gradient-em">Bank</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-2">
              {/* Personal */}
              <div
                className="relative"
                onMouseEnter={() => openDropdown('personal')}
                onMouseLeave={scheduleClose}
              >
                <button className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  openMenu === 'personal' ? 'text-white bg-white/8' : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}>
                  Personal
                  <motion.div animate={{ rotate: openMenu === 'personal' ? 180 : 0 }} transition={{ duration: 0.2 }}>
                    <ChevronDown size={14} />
                  </motion.div>
                </button>
                <AnimatePresence>
                  {openMenu === 'personal' && (
                    <div onMouseEnter={keepOpen} onMouseLeave={scheduleClose}>
                      <MegaDropdown items={PERSONAL_MENU} onClose={() => setOpenMenu(null)} />
                    </div>
                  )}
                </AnimatePresence>
              </div>

              {/* Business */}
              <div
                className="relative"
                onMouseEnter={() => openDropdown('business')}
                onMouseLeave={scheduleClose}
              >
                <button className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  openMenu === 'business' ? 'text-white bg-white/8' : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}>
                  Business
                  <motion.div animate={{ rotate: openMenu === 'business' ? 180 : 0 }} transition={{ duration: 0.2 }}>
                    <ChevronDown size={14} />
                  </motion.div>
                </button>
                <AnimatePresence>
                  {openMenu === 'business' && (
                    <div onMouseEnter={keepOpen} onMouseLeave={scheduleClose}>
                      <MegaDropdown items={BUSINESS_MENU} onClose={() => setOpenMenu(null)} />
                    </div>
                  )}
                </AnimatePresence>
              </div>

              <Link to="/account-security" className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-400 hover:text-white hover:bg-white/5 transition-all flex items-center gap-1.5">
                <Shield size={14} className="text-emerald-500" /> Security
              </Link>
              <Link to="/about" className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-400 hover:text-white hover:bg-white/5 transition-all">
                About
              </Link>
            </div>

            {/* CTA Buttons */}
            <div className="hidden lg:flex items-center gap-3">
              {isAuthenticated ? (
                <div className="flex items-center gap-3">
                  <Link
                    to="/dashboard"
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-all"
                  >
                    {user?.avatarUrl ? (
                      <img src={user.avatarUrl} alt="Avatar" className="w-5 h-5 rounded-full object-cover" />
                    ) : (
                      <User size={15} />
                    )}
                    {user?.firstName}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-slate-400 hover:text-white hover:bg-white/5 transition-all"
                  >
                    <LogOut size={15} />
                    Sign Out
                  </button>
                </div>
              ) : (
                <>
                  <Link to="/login">
                    <PremiumButton variant="glass" size="sm">
                      Sign In
                    </PremiumButton>
                  </Link>
                  <Link to="/register">
                    <PremiumButton size="sm">
                      Get Started <ArrowRight size={14} className="ml-1" />
                    </PremiumButton>
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed top-0 right-0 bottom-0 w-80 z-50 lg:hidden overflow-y-auto no-scrollbar"
              style={{ background: 'linear-gradient(180deg, #0a0f1e 0%, #04060f 100%)', borderLeft: '1px solid rgba(255,255,255,0.06)' }}
            >
              <div className="p-6">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                  <Link to="/" className="flex items-center gap-2" onClick={() => setMobileOpen(false)}>
                    <img src="/logo.png" alt="EdmoandBank" className="w-8 h-8 rounded-lg object-cover" />
                    <span className="font-display font-bold text-white">EdmoandBank</span>
                  </Link>
                  <button onClick={() => setMobileOpen(false)} className="p-2 rounded-xl bg-white/5 text-slate-400">
                    <X size={18} />
                  </button>
                </div>

                {/* Personal section */}
                <div className="mb-6">
                  <p className="text-xs font-black uppercase tracking-widest text-slate-600 mb-3 px-2">Personal Banking</p>
                  {PERSONAL_MENU.map((item) => (
                    <Link
                      key={item.href}
                      to={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors"
                    >
                      <span className={item.color}>{item.icon}</span>
                      <span className="text-sm font-semibold text-slate-300">{item.label}</span>
                    </Link>
                  ))}
                </div>

                <div className="mb-6">
                  <p className="text-xs font-black uppercase tracking-widest text-slate-600 mb-3 px-2">Business</p>
                  {BUSINESS_MENU.map((item) => (
                    <Link
                      key={item.href}
                      to={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors"
                    >
                      <span className={item.color}>{item.icon}</span>
                      <span className="text-sm font-semibold text-slate-300">{item.label}</span>
                    </Link>
                  ))}
                </div>

                {/* Auth */}
                <div className="border-t border-white/5 pt-6 space-y-3">
                  {isAuthenticated ? (
                    <>
                      <Link to="/dashboard" onClick={() => setMobileOpen(false)}>
                        <PremiumButton variant="secondary" className="w-full mb-3"><User size={16}/> Dashboard</PremiumButton>
                      </Link>
                      <PremiumButton variant="glass" onClick={handleLogout} className="w-full"><LogOut size={16}/> Sign Out</PremiumButton>
                    </>
                  ) : (
                    <>
                      <Link to="/login" onClick={() => setMobileOpen(false)}>
                        <PremiumButton variant="secondary" className="w-full mb-3">Sign In</PremiumButton>
                      </Link>
                      <Link to="/register" onClick={() => setMobileOpen(false)}>
                        <PremiumButton className="w-full">Get Started <ArrowRight size={16} className="ml-1" /></PremiumButton>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;

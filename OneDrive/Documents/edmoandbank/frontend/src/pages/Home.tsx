import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, useMotionValue, useSpring } from 'framer-motion';
import Navbar from '../components/Navbar';
import { Footer } from '../components/Footer';
import { PremiumButton, PremiumCard } from '../components';
import { useMouse } from 'react-use';
import {
  ArrowRight, Shield, Zap, Globe, TrendingUp, CreditCard,
  PiggyBank, BarChart3, Lock, Check, Star, ChevronRight,
  Building2, Phone, Wifi, Nfc, Sparkles, Coins, Landmark, DollarSign
} from 'lucide-react';

/* ─── Animated Counter ──────────────────────────────────────────────────── */
const Counter: React.FC<{ end: number; prefix?: string; suffix?: string; decimals?: number }> = ({
  end, prefix = '', suffix = '', decimals = 0
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const duration = 2000;
    const startTime = performance.now();
    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      start = eased * end;
      setCurrent(start);
      if (progress < 1) requestAnimationFrame(step);
      else setCurrent(end);
    };
    requestAnimationFrame(step);
  }, [inView, end]);

  return (
    <span ref={ref}>
      {prefix}{current.toFixed(decimals)}{suffix}
    </span>
  );
};

/* ─── Floating Card Visual ──────────────────────────────────────────────── */
const FloatingBankCard: React.FC = () => (
  <div className="relative w-full h-full flex items-center justify-center" style={{ perspective: '1000px' }}>
    {/* Glow layers */}
    <div className="absolute w-80 h-80 bg-emerald-500/20 blur-[80px] rounded-full animate-float-slow" />
    <div className="absolute w-60 h-60 bg-blue-500/15 blur-[60px] rounded-full animate-float" style={{ animationDelay: '2s' }} />

    {/* Main Card */}
    <motion.div
      animate={{ rotateX: [2, -2, 2], rotateY: [-5, 5, -5], translateY: [0, -12, 0] }}
      transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      style={{ transformStyle: 'preserve-3d' }}
      className="relative z-10"
    >
      <div className="w-80 h-48 rounded-3xl relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #0f1629 0%, #1a2744 50%, #0f1629 100%)',
          border: '1px solid rgba(0,229,160,0.25)',
          boxShadow: '0 32px 80px rgba(0,0,0,0.6), 0 0 40px rgba(0,229,160,0.15), inset 0 1px 0 rgba(255,255,255,0.08)'
        }}
      >
        {/* Card Shine */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent" />
        <div className="absolute top-[-50%] right-[-20%] w-40 h-40 bg-emerald-500/10 blur-[40px] rounded-full" />

        {/* Card Content */}
        <div className="relative z-10 p-6 h-full flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-blue-500 rounded-lg flex items-center justify-center font-black text-xs" style={{ color: '#04060f' }}>E</div>
              <span className="text-white font-bold text-sm tracking-wide">EdmoandBank</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Wifi size={14} className="text-emerald-400" />
              <Nfc size={14} className="text-slate-400" />
            </div>
          </div>

          <div>
            <p className="text-slate-500 text-xs font-mono mb-1 tracking-widest">CARD NUMBER</p>
            <p className="text-white font-mono tracking-[0.25em] text-lg">•••• •••• •••• 4821</p>
          </div>

          <div className="flex justify-between items-end">
            <div>
              <p className="text-slate-500 text-xs uppercase tracking-widest mb-0.5">Card Holder</p>
              <p className="text-white text-sm font-semibold tracking-wide">Alex Johnson</p>
            </div>
            <div className="text-right">
              <p className="text-slate-500 text-xs uppercase tracking-widest mb-0.5">Expires</p>
              <p className="text-white text-sm font-semibold">12/29</p>
            </div>
            <div className="flex -space-x-2">
              <div className="w-9 h-9 rounded-full bg-amber-500/80 border-2 border-brand-card" />
              <div className="w-9 h-9 rounded-full bg-red-500/60 border-2 border-brand-card" />
            </div>
          </div>
        </div>
      </div>
    </motion.div>

    {/* Floating notification chips */}
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.8, duration: 0.6 }}
      className="absolute top-4 -left-4 md:-left-16 glass rounded-2xl px-4 py-3 flex items-center gap-3 border border-white/6"
    >
      <div className="w-8 h-8 rounded-xl bg-emerald-500/20 flex items-center justify-center">
        <TrendingUp size={14} className="text-emerald-400" />
      </div>
      <div>
        <p className="text-xs font-bold text-white">Deposit Received</p>
        <p className="text-xs text-emerald-400 font-semibold">+$5,000.00</p>
      </div>
    </motion.div>

    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 1.1, duration: 0.6 }}
      className="absolute bottom-4 -right-4 md:-right-8 glass rounded-2xl px-4 py-3 flex items-center gap-3 border border-white/6"
    >
      <div className="w-8 h-8 rounded-xl bg-blue-500/20 flex items-center justify-center">
        <Shield size={14} className="text-blue-400" />
      </div>
      <div>
        <p className="text-xs font-bold text-white">Fraud Blocked</p>
        <p className="text-xs text-slate-400 font-semibold">AI protected</p>
      </div>
    </motion.div>
  </div>
);

/* ─── Stats Section ─────────────────────────────────────────────────────── */
const STATS = [
  { value: 2.6, suffix: 'T', prefix: '$', label: 'Assets Under Management', decimals: 1 },
  { value: 12.5, suffix: 'K+', prefix: '', label: 'Premium Clients', decimals: 1 },
  { value: 99.9, suffix: '%', prefix: '', label: 'Uptime SLA', decimals: 1 },
  { value: 180, suffix: '+', prefix: '', label: 'Countries Served', decimals: 0 },
];

/* ─── Features Bento Grid ───────────────────────────────────────────────── */
const FEATURES = [
  {
    icon: <Zap size={24} className="text-emerald-400" />,
    title: 'Instant Transfers',
    desc: 'Move money anywhere in seconds. Instant Transfer Network technology means no waiting, ever.',
    badge: 'Real-time',
    color: 'from-emerald-500/10 to-transparent',
    border: 'border-emerald-500/15',
    span: 'lg:col-span-2',
  },
  {
    icon: <Shield size={24} className="text-blue-400" />,
    title: 'Military-Grade Security',
    desc: 'AES-256 encryption, biometric auth, and AI-powered fraud detection — always on.',
    badge: 'AI-Powered',
    color: 'from-blue-500/10 to-transparent',
    border: 'border-blue-500/15',
    span: '',
  },
  {
    icon: <BarChart3 size={24} className="text-violet-400" />,
    title: 'AI Wealth Insights',
    desc: 'Your own financial advisor, powered by machine learning and real-time market data.',
    badge: 'Premium',
    color: 'from-violet-500/10 to-transparent',
    border: 'border-violet-500/15',
    span: '',
  },
  {
    icon: <Globe size={24} className="text-amber-400" />,
    title: 'Global Access',
    desc: 'Bank from anywhere. No foreign transaction fees. 55,000+ fee-free ATMs worldwide.',
    badge: '180 Countries',
    color: 'from-amber-500/10 to-transparent',
    border: 'border-amber-500/15',
    span: '',
  },
  {
    icon: <TrendingUp size={24} className="text-emerald-400" />,
    title: '4.85% APY Savings',
    desc: 'Industry-leading yields on your savings, compounded daily and paid monthly.',
    badge: '4.85% APY',
    color: 'from-emerald-500/10 to-transparent',
    border: 'border-emerald-500/15',
    span: 'lg:col-span-2',
  },
];

/* ─── Products ──────────────────────────────────────────────────────────── */
const PRODUCTS = [
  {
    icon: <CreditCard className="text-emerald-400" size={28} />,
    title: 'Priority Checking',
    desc: 'Zero monthly fees. Instant mobile deposits. Premium debit card with limitless rewards.',
    bullets: ['No minimum balance', 'Instant card freezing', '2% cashback on all purchases'],
    cta: '/register',
    ctaLabel: 'Open Checking Account',
    accent: '#00e5a0',
  },
  {
    icon: <PiggyBank className="text-blue-400" size={28} />,
    title: 'Elite Savings',
    desc: 'The highest-yield savings account in digital banking. Watch your money work harder.',
    bullets: ['4.85% APY — no cap', 'Daily interest compounding', 'Unlimited withdrawals'],
    cta: '/register',
    ctaLabel: 'Start Saving',
    accent: '#4f8ef7',
  },
  {
    icon: <TrendingUp className="text-violet-400" size={28} />,
    title: 'World Invest',
    desc: 'Curated portfolios, ETFs, and alternative assets — all managed by our AI engine.',
    bullets: ['Zero-commission trades', 'Fractional shares', 'Robo-managed portfolios'],
    cta: '/register',
    ctaLabel: 'Start Investing',
    accent: '#8b5cf6',
  },
];

/* ─── Testimonials ──────────────────────────────────────────────────────── */
const TESTIMONIALS = [
  { name: 'Marcus T.', role: 'Entrepreneur', quote: 'EdmoandBank completely replaced my traditional bank. The AI insights actually changed how I manage my business cash flow.', stars: 5 },
  { name: 'Priya S.', role: 'Software Engineer', quote: 'The 4.85% APY on savings is unreal. I moved my entire emergency fund here. The UI is cleaner than any app I have used.', stars: 5 },
  { name: 'James K.', role: 'Real Estate Investor', quote: 'Global transfers with zero fees — I save hundreds every month. This is what banking should have always been.', stars: 5 },
];

/* ─── FadeUp Wrapper ────────────────────────────────────────────────────── */
const FadeUp: React.FC<{ children: React.ReactNode; delay?: number; className?: string }> = ({
  children, delay = 0, className = ''
}) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay, ease: [0.21, 0.47, 0.32, 0.98] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/* ─── Home Page ─────────────────────────────────────────────────────────── */
const Home: React.FC = () => {
  const containerRef = useRef(null);
  const { docX, docY } = useMouse(containerRef);
  
  // Parallax calculations
  const orbX = (docX - (typeof window !== 'undefined' ? window.innerWidth : 0) / 2) * 0.05;
  const orbY = (docY - (typeof window !== 'undefined' ? window.innerHeight : 0) / 2) * 0.05;

  return (
    <div ref={containerRef} className="min-h-screen bg-brand-black text-white overflow-x-hidden selection:bg-emerald-500/30">
      <Navbar />

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center pt-20 overflow-hidden">
        {/* Mesh background with parallax */}
        <div className="mesh-bg">
          <motion.div 
            style={{ x: orbX, y: orbY, width: '40vw', height: '40vw', top: '-10%', right: '-5%', animationDelay: '0s' }}
            className="mesh-orb mesh-orb-em" 
          />
          <motion.div 
            style={{ x: -orbX, y: -orbY, width: '35vw', height: '35vw', bottom: '-15%', left: '-5%', animationDelay: '4s' }}
            className="mesh-orb mesh-orb-bl" 
          />
          <div className="mesh-orb mesh-orb-vi" style={{ width: '25vw', height: '25vw', top: '40%', left: '30%', animationDelay: '8s', opacity: 0.2 }} />
        </div>

        {/* Grid overlay */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
            maskImage: 'radial-gradient(ellipse at center, black 0%, transparent 70%)',
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid lg:grid-cols-2 gap-16 items-center py-20">
          {/* Left — copy */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-emerald-500/20 text-xs font-bold uppercase tracking-widest text-emerald-400 mb-8"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Next-Gen Digital Banking is Here
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="font-display text-6xl md:text-7xl xl:text-8xl font-bold leading-[1.05] tracking-tight mb-8"
            >
              Banking{' '}
              <span className="text-gradient-em relative">
                Redefined
                <motion.span
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.8, delay: 0.9 }}
                  className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-full origin-left"
                />
              </span>
              {' '}For<br />The Elite.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="text-xl text-slate-400 leading-relaxed mb-10 max-w-xl font-light"
            >
              Experience the convergence of institutional finance and consumer simplicity. Instant transfers, AI-powered wealth insights, and security that never sleeps.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-5 mb-12"
            >
              <Link to="/register">
                <PremiumButton size="xl" className="w-full sm:w-auto">
                  Get Instant Access <ArrowRight size={18} className="ml-2" />
                </PremiumButton>
              </Link>
              <Link to="/login">
                <PremiumButton variant="secondary" size="xl" className="w-full sm:w-auto">
                  Sign In
                </PremiumButton>
              </Link>
            </motion.div>

            {/* Trust row */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="flex flex-wrap gap-6 text-sm"
            >
              {[
                { icon: <Shield size={14} className="text-emerald-500" />, text: 'FDIC Insured' },
                { icon: <Lock size={14} className="text-blue-400" />, text: 'AES-256 Encryption' },
                { icon: <Zap size={14} className="text-amber-400" />, text: 'Instant Setup' },
              ].map((t) => (
                <div key={t.text} className="flex items-center gap-2 text-slate-400">
                  {t.icon}
                  <span>{t.text}</span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right — card visual */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, delay: 0.3 }}
            className="h-96 lg:h-[520px] flex items-center justify-center relative"
          >
            <FloatingBankCard />
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-slate-600"
        >
          <div className="w-5 h-8 rounded-full border border-white/10 flex items-start justify-center pt-1.5">
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-1 h-1.5 rounded-full bg-emerald-500"
            />
          </div>
        </motion.div>
      </section>

      {/* ── Stats ────────────────────────────────────────────────────────── */}
      <section className="py-20 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-emerald-950/5 to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="glass border border-white/5 rounded-4xl p-8 md:p-12">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
              {STATS.map((stat, i) => (
                <FadeUp key={stat.label} delay={i * 0.1} className="text-center">
                  <p className="font-display text-4xl md:text-5xl font-bold text-gradient-em mb-2">
                    <Counter end={stat.value} prefix={stat.prefix} suffix={stat.suffix} decimals={stat.decimals} />
                  </p>
                  <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
                </FadeUp>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Features Bento ───────────────────────────────────────────────── */}
      <section className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeUp className="text-center mb-16">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-white/8 text-xs font-bold uppercase tracking-widest text-slate-400 mb-6">
              Why EdmoandBank
            </span>
            <h2 className="font-display text-4xl md:text-5xl font-bold tracking-tight mb-6">
              Built for those who<br />
              <span className="text-gradient-em">demand the best</span>
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Every feature, every pixel, every millisecond is engineered to be the finest banking experience ever built.
            </p>
          </FadeUp>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feature, i) => (
              <FadeUp key={feature.title} delay={i * 0.08} className={feature.span}>
                <PremiumCard 
                  className="h-full group" 
                  glowColor={feature.color.includes('emerald') ? 'emerald' : feature.color.includes('blue') ? 'blue' : feature.color.includes('violet') ? 'violet' : 'amber'}
                >
                  <div className="flex items-start justify-between mb-5">
                    <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                      {feature.icon}
                    </div>
                    <span className="eb-stat-badge up">{feature.badge}</span>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3 tracking-tight">{feature.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
                </PremiumCard>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── Products ─────────────────────────────────────────────────────── */}
      <section className="py-24 relative overflow-hidden">
        <div className="mesh-bg">
          <div className="mesh-orb mesh-orb-bl" style={{ width: '30vw', height: '30vw', top: '20%', right: '-10%', opacity: 0.3, animationDelay: '3s' }} />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <FadeUp className="text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl font-bold mb-6">
              Accounts built for<br />
              <span className="text-gradient-full">every ambition</span>
            </h2>
          </FadeUp>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {PRODUCTS.map((product, i) => (
              <FadeUp key={product.title} delay={i * 0.12}>
                <PremiumCard className="h-full flex flex-col group cursor-pointer" glowColor={product.accent.includes('00e5a0') ? 'emerald' : product.accent.includes('4f8ef7') ? 'blue' : 'violet'}>
                  <div className="w-14 h-14 rounded-3xl bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform" style={{ background: `${product.accent}18` }}>
                    {product.icon}
                  </div>
                  <h3 className="font-display text-2xl font-bold mb-3 tracking-tight">{product.title}</h3>
                  <p className="text-slate-400 mb-6 flex-1 leading-relaxed">{product.desc}</p>
                  <ul className="space-y-2.5 mb-8">
                    {product.bullets.map((b) => (
      <li key={b} className="flex items-center gap-3 text-sm text-slate-300">
                        <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: `${product.accent}20` }}>
                          <Check size={11} style={{ color: product.accent }} />
                        </div>
                        {b}
                      </li>
                    ))}
                  </ul>
                  <Link
                    to={product.cta}
                    className="flex items-center gap-2 text-sm font-bold transition-all group-hover:gap-3 mt-auto"
                    style={{ color: product.accent }}
                  >
                    {(product as any).ctaLabel || 'Learn more'} <ChevronRight size={16} />
                  </Link>
                </PremiumCard>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── Sweet Investment Packages ────────────────────────────────────────── */}
      <section className="py-24 relative overflow-hidden bg-brand-black">
        {/* Abstract Glow Background */}
        <div className="absolute w-[600px] h-[600px] bg-emerald-500/10 blur-[150px] rounded-full top-0 -left-64 pointer-events-none" />
        <div className="absolute w-[500px] h-[500px] bg-blue-500/10 blur-[150px] rounded-full bottom-0 right-[-100px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <FadeUp className="text-center mb-16">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-emerald-500/20 text-xs font-bold uppercase tracking-[0.2em] text-emerald-400 mb-6">
              <Sparkles size={12} className="animate-pulse" /> Exclusive Opportunities
            </span>
            <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              Sweet Investment <br className="hidden md:block" />
              <span className="text-gradient-em">Packages</span>
            </h2>
            <p className="text-slate-400 text-base md:text-lg max-w-2xl mx-auto">
              Skip traditional markets. Enjoy our curated, high-yield investment tiers designed to accelerate your wealth geometrically.
            </p>
          </FadeUp>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 md:gap-8">
            {/* Package 1 */}
            <FadeUp delay={0.1}>
              <div className="eb-card p-6 md:p-8 h-full flex flex-col group hover:scale-[1.02] transition-all relative overflow-hidden shadow-2xl border-emerald-500/10 hover:border-emerald-500/30">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-[40px] rounded-full transition-colors group-hover:bg-emerald-500/20 pointer-events-none" />
                <h3 className="text-green-400 font-bold tracking-wider text-xs uppercase mb-1">Low Risk</h3>
                <h4 className="text-2xl font-display font-bold text-white mb-2">Starter Yield Vault</h4>
                <div className="flex items-end gap-1 mb-6">
                  <span className="text-4xl font-black text-white">8.5%</span>
                  <span className="text-sm text-slate-400 font-medium mb-1">APY</span>
                </div>
                <p className="text-sm text-slate-400 mb-6 leading-relaxed flex-1">
                  Safe, consistent returns driven by high-grade corporate bonds and stablecoins.
                </p>
                <div className="flex justify-between items-center text-sm border-t border-white/10 pt-4 mb-6">
                  <span className="text-slate-500">Min Investment</span>
                  <span className="font-bold text-white">$500</span>
                </div>
                <Link to="/register" className="eb-btn eb-btn-outline w-full justify-center">Invest Now</Link>
              </div>
            </FadeUp>

            {/* Package 2 */}
            <FadeUp delay={0.2}>
              <div className="eb-card p-6 md:p-8 h-full flex flex-col group hover:scale-[1.02] transition-all relative overflow-hidden shadow-2xl border-blue-500/10 hover:border-blue-500/30">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-[40px] rounded-full transition-colors group-hover:bg-blue-500/20 pointer-events-none" />
                <h3 className="text-blue-400 font-bold tracking-wider text-xs uppercase mb-1">Medium Risk</h3>
                <h4 className="text-2xl font-display font-bold text-white mb-2">Apex Capital Growth</h4>
                <div className="flex items-end gap-1 mb-6">
                  <span className="text-4xl font-black text-white">15.2%</span>
                  <span className="text-sm text-slate-400 font-medium mb-1">APY</span>
                </div>
                <p className="text-sm text-slate-400 mb-6 leading-relaxed flex-1">
                  A blend of real estate investment trusts and blue-chip dividend stocks with solid upside.
                </p>
                <div className="flex justify-between items-center text-sm border-t border-white/10 pt-4 mb-6">
                  <span className="text-slate-500">Min Investment</span>
                  <span className="font-bold text-white">$5,000</span>
                </div>
                <Link to="/register" className="eb-btn eb-btn-outline w-full justify-center border-blue-500/30 text-blue-400 hover:bg-blue-500/10">Invest Now</Link>
              </div>
            </FadeUp>

            {/* Package 3 */}
            <FadeUp delay={0.3}>
              <div className="eb-card p-6 md:p-8 h-full flex flex-col group hover:-translate-y-2 transition-all relative overflow-hidden shadow-2xl border-amber-500/30 hover:border-amber-400/50" style={{ background: 'linear-gradient(180deg, rgba(20,25,40,1) 0%, rgba(30,20,10,0.8) 100%)' }}>
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 blur-[40px] rounded-full transition-colors group-hover:bg-amber-500/20 pointer-events-none" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-amber-500 text-black text-[10px] font-black uppercase px-3 py-1 rounded-b-lg tracking-widest">Most Popular</div>
                <h3 className="text-amber-400 font-bold tracking-wider text-xs uppercase mb-1 mt-2">High Risk</h3>
                <h4 className="text-2xl font-display font-bold text-white mb-2">Crypto Whale Fund</h4>
                <div className="flex items-end gap-1 mb-6">
                  <span className="text-4xl font-black text-amber-400">25.8%</span>
                  <span className="text-sm text-amber-500/60 font-medium mb-1">APY</span>
                </div>
                <p className="text-sm text-slate-300 mb-6 leading-relaxed flex-1">
                  Algorithmic high-frequency trading across top-10 crypto assets. Not for the faint of heart.
                </p>
                <div className="flex justify-between items-center text-sm border-t border-white/10 pt-4 mb-6">
                  <span className="text-slate-400">Min Investment</span>
                  <span className="font-bold text-white">$10,000</span>
                </div>
                <Link to="/register" className="eb-btn w-full justify-center bg-gradient-to-r from-amber-600 to-yellow-500 text-black font-bold shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:shadow-[0_0_30px_rgba(245,158,11,0.5)] border-none">Invest Now</Link>
              </div>
            </FadeUp>

            {/* Package 4 */}
            <FadeUp delay={0.4}>
              <div className="eb-card p-6 md:p-8 h-full flex flex-col group hover:scale-[1.02] transition-all relative overflow-hidden shadow-2xl border-violet-500/20 hover:border-violet-500/40">
                <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/10 blur-[40px] rounded-full transition-colors group-hover:bg-violet-500/20 pointer-events-none" />
                <h3 className="text-violet-400 font-bold tracking-wider text-xs uppercase mb-1">Very High Risk</h3>
                <h4 className="text-2xl font-display font-bold text-white mb-2">Prestige Platinum</h4>
                <div className="flex items-end gap-1 mb-6">
                  <span className="text-4xl font-black text-white">35.4%</span>
                  <span className="text-sm text-slate-400 font-medium mb-1">APY</span>
                </div>
                <p className="text-sm text-slate-400 mb-6 leading-relaxed flex-1">
                  Exclusive access to pre-IPO venture rounds and elite private equity syndicates.
                </p>
                <div className="flex justify-between items-center text-sm border-t border-white/10 pt-4 mb-6">
                  <span className="text-slate-500">Min Investment</span>
                  <span className="font-bold text-white">$50,000</span>
                </div>
                <Link to="/register" className="eb-btn eb-btn-outline w-full justify-center border-violet-500/30 text-violet-400 hover:bg-violet-500/10">Invest Now</Link>
              </div>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* ── Prestige Loans & Elite Wealth Investments ──────────────────────── */}
      <section className="py-24 relative overflow-hidden bg-brand-black">
        {/* Glow Layer */}
        <div className="absolute w-[500px] h-[500px] bg-blue-500/5 blur-[120px] rounded-full top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <FadeUp className="text-center mb-20">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-white/8 text-xs font-bold uppercase tracking-[0.2em] text-emerald-400 mb-6">
              <Sparkles size={12} className="animate-pulse" /> Custom Lending & Private Wealth
            </span>
            <h2 className="font-display text-4xl md:text-6xl font-bold tracking-tight mb-6">
              Unlock your wealth's<br />
              <span className="text-gradient-em">full capability</span>
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              From instant prestige credit lines to high-performing institutional portfolios, we provide the capital and tools you need to succeed.
            </p>
          </FadeUp>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Prestige Loans */}
            <FadeUp delay={0.1}>
              <div 
                className="eb-card p-8 md:p-10 h-full flex flex-col justify-between relative overflow-hidden group hover:scale-[1.01] transition-all"
                style={{
                  background: 'linear-gradient(135deg, rgba(15,22,41,0.6) 0%, rgba(26,39,68,0.4) 100%)',
                  borderColor: 'rgba(0, 229, 160, 0.2)',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.3)'
                }}
              >
                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[50px] rounded-full pointer-events-none group-hover:bg-emerald-500/10 transition-colors" />
                
                <div>
                  <div className="flex items-center justify-between mb-8">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/25">
                      <Coins size={28} className="text-emerald-400" />
                    </div>
                    <span className="px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-widest text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
                      Prestige Credit
                    </span>
                  </div>

                  <h3 className="font-display text-3xl font-bold text-white mb-4 tracking-tight">Prestige Loan Services</h3>
                  <p className="text-slate-400 leading-relaxed mb-8 text-base">
                    Borrow up to <span className="text-white font-semibold">$250,000</span> instantly with interest rates starting as low as <span className="text-emerald-400 font-bold">3.99% APR</span>. Complete our 2-minute KYC verification, choose your repayment terms, and receive funds directly in your Priority Checking account in real-time.
                  </p>

                  <div className="grid grid-cols-3 gap-4 mb-8">
                    <div className="p-4 rounded-xl bg-white/3 border border-white/5 text-center">
                      <p className="text-xs text-slate-500 uppercase tracking-widest mb-1">Rates From</p>
                      <p className="text-xl font-bold text-emerald-400">3.99%</p>
                    </div>
                    <div className="p-4 rounded-xl bg-white/3 border border-white/5 text-center">
                      <p className="text-xs text-slate-500 uppercase tracking-widest mb-1">Max Borrow</p>
                      <p className="text-xl font-bold text-white">$250K</p>
                    </div>
                    <div className="p-4 rounded-xl bg-white/3 border border-white/5 text-center">
                      <p className="text-xs text-slate-500 uppercase tracking-widest mb-1">Decision</p>
                      <p className="text-xl font-bold text-white">2 Mins</p>
                    </div>
                  </div>

                  <ul className="space-y-3 mb-8">
                    <li className="flex items-center gap-3 text-sm text-slate-300">
                      <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                        <Check size={12} className="text-emerald-400" />
                      </div>
                      No prepayment penalties or hidden transaction fees
                    </li>
                    <li className="flex items-center gap-3 text-sm text-slate-300">
                      <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                        <Check size={12} className="text-emerald-400" />
                      </div>
                      Flexible, amortized monthly repayment schedules
                    </li>
                    <li className="flex items-center gap-3 text-sm text-slate-300">
                      <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                        <Check size={12} className="text-emerald-400" />
                      </div>
                      Instant automated score checks & soft pull approval
                    </li>
                  </ul>
                </div>

                <Link to="/register">
                  <PremiumButton variant="primary" className="w-full justify-center group-hover:scale-[1.02]">
                    Apply for Prestige Loan <ArrowRight size={16} className="ml-2" />
                  </PremiumButton>
                </Link>
              </div>
            </FadeUp>

            {/* Elite Wealth Investments */}
            <FadeUp delay={0.2}>
              <div 
                className="eb-card p-8 md:p-10 h-full flex flex-col justify-between relative overflow-hidden group hover:scale-[1.01] transition-all"
                style={{
                  background: 'linear-gradient(135deg, rgba(15,22,41,0.6) 0%, rgba(26,39,68,0.4) 100%)',
                  borderColor: 'rgba(139, 92, 246, 0.2)',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.3)'
                }}
              >
                <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/5 blur-[50px] rounded-full pointer-events-none group-hover:bg-violet-500/10 transition-colors" />

                <div>
                  <div className="flex items-center justify-between mb-8">
                    <div className="w-14 h-14 rounded-2xl bg-violet-500/10 flex items-center justify-center border border-violet-500/25">
                      <Landmark size={28} className="text-violet-400" />
                    </div>
                    <span className="px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-widest text-violet-400 bg-violet-500/10 border border-violet-500/20">
                      Private Wealth
                    </span>
                  </div>

                  <h3 className="font-display text-3xl font-bold text-white mb-4 tracking-tight">Elite Investments</h3>
                  <p className="text-slate-400 leading-relaxed mb-8 text-base">
                    Access premium investments, curated venture capital strategies, private equity syndicates, and custom real estate trusts. Managed by our high-performance algorithmic engines, designed to compound wealth safely.
                  </p>

                  <div className="grid grid-cols-3 gap-4 mb-8">
                    <div className="p-4 rounded-xl bg-white/3 border border-white/5 text-center">
                      <p className="text-xs text-slate-500 uppercase tracking-widest mb-1">Average Yield</p>
                      <p className="text-xl font-bold text-violet-400">14.6% APY</p>
                    </div>
                    <div className="p-4 rounded-xl bg-white/3 border border-white/5 text-center">
                      <p className="text-xs text-slate-500 uppercase tracking-widest mb-1">Minimum Invest</p>
                      <p className="text-xl font-bold text-white">$1,000</p>
                    </div>
                    <div className="p-4 rounded-xl bg-white/3 border border-white/5 text-center">
                      <p className="text-xs text-slate-500 uppercase tracking-widest mb-1">Asset Classes</p>
                      <p className="text-xl font-bold text-white">VC, RE, Equity</p>
                    </div>
                  </div>

                  <ul className="space-y-3 mb-8">
                    <li className="flex items-center gap-3 text-sm text-slate-300">
                      <div className="w-5 h-5 rounded-full bg-violet-500/10 flex items-center justify-center flex-shrink-0">
                        <Check size={12} className="text-violet-400" />
                      </div>
                      Access to pre-IPO venture funds and seed rounds
                    </li>
                    <li className="flex items-center gap-3 text-sm text-slate-300">
                      <div className="w-5 h-5 rounded-full bg-violet-500/10 flex items-center justify-center flex-shrink-0">
                        <Check size={12} className="text-violet-400" />
                      </div>
                      Fractional real estate tokens offering monthly dividends
                    </li>
                    <li className="flex items-center gap-3 text-sm text-slate-300">
                      <div className="w-5 h-5 rounded-full bg-violet-500/10 flex items-center justify-center flex-shrink-0">
                        <Check size={12} className="text-violet-400" />
                      </div>
                      Automated index rebalancing with zero trade friction
                    </li>
                  </ul>
                </div>

                <Link to="/register">
                  <PremiumButton variant="secondary" className="w-full justify-center group-hover:scale-[1.02]" style={{ borderColor: 'rgba(139, 92, 246, 0.4)' }}>
                    Explore Investment Assets <Sparkles size={16} className="ml-2 text-violet-400" />
                  </PremiumButton>
                </Link>
              </div>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* ── Comparison Banner ─────────────────────────────────────────────── */}
      <section className="py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeUp>
            <div className="eb-card p-8 md:p-12 relative overflow-hidden" style={{ borderColor: 'rgba(0,229,160,0.15)' }}>
              <div className="absolute top-0 right-0 w-2/3 h-full bg-gradient-to-l from-emerald-500/5 to-transparent pointer-events-none" />
              <div className="relative z-10">
                <div className="grid md:grid-cols-2 gap-12 items-center">
                  <div>
                    <span className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-emerald-400 mb-4">
                      <Zap size={12} /> Limited Time
                    </span>
                    <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">
                      Get <span className="text-gradient-em">$500</span> just for joining.
                    </h2>
                    <p className="text-slate-400 text-lg leading-relaxed mb-8">
                      Open a Priority Checking account and complete your first qualifying deposit. No strings attached — just elite banking with a welcome gift.
                    </p>
                    <Link to="/register" className="eb-btn eb-btn-primary text-base px-8 py-4" style={{ borderRadius: '14px' }}>
                      Claim Your $500 <ArrowRight size={18} className="ml-2" />
                    </Link>
                  </div>
                  <div className="space-y-4">
                    {[
                      { label: 'Monthly Fees',       them: '$15/mo', us: 'Free', win: true },
                      { label: 'APY on Savings',     them: '0.01%',  us: '5.20%', win: true },
                      { label: 'Foreign Txn Fees',   them: '3%',     us: 'None',  win: true },
                      { label: 'ATM Network',        them: '3K',     us: '55K+',  win: true },
                    ].map((row) => (
                      <div key={row.label} className="flex items-center justify-between p-4 rounded-2xl bg-white/3 border border-white/5">
                        <span className="text-sm text-slate-400 font-medium">{row.label}</span>
                        <div className="flex items-center gap-6">
                          <span className="text-sm text-slate-600 line-through">{row.them}</span>
                          <span className="text-sm font-bold text-emerald-400 flex items-center gap-1">
                            <Check size={13} /> {row.us}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* ── Testimonials ─────────────────────────────────────────────────── */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeUp className="text-center mb-16">
            <h2 className="font-display text-4xl font-bold mb-4">Trusted by the most<br />
              <span className="text-gradient-em">discerning clients</span>
            </h2>
          </FadeUp>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <FadeUp key={t.name} delay={i * 0.1}>
                <div className="eb-card p-7 h-full flex flex-col">
                  <div className="flex gap-1 mb-5">
                    {Array.from({ length: t.stars }).map((_, si) => (
                      <Star key={si} size={14} className="text-amber-400 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-slate-300 leading-relaxed italic flex-1 mb-6">"{t.quote}"</p>
                  <div className="flex items-center gap-3 border-t border-white/5 pt-5">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500/30 to-blue-500/30 flex items-center justify-center font-bold">
                      {t.name[0]}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-white">{t.name}</p>
                      <p className="text-xs text-slate-500">{t.role}</p>
                    </div>
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ────────────────────────────────────────────────────── */}
      <section className="py-32 relative overflow-hidden">
        <div className="mesh-bg">
          <div className="mesh-orb mesh-orb-em" style={{ width: '50vw', height: '50vw', top: '-20%', left: '25%', opacity: 0.3 }} />
        </div>
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <FadeUp>
            <p className="text-xs font-black uppercase tracking-[0.3em] text-emerald-400 mb-6">Start Today. No Credit Check.</p>
            <h2 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold mb-8 leading-tight">
              Your financial future<br />
              <span className="text-gradient-em">starts in 5 minutes.</span>
            </h2>
            <p className="text-slate-400 text-xl mb-12 max-w-2xl mx-auto">
              Join over 12,500 elite clients who have already made the switch to the most powerful banking platform ever built.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" className="eb-btn eb-btn-primary text-lg px-10 py-5" style={{ borderRadius: '16px' }}>
                Open an Account <ArrowRight size={20} className="ml-2" />
              </Link>
              <Link to="/login" className="eb-btn eb-btn-secondary text-lg px-10 py-5" style={{ borderRadius: '16px' }}>
                Sign In
              </Link>
            </div>
          </FadeUp>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;

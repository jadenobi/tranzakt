import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Linkedin, Instagram, Mail, Phone, MapPin } from 'lucide-react';

const FOOTER_LINKS = [
  {
    title: 'Personal Banking',
    links: [
      { label: 'Checking Accounts', href: '/checking' },
      { label: 'Savings Accounts', href: '/savings' },
      { label: 'Credit Cards', href: '/credit-cards' },
      { label: 'Mortgages', href: '/mortgages' },
      { label: 'Auto Loans', href: '/auto-loans' },
    ],
  },
  {
    title: 'Business',
    links: [
      { label: 'Business Checking', href: '/business' },
      { label: 'Business Cards', href: '/bank-cards' },
      { label: 'Global Transfers', href: '/transfer' },
      { label: 'Analytics', href: '/spending-analytics' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Security Center', href: '/security' },
      { label: 'About Us', href: '/about' },
      { label: 'Mobile App', href: '#' },
      { label: 'Careers', href: '#' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Contact Us', href: '#' },
      { label: 'FAQs', href: '#' },
      { label: 'Report Fraud', href: '#' },
      { label: 'Accessibility', href: '#' },
    ],
  },
];

const SOCIALS = [
  { icon: <Facebook size={18} />, href: '#', label: 'Facebook' },
  { icon: <Twitter size={18} />, href: '#', label: 'Twitter' },
  { icon: <Linkedin size={18} />, href: '#', label: 'LinkedIn' },
  { icon: <Instagram size={18} />, href: '#', label: 'Instagram' },
];

export const Footer: React.FC = () => {
  return (
    <footer className="relative overflow-hidden" style={{ background: '#04060f' }}>
      {/* Subtle top border gradient */}
      <div className="h-px bg-gradient-to-r from-transparent via-white/8 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8">
        {/* ── Top Grid ─────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-10 mb-16">
          {/* Brand */}
          <div className="col-span-2">
            <Link to="/" className="flex items-center gap-2.5 mb-5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-blue-500 flex items-center justify-center font-black text-sm group-hover:scale-105 transition-transform" style={{ color: '#04060f' }}>
                E
              </div>
              <span className="font-display font-bold text-lg text-white tracking-tight">
                Edmoand<span className="text-gradient-em">Bank</span>
              </span>
            </Link>
            <p className="text-slate-500 text-sm leading-relaxed mb-6 max-w-xs">
              Next-generation digital banking for the elite. Secure, instant, and built for the modern standard.
            </p>

            {/* Social Icons */}
            <div className="flex gap-2">
              {SOCIALS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className="w-9 h-9 rounded-xl bg-white/5 border border-white/6 flex items-center justify-center text-slate-500 hover:text-emerald-400 hover:border-emerald-500/25 transition-all"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Link Columns */}
          {FOOTER_LINKS.map((section) => (
            <div key={section.title}>
              <h4 className="text-xs font-black uppercase tracking-[0.15em] text-slate-500 mb-4">
                {section.title}
              </h4>
              <ul className="space-y-2.5">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.href}
                      className="text-sm text-slate-500 hover:text-emerald-400 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* ── Contact Row ──────────────────────────────────────────── */}
        <div className="border-t border-white/5 py-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 flex-shrink-0">
                <Phone size={16} />
              </div>
              <div>
                <p className="text-xs text-slate-600 font-medium uppercase tracking-wider">24/7 Support</p>
                <p className="text-sm text-white font-semibold">1-800-935-9935</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 flex-shrink-0">
                <Mail size={16} />
              </div>
              <div>
                <p className="text-xs text-slate-600 font-medium uppercase tracking-wider">Email</p>
                <p className="text-sm text-white font-semibold">support@edmoandbank.com</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400 flex-shrink-0">
                <MapPin size={16} />
              </div>
              <div>
                <p className="text-xs text-slate-600 font-medium uppercase tracking-wider">Headquarters</p>
                <p className="text-sm text-white font-semibold">120 Wall Street, Floor 14<br />New York, NY 10005</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 flex-shrink-0">
                <MapPin size={16} />
              </div>
              <div>
                <p className="text-xs text-slate-600 font-medium uppercase tracking-wider">Global Branches</p>
                <p className="text-sm text-white font-semibold">London, UK<br />Tokyo, JP</p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Bottom Bar ───────────────────────────────────────────── */}
        <div className="border-t border-white/5 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-xs text-slate-600 text-center md:text-left max-w-2xl">
              <p>© {new Date().getFullYear()} EdmoandBank. All rights reserved.</p>
              <p className="mt-1">Banking services provided by Partner Bank, Member FDIC. EdmoandBank is a financial technology company, not a bank. Equal Housing Opportunity · NMLS #123456</p>
              <p className="mt-1 italic">EdmoandBank is an independent financial company and is not affiliated, associated, or connected with Edmond de Rothschild Group.</p>
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-slate-600 justify-center">
              {['Privacy Policy', 'Terms of Service', 'Security', 'Accessibility', 'Cookies'].map(
                (label) => (
                  <a key={label} href="#" className="hover:text-emerald-400 transition-colors">
                    {label}
                  </a>
                )
              )}
            </div>

            <p className="text-[10px] text-slate-700 text-center md:text-right max-w-xs">
              Investment products are not FDIC insured, have no bank guarantee, and may lose value.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import './styles/globals.css';
import CommandPalette from './components/CommandPalette';
import { ThemeProvider } from './hooks/useTheme';
import PushNotificationManager from './components/PushNotificationManager';

// Layouts
import AdminLayout from './layouts/AdminLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Pages — Public
import Home from './pages/Home';
const Login              = React.lazy(() => import('./pages/Login'));
const Register           = React.lazy(() => import('./pages/Register'));
const EmailVerification  = React.lazy(() => import('./pages/EmailVerification'));
const ForgotPassword     = React.lazy(() => import('./pages/ForgotPassword'));
const ResetPassword      = React.lazy(() => import('./pages/ResetPassword'));
const Investments        = React.lazy(() => import('./pages/Investments'));
const WelcomePage        = React.lazy(() => import('./pages/WelcomePage'));

// Components — EliteBank Premium Features
import PremiumDashboard  from './components/PremiumDashboard';
import SubscriptionPlans from './components/SubscriptionPlans';
import AIFinancialAdvisor from './components/AIFinancialAdvisor';




// Pages — KYC & Onboarding
const KYCOnboarding       = React.lazy(() => import('./pages/KYCOnboarding'));
const PendingVerification = React.lazy(() => import('./pages/PendingVerification'));
const CreateBankAccount   = React.lazy(() => import('./pages/CreateBankAccount'));

// Pages — Authenticated (inside DashboardLayout)
const Dashboard           = React.lazy(() => import('./pages/Dashboard'));
const ProfilePage         = React.lazy(() => import('./pages/ProfilePage'));
const Cards               = React.lazy(() => import('./pages/Cards'));
const Transfer            = React.lazy(() => import('./pages/Transfer'));
const SavingsGoals        = React.lazy(() => import('./pages/SavingsGoals'));
const FinancialHealthScore = React.lazy(() => import('./pages/FinancialHealthScore'));
const AccountSecurity     = React.lazy(() => import('./pages/AccountSecurity'));
const LinkedCards         = React.lazy(() => import('./pages/LinkedCards'));
const UserManagementPage  = React.lazy(() => import('./pages/UserManagementPage'));
const AnalyticsPage       = React.lazy(() => import('./pages/AnalyticsPage'));
const AuditLogsPage       = React.lazy(() => import('./pages/AuditLogsPage'));
const SettingsPage        = React.lazy(() => import('./pages/SettingsPage'));
const LoansPage           = React.lazy(() => import('./pages/LoansPage'));
const TransactionHistory  = React.lazy(() => import('./pages/TransactionHistory'));
const BillPay             = React.lazy(() => import('./pages/BillPay'));
const Deposit             = React.lazy(() => import('./pages/Deposit'));


// Pages — Admin (inside AdminLayout)
const AdminDashboard      = React.lazy(() => import('./pages/AdminDashboard'));
const BankCreditCards     = React.lazy(() => import('./pages/BankCreditCards'));
const RequestMoney        = React.lazy(() => import('./pages/RequestMoney'));
const RecurringPayments   = React.lazy(() => import('./pages/RecurringPayments'));
const AdminTransfer       = React.lazy(() => import('./pages/AdminTransfer'));

/* ─── Loading Spinner ───────────────────────────────────────────────────── */
import { motion } from 'framer-motion';

const PageLoader = () => (
  <div className="flex flex-col items-center justify-center h-screen bg-brand-black relative overflow-hidden">
     <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,229,160,0.03)_0%,transparent_50%)]" />
     <motion.div
       animate={{ scale: [0.95, 1.05, 0.95], opacity: [0.5, 1, 0.5] }}
       transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
       className="relative z-10 flex flex-col items-center"
     >
       <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-blue-500 rounded-2xl flex items-center justify-center text-brand-black font-black text-3xl shadow-[0_0_40px_rgba(0,229,160,0.3)] mb-6">
         E
       </div>
       <div className="flex gap-2">
         {[0, 1, 2].map((i) => (
           <motion.div
             key={i}
             animate={{ y: [0, -6, 0] }}
             transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
             className="w-1.5 h-1.5 rounded-full bg-emerald-500"
           />
         ))}
       </div>
     </motion.div>
  </div>
);

function App() {
  return (
    <ThemeProvider>
      <PushNotificationManager />
      <Router>
        <React.Suspense fallback={<PageLoader />}>
          <Routes>
            {/* ── Public Routes ─────────────────────────────────────────── */}
            <Route path="/"            element={<Home />} />
            <Route path="/login"       element={<Login />} />
            <Route path="/register"    element={<Register />} />
            <Route path="/verify-email" element={<EmailVerification />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/welcome"         element={<WelcomePage />} />




            {/* KYC & Onboarding */}
            <Route path="/onboarding/kyc"            element={<KYCOnboarding />} />
            <Route path="/account/pending-verification" element={<PendingVerification />} />
            <Route path="/account/create-account"    element={<CreateBankAccount />} />

            {/* EliteBank Premium Features */}
            <Route path="/premium-dashboard"  element={<PremiumDashboard />} />
            <Route path="/premium"           element={<SubscriptionPlans />} />
            <Route path="/ai-advisor"        element={<AIFinancialAdvisor />} />

            <Route element={<DashboardLayout />}>
              <Route path="/dashboard"         element={<Dashboard />} />
              <Route path="/profile"           element={<ProfilePage />} />
              <Route path="/cards"             element={<Cards />} />
              <Route path="/transfer"          element={<Transfer />} />
              <Route path="/savings-goals"     element={<SavingsGoals />} />
              <Route path="/financial-health"  element={<FinancialHealthScore />} />
              <Route path="/account-security"  element={<AccountSecurity />} />
              <Route path="/linked-cards"      element={<LinkedCards />} />
              <Route path="/bank-cards"        element={<BankCreditCards />} />
              <Route path="/request-money"     element={<RequestMoney />} />
              <Route path="/recurring-payments" element={<RecurringPayments />} />
              <Route path="/investments"       element={<Investments />} />
              <Route path="/settings"          element={<SettingsPage />} />
              <Route path="/loans"             element={<LoansPage />} />
              <Route path="/transactions"      element={<TransactionHistory />} />
              <Route path="/bill-pay"          element={<BillPay />} />
              <Route path="/deposit"           element={<Deposit />} />
            </Route>

            {/* ── Admin Routes (inside AdminLayout) ────────────────────── */}
            <Route element={<AdminLayout />}>
              <Route path="/faithningmai/dashboard"   element={<AdminDashboard />} />
              <Route path="/faithningmai"             element={<AdminDashboard />} />
              <Route path="/faithningmai/users"       element={<UserManagementPage />} />
              <Route path="/faithningmai/verifications" element={<UserManagementPage />} />
              <Route path="/faithningmai/transfer"    element={<AdminTransfer />} />
              <Route path="/faithningmai/analytics"   element={<AnalyticsPage />} />
              <Route path="/faithningmai/audit-logs"  element={<AuditLogsPage />} />
              <Route path="/faithningmai/settings"    element={<SettingsPage />} />
            </Route>
          </Routes>
        </React.Suspense>

        <CommandPalette />

        <Toaster
          position="top-right"
          theme="dark"
          style={{
            '--sonner-color-text': '#f0f4ff',
            '--sonner-color-background': '#0f1629',
            '--sonner-color-border': 'rgba(255,255,255,0.06)',
          } as React.CSSProperties}
          toastOptions={{
            classNames: {
              toast: 'glass border border-white/8 rounded-2xl',
            }
          }}
        />
      </Router>
    </ThemeProvider>
  );
}

export default App;

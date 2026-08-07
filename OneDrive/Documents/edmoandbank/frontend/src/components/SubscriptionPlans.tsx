import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Crown, Zap, Star } from 'lucide-react';
import axios from 'axios';

interface Plan {
  name: string;
  price: number;
  badge?: string;
  description: string;
  features: string[];
  cta: string;
  color: string;
  accentColor: string;
}

const plans: Plan[] = [
  {
    name: 'Silver',
    price: 2.99,
    description: 'Perfect for getting started',
    features: [
      '✓ Priority Support (24h response)',
      '✓ Advanced Budgeting Tools',
      '✓ Custom Categories',
      '✓ Monthly Insights & Reports',
      '✓ 3 Saved Beneficiaries',
    ],
    cta: 'Start Free Trial',
    color: 'from-slate-600 to-slate-700',
    accentColor: 'slate',
  },
  {
    name: 'Gold',
    price: 9.99,
    badge: '⭐ MOST POPULAR',
    description: 'Everything you need to grow',
    features: [
      '✓ All Silver features',
      '✓ Investment Recommendations',
      '✓ Advanced Analytics Dashboard',
      '✓ Fee Waivers on Transfers',
      '✓ Crypto Trading Access',
      '✓ Unlimited Beneficiaries',
      '✓ Personal Finance Advisor',
    ],
    cta: 'Get Started',
    color: 'from-yellow-400 to-orange-500',
    accentColor: 'yellow',
  },
  {
    name: 'Platinum',
    price: 19.99,
    badge: '👑 ELITE',
    description: 'For serious investors & entrepreneurs',
    features: [
      '✓ All Gold features',
      '✓ White-Glove Concierge Support',
      '✓ Premium Analytics API Access',
      '✓ Private Banking Privileges',
      '✓ Priority Transaction Processing',
      '✓ Exclusive Investment Products',
      '✓ VIP Event Access',
      '✓ Dedicated Account Manager',
    ],
    cta: 'Contact Sales',
    color: 'from-purple-600 to-pink-600',
    accentColor: 'purple',
  },
];

export const SubscriptionPlans: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [hoveredPlan, setHoveredPlan] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const handleSubscribe = async (planName: string) => {
    setLoading(true);
    try {
      const response = await axios.post('/api/subscriptions/create-checkout', {
        plan: planName.toLowerCase(),
      });
      
      // Redirect to Stripe checkout
      if (response.data.url) {
        window.location.href = response.data.url;
      }
    } catch (error) {
      console.error('Subscription failed:', error);
      alert('Failed to start subscription. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 py-20 px-4">
      {/* Header */}
      <motion.div 
        className="text-center mb-16 max-w-3xl mx-auto"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-5xl md:text-6xl font-bold mb-4">
          <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
            Unlock Your Financial Potential
          </span>
        </h1>
        <p className="text-gray-400 text-lg mb-2">
          Choose the perfect plan to take control of your money
        </p>
        <p className="text-gray-500 text-sm">
          All plans include basic banking. Premium features unlock with your tier.
        </p>
      </motion.div>

      {/* Pricing Cards */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        {plans.map((plan, index) => (
          <motion.div
            key={plan.name}
            className={`relative rounded-3xl transition-all duration-300 ${
              plan.badge
                ? 'md:scale-105 md:-mt-8'
                : ''
            }`}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.15 }}
            onMouseEnter={() => setHoveredPlan(plan.name)}
            onMouseLeave={() => setHoveredPlan(null)}
            onClick={() => setSelectedPlan(plan.name)}
          >
            {/* Badge */}
            {plan.badge && (
              <motion.div
                className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
              >
                <span className="bg-gradient-to-r from-yellow-400 to-orange-500 text-black px-6 py-2 rounded-full text-sm font-bold shadow-lg">
                  {plan.badge}
                </span>
              </motion.div>
            )}

            {/* Card Background */}
            <div
              className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${plan.color} opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl group-hover:blur-2xl`}
              style={{
                opacity: hoveredPlan === plan.name ? 0.3 : 0,
              }}
            />

            {/* Card Content */}
            <motion.div
              className={`relative p-8 rounded-3xl border-2 backdrop-blur-xl transition-all ${
                plan.badge
                  ? `bg-gradient-to-br ${plan.color} border-transparent shadow-2xl`
                  : `bg-slate-800/50 border-slate-700/50 hover:border-slate-600/50 hover:bg-slate-800/70`
              }`}
              whileHover={{ y: -8 }}
            >
              {/* Plan Header */}
              <div className="mb-6">
                <div className="flex items-center gap-3 mb-3">
                  <h3 className={`text-2xl font-bold ${plan.badge ? 'text-white' : 'text-white'}`}>
                    {plan.name}
                  </h3>
                  {plan.name === 'Gold' && <Star className="w-5 h-5 fill-yellow-300 text-yellow-300" />}
                  {plan.name === 'Platinum' && <Crown className="w-6 h-6 text-yellow-300" />}
                </div>
                <p className={`text-sm ${plan.badge ? 'text-white/80' : 'text-gray-400'}`}>
                  {plan.description}
                </p>
              </div>

              {/* Price */}
              <motion.div className="mb-8">
                <div className="flex items-baseline gap-1 mb-2">
                  <span className={`text-5xl font-bold ${plan.badge ? 'text-white' : 'text-white'}`}>
                    ${plan.price}
                  </span>
                  <span className={`text-lg ${plan.badge ? 'text-white/60' : 'text-gray-400'}`}>
                    /month
                  </span>
                </div>
                <p className={`text-xs ${plan.badge ? 'text-white/60' : 'text-gray-500'}`}>
                  Billed monthly, cancel anytime
                </p>
              </motion.div>

              {/* CTA Button */}
              <motion.button
                onClick={() => handleSubscribe(plan.name)}
                disabled={loading}
                className={`w-full py-3 rounded-xl font-bold mb-8 transition-all flex items-center justify-center gap-2 ${
                  plan.badge
                    ? 'bg-white text-purple-600 hover:bg-gray-100 hover:shadow-lg'
                    : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {loading ? (
                  <>
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity }}>
                      <Zap className="w-4 h-4" />
                    </motion.div>
                    Processing...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    {plan.cta}
                  </>
                )}
              </motion.button>

              {/* Features List */}
              <motion.div className="space-y-3">
                <p className={`text-xs font-semibold mb-4 uppercase tracking-wider ${plan.badge ? 'text-white/70' : 'text-gray-500'}`}>
                  What's Included:
                </p>
                {plan.features.map((feature, i) => (
                  <motion.div
                    key={i}
                    className={`flex items-start gap-3 text-sm ${plan.badge ? 'text-white/90' : 'text-gray-300'}`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.05 }}
                  >
                    <Check className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                      plan.badge
                        ? 'text-white'
                        : plan.name === 'Gold' ? 'text-yellow-400' : 'text-cyan-400'
                    }`} />
                    <span>{feature}</span>
                  </motion.div>
                ))}
              </motion.div>

              {/* Bottom CTA for comparison */}
              <motion.div 
                className={`mt-8 pt-6 border-t ${plan.badge ? 'border-white/20' : 'border-slate-700/50'} text-center`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <p className={`text-xs ${plan.badge ? 'text-white/60' : 'text-gray-500'}`}>
                  ✨ Transparent pricing, no hidden fees
                </p>
              </motion.div>
            </motion.div>
          </motion.div>
        ))}
      </div>

      {/* Feature Comparison */}
      <motion.div
        className="max-w-6xl mx-auto bg-slate-800/30 backdrop-blur-md rounded-2xl border border-slate-700/50 p-8 mb-12"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        <h3 className="text-2xl font-bold text-white mb-8">Plan Comparison</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { feature: 'Core Banking', silver: '✓', gold: '✓', platinum: '✓' },
            { feature: 'Transactions/Month', silver: 'Unlimited', gold: 'Unlimited', platinum: 'Unlimited' },
            { feature: 'Support Response', silver: '24 hours', gold: '4 hours', platinum: '30 minutes' },
            { feature: 'Investment Features', silver: '✗', gold: '✓', platinum: '✓ + Premium' },
            { feature: 'Crypto Trading', silver: '✗', gold: '✓', platinum: '✓ VIP' },
            { feature: 'Fee Waivers', silver: '✗', gold: '✓', platinum: '✓ All' },
            { feature: 'Personal Advisor', silver: '✗', gold: '✓ AI', platinum: '✓ Human' },
            { feature: 'API Access', silver: '✗', gold: '✗', platinum: '✓ Premium' },
          ].map((row, i) => (
            <div key={i} className={`${i % 4 === 0 ? 'md:col-span-1' : ''}`}>
              {i % 4 === 0 && (
                <p className="text-gray-400 font-semibold text-sm mb-4">{row.feature}</p>
              )}
            </div>
          ))}
        </div>
      </motion.div>

      {/* CTA Section */}
      <motion.div
        className="max-w-3xl mx-auto text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        <p className="text-gray-400 mb-4">Not sure? Try our free tier forever.</p>
        <p className="text-gray-500 text-sm">
          Or chat with our team about enterprise solutions
        </p>
      </motion.div>
    </div>
  );
};

export default SubscriptionPlans;

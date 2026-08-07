import React from 'react';
import { motion } from 'framer-motion';
import { Lock, Eye, Bug, AlertCircle } from 'lucide-react';

export const SecuritySection = () => {
  const features = [
    {
      icon: Lock,
      title: 'Bank-Grade Encryption',
      desc: 'All your data is encrypted with AES-256 encryption.',
    },
    {
      icon: Eye,
      title: 'Two-Factor Authentication',
      desc: 'Protect your account with 2FA and biometric login.',
    },
    {
      icon: Bug,
      title: 'Fraud Detection',
      desc: '24/7 monitoring for unauthorized transactions.',
    },
    {
      icon: AlertCircle,
      title: 'Zero Liability',
      desc: 'You\'re protected if unauthorized use occurs.',
    },
  ];

  return (
    <section className="py-20 bg-gradient-to-r from-blue-600 to-blue-800 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Your Security is Our Priority
          </h2>
          <p className="text-xl text-blue-100">
            We employ multiple layers of security to protect your financial information.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="mb-4 flex justify-center">
                  <div className="p-4 bg-white bg-opacity-20 rounded-lg">
                    <Icon size={32} className="text-white" />
                  </div>
                </div>
                <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-blue-100">{feature.desc}</p>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-16 text-center"
        >
          <p className="text-sm text-blue-100 mb-4">
            Member FDIC | All deposits insured up to $250,000
          </p>
          <button className="px-8 py-3 bg-white text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition">
            Learn More About Security
          </button>
        </motion.div>
      </div>
    </section>
  );
};

export default SecuritySection;

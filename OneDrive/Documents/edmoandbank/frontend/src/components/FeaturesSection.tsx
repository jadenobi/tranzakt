import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Smartphone, Zap, Users } from 'lucide-react';

export const FeaturesSection = () => {
  const features = [
    {
      icon: Smartphone,
      title: 'Mobile Banking',
      desc: 'Manage your accounts anytime, anywhere with our mobile app.',
      image: '📱',
    },
    {
      icon: Zap,
      title: 'Instant Transfers',
      desc: 'Send money to friends and family instantly with Zelle.',
      image: '⚡',
    },
    {
      icon: Users,
      title: 'Expert Support',
      desc: '24/7 customer support available via phone, chat, or email.',
      image: '👥',
    },
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Banking Made Simple
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Everything you need for modern banking, all in one place.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                viewport={{ once: true }}
                className="group"
              >
                <div className="mb-6">
                  <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-600 transition">
                    <Icon className="text-blue-600 group-hover:text-white transition" size={32} />
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 mb-4">{feature.desc}</p>
                <a href="#" className="inline-flex items-center gap-2 text-blue-600 font-semibold hover:gap-3 transition">
                  Learn More <ArrowRight size={18} />
                </a>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;

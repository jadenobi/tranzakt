import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { CreditCard, TrendingUp, Home, Zap, Shield, Users } from 'lucide-react';

const ProductCard = ({ icon: Icon, title, desc, link, badge }: any) => (
  <motion.div
    whileHover={{ y: -5 }}
    className="p-6 rounded-xl bg-white border border-gray-200 hover:border-blue-300 hover:shadow-lg transition cursor-pointer group"
  >
    <Link to={link} className="block h-full">
      <div className="mb-4">
        <div className="w-14 h-14 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-600 transition">
          <Icon className="text-blue-600 group-hover:text-white transition" size={28} />
        </div>
      </div>
      <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 mb-4">{desc}</p>
      {badge && <span className="inline-block px-3 py-1 bg-blue-100 text-blue-600 text-xs font-semibold rounded-full">{badge}</span>}
    </Link>
  </motion.div>
);

export const ProductsSection = () => {
  const products = [
    {
      icon: CreditCard,
      title: 'Checking Accounts',
      desc: 'No monthly fees. Earn interest. Access to 14,000+ ATMs.',
      badge: '0% APY minimum',
      link: '/checking',
    },
    {
      icon: TrendingUp,
      title: 'Savings Accounts',
      desc: 'Earn competitive interest rates on your savings.',
      badge: '4.5% APY',
      link: '/savings',
    },
    {
      icon: CreditCard,
      title: 'Credit Cards',
      desc: 'Rewards cards with cash back and travel benefits.',
      badge: 'Up to 3% cash back',
      link: '/credit-cards',
    },
    {
      icon: Home,
      title: 'Mortgages',
      desc: 'Home loans with competitive rates and expert guidance.',
      badge: 'From 6.5%',
      link: '/mortgages',
    },
    {
      icon: Zap,
      title: 'Auto Loans',
      desc: 'Fast auto financing for new and used vehicles.',
      badge: 'From 5.2%',
      link: '/auto-loans',
    },
    {
      icon: TrendingUp,
      title: 'Investments',
      desc: 'Invest in stocks, ETFs, and mutual funds.',
      badge: 'No minimums',
      link: '/investments',
    },
  ];

  return (
    <section className="py-20 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Choose What's Right For You
          </h2>
          <p className="text-xl text-gray-600">
            We offer products and services designed for every stage of your financial journey.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((product, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              viewport={{ once: true }}
            >
              <ProductCard {...product} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProductsSection;


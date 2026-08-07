import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Users, Target, Heart } from 'lucide-react';
import Navbar from '../components/Navbar';
import { Footer } from '../components/Footer';

const About = () => {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl"
          >
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              About EdmoandBank
            </h1>
            <p className="text-xl text-blue-100 mb-8">
              Reimagining banking for a modern world. Trusted by millions.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Story */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-6">Our Story</h2>
            <p className="text-gray-700 mb-4">
              EdmoandBank was founded with a simple mission: to make banking easier, more transparent, and more accessible for everyone.
            </p>
            <p className="text-gray-700 mb-4">
              We started by recognizing that traditional banking hadn't evolved to meet the needs of modern customers. Too many fees, confusing terms, and poor customer service were the norm.
            </p>
            <p className="text-gray-700">
              Today, we serve millions of customers worldwide, offering innovative financial products backed by cutting-edge technology and genuine care for our customers' financial health.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-8 text-center"
          >
            <p className="text-5xl font-bold text-blue-600 mb-2">20M+</p>
            <p className="text-gray-700 mb-8">Customers Worldwide</p>
            <p className="text-5xl font-bold text-blue-600 mb-2">$500B+</p>
            <p className="text-gray-700">Assets Under Management</p>
          </motion.div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-gray-900 text-center mb-12">Our Values</h2>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Users,
                title: 'Customer First',
                desc: 'Everything we do is designed with you in mind. Your success is our success.',
              },
              {
                icon: Target,
                title: 'Transparency',
                desc: 'No hidden fees, no confusing terms. We believe in clear, honest communication.',
              },
              {
                icon: Heart,
                title: 'Innovation',
                desc: 'We continuously improve our products and services to serve you better.',
              },
            ].map((value, idx) => {
              const Icon = value.icon;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  viewport={{ once: true }}
                  className="bg-white rounded-xl p-8 shadow-sm hover:shadow-lg transition"
                >
                  <Icon className="w-12 h-12 text-blue-600 mb-4" />
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{value.title}</h3>
                  <p className="text-gray-700">{value.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-4xl font-bold text-gray-900 text-center mb-12">By The Numbers</h2>

        <div className="grid md:grid-cols-4 gap-8">
          {[
            { stat: '20M+', label: 'Active Customers' },
            { stat: '14K+', label: 'ATM Locations' },
            { stat: '5K+', label: 'Branch Locations' },
            { stat: '100%', label: 'FDIC Protection' },
          ].map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              viewport={{ once: true }}
              className="text-center p-8 bg-blue-50 rounded-xl"
            >
              <p className="text-4xl font-bold text-blue-600 mb-2">{item.stat}</p>
              <p className="text-gray-600">{item.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-blue-600 text-white py-16 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-6">Join Millions of Happy Customers</h2>
          <p className="text-xl text-blue-100 mb-8">
            Experience banking the way it should be.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-8 py-4 bg-white text-blue-600 rounded-lg font-bold hover:bg-blue-50 transition"
          >
            Open Account <ArrowRight size={20} />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;

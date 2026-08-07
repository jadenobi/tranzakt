import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiPlus } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';

export default function RecurringPayments() {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [step, setStep] = useState('list');

  return (
    <div className={`min-h-screen p-6 transition ${isDark ? 'bg-slate-900' : 'bg-gray-50'}`}>
      <header className={`mb-8 pb-6 border-b ${isDark ? 'border-slate-700' : 'border-gray-200'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/dashboard')}
              className={`p-2 rounded-lg transition ${isDark ? 'hover:bg-slate-800' : 'hover:bg-gray-100'}`}
            >
              <FiArrowLeft className={isDark ? 'text-slate-400' : 'text-gray-600'} size={24} />
            </motion.button>
            <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>🔄 Recurring Payments</h1>
          </div>
          {step === 'list' && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setStep('create')}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-6 py-2 font-semibold flex items-center gap-2 transition"
            >
              <FiPlus /> Add Payment
            </motion.button>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto">
        {step === 'list' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-6 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-white'} shadow`}
          >
            <p className={`text-center text-lg ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
              No recurring payments yet. Create your first one!
            </p>
          </motion.div>
        )}

        {step === 'create' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-6 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-white'} shadow max-w-2xl`}
          >
            <h2 className={`text-xl font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>Add New Recurring Payment</h2>
            <form className="space-y-4">
              <div>
                <label className={`block text-sm font-medium ${isDark ? 'text-slate-300' : 'text-gray-700'}`}>Payment Name</label>
                <input type="text" className={`w-full mt-1 px-4 py-2 rounded-lg border ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300'}`} placeholder="e.g., Netflix Subscription" />
              </div>
              <div>
                <label className={`block text-sm font-medium ${isDark ? 'text-slate-300' : 'text-gray-700'}`}>Amount</label>
                <input type="number" className={`w-full mt-1 px-4 py-2 rounded-lg border ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300'}`} placeholder="0.00" />
              </div>
              <div>
                <label className={`block text-sm font-medium ${isDark ? 'text-slate-300' : 'text-gray-700'}`}>Frequency</label>
                <select className={`w-full mt-1 px-4 py-2 rounded-lg border ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300'}`}>
                  <option>Monthly</option>
                  <option>Bi-weekly</option>
                  <option>Weekly</option>
                  <option>Quarterly</option>
                  <option>Annual</option>
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setStep('list')} className={`px-6 py-2 rounded-lg border font-semibold ${isDark ? 'bg-slate-700 border-slate-600 text-white hover:bg-slate-600' : 'bg-gray-100 border-gray-300 text-gray-900 hover:bg-gray-200'}`}>
                  Cancel
                </button>
                <button type="submit" className="px-6 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700">
                  Create Payment
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </main>
    </div>
  );
}

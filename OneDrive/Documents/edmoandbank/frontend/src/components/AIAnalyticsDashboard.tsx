import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, AlertTriangle, Lightbulb, Target, Zap, Brain } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

interface Transaction {
  amount: number;
  category: string;
  date: string;
  type: 'income' | 'expense';
}

interface AIInsight {
  title: string;
  description: string;
  icon: React.ReactNode;
  type: 'warning' | 'insight' | 'opportunity' | 'trend';
  severity?: 'low' | 'medium' | 'high';
}

interface AIAnalyticsDashboardProps {
  transactions: Transaction[];
  balance: number;
  monthlyIncome?: number;
}

export const AIAnalyticsDashboard: React.FC<AIAnalyticsDashboardProps> = ({
  transactions = [],
  balance = 0,
  monthlyIncome = 0,
}) => {
  const { isDark } = useTheme();

  const insights = useMemo((): AIInsight[] => {
    const insights: AIInsight[] = [];

    if (!transactions || transactions.length === 0) {
      return insights;
    }

    // Calculate spending by category
    const spendingByCategory = transactions.reduce((acc, tx) => {
      if (tx.type === 'expense') {
        acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
      }
      return acc;
    }, {} as Record<string, number>);

    const totalExpenses = Object.values(spendingByCategory).reduce((a, b) => a + b, 0);
    const avgExpense = totalExpenses / transactions.filter(t => t.type === 'expense').length;

    // 1. Check for unusual spending patterns
    Object.entries(spendingByCategory).forEach(([category, amount]) => {
      const categoryAvg = amount / Math.max(transactions.filter(t => t.category === category && t.type === 'expense').length, 1);
      if (categoryAvg > avgExpense * 2) {
        insights.push({
          title: '⚠️ High Spending Alert',
          description: `Your ${category} spending ($${amount.toFixed(2)}) is ${Math.round((amount / avgExpense - 1) * 100)}% above average.`,
          icon: <AlertTriangle className="w-5 h-5 text-red-500" />,
          type: 'warning',
          severity: amount > totalExpenses * 0.3 ? 'high' : 'medium',
        });
      }
    });

    // 2. Budget optimization opportunity
    if (monthlyIncome > 0) {
      const savingsRate = ((monthlyIncome - totalExpenses) / monthlyIncome) * 100;
      if (savingsRate < 20) {
        insights.push({
          title: '💡 Savings Opportunity',
          description: `Your savings rate is ${savingsRate.toFixed(1)}%. Aim for 20-30% by reducing ${
            Object.entries(spendingByCategory).sort((a, b) => b[1] - a[1])[0]?.[0] || 'expenses'
          }.`,
          icon: <Lightbulb className="w-5 h-5 text-yellow-500" />,
          type: 'opportunity',
        });
      } else if (savingsRate > 30) {
        insights.push({
          title: '🎯 Great Savings Rate',
          description: `Excellent! You're saving ${savingsRate.toFixed(1)}% of your income. Consider investing the surplus.`,
          icon: <Target className="w-5 h-5 text-green-500" />,
          type: 'trend',
        });
      }
    }

    // 3. Low balance warning
    if (balance < 1000) {
      insights.push({
        title: '⚡ Low Balance Alert',
        description: `Your balance is $${balance.toFixed(2)}. Consider transferring funds to maintain emergency savings.`,
        icon: <Zap className="w-5 h-5 text-orange-500" />,
        type: 'warning',
        severity: balance < 500 ? 'high' : 'medium',
      });
    }

    // 4. Spending trends
    const recentTransactions = transactions.slice(0, 10);
    const avgRecentExpense = recentTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0) / Math.max(recentTransactions.filter(t => t.type === 'expense').length, 1);

    if (avgRecentExpense > avgExpense * 1.2) {
      insights.push({
        title: '📈 Increased Spending Trend',
        description: `Your recent spending is up ${Math.round(((avgRecentExpense / avgExpense) - 1) * 100)}% compared to your average. Be mindful!`,
        icon: <TrendingUp className="w-5 h-5 text-blue-500" />,
        type: 'insight',
      });
    }

    // 5. Top spending category
    if (Object.keys(spendingByCategory).length > 0) {
      const topCategory = Object.entries(spendingByCategory).sort((a, b) => b[1] - a[1])[0];
      if (topCategory) {
        const percentage = (topCategory[1] / totalExpenses) * 100;
        if (percentage > 40) {
          insights.push({
            title: '🧠 Smart Categorization',
            description: `${topCategory[0]} is your biggest expense at ${percentage.toFixed(1)}%. Look for ways to optimize.`,
            icon: <Brain className="w-5 h-5 text-purple-500" />,
            type: 'insight',
          });
        }
      }
    }

    return insights.slice(0, 5); // Return top 5 insights
  }, [transactions, balance, monthlyIncome]);

  const getTypeColors = (type: string) => {
    switch (type) {
      case 'warning':
        return isDark ? 'bg-red-900/20 border-red-500/30' : 'bg-red-50 border-red-200';
      case 'opportunity':
        return isDark ? 'bg-green-900/20 border-green-500/30' : 'bg-green-50 border-green-200';
      case 'insight':
        return isDark ? 'bg-blue-900/20 border-blue-500/30' : 'bg-blue-50 border-blue-200';
      case 'trend':
        return isDark ? 'bg-purple-900/20 border-purple-500/30' : 'bg-purple-50 border-purple-200';
      default:
        return isDark ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="w-full">
      <div className="space-y-4">
        {insights.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-6 rounded-lg border-2 text-center ${
              isDark ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-200'
            }`}
          >
            <Brain className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="font-semibold mb-1">No insights yet</p>
            <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-gray-600'}`}>
              Add more transactions to get AI-powered insights
            </p>
          </motion.div>
        ) : (
          insights.map((insight, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className={`p-4 rounded-lg border-2 border-l-4 ${getTypeColors(insight.type)}`}
            >
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-1">{insight.icon}</div>
                <div className="flex-1">
                  <h4 className={`font-semibold ${
                    isDark ? 'text-white' : 'text-gray-900'
                  }`}>
                    {insight.title}
                  </h4>
                  <p className={`text-sm mt-1 ${
                    isDark ? 'text-slate-300' : 'text-gray-700'
                  }`}>
                    {insight.description}
                  </p>
                  {insight.severity && (
                    <div className="mt-2">
                      <span className={`text-xs font-semibold px-2 py-1 rounded ${
                        insight.severity === 'high'
                          ? 'bg-red-500/20 text-red-500'
                          : insight.severity === 'medium'
                          ? 'bg-yellow-500/20 text-yellow-500'
                          : 'bg-blue-500/20 text-blue-500'
                      }`}>
                        {insight.severity.toUpperCase()} PRIORITY
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default AIAnalyticsDashboard;

import React, { useState, useEffect } from 'react';
import { Lightbulb, TrendingDown, AlertCircle, CheckCircle } from 'lucide-react';

interface BudgetRecommendation {
  category: string;
  currentSpending: number;
  recommendedBudget: number;
  savings: number;
  priority: 'high' | 'medium' | 'low';
}

interface SavingsOpportunity {
  opportunity: string;
  savings: number;
  difficulty: 'easy' | 'medium' | 'hard';
}

interface SpendingInsight {
  title: string;
  description: string;
  actionItems: string[];
  impact: string;
  priority: 'high' | 'medium' | 'low';
}

export const AIBudgetOptimizer: React.FC = () => {
  const [recommendations, setRecommendations] = useState<BudgetRecommendation[]>([]);
  const [opportunities, setOpportunities] = useState<SavingsOpportunity[]>([]);
  const [insights, setInsights] = useState<SpendingInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAIData();
  }, []);

  const fetchAIData = async () => {
    try {
      setLoading(true);
      const [recsRes, oppRes, insightsRes] = await Promise.all([
        fetch('http://localhost:3000/api/enterprise/ai/recommendations/budget'),
        fetch('http://localhost:3000/api/enterprise/ai/opportunities/savings'),
        fetch('http://localhost:3000/api/enterprise/ai/insights/spending'),
      ]);

      if (!recsRes.ok || !oppRes.ok || !insightsRes.ok) {
        throw new Error('Failed to fetch AI recommendations');
      }

      const recsData = await recsRes.json();
      const oppData = await oppRes.json();
      const insightsData = await insightsRes.json();

      setRecommendations(recsData);
      setOpportunities(oppData);
      setInsights(insightsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-lg text-gray-600">Loading AI recommendations...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">
        Error: {error}
      </div>
    );
  }

  const priorityColors = {
    high: 'bg-red-50 border-red-200',
    medium: 'bg-yellow-50 border-yellow-200',
    low: 'bg-green-50 border-green-200',
  };

  const priorityTextColors = {
    high: 'text-red-800',
    medium: 'text-yellow-800',
    low: 'text-green-800',
  };

  const difficultyIcons = {
    easy: '⭐',
    medium: '⭐⭐',
    hard: '⭐⭐⭐',
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg p-8">
        <div className="flex items-center mb-4">
          <Lightbulb className="w-8 h-8 mr-3" />
          <h1 className="text-3xl font-bold">AI Budget Optimizer</h1>
        </div>
        <p className="text-blue-100">Get personalized recommendations to optimize your spending and increase savings</p>
      </div>

      {/* Budget Recommendations */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-4 flex items-center">
          <TrendingDown className="w-6 h-6 mr-2 text-blue-600" />
          Budget Recommendations
        </h2>
        <div className="space-y-3">
          {recommendations.map((rec, idx) => (
            <div key={idx} className={`border rounded-lg p-4 ${priorityColors[rec.priority]}`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold capitalize text-gray-900">{rec.category}</h3>
                  <div className="mt-2 grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Current:</span>
                      <p className="font-semibold">${rec.currentSpending.toFixed(2)}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Recommended:</span>
                      <p className="font-semibold text-blue-600">${rec.recommendedBudget.toFixed(2)}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Potential Savings:</span>
                      <p className="font-semibold text-green-600">${rec.savings.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded text-sm font-semibold ${priorityTextColors[rec.priority]}`}>
                  {rec.priority.toUpperCase()}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Savings Opportunities */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-4 flex items-center">
          <CheckCircle className="w-6 h-6 mr-2 text-green-600" />
          Quick Savings Opportunities
        </h2>
        <div className="space-y-3">
          {opportunities.map((opp, idx) => (
            <div key={idx} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{opp.opportunity}</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Estimated savings: <strong className="text-green-600">${opp.savings.toFixed(2)}</strong>
                  </p>
                </div>
                <div className="text-xl ml-4">{difficultyIcons[opp.difficulty]}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Spending Insights */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-4 flex items-center">
          <AlertCircle className="w-6 h-6 mr-2 text-purple-600" />
          Financial Insights
        </h2>
        <div className="space-y-4">
          {insights.map((insight, idx) => (
            <div
              key={idx}
              className={`border-l-4 p-4 rounded ${
                insight.priority === 'high'
                  ? 'border-red-500 bg-red-50'
                  : insight.priority === 'medium'
                  ? 'border-yellow-500 bg-yellow-50'
                  : 'border-green-500 bg-green-50'
              }`}
            >
              <h3 className="font-semibold text-gray-900 mb-2">{insight.title}</h3>
              <p className="text-gray-700 mb-3">{insight.description}</p>
              <div className="bg-white rounded p-3 mb-2">
                <p className="text-sm font-semibold text-gray-600">Impact: {insight.impact}</p>
              </div>
              <div className="space-y-1">
                {insight.actionItems.map((action, i) => (
                  <div key={i} className="text-sm text-gray-700 flex items-start">
                    <span className="mr-2">→</span>
                    <span>{action}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Total Potential Savings */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-green-900 mb-2">Total Monthly Savings Potential</h3>
        <p className="text-4xl font-bold text-green-600">
          ${(
            recommendations.reduce((sum, r) => sum + r.savings, 0) +
            opportunities.reduce((sum, o) => sum + o.savings, 0)
          ).toFixed(2)}
        </p>
        <p className="text-green-700 mt-2">
          By implementing these recommendations, you could save this amount every month
        </p>
      </div>
    </div>
  );
};

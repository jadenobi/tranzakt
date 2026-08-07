import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiTrendingUp, FiTarget, FiAlertCircle, FiCheck, FiArrowRight, FiZap, FiDollarSign } from 'react-icons/fi';

interface Recommendation {
  id: string;
  title: string;
  description: string;
  category: 'savings' | 'credit' | 'investing' | 'spending';
  impact: 'high' | 'medium' | 'low';
  actionUrl?: string;
}

interface FinancialGoal {
  id: string;
  name: string;
  category: 'savings' | 'debt' | 'investment' | 'spending';
  target: number;
  current: number;
  dueDate: string;
  priority: 'high' | 'medium' | 'low';
}

interface HealthState {
  step: 'overview' | 'details' | 'recommendations' | 'goals';
}

const mockRecommendations: Recommendation[] = [];

const mockGoals: FinancialGoal[] = [];

export default function FinancialHealthScore() {
  const navigate = useNavigate();
  const [state, setState] = useState<HealthState>({
    step: 'overview'
  });

  // Calculate health score (0-850, similar to FICO)
  // These values will be populated from real account data once transactions exist
  const creditScore = 0;
  const savingsRatio = 0; // populated from real savings data
  const debtToIncomeRatio = 0; // populated from real loan/income data
  const investmentGrowth = 0; // populated from real investment data
  
  const healthScore = creditScore === 0 ? 0 : Math.min(850, Math.floor(
    (creditScore * 0.35) +
    (savingsRatio * 200 * 0.25) +
    ((1 - debtToIncomeRatio) * 200 * 0.25) +
    (investmentGrowth * 200 * 0.15)
  ));

  const getHealthGrade = (score: number): { grade: string; color: string; description: string } => {
    if (score >= 800) return { grade: 'A+', color: '#10b981', description: 'Excellent' };
    if (score >= 750) return { grade: 'A', color: '#10b981', description: 'Very Good' };
    if (score >= 700) return { grade: 'B+', color: '#3b82f6', description: 'Good' };
    if (score >= 650) return { grade: 'B', color: '#f59e0b', description: 'Fair' };
    return { grade: 'C', color: '#ef4444', description: 'Needs Improvement' };
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  };

  const grade = getHealthGrade(healthScore);
  const completedGoals = mockGoals.filter(g => g.current >= g.target).length;

  return (
    <div style={{ background: '#ffffff', minHeight: '100vh' }}>
      {/* Header */}
      <header style={{ background: 'white', borderBottomWidth: '1px', borderBottomColor: '#f3f4f6' }}>
        <div className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button
              onClick={() => navigate('/dashboard')}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#6b7280',
                fontSize: '1.5rem'
              }}
            >
              <FiArrowLeft />
            </button>
            <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#000' }}>Financial Health</h1>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        {state.step === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2">
              {/* Health Score Card */}
              <div style={{
                background: `linear-gradient(135deg, ${grade.color} 0%, ${grade.color}dd 100%)`,
                borderRadius: '1.5rem',
                padding: '2.5rem',
                color: 'white',
                marginBottom: '2rem',
                position: 'relative'
              }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '2rem', alignItems: 'center' }}>
                  {/* Score Circle */}
                  <div style={{
                    width: '140px',
                    height: '140px',
                    borderRadius: '50%',
                    background: 'rgba(255,255,255,0.1)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '3px solid rgba(255,255,255,0.3)'
                  }}>
                    <p style={{ fontSize: '2.5rem', fontWeight: '700', margin: '0 0 0.25rem 0' }}>
                      {healthScore}
                    </p>
                    <p style={{ fontSize: '0.75rem', opacity: 0.9, margin: 0 }}>out of 850</p>
                  </div>

                  {/* Details */}
                  <div>
                    <p style={{ fontSize: '0.875rem', opacity: 0.9, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 0.5rem 0' }}>
                      Financial Health Score
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                      <p style={{ fontSize: '2.5rem', fontWeight: '700', margin: 0 }}>
                        {grade.grade}
                      </p>
                      <p style={{ fontSize: '1.125rem', opacity: 0.9, margin: 0 }}>
                        {grade.description}
                      </p>
                    </div>
                    <p style={{ fontSize: '0.875rem', opacity: 0.9, margin: 0 }}>
                      You're doing great with your finances! Keep up the good work.
                    </p>
                  </div>
                </div>
              </div>

              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                <div style={{
                  background: '#f9fafb',
                  borderRadius: '1rem',
                  padding: '1.5rem',
                  border: '1px solid #f3f4f6'
                }}>
                  <p style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>💳</span> Credit Score
                  </p>
                  <p style={{ fontSize: '1.75rem', fontWeight: '700', color: '#000' }}>{creditScore}</p>
                  <p style={{ color: '#10b981', fontSize: '0.75rem', marginTop: '0.5rem' }}>
                    ↑ +15 points this month
                  </p>
                </div>

                <div style={{
                  background: '#f9fafb',
                  borderRadius: '1rem',
                  padding: '1.5rem',
                  border: '1px solid #f3f4f6'
                }}>
                  <p style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>🎯</span> Debt-to-Income Ratio
                  </p>
                  <p style={{ fontSize: '1.75rem', fontWeight: '700', color: '#000' }}>{(debtToIncomeRatio * 100).toFixed(0)}%</p>
                  <p style={{ color: '#10b981', fontSize: '0.75rem', marginTop: '0.5rem' }}>
                    Healthy ratio (under 36%)
                  </p>
                </div>

                <div style={{
                  background: '#f9fafb',
                  borderRadius: '1rem',
                  padding: '1.5rem',
                  border: '1px solid #f3f4f6'
                }}>
                  <p style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>💰</span> Savings Rate
                  </p>
                  <p style={{ fontSize: '1.75rem', fontWeight: '700', color: '#000' }}>{(savingsRatio * 100).toFixed(0)}%</p>
                  <p style={{ color: '#10b981', fontSize: '0.75rem', marginTop: '0.5rem' }}>
                    Above average
                  </p>
                </div>

                <div style={{
                  background: '#f9fafb',
                  borderRadius: '1rem',
                  padding: '1.5rem',
                  border: '1px solid #f3f4f6'
                }}>
                  <p style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>📈</span> Investment Growth
                  </p>
                  <p style={{ fontSize: '1.75rem', fontWeight: '700', color: '#10b981' }}>+{(investmentGrowth * 100).toFixed(0)}%</p>
                  <p style={{ color: '#6b7280', fontSize: '0.75rem', marginTop: '0.5rem' }}>
                    Year-over-year
                  </p>
                </div>
              </div>

              {/* Score Breakdown */}
              <h2 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#000', marginBottom: '1rem' }}>
                Score Components
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {[
                  { label: 'Credit Score', weight: 35, value: Math.floor((creditScore / 850) * 35) },
                  { label: 'Savings Ratio', weight: 25, value: Math.floor(savingsRatio * 25) },
                  { label: 'Debt-to-Income', weight: 25, value: Math.floor((1 - debtToIncomeRatio) * 25) },
                  { label: 'Investment Growth', weight: 15, value: Math.floor(Math.min(investmentGrowth * 200, 15)) }
                ].map((component) => (
                  <div key={component.label} style={{
                    background: '#f9fafb',
                    border: '1px solid #f3f4f6',
                    borderRadius: '1rem',
                    padding: '1rem'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <p style={{ fontSize: '0.875rem', fontWeight: '600', color: '#000' }}>
                        {component.label}
                      </p>
                      <p style={{ fontSize: '0.875rem', fontWeight: '700', color: '#6366f1' }}>
                        {component.value} / {component.weight}
                      </p>
                    </div>
                    <div style={{
                      height: '8px',
                      background: '#e5e7eb',
                      borderRadius: '4px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        height: '100%',
                        width: `${(component.value / component.weight) * 100}%`,
                        background: '#10b981',
                        transition: 'width 0.3s'
                      }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sidebar */}
            <div>
              {/* Goals Progress */}
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#000', marginBottom: '1rem' }}>
                Goal Progress
              </h3>

              <div style={{
                background: '#f9fafb',
                border: '1px solid #f3f4f6',
                borderRadius: '1rem',
                padding: '1rem',
                marginBottom: '1rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <p style={{ fontSize: '0.75rem', fontWeight: '700', color: '#000', margin: 0 }}>
                    {mockGoals.length > 0 ? `${completedGoals} / ${mockGoals.length} Goals Met` : 'No goals set yet'}
                  </p>
                  <span style={{
                    padding: '0.25rem 0.75rem',
                    background: '#10b981',
                    color: 'white',
                    borderRadius: '9999px',
                    fontSize: '0.75rem',
                    fontWeight: '600'
                  }}>
                    {mockGoals.length > 0 ? Math.floor((completedGoals / mockGoals.length) * 100) : 0}%
                  </span>
                </div>
                <div style={{
                  height: '8px',
                  background: '#e5e7eb',
                  borderRadius: '4px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    height: '100%',
                    width: `${mockGoals.length > 0 ? (completedGoals / mockGoals.length) * 100 : 0}%`,
                    background: '#10b981',
                    transition: 'width 0.3s'
                  }}></div>
                </div>

                <button
                  onClick={() => setState(s => ({ ...s, step: 'goals' }))}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    background: '#f3f4f6',
                    border: 'none',
                    borderRadius: '0.5rem',
                    cursor: 'pointer',
                    fontWeight: '600',
                    color: '#000',
                    marginTop: '1rem',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#e5e7eb'}
                  onMouseLeave={(e) => e.currentTarget.style.background = '#f3f4f6'}
                >
                  View All Goals →
                </button>
              </div>

              {/* Recommendations Quick Preview */}
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#000', marginBottom: '1rem' }}>
                Top Recommendations
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {mockRecommendations.length > 0 ? (
                  <>
                    {mockRecommendations.slice(0, 3).map((rec) => (
                      <div
                        key={rec.id}
                        style={{
                          background: '#f9fafb',
                          border: '1px solid #f3f4f6',
                          borderRadius: '0.75rem',
                          padding: '0.75rem',
                          cursor: 'pointer',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = '#f3f4f6';
                          e.currentTarget.style.borderColor = '#e5e7eb';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = '#f9fafb';
                          e.currentTarget.style.borderColor = '#f3f4f6';
                        }}
                        onClick={() => setState(s => ({ ...s, step: 'recommendations' }))}
                      >
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                          <span style={{
                            color: getImpactColor(rec.impact),
                            fontSize: '0.75rem',
                            fontWeight: '700',
                            textTransform: 'uppercase',
                            marginTop: '0.125rem'
                          }}>
                            {rec.impact}
                          </span>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <p style={{ fontSize: '0.75rem', fontWeight: '600', color: '#000', margin: '0 0 0.25rem 0' }}>
                              {rec.title}
                            </p>
                            <p style={{ fontSize: '0.65rem', color: '#6b7280', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {rec.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}

                    <button
                      onClick={() => setState(s => ({ ...s, step: 'recommendations' }))}
                      style={{
                        padding: '0.75rem',
                        background: '#f3f4f6',
                        border: 'none',
                        borderRadius: '0.5rem',
                        cursor: 'pointer',
                        fontWeight: '600',
                        color: '#000',
                        transition: 'background 0.2s'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = '#e5e7eb'}
                      onMouseLeave={(e) => e.currentTarget.style.background = '#f3f4f6'}
                    >
                      View All Recommendations ({mockRecommendations.length}) →
                    </button>
                  </>
                ) : (
                  <div style={{
                    padding: '1.5rem',
                    background: '#f9fafb',
                    border: '1px solid #f3f4f6',
                    borderRadius: '1rem',
                    textAlign: 'center',
                    color: '#6b7280',
                    fontSize: '0.875rem'
                  }}>
                    <FiCheck style={{ color: '#10b981', fontSize: '1.5rem', marginBottom: '0.5rem', display: 'inline-block' }} />
                    <p style={{ margin: 0, fontWeight: '600', color: '#000' }}>No recommendations yet</p>
                    <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.75rem', color: '#6b7280' }}>Your account is in excellent shape.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {state.step === 'recommendations' && (
          <div className="max-w-4xl mx-auto">
            <button
              onClick={() => setState(s => ({ ...s, step: 'overview' }))}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '2rem',
                padding: '0.5rem 1rem',
                background: '#f3f4f6',
                border: 'none',
                borderRadius: '0.5rem',
                cursor: 'pointer',
                color: '#6b7280',
                fontWeight: '500'
              }}
            >
              <FiArrowLeft /> Back
            </button>

            <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#000', marginBottom: '1.5rem' }}>
              All Recommendations ({mockRecommendations.length})
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
              {mockRecommendations.length > 0 ? (
                mockRecommendations.map((rec) => (
                  <div
                    key={rec.id}
                    style={{
                      background: '#f9fafb',
                      border: '1px solid #f3f4f6',
                      borderRadius: '1rem',
                      padding: '1.5rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#f3f4f6';
                      e.currentTarget.style.borderColor = '#e5e7eb';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = '#f9fafb';
                      e.currentTarget.style.borderColor = '#f3f4f6';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                    onClick={() => rec.actionUrl && navigate(rec.actionUrl)}
                  >
                    <div style={{ marginBottom: '1rem' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '0.375rem 0.75rem',
                        background: `${getImpactColor(rec.impact)}20`,
                        color: getImpactColor(rec.impact),
                        borderRadius: '0.375rem',
                        fontSize: '0.75rem',
                        fontWeight: '700',
                        textTransform: 'uppercase'
                      }}>
                        {rec.impact} Impact
                      </span>
                    </div>

                    <h3 style={{ fontSize: '0.875rem', fontWeight: '700', color: '#000', marginBottom: '0.5rem' }}>
                      {rec.title}
                    </h3>
                    <p style={{ fontSize: '0.75rem', color: '#6b7280', margin: '0 0 1rem 0' }}>
                      {rec.description}
                    </p>

                    {rec.actionUrl && (
                      <button
                        onClick={() => navigate(rec.actionUrl as string)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          padding: '0.5rem 0.75rem',
                          background: '#000',
                          color: 'white',
                          border: 'none',
                          borderRadius: '0.375rem',
                          fontSize: '0.75rem',
                          fontWeight: '600',
                          cursor: 'pointer',
                          transition: 'background 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = '#1f2937'}
                        onMouseLeave={(e) => e.currentTarget.style.background = '#000'}
                      >
                        Take Action <FiArrowRight style={{ fontSize: '0.75rem' }} />
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <div style={{
                  gridColumn: '1 / -1',
                  padding: '3rem',
                  background: '#f9fafb',
                  border: '1px solid #f3f4f6',
                  borderRadius: '1rem',
                  textAlign: 'center',
                  color: '#6b7280'
                }}>
                  <FiCheck style={{ color: '#10b981', fontSize: '2rem', marginBottom: '1rem', display: 'inline-block' }} />
                  <p style={{ margin: 0, fontWeight: '600', color: '#000' }}>No outstanding actions</p>
                  <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem' }}>All systems operational. No actions required at this time.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {state.step === 'goals' && (
          <div className="max-w-4xl mx-auto">
            <button
              onClick={() => setState(s => ({ ...s, step: 'overview' }))}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '2rem',
                padding: '0.5rem 1rem',
                background: '#f3f4f6',
                border: 'none',
                borderRadius: '0.5rem',
                cursor: 'pointer',
                color: '#6b7280',
                fontWeight: '500'
              }}
            >
              <FiArrowLeft /> Back
            </button>

            <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#000', marginBottom: '1.5rem' }}>
              Financial Goals
            </h2>

            {/* Filter Tabs */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
              {['all', 'savings', 'debt', 'investment'].map((filter) => (
                <button
                  key={filter}
                  style={{
                    padding: '0.5rem 1rem',
                    background: '#f3f4f6',
                    border: 'none',
                    borderRadius: '0.5rem',
                    fontWeight: '600',
                    color: '#000',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    textTransform: 'capitalize',
                    whiteSpace: 'nowrap'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#e5e7eb'}
                  onMouseLeave={(e) => e.currentTarget.style.background = '#f3f4f6'}
                >
                  {filter === 'all' ? 'All Goals' : filter}
                </button>
              ))}
            </div>

            {/* Goals List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {mockGoals.map((goal) => {
                const progress = (goal.current / goal.target) * 100;
                const isCompleted = goal.current >= goal.target;
                const daysLeft = Math.ceil((new Date(goal.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));

                return (
                  <div
                    key={goal.id}
                    style={{
                      background: '#f9fafb',
                      border: '1px solid #f3f4f6',
                      borderRadius: '1rem',
                      padding: '1.5rem'
                    }}
                  >
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '1.5rem', alignItems: 'start' }}>
                      {/* Goal Info */}
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                          <p style={{ fontSize: '0.875rem', fontWeight: '700', color: '#000', margin: 0 }}>
                            {goal.name}
                          </p>
                          <span style={{
                            padding: '0.25rem 0.5rem',
                            background: goal.priority === 'high' ? '#fee2e2' : goal.priority === 'medium' ? '#fef3c7' : '#f0fdf4',
                            color: goal.priority === 'high' ? '#991b1b' : goal.priority === 'medium' ? '#92400e' : '#166534',
                            borderRadius: '0.25rem',
                            fontSize: '0.65rem',
                            fontWeight: '700',
                            textTransform: 'uppercase'
                          }}>
                            {goal.priority} Priority
                          </span>
                        </div>
                        <p style={{ fontSize: '0.75rem', color: '#6b7280', margin: 0 }}>
                          Due: {goal.dueDate} ({daysLeft} days left)
                        </p>
                      </div>

                      {/* Progress */}
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                          <p style={{ fontSize: '0.75rem', fontWeight: '700', color: '#000', margin: 0 }}>
                            Progress
                          </p>
                          <p style={{ fontSize: '0.875rem', fontWeight: '700', color: '#0ea5e9', margin: 0 }}>
                            {Math.floor(progress)}%
                          </p>
                        </div>
                        <div style={{ height: '8px', background: '#e5e7eb', borderRadius: '4px', overflow: 'hidden' }}>
                          <div style={{
                            height: '100%',
                            width: `${Math.min(progress, 100)}%`,
                            background: isCompleted ? '#10b981' : '#0ea5e9',
                            transition: 'width 0.3s'
                          }}></div>
                        </div>
                        <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem', margin: '0.25rem 0 0 0' }}>
                          ${goal.current.toLocaleString()} / ${goal.target.toLocaleString()}
                        </p>
                      </div>

                      {/* Status */}
                      {isCompleted && (
                        <div style={{
                          padding: '0.75rem',
                          background: '#f0fdf4',
                          borderRadius: '0.5rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          color: '#10b981'
                        }}>
                          <FiCheck /> Completed
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

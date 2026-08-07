import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiCheck, FiArrowRight, FiAlertCircle, FiStar, FiDollarSign } from 'react-icons/fi';

interface BankCardProduct {
  id: string;
  name: string;
  description: string;
  image: string;
  annualFee: number;
  apr: number;
  creditLimit: number;
  cashbackRate: number;
  features: string[];
  tier: 'standard' | 'premium' | 'elite';
}

interface CardApplication {
  id: string;
  productId: string;
  status: 'approved' | 'pending' | 'rejected';
  appliedDate: string;
  cardNumber?: string;
  cvv?: string;
  expiryDate?: string;
  creditLimit?: number;
}

interface BankCardsState {
  step: 'browse' | 'apply' | 'approved' | 'applications';
  selectedProduct?: BankCardProduct;
  applications: CardApplication[];
  error?: string;
  successMessage?: string;
}

const bankCardProducts: BankCardProduct[] = [
  {
    id: '1',
    name: 'EdmoandBank Cash Back',
    description: 'Earn cash back on all your purchases. Perfect for everyday spending.',
    image: '💳',
    annualFee: 0,
    apr: 17.99,
    creditLimit: 10000,
    cashbackRate: 1.5,
    features: ['1.5% cash back on all purchases', 'No annual fee', '$200 welcome bonus', 'Track rewards easily'],
    tier: 'standard'
  },
  {
    id: '2',
    name: 'EdmoandBank Rewards Plus',
    description: 'Earn rewards faster on travel and dining. Premium benefits included.',
    image: '✈️',
    annualFee: 95,
    apr: 16.99,
    creditLimit: 25000,
    cashbackRate: 2.5,
    features: [
      '2.5% on travel & dining',
      '1% on all other purchases',
      'Annual $95 fee',
      'Concierge service',
      'Travel insurance',
      '$500 welcome bonus'
    ],
    tier: 'premium'
  },
  {
    id: '3',
    name: 'EdmoandBank Signature Elite',
    description: 'The ultimate premium card. Maximum rewards and exclusive benefits.',
    image: '👑',
    annualFee: 495,
    apr: 15.99,
    creditLimit: 75000,
    cashbackRate: 5.0,
    features: [
      '5% on travel, dining & entertainment',
      '2% on groceries & gas',
      '1% on all other purchases',
      'Annual $495 fee',
      '24/7 Concierge',
      'Travel & purchase insurance',
      '$1,500 welcome bonus',
      'Priority customer support',
      'Airport lounge access'
    ],
    tier: 'elite'
  },
  {
    id: '4',
    name: 'EdmoandBank Student',
    description: 'Built for students. Lower requirements and great starter features.',
    image: '🎓',
    annualFee: 0,
    apr: 19.99,
    creditLimit: 5000,
    cashbackRate: 1.0,
    features: [
      '1% cash back on all purchases',
      'No annual fee',
      'Lower credit requirements',
      'Financial literacy resources',
      'Emergency cash assistance'
    ],
    tier: 'standard'
  }
];

const mockApplications: CardApplication[] = [];

export default function BankCreditCards() {
  const navigate = useNavigate();
  const [state, setState] = useState<BankCardsState>({
    step: 'browse',
    applications: mockApplications,
    selectedProduct: undefined
  });

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'standard': return '#3b82f6';
      case 'premium': return '#f59e0b';
      case 'elite': return '#8b5cf6';
      default: return '#6b7280';
    }
  };

  const handleApplyCard = (product: BankCardProduct) => {
    // Check if already applied
    const alreadyApplied = state.applications.some(a => a.productId === product.id);
    if (alreadyApplied) {
      setState(s => ({ ...s, error: `You've already applied for ${product.name}` }));
      return;
    }

    setState(s => ({ ...s, selectedProduct: product, step: 'apply' }));
  };

  const handleCompleteApplication = () => {
    if (!state.selectedProduct) return;

    const newApplication: CardApplication = {
      id: (state.applications.length + 1).toString(),
      productId: state.selectedProduct.id,
      status: Math.random() > 0.3 ? 'approved' : 'pending',
      appliedDate: new Date().toISOString().split('T')[0],
      ...(Math.random() > 0.3 && {
        cardNumber: '4539•••••••••' + Math.floor(Math.random() * 10000).toString().padStart(4, '0'),
        cvv: '•••',
        expiryDate: '02/2029',
        creditLimit: state.selectedProduct.creditLimit
      })
    };

    setState(s => ({
      ...s,
      applications: [newApplication, ...s.applications],
      step: 'approved'
    }));

    setTimeout(() => {
      setState(s => ({ ...s, step: 'browse', selectedProduct: undefined }));
    }, 3000);
  };

  return (
    <div style={{ background: '#ffffff', minHeight: '100vh' }}>
      {/* Header */}
      <header style={{ background: 'white', borderBottomWidth: '1px', borderBottomColor: '#f3f4f6' }}>
        <div className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button
              onClick={() => {
                if (state.step !== 'browse') {
                  setState(s => ({ ...s, step: 'browse', selectedProduct: undefined }));
                } else {
                  navigate('/dashboard');
                }
              }}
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
            <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#000' }}>
              {state.step === 'applications' ? 'My Applications' : 'Credit Cards'}
            </h1>
          </div>
          {state.step === 'browse' && (
            <button
              onClick={() => setState(s => ({ ...s, step: 'applications' }))}
              style={{
                padding: '0.75rem 1.5rem',
                background: '#f3f4f6',
                color: '#000',
                border: 'none',
                borderRadius: '0.75rem',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#e5e7eb'}
              onMouseLeave={(e) => e.currentTarget.style.background = '#f3f4f6'}
            >
              My Applications ({state.applications.length})
            </button>
          )}
        </div>
      </header>

      {/* Messages */}
      {state.error && (
        <div style={{
          position: 'fixed',
          top: '2rem',
          right: '2rem',
          padding: '1rem 1.5rem',
          background: '#fee2e2',
          border: '1px solid #fecaca',
          borderRadius: '0.75rem',
          color: '#991b1b',
          fontWeight: '600',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          zIndex: 50
        }}>
          <FiAlertCircle /> {state.error}
        </div>
      )}

      <main className="max-w-6xl mx-auto px-6 py-12">
        {state.step === 'browse' && (
          <>
            <div style={{ marginBottom: '3rem' }}>
              <h2 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#000', marginBottom: '0.5rem' }}>
                Choose Your Card
              </h2>
              <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                Find the perfect EdmoandBank credit card for your lifestyle
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {bankCardProducts.map((product) => {
                const isApplied = state.applications.some(a => a.productId === product.id);
                return (
                  <div
                    key={product.id}
                    style={{
                      background: '#f9fafb',
                      border: '1px solid #f3f4f6',
                      borderRadius: '1.5rem',
                      padding: '2rem',
                      transition: 'all 0.2s',
                      cursor: 'pointer',
                      position: 'relative'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = getTierColor(product.tier);
                      e.currentTarget.style.transform = 'translateY(-4px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#f3f4f6';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    {isApplied && (
                      <div style={{
                        position: 'absolute',
                        top: '1.5rem',
                        right: '1.5rem',
                        padding: '0.5rem 1rem',
                        background: '#f0fdf4',
                        color: '#10b981',
                        borderRadius: '0.375rem',
                        fontSize: '0.75rem',
                        fontWeight: '700'
                      }}>
                        ✓ Applied
                      </div>
                    )}

                    {/* Card Image */}
                    <div style={{
                      fontSize: '3.5rem',
                      marginBottom: '1rem',
                      textAlign: 'center'
                    }}>
                      {product.image}
                    </div>

                    {/* Tier Badge */}
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.35rem 0.75rem',
                      background: `${getTierColor(product.tier)}20`,
                      color: getTierColor(product.tier),
                      borderRadius: '0.375rem',
                      fontSize: '0.65rem',
                      fontWeight: '700',
                      textTransform: 'uppercase',
                      marginBottom: '1rem'
                    }}>
                      <FiStar style={{ fontSize: '0.75rem' }} />
                      {product.tier}
                    </div>

                    {/* Card Name & Description */}
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#000', marginBottom: '0.5rem' }}>
                      {product.name}
                    </h3>
                    <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1.5rem' }}>
                      {product.description}
                    </p>

                    {/* Key Stats */}
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '1rem',
                      marginBottom: '1.5rem',
                      paddingBottom: '1.5rem',
                      borderBottomWidth: '1px',
                      borderBottomColor: '#e5e7eb'
                    }}>
                      <div>
                        <p style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                          Annual Fee
                        </p>
                        <p style={{ fontSize: '1.125rem', fontWeight: '700', color: '#000' }}>
                          {product.annualFee === 0 ? 'Free' : `$${product.annualFee}`}
                        </p>
                      </div>

                      <div>
                        <p style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                          APR
                        </p>
                        <p style={{ fontSize: '1.125rem', fontWeight: '700', color: '#000' }}>
                          {product.apr}%
                        </p>
                      </div>

                      <div>
                        <p style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                          Rewards Rate
                        </p>
                        <p style={{ fontSize: '1.125rem', fontWeight: '700', color: '#10b981' }}>
                          {product.cashbackRate}%
                        </p>
                      </div>

                      <div>
                        <p style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                          Credit Limit
                        </p>
                        <p style={{ fontSize: '1.125rem', fontWeight: '700', color: '#000' }}>
                          ${(product.creditLimit / 1000).toFixed(0)}K
                        </p>
                      </div>
                    </div>

                    {/* Features */}
                    <div style={{ marginBottom: '1.5rem' }}>
                      <p style={{ fontSize: '0.875rem', fontWeight: '700', color: '#000', marginBottom: '0.75rem' }}>
                        Key Features
                      </p>
                      <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', margin: 0, padding: 0 }}>
                        {product.features.slice(0, 3).map((feature, i) => (
                          <li key={i} style={{ fontSize: '0.75rem', color: '#6b7280', display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                            <span style={{ color: '#10b981', marginTop: '0.125rem' }}>✓</span>
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Apply Button */}
                    <button
                      onClick={() => handleApplyCard(product)}
                      disabled={isApplied}
                      style={{
                        width: '100%',
                        padding: '1rem',
                        background: isApplied ? '#e5e7eb' : '#000',
                        color: isApplied ? '#6b7280' : 'white',
                        border: 'none',
                        borderRadius: '0.75rem',
                        fontWeight: '700',
                        cursor: isApplied ? 'not-allowed' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        if (!isApplied) {
                          e.currentTarget.style.background = '#1f2937';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isApplied) {
                          e.currentTarget.style.background = '#000';
                        }
                      }}
                    >
                      {isApplied ? '✓ Applied' : 'Apply Now'} <FiArrowRight />
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {state.step === 'apply' && state.selectedProduct && (
          <div className="max-w-2xl mx-auto">
            <div style={{
              background: '#f9fafb',
              borderRadius: '1.5rem',
              padding: '2rem',
              border: '1px solid #f3f4f6'
            }}>
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>
                  {state.selectedProduct.image}
                </div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#000', marginBottom: '0.5rem' }}>
                  {state.selectedProduct.name}
                </h2>
                <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                  {state.selectedProduct.description}
                </p>
              </div>

              {/* Application Form */}
              <div style={{ marginBottom: '2rem' }}>
                <p style={{ fontSize: '0.875rem', fontWeight: '700', color: '#000', marginBottom: '1rem' }}>
                  Application Details
                </p>

                <div style={{
                  background: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '1rem',
                  padding: '1.5rem'
                }}>
                  <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                    Annual Fee
                  </p>
                  <p style={{ fontSize: '1.25rem', fontWeight: '700', color: '#000', marginBottom: '1.5rem' }}>
                    {state.selectedProduct.annualFee === 0 ? 'Free' : `$${state.selectedProduct.annualFee}`}
                  </p>

                  <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                    Credit Limit
                  </p>
                  <p style={{ fontSize: '1.25rem', fontWeight: '700', color: '#000' }}>
                    Up to ${(state.selectedProduct.creditLimit / 1000).toFixed(0)}K
                  </p>
                </div>
              </div>

              {/* Terms */}
              <div style={{
                background: '#eff6ff',
                border: '1px solid #bfdbfe',
                borderRadius: '0.75rem',
                padding: '1rem',
                marginBottom: '2rem'
              }}>
                <p style={{ fontSize: '0.75rem', color: '#0369a1', margin: 0 }}>
                  By applying, you agree to our credit card terms and conditions. We'll review your application and notify you of approval status within 2 business days.
                </p>
              </div>

              {/* Actions */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <button
                  onClick={() => setState(s => ({ ...s, step: 'browse', selectedProduct: undefined }))}
                  style={{
                    padding: '1rem',
                    background: '#f3f4f6',
                    color: '#000',
                    border: 'none',
                    borderRadius: '0.75rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#e5e7eb'}
                  onMouseLeave={(e) => e.currentTarget.style.background = '#f3f4f6'}
                >
                  Cancel
                </button>

                <button
                  onClick={handleCompleteApplication}
                  style={{
                    padding: '1rem',
                    background: '#000',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.75rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#1f2937'}
                  onMouseLeave={(e) => e.currentTarget.style.background = '#000'}
                >
                  Submit Application
                </button>
              </div>
            </div>
          </div>
        )}

        {state.step === 'approved' && state.selectedProduct && (
          <div className="max-w-2xl mx-auto">
            <div style={{
              background: '#f0fdf4',
              borderRadius: '1.5rem',
              padding: '3rem 2rem',
              border: '1px solid #bbf7d0',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>✅</div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#166534', marginBottom: '0.5rem' }}>
                Application Received!
              </h2>
              <p style={{ fontSize: '0.875rem', color: '#15803d', marginBottom: '2rem' }}>
                We're reviewing your {state.selectedProduct.name} application. You'll hear from us in 2 business days.
              </p>

              <button
                onClick={() => setState(s => ({ ...s, step: 'browse', selectedProduct: undefined }))}
                style={{
                  padding: '1rem 2rem',
                  background: '#10b981',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.75rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#059669'}
                onMouseLeave={(e) => e.currentTarget.style.background = '#10b981'}
              >
                Back to Cards
              </button>
            </div>
          </div>
        )}

        {state.step === 'applications' && (
          <>
            {state.applications.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {state.applications.map((app) => {
                  const product = bankCardProducts.find(p => p.id === app.productId);
                  if (!product) return null;

                  return (
                    <div
                      key={app.id}
                      style={{
                        background: '#f9fafb',
                        border: '1px solid #f3f4f6',
                        borderRadius: '1rem',
                        padding: '1.5rem'
                      }}
                    >
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '1.5rem', alignItems: 'center' }}>
                        {/* Product Info */}
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                            <span style={{ fontSize: '1.5rem' }}>{product.image}</span>
                            <p style={{ fontSize: '0.875rem', fontWeight: '700', color: '#000', margin: 0 }}>
                              {product.name}
                            </p>
                          </div>
                          <p style={{ fontSize: '0.75rem', color: '#6b7280', margin: 0 }}>
                            Applied: {app.appliedDate}
                          </p>
                        </div>

                        {/* Card Details if Approved */}
                        {app.status === 'approved' && app.cardNumber && (
                          <div>
                            <p style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                              Card Number
                            </p>
                            <p style={{ fontSize: '0.875rem', fontWeight: '600', color: '#000', fontFamily: 'monospace' }}>
                              {app.cardNumber}
                            </p>
                            <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.5rem' }}>
                              Expires: {app.expiryDate}
                            </p>
                          </div>
                        )}

                        {/* Status */}
                        <div style={{
                          padding: '0.75rem 1.5rem',
                          background: app.status === 'approved' ? '#f0fdf4' : app.status === 'pending' ? '#fef3c7' : '#fee2e2',
                          color: app.status === 'approved' ? '#10b981' : app.status === 'pending' ? '#d97706' : '#ef4444',
                          borderRadius: '0.5rem',
                          textAlign: 'center',
                          fontWeight: '700',
                          fontSize: '0.875rem',
                          textTransform: 'capitalize'
                        }}>
                          {app.status === 'approved' && '✓ Approved'}
                          {app.status === 'pending' && '⏳ Pending'}
                          {app.status === 'rejected' && '✗ Rejected'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{
                background: '#f9fafb',
                borderRadius: '1rem',
                padding: '3rem',
                textAlign: 'center',
                border: '1px dashed #d1d5db'
              }}>
                <p style={{ fontSize: '1rem', color: '#6b7280', marginBottom: '1rem' }}>
                  No applications yet
                </p>
                <button
                  onClick={() => setState(s => ({ ...s, step: 'browse' }))}
                  style={{
                    padding: '0.75rem 1.5rem',
                    background: '#000',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.75rem',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Browse Cards
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiPlus, FiTrash2, FiLock, FiCopy, FiCheck, FiAlertCircle } from 'react-icons/fi';

interface LinkedCard {
  id: string;
  cardNumber: string;
  lastFour: string;
  cardholderName: string;
  expiryMonth: string;
  expiryYear: string;
  bank: string;
  cardType: 'visa' | 'mastercard' | 'amex' | 'discover';
  status: 'active' | 'expired' | 'blocked';
  addedDate: string;
}

interface CardFormState {
  cardNumber: string;
  cardholderName: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
  bank: string;
  cardType: 'visa' | 'mastercard' | 'amex' | 'discover';
}

interface LinkedCardsState {
  step: 'list' | 'add';
  formData: CardFormState;
  error?: string;
  successMessage?: string;
}



export default function LinkedCards() {
  const navigate = useNavigate();
  const [cards, setCards] = useState<LinkedCard[]>([]);
  const [state, setState] = useState<LinkedCardsState>({
    step: 'list',
    formData: {
      cardNumber: '',
      cardholderName: '',
      expiryMonth: '',
      expiryYear: '',
      cvv: '',
      bank: '',
      cardType: 'visa'
    }
  });

  const getCardIcon = (type: string) => {
    switch (type) {
      case 'visa': return '💳';
      case 'mastercard': return '🔴';
      case 'amex': return '🟦';
      case 'discover': return '🟠';
      default: return '💳';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#10b981';
      case 'expired': return '#ef4444';
      case 'blocked': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  const validateCardNumber = (num: string) => {
    return /^\d{13,19}$/.test(num.replace(/\s/g, ''));
  };

  const validateForm = () => {
    const { cardNumber, cardholderName, expiryMonth, expiryYear, cvv, bank } = state.formData;

    if (!validateCardNumber(cardNumber)) {
      setState(s => ({ ...s, error: 'Invalid card number' }));
      return false;
    }
    if (!cardholderName.trim()) {
      setState(s => ({ ...s, error: 'Cardholder name required' }));
      return false;
    }
    if (!expiryMonth || !expiryYear) {
      setState(s => ({ ...s, error: 'Expiry date required' }));
      return false;
    }
    if (!/^\d{3,4}$/.test(cvv)) {
      setState(s => ({ ...s, error: 'Invalid CVV' }));
      return false;
    }
    if (!bank.trim()) {
      setState(s => ({ ...s, error: 'Bank name required' }));
      return false;
    }

    return true;
  };

  const handleAddCard = () => {
    if (!validateForm()) return;

    const lastFour = state.formData.cardNumber.slice(-4);
    const newCard: LinkedCard = {
      id: (cards.length + 1).toString(),
      cardNumber: state.formData.cardNumber.replace(/\d(?=\d{4})/g, '•'),
      lastFour: lastFour,
      cardholderName: state.formData.cardholderName,
      expiryMonth: state.formData.expiryMonth,
      expiryYear: state.formData.expiryYear,
      bank: state.formData.bank,
      cardType: state.formData.cardType,
      status: 'active',
      addedDate: new Date().toISOString().split('T')[0]
    };

    setCards([newCard, ...cards]);
    setState({
      step: 'list',
      formData: {
        cardNumber: '',
        cardholderName: '',
        expiryMonth: '',
        expiryYear: '',
        cvv: '',
        bank: '',
        cardType: 'visa'
      },
      successMessage: `${state.formData.bank} card added successfully`
    });

    setTimeout(() => setState(s => ({ ...s, successMessage: undefined })), 2000);
  };

  const handleDeleteCard = (id: string) => {
    const card = cards.find(c => c.id === id);
    setCards(cards.filter(c => c.id !== id));
    setState(s => ({
      ...s,
      successMessage: `${card?.bank} card removed`
    }));
    setTimeout(() => setState(s => ({ ...s, successMessage: undefined })), 2000);
  };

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
            <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#000' }}>Linked Cards</h1>
          </div>
          {state.step === 'list' && (
            <button
              onClick={() => setState(s => ({ ...s, step: 'add' }))}
              style={{
                padding: '0.75rem 1.5rem',
                background: '#000',
                color: 'white',
                border: 'none',
                borderRadius: '0.75rem',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#1f2937'}
              onMouseLeave={(e) => e.currentTarget.style.background = '#000'}
            >
              <FiPlus /> Add Card
            </button>
          )}
        </div>
      </header>

      {/* Messages */}
      {state.successMessage && (
        <div style={{
          position: 'fixed',
          top: '2rem',
          right: '2rem',
          padding: '1rem 1.5rem',
          background: '#f0fdf4',
          border: '1px solid #bbf7d0',
          borderRadius: '0.75rem',
          color: '#166534',
          fontWeight: '600',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          zIndex: 50
        }}>
          <FiCheck /> {state.successMessage}
        </div>
      )}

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

      <main className="max-w-4xl mx-auto px-6 py-12">
        {state.step === 'list' && (
          <>
            {/* Info Box */}
            <div style={{
              background: '#eff6ff',
              border: '1px solid #bfdbfe',
              borderRadius: '1rem',
              padding: '1.5rem',
              marginBottom: '2rem',
              display: 'flex',
              gap: '1rem'
            }}>
              <FiLock style={{ color: '#0284c7', marginTop: '0.25rem', flexShrink: 0 }} />
              <div>
                <p style={{ fontSize: '0.875rem', fontWeight: '700', color: '#0c4a6e', marginBottom: '0.25rem' }}>
                  Your cards are secure
                </p>
                <p style={{ fontSize: '0.75rem', color: '#0369a1', margin: 0 }}>
                  All linked cards use industry-standard encryption. We never store full card details.
                </p>
              </div>
            </div>

            {/* Cards List */}
            {cards.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {cards.map((card) => (
                  <div
                    key={card.id}
                    style={{
                      background: '#f9fafb',
                      border: '1px solid #f3f4f6',
                      borderRadius: '1rem',
                      padding: '1.5rem'
                    }}
                  >
                    <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr auto', gap: '1.5rem', alignItems: 'center' }}>
                      {/* Card Icon & Info */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span style={{ fontSize: '2.5rem' }}>{getCardIcon(card.cardType)}</span>
                        <div>
                          <p style={{ fontSize: '0.875rem', fontWeight: '700', color: '#000', margin: '0 0 0.25rem 0' }}>
                            {card.bank}
                          </p>
                          <p style={{ fontSize: '0.75rem', color: '#6b7280', margin: 0 }}>
                            {card.cardType.toUpperCase()}
                          </p>
                        </div>
                      </div>

                      {/* Card Details */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                        <div>
                          <p style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                            Card Number
                          </p>
                          <p style={{ fontSize: '0.875rem', fontWeight: '600', color: '#000', fontFamily: 'monospace' }}>
                            {card.cardNumber}
                          </p>
                        </div>

                        <div>
                          <p style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                            Cardholder
                          </p>
                          <p style={{ fontSize: '0.875rem', fontWeight: '600', color: '#000' }}>
                            {card.cardholderName}
                          </p>
                        </div>

                        <div>
                          <p style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                            Expires
                          </p>
                          <p style={{ fontSize: '0.875rem', fontWeight: '600', color: '#000' }}>
                            {card.expiryMonth}/{card.expiryYear}
                          </p>
                        </div>
                      </div>

                      {/* Status & Action */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'flex-end' }}>
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          padding: '0.375rem 0.75rem',
                          background: `${getStatusColor(card.status)}20`,
                          color: getStatusColor(card.status),
                          borderRadius: '0.375rem',
                          fontSize: '0.75rem',
                          fontWeight: '700',
                          textTransform: 'capitalize'
                        }}>
                          ● {card.status}
                        </span>

                        <button
                          onClick={() => handleDeleteCard(card.id)}
                          style={{
                            padding: '0.5rem 1rem',
                            background: '#fee2e2',
                            color: '#991b1b',
                            border: 'none',
                            borderRadius: '0.5rem',
                            cursor: 'pointer',
                            fontWeight: '600',
                            fontSize: '0.75rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            transition: 'all 0.2s'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.background = '#fecaca'}
                          onMouseLeave={(e) => e.currentTarget.style.background = '#fee2e2'}
                        >
                          <FiTrash2 /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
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
                  No linked cards yet
                </p>
                <button
                  onClick={() => setState(s => ({ ...s, step: 'add' }))}
                  style={{
                    padding: '0.75rem 1.5rem',
                    background: '#000',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.75rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <FiPlus /> Add Your First Card
                </button>
              </div>
            )}
          </>
        )}

        {state.step === 'add' && (
          <div style={{
            background: '#f9fafb',
            borderRadius: '1.5rem',
            padding: '2rem',
            border: '1px solid #f3f4f6'
          }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#000', marginBottom: '1.5rem' }}>
              Add Credit Card
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
              {/* Card Number */}
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ fontSize: '0.875rem', fontWeight: '700', color: '#000', marginBottom: '0.5rem', display: 'block' }}>
                  Card Number
                </label>
                <input
                  type="text"
                  placeholder="1234 5678 9012 3456"
                  value={state.formData.cardNumber}
                  onChange={(e) => setState(s => ({
                    ...s,
                    formData: { ...s.formData, cardNumber: e.target.value.replace(/\D/g, '').slice(0, 19) }
                  }))}
                  maxLength={19}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    fontSize: '0.875rem',
                    boxSizing: 'border-box',
                    fontFamily: 'monospace'
                  }}
                />
              </div>

              {/* Cardholder Name */}
              <div>
                <label style={{ fontSize: '0.875rem', fontWeight: '700', color: '#000', marginBottom: '0.5rem', display: 'block' }}>
                  Cardholder Name
                </label>
                <input
                  type="text"
                  placeholder="John Doe"
                  value={state.formData.cardholderName}
                  onChange={(e) => setState(s => ({
                    ...s,
                    formData: { ...s.formData, cardholderName: e.target.value }
                  }))}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    fontSize: '0.875rem',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit'
                  }}
                />
              </div>

              {/* Bank Name */}
              <div>
                <label style={{ fontSize: '0.875rem', fontWeight: '700', color: '#000', marginBottom: '0.5rem', display: 'block' }}>
                  Bank Name
                </label>
                <input
                  type="text"
                  placeholder="Chase, Bank of America, etc."
                  value={state.formData.bank}
                  onChange={(e) => setState(s => ({
                    ...s,
                    formData: { ...s.formData, bank: e.target.value }
                  }))}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    fontSize: '0.875rem',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit'
                  }}
                />
              </div>

              {/* Card Type */}
              <div>
                <label style={{ fontSize: '0.875rem', fontWeight: '700', color: '#000', marginBottom: '0.5rem', display: 'block' }}>
                  Card Type
                </label>
                <select
                  value={state.formData.cardType}
                  onChange={(e) => setState(s => ({
                    ...s,
                    formData: { ...s.formData, cardType: e.target.value as any }
                  }))}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    fontSize: '0.875rem',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit'
                  }}
                >
                  <option value="visa">Visa</option>
                  <option value="mastercard">Mastercard</option>
                  <option value="amex">American Express</option>
                  <option value="discover">Discover</option>
                </select>
              </div>

              {/* Expiry Month */}
              <div>
                <label style={{ fontSize: '0.875rem', fontWeight: '700', color: '#000', marginBottom: '0.5rem', display: 'block' }}>
                  Expiry Month
                </label>
                <select
                  value={state.formData.expiryMonth}
                  onChange={(e) => setState(s => ({
                    ...s,
                    formData: { ...s.formData, expiryMonth: e.target.value }
                  }))}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    fontSize: '0.875rem',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit'
                  }}
                >
                  <option value="">Select month</option>
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1} value={String(i + 1).padStart(2, '0')}>
                      {String(i + 1).padStart(2, '0')}
                    </option>
                  ))}
                </select>
              </div>

              {/* Expiry Year */}
              <div>
                <label style={{ fontSize: '0.875rem', fontWeight: '700', color: '#000', marginBottom: '0.5rem', display: 'block' }}>
                  Expiry Year
                </label>
                <select
                  value={state.formData.expiryYear}
                  onChange={(e) => setState(s => ({
                    ...s,
                    formData: { ...s.formData, expiryYear: e.target.value }
                  }))}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    fontSize: '0.875rem',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit'
                  }}
                >
                  <option value="">Select year</option>
                  {Array.from({ length: 20 }, (_, i) => {
                    const year = new Date().getFullYear() + i;
                    return <option key={year} value={String(year)}>{year}</option>;
                  })}
                </select>
              </div>

              {/* CVV */}
              <div>
                <label style={{ fontSize: '0.875rem', fontWeight: '700', color: '#000', marginBottom: '0.5rem', display: 'block' }}>
                  CVV / Security Code
                </label>
                <input
                  type="password"
                  placeholder="123"
                  value={state.formData.cvv}
                  onChange={(e) => setState(s => ({
                    ...s,
                    formData: { ...s.formData, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) }
                  }))}
                  maxLength={4}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    fontSize: '0.875rem',
                    boxSizing: 'border-box',
                    fontFamily: 'monospace'
                  }}
                />
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <button
                onClick={() => setState(s => ({ ...s, step: 'list', error: undefined }))}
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
                onClick={handleAddCard}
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
                Add Card
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

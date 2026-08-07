import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiPlus, FiCheck, FiX, FiClock, FiAlertCircle, FiTrendingUp, FiUser, FiMail, FiMessageSquare, FiCalendar, FiDollarSign, FiSend } from 'react-icons/fi';
import Confetti from 'react-confetti';
import { useTheme } from '../hooks/useTheme';

interface RequestMoney {
  id: string;
  requestorId: string;
  requestorName: string;
  requestorAvatar: string;
  recipientName: string;
  recipientEmail: string;
  amount: number;
  reason: string;
  dueDate: string;
  status: 'pending' | 'accepted' | 'declined' | 'expired' | 'paid';
  createdDate: string;
  paymentMethod?: string;
}

interface RequestState {
  step: 'list' | 'create' | 'details' | 'sent';
  selectedRequestId?: string;
  newRequest?: {
    recipientEmail: string;
    recipientName: string;
    amount: string;
    reason: string;
    dueDate: string;
  };
  error?: string;
  successMessage?: string;
  filter: 'all' | 'pending' | 'accepted' | 'paid' | 'declined';
}

export default function RequestMoney() {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [state, setState] = useState<RequestState>({
    step: 'list',
    filter: 'all',
    newRequest: {
      recipientEmail: '',
      recipientName: '',
      amount: '',
      reason: '',
      dueDate: ''
    }
  });
  const [showConfetti, setShowConfetti] = useState(false);

  const [requests, setRequests] = useState<RequestMoney[]>([]);

  const [sentRequests, setSentRequests] = useState<RequestMoney[]>([]);

  const selectedRequest = requests.find(r => r.id === state.selectedRequestId);
  const filteredRequests = requests.filter(r => state.filter === 'all' || r.status === state.filter);
  const timeUntilDue = (dueDate: string) => {
    const due = new Date(dueDate);
    const now = new Date();
    const days = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return days;
  };

  const handleSendRequest = () => {
    if (!state.newRequest?.recipientEmail.trim()) {
      setState(s => ({ ...s, error: 'Please enter recipient email' }));
      return;
    }
    if (!state.newRequest?.recipientName.trim()) {
      setState(s => ({ ...s, error: 'Please enter recipient name' }));
      return;
    }
    if (!state.newRequest?.amount || parseFloat(state.newRequest.amount) <= 0) {
      setState(s => ({ ...s, error: 'Please enter a valid amount' }));
      return;
    }
    if (!state.newRequest?.dueDate) {
      setState(s => ({ ...s, error: 'Please select a due date' }));
      return;
    }

    const newReq: RequestMoney = {
      id: 's' + Date.now().toString(),
      requestorId: 'self',
      requestorName: 'You',
      requestorAvatar: '😊',
      recipientName: state.newRequest.recipientName,
      recipientEmail: state.newRequest.recipientEmail,
      amount: parseFloat(state.newRequest.amount),
      reason: state.newRequest.reason,
      dueDate: state.newRequest.dueDate,
      status: 'pending',
      createdDate: new Date().toISOString().split('T')[0]
    };

    setSentRequests([newReq, ...sentRequests]);
    setState({
      step: 'sent',
      filter: 'all',
      newRequest: {
        recipientEmail: '',
        recipientName: '',
        amount: '',
        reason: '',
        dueDate: ''
      }
    });
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3000);
  };

  const handleAcceptRequest = (requestId: string) => {
    setRequests(requests.map(r =>
      r.id === requestId ? { ...r, status: 'accepted' as const } : r
    ));
    setState(s => ({
      ...s,
      successMessage: `Request accepted! Mark as paid when you send the money.`
    }));
    setTimeout(() => setState(s => ({ ...s, successMessage: undefined })), 3000);
  };

  const handleDeclineRequest = (requestId: string) => {
    setRequests(requests.map(r =>
      r.id === requestId ? { ...r, status: 'declined' as const } : r
    ));
    setState(s => ({ ...s, step: 'list', selectedRequestId: undefined }));
  };

  const handleMarkPaid = (requestId: string) => {
    setRequests(requests.map(r =>
      r.id === requestId ? { ...r, status: 'paid' as const, paymentMethod: 'Bank Transfer' } : r
    ));
    setState(s => ({
      ...s,
      successMessage: 'Payment marked as complete! ✅'
    }));
    setTimeout(() => setState(s => ({ ...s, successMessage: undefined })), 2000);
  };

  const handleCancelRequest = (requestId: string) => {
    setSentRequests(sentRequests.filter(r => r.id !== requestId));
    setState(s => ({ ...s, successMessage: 'Request cancelled' }));
    setTimeout(() => setState(s => ({ ...s, successMessage: undefined })), 2000);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#fbbf24';
      case 'accepted': return '#60a5fa';
      case 'paid': return '#10b981';
      case 'declined': return '#f87171';
      case 'expired': return '#9ca3af';
      default: return '#6b7280';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return '⏳';
      case 'accepted': return '✅';
      case 'paid': return '💰';
      case 'declined': return '❌';
      case 'expired': return '⏰';
      default: return '📋';
    }
  };

  return (
    <div style={{ background: '#ffffff', minHeight: '100vh' }}>
      {showConfetti && <Confetti recycle={false} numberOfPieces={150} gravity={0.2} />}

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
            <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#000' }}>Request Money</h1>
          </div>
          {state.step === 'list' && (
            <button
              onClick={() => setState(s => ({
                ...s,
                step: 'create',
                newRequest: { recipientEmail: '', recipientName: '', amount: '', reason: '', dueDate: '' }
              }))}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.75rem 1.5rem',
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
              <FiPlus /> New Request
            </button>
          )}
        </div>
      </header>

      {/* Success Message */}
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

      {/* Error Message */}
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
        {state.step === 'list' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Requests Received */}
            <div className="lg:col-span-2">
              <div style={{ marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#000', marginBottom: '1rem' }}>
                  Requests Received ({filteredRequests.length})
                </h2>

                {/* Filter Tabs */}
                <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                  {(['all', 'pending', 'accepted', 'paid', 'declined'] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() => setState(s => ({ ...s, filter: f }))}
                      style={{
                        padding: '0.5rem 1rem',
                        background: state.filter === f ? '#000' : '#f3f4f6',
                        color: state.filter === f ? 'white' : '#000',
                        border: 'none',
                        borderRadius: '0.5rem',
                        fontWeight: '600',
                        cursor: 'pointer',
                        textTransform: 'capitalize',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        if (state.filter !== f) e.currentTarget.style.background = '#e5e7eb';
                      }}
                      onMouseLeave={(e) => {
                        if (state.filter !== f) e.currentTarget.style.background = '#f3f4f6';
                      }}
                    >
                      {f}
                    </button>
                  ))}
                </div>

                {filteredRequests.length === 0 ? (
                  <div style={{
                    background: '#f9fafb',
                    borderRadius: '1rem',
                    padding: '3rem 2rem',
                    textAlign: 'center',
                    color: '#6b7280',
                    border: '1px solid #f3f4f6'
                  }}>
                    <p style={{ fontSize: '1rem' }}>No {state.filter !== 'all' ? state.filter : ''} requests</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {filteredRequests.map((req) => (
                      <button
                        key={req.id}
                        onClick={() => setState(s => ({ ...s, step: 'details', selectedRequestId: req.id }))}
                        style={{
                          background: '#f9fafb',
                          border: '1px solid #f3f4f6',
                          borderRadius: '1rem',
                          padding: '1.5rem',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                          textAlign: 'left',
                          display: 'grid',
                          gridTemplateColumns: 'auto 1fr auto',
                          alignItems: 'center',
                          gap: '1.5rem'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = '#f3f4f6';
                          e.currentTarget.style.transform = 'translateY(-2px)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = '#f9fafb';
                          e.currentTarget.style.transform = 'translateY(0)';
                        }}
                      >
                        {/* Avatar & Name */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                          <span style={{ fontSize: '2rem' }}>{req.requestorAvatar}</span>
                          <div>
                            <p style={{ fontSize: '0.875rem', fontWeight: '700', color: '#000', marginBottom: '0.25rem' }}>
                              {req.requestorName}
                            </p>
                            <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                              {req.reason}
                            </p>
                          </div>
                        </div>

                        {/* Middle Info */}
                        <div style={{ textAlign: 'center' }}>
                          <p style={{ fontSize: '1.5rem', fontWeight: '700', color: '#ef4444', marginBottom: '0.25rem' }}>
                            ${req.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </p>
                          <p style={{
                            fontSize: '0.75rem',
                            color: getStatusColor(req.status),
                            fontWeight: '700',
                            textTransform: 'capitalize'
                          }}>
                            {getStatusIcon(req.status)} {req.status}
                          </p>
                        </div>

                        {/* Due Date */}
                        <div style={{ textAlign: 'right' }}>
                          <p style={{ fontSize: '0.875rem', fontWeight: '700', color: '#000', marginBottom: '0.25rem' }}>
                            Due {new Date(req.dueDate).toLocaleDateString()}
                          </p>
                          <p style={{
                            fontSize: '0.75rem',
                            color: timeUntilDue(req.dueDate) < 0 ? '#ef4444' : '#6b7280'
                          }}>
                            {timeUntilDue(req.dueDate) < 0 ? 'Overdue' : `${Math.max(0, timeUntilDue(req.dueDate))} days`}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Requests Sent Sidebar */}
            <div>
              <h2 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#000', marginBottom: '1rem' }}>
                Requests Sent ({sentRequests.length})
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {sentRequests.map((req) => (
                  <div
                    key={req.id}
                    style={{
                      background: '#f9fafb',
                      border: '1px solid #f3f4f6',
                      borderRadius: '1rem',
                      padding: '1rem'
                    }}
                  >
                    <div style={{ marginBottom: '0.75rem' }}>
                      <p style={{ fontSize: '0.875rem', fontWeight: '700', color: '#000', marginBottom: '0.25rem' }}>
                        {req.recipientName}
                      </p>
                      <p style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                        {req.reason}
                      </p>
                      <p style={{ fontSize: '1rem', fontWeight: '700', color: '#3b82f6' }}>
                        ${req.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </p>
                    </div>

                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingTop: '0.75rem',
                      borderTopWidth: '1px',
                      borderTopColor: '#e5e7eb'
                    }}>
                      <span style={{
                        fontSize: '0.75rem',
                        padding: '0.25rem 0.5rem',
                        background: getStatusColor(req.status),
                        color: 'white',
                        borderRadius: '0.25rem',
                        fontWeight: '600',
                        textTransform: 'capitalize'
                      }}>
                        {req.status}
                      </span>
                      {req.status === 'pending' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCancelRequest(req.id);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#ef4444',
                            cursor: 'pointer',
                            fontSize: '0.875rem',
                            fontWeight: '600'
                          }}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {state.step === 'create' && (
          <div className="max-w-2xl mx-auto">
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#000', marginBottom: '2rem' }}>
              Request Money
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
              {/* Recipient Email */}
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#000', marginBottom: '0.75rem' }}>
                  Recipient Email
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <FiMail style={{ position: 'absolute', left: '1rem', color: '#6b7280' }} />
                  <input
                    type="email"
                    placeholder="john@example.com"
                    value={state.newRequest?.recipientEmail || ''}
                    onChange={(e) => setState(s => ({
                      ...s,
                      newRequest: { ...s.newRequest!, recipientEmail: e.target.value },
                      error: undefined
                    }))}
                    style={{
                      width: '100%',
                      padding: '1rem 1rem 1rem 2.5rem',
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.75rem',
                      fontSize: '1rem',
                      boxSizing: 'border-box',
                      transition: 'border 0.2s'
                    }}
                    onFocus={(e) => e.currentTarget.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.currentTarget.style.borderColor = '#e5e7eb'}
                  />
                </div>
              </div>

              {/* Recipient Name */}
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#000', marginBottom: '0.75rem' }}>
                  Recipient Name
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <FiUser style={{ position: 'absolute', left: '1rem', color: '#6b7280' }} />
                  <input
                    type="text"
                    placeholder="John Smith"
                    value={state.newRequest?.recipientName || ''}
                    onChange={(e) => setState(s => ({
                      ...s,
                      newRequest: { ...s.newRequest!, recipientName: e.target.value },
                      error: undefined
                    }))}
                    style={{
                      width: '100%',
                      padding: '1rem 1rem 1rem 2.5rem',
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.75rem',
                      fontSize: '1rem',
                      boxSizing: 'border-box',
                      transition: 'border 0.2s'
                    }}
                    onFocus={(e) => e.currentTarget.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.currentTarget.style.borderColor = '#e5e7eb'}
                  />
                </div>
              </div>
            </div>

            {/* Amount */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#000', marginBottom: '0.75rem' }}>
                Amount
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <span style={{ position: 'absolute', left: '1rem', fontSize: '1.5rem', fontWeight: '700', color: '#6b7280' }}>$</span>
                <input
                  type="number"
                  placeholder="0.00"
                  value={state.newRequest?.amount || ''}
                  onChange={(e) => setState(s => ({
                    ...s,
                    newRequest: { ...s.newRequest!, amount: e.target.value },
                    error: undefined
                  }))}
                  style={{
                    width: '100%',
                    padding: '1rem 1rem 1rem 2.5rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.75rem',
                    fontSize: '1rem',
                    boxSizing: 'border-box',
                    transition: 'border 0.2s'
                  }}
                  onFocus={(e) => e.currentTarget.style.borderColor = '#3b82f6'}
                  onBlur={(e) => e.currentTarget.style.borderColor = '#e5e7eb'}
                />
              </div>
            </div>

            {/* Reason */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#000', marginBottom: '0.75rem' }}>
                What's this for?
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-start' }}>
                <FiMessageSquare style={{ position: 'absolute', left: '1rem', top: '1rem', color: '#6b7280' }} />
                <textarea
                  placeholder="e.g., Dinner at Italian restaurant, Concert tickets, etc."
                  value={state.newRequest?.reason || ''}
                  onChange={(e) => setState(s => ({
                    ...s,
                    newRequest: { ...s.newRequest!, reason: e.target.value }
                  }))}
                  style={{
                    width: '100%',
                    padding: '1rem 1rem 1rem 2.5rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.75rem',
                    fontSize: '1rem',
                    boxSizing: 'border-box',
                    minHeight: '100px',
                    fontFamily: 'inherit',
                    transition: 'border 0.2s'
                  }}
                  onFocus={(e) => e.currentTarget.style.borderColor = '#3b82f6'}
                  onBlur={(e) => e.currentTarget.style.borderColor = '#e5e7eb'}
                />
              </div>
            </div>

            {/* Due Date */}
            <div style={{ marginBottom: '2rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#000', marginBottom: '0.75rem' }}>
                Due Date (Optional)
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <FiCalendar style={{ position: 'absolute', left: '1rem', color: '#6b7280' }} />
                <input
                  type="date"
                  value={state.newRequest?.dueDate || ''}
                  onChange={(e) => setState(s => ({
                    ...s,
                    newRequest: { ...s.newRequest!, dueDate: e.target.value },
                    error: undefined
                  }))}
                  style={{
                    width: '100%',
                    padding: '1rem 1rem 1rem 2.5rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.75rem',
                    fontSize: '1rem',
                    boxSizing: 'border-box',
                    transition: 'border 0.2s'
                  }}
                  onFocus={(e) => e.currentTarget.style.borderColor = '#3b82f6'}
                  onBlur={(e) => e.currentTarget.style.borderColor = '#e5e7eb'}
                />
              </div>
            </div>

            {state.error && (
              <div style={{
                padding: '1rem',
                background: '#fee2e2',
                borderRadius: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                marginBottom: '2rem',
                color: '#ef4444'
              }}>
                <FiAlertCircle />
                {state.error}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <button
                onClick={() => setState(s => ({ ...s, step: 'list', error: undefined }))}
                style={{
                  padding: '1rem',
                  background: '#f3f4f6',
                  color: '#000',
                  border: 'none',
                  borderRadius: '0.75rem',
                  fontSize: '1rem',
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
                onClick={handleSendRequest}
                style={{
                  padding: '1rem',
                  background: '#000',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.75rem',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#1f2937'}
                onMouseLeave={(e) => e.currentTarget.style.background = '#000'}
              >
                <FiSend /> Send Request
              </button>
            </div>
          </div>
        )}

        {state.step === 'details' && selectedRequest && (
          <div className="max-w-3xl mx-auto">
            <button
              onClick={() => setState(s => ({ ...s, step: 'list', selectedRequestId: undefined }))}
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
                fontWeight: '500',
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#e5e7eb'}
              onMouseLeave={(e) => e.currentTarget.style.background = '#f3f4f6'}
            >
              <FiArrowLeft /> Back to Requests
            </button>

            <div style={{
              background: '#f9fafb',
              borderRadius: '1.5rem',
              padding: '2rem',
              border: '1px solid #f3f4f6',
              marginBottom: '2rem'
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                {/* Requestor Info */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1.5rem'
                }}>
                  <span style={{ fontSize: '3rem' }}>{selectedRequest.requestorAvatar}</span>
                  <div>
                    <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' }}>From</p>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#000', marginBottom: '0.5rem' }}>
                      {selectedRequest.requestorName}
                    </h2>
                    <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                      {selectedRequest.reason}
                    </p>
                  </div>
                </div>

                {/* Amount & Status */}
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-end',
                  justifyContent: 'flex-start'
                }}>
                  <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>Amount Requested</p>
                  <p style={{ fontSize: '2.5rem', fontWeight: '700', color: '#ef4444', marginBottom: '1rem' }}>
                    ${selectedRequest.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </p>
                  <span style={{
                    padding: '0.5rem 1rem',
                    background: getStatusColor(selectedRequest.status),
                    color: 'white',
                    borderRadius: '0.5rem',
                    fontWeight: '700',
                    fontSize: '0.875rem',
                    textTransform: 'capitalize'
                  }}>
                    {getStatusIcon(selectedRequest.status)} {selectedRequest.status}
                  </span>
                </div>
              </div>

              {/* Details Grid */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '1.5rem',
                padding: '1.5rem',
                background: 'white',
                borderRadius: '1rem',
                marginBottom: '2rem'
              }}>
                <div>
                  <p style={{ fontSize: '0.75rem', color: '#6b7280', textTransform: 'uppercase', fontWeight: '600', marginBottom: '0.5rem' }}>
                    Due Date
                  </p>
                  <p style={{ fontSize: '1rem', fontWeight: '700', color: '#000' }}>
                    {new Date(selectedRequest.dueDate).toLocaleDateString()}
                  </p>
                  <p style={{
                    fontSize: '0.75rem',
                    color: timeUntilDue(selectedRequest.dueDate) < 0 ? '#ef4444' : '#6b7280',
                    marginTop: '0.25rem'
                  }}>
                    {timeUntilDue(selectedRequest.dueDate) < 0 ? '⚠️ Overdue' : `${Math.max(0, timeUntilDue(selectedRequest.dueDate))} days left`}
                  </p>
                </div>

                <div>
                  <p style={{ fontSize: '0.75rem', color: '#6b7280', textTransform: 'uppercase', fontWeight: '600', marginBottom: '0.5rem' }}>
                    Requested On
                  </p>
                  <p style={{ fontSize: '1rem', fontWeight: '700', color: '#000' }}>
                    {new Date(selectedRequest.createdDate).toLocaleDateString()}
                  </p>
                </div>

                {selectedRequest.paymentMethod && (
                  <div style={{ gridColumn: 'span 2' }}>
                    <p style={{ fontSize: '0.75rem', color: '#6b7280', textTransform: 'uppercase', fontWeight: '600', marginBottom: '0.5rem' }}>
                      Payment Method
                    </p>
                    <p style={{ fontSize: '1rem', fontWeight: '700', color: '#10b981' }}>
                      ✓ {selectedRequest.paymentMethod}
                    </p>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              {selectedRequest.status === 'pending' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <button
                    onClick={() => handleDeclineRequest(selectedRequest.id)}
                    style={{
                      padding: '1rem',
                      background: '#fee2e2',
                      color: '#991b1b',
                      border: '1px solid #fecaca',
                      borderRadius: '0.75rem',
                      fontWeight: '600',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#fecaca';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = '#fee2e2';
                    }}
                  >
                    <FiX /> Decline Request
                  </button>
                  <button
                    onClick={() => handleAcceptRequest(selectedRequest.id)}
                    style={{
                      padding: '1rem',
                      background: '#10b981',
                      color: 'white',
                      border: 'none',
                      borderRadius: '0.75rem',
                      fontWeight: '600',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      transition: 'opacity 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.opacity = '0.8'}
                    onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
                  >
                    <FiCheck /> Accept & Promise to Pay
                  </button>
                </div>
              )}

              {selectedRequest.status === 'accepted' && (
                <button
                  onClick={() => handleMarkPaid(selectedRequest.id)}
                  style={{
                    width: '100%',
                    padding: '1rem',
                    background: '#10b981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.75rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    transition: 'opacity 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.opacity = '0.8'}
                  onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
                >
                  <FiCheck /> Mark as Paid
                </button>
              )}

              {selectedRequest.status === 'paid' && (
                <div style={{
                  padding: '1.5rem',
                  background: '#f0fdf4',
                  borderRadius: '1rem',
                  border: '1px solid #bbf7d0',
                  textAlign: 'center',
                  color: '#166534'
                }}>
                  <p style={{ fontSize: '1.125rem', fontWeight: '700' }}>✅ Payment Complete</p>
                  <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
                    You paid {selectedRequest.amount} via {selectedRequest.paymentMethod}
                  </p>
                </div>
              )}

              {selectedRequest.status === 'declined' && (
                <div style={{
                  padding: '1.5rem',
                  background: '#fee2e2',
                  borderRadius: '1rem',
                  border: '1px solid #fecaca',
                  textAlign: 'center',
                  color: '#991b1b'
                }}>
                  <p style={{ fontSize: '1.125rem', fontWeight: '700' }}>❌ Request Declined</p>
                  <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
                    You declined this request on {new Date(selectedRequest.createdDate).toLocaleDateString()}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {state.step === 'sent' && (
          <div style={{
            maxWidth: '500px',
            margin: '0 auto',
            textAlign: 'center',
            padding: '3rem 2rem'
          }}>
            <div style={{ marginBottom: '2rem' }}>
              <div style={{
                fontSize: '4rem',
                marginBottom: '1rem'
              }}>✨</div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#000', marginBottom: '0.5rem' }}>
                Request Sent!
              </h2>
              <p style={{ fontSize: '1rem', color: '#6b7280', marginBottom: '2rem' }}>
                {state.newRequest?.recipientName} will receive a notification about your payment request
              </p>

              <div style={{
                background: '#f9fafb',
                borderRadius: '1rem',
                padding: '1.5rem',
                border: '1px solid #f3f4f6',
                marginBottom: '2rem',
                textAlign: 'left'
              }}>
                <div style={{ marginBottom: '1rem' }}>
                  <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>Amount</p>
                  <p style={{ fontSize: '1.5rem', fontWeight: '700', color: '#000' }}>
                    ${state.newRequest?.amount}
                  </p>
                </div>
                <div>
                  <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>For</p>
                  <p style={{ fontSize: '1rem', color: '#000' }}>{state.newRequest?.reason}</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <button
                  onClick={() => setState(s => ({ ...s, step: 'list' }))}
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
                  View Requests
                </button>
                <button
                  onClick={() => setState(s => ({
                    ...s,
                    step: 'create',
                    newRequest: { recipientEmail: '', recipientName: '', amount: '', reason: '', dueDate: '' }
                  }))}
                  style={{
                    padding: '1rem',
                    background: '#000',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.75rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#1f2937'}
                  onMouseLeave={(e) => e.currentTarget.style.background = '#000'}
                >
                  <FiPlus /> Send Another
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

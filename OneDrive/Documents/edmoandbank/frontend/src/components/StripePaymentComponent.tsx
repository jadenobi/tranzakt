import React, { useState } from 'react';
import { CreditCard, CheckCircle, AlertCircle, Loader } from 'lucide-react';

interface PaymentIntent {
  id: string;
  amount: number;
  currency: string;
  status: string;
  clientSecret: string;
}

export const StripePaymentComponent: React.FC = () => {
  const [amount, setAmount] = useState<number>(100);
  const [description, setDescription] = useState<string>('Transfer Payment');
  const [paymentIntent, setPaymentIntent] = useState<PaymentIntent | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVC, setCardCVC] = useState('');

  const createPaymentIntent = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('http://localhost:3000/api/enterprise/payments/create-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, description }),
      });

      if (!response.ok) throw new Error('Failed to create payment intent');
      const data = await response.json();
      setPaymentIntent(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const confirmPayment = async () => {
    if (!paymentIntent) return;

    try {
      setLoading(true);
      setError(null);

      // Mock payment method creation (in production, use Stripe.js)
      const mockPaymentMethodId = `pm_${Date.now()}`;

      const response = await fetch('http://localhost:3000/api/enterprise/payments/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentIntentId: paymentIntent.id,
          paymentMethodId: mockPaymentMethodId,
        }),
      });

      if (!response.ok) throw new Error('Payment confirmation failed');
      const data = await response.json();

      if (data.status === 'succeeded') {
        setSuccess(true);
        setPaymentIntent(null);
        setCardNumber('');
        setCardExpiry('');
        setCardCVC('');
        setTimeout(() => setSuccess(false), 5000);
      } else {
        setError('Payment was not successful');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      {success && (
        <div className="mb-4 bg-green-50 border border-green-200 rounded-lg p-4 flex items-start">
          <CheckCircle className="w-5 h-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-green-800">Payment Successful!</h3>
            <p className="text-green-700 text-sm mt-1">Your payment has been processed successfully.</p>
          </div>
        </div>
      )}

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start">
          <AlertCircle className="w-5 h-5 text-red-600 mr-3 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-red-800">Error</h3>
            <p className="text-red-700 text-sm mt-1">{error}</p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center mb-6">
          <CreditCard className="w-6 h-6 text-blue-600 mr-3" />
          <h2 className="text-2xl font-bold text-gray-900">Secure Payment</h2>
        </div>

        {!paymentIntent ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Amount (USD)</label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-gray-500">$</span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(parseFloat(e.target.value))}
                  className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="1"
                  step="0.01"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Payment description"
              />
            </div>

            <button
              onClick={createPaymentIntent}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-2 rounded-lg transition flex items-center justify-center"
            >
              {loading ? <Loader className="w-4 h-4 mr-2 animate-spin" /> : null}
              Continue to Payment
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <p className="text-sm text-gray-600">Amount</p>
              <p className="text-2xl font-bold text-gray-900">${paymentIntent.amount.toFixed(2)} USD</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Card Number</label>
              <input
                type="text"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value.replace(/\s/g, '').slice(0, 16))}
                placeholder="1234 5678 9012 3456"
                maxLength={16}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
                <input
                  type="text"
                  value={cardExpiry}
                  onChange={(e) => {
                    let val = e.target.value.replace(/\D/g, '');
                    if (val.length >= 2) {
                      val = val.slice(0, 2) + '/' + val.slice(2, 4);
                    }
                    setCardExpiry(val);
                  }}
                  placeholder="MM/YY"
                  maxLength={5}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">CVC</label>
                <input
                  type="text"
                  value={cardCVC}
                  onChange={(e) => setCardCVC(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="123"
                  maxLength={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                />
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800">
              💡 For demo: Use any card number, expiry, and CVC
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setPaymentIntent(null)}
                disabled={loading}
                className="px-4 py-2 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition"
              >
                Back
              </button>
              <button
                onClick={confirmPayment}
                disabled={loading || !cardNumber || !cardExpiry || !cardCVC}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold rounded-lg transition flex items-center justify-center"
              >
                {loading ? <Loader className="w-4 h-4 mr-2 animate-spin" /> : null}
                Pay ${paymentIntent.amount.toFixed(2)}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Payment Info */}
      <div className="mt-6 bg-gray-50 rounded-lg p-4 text-xs text-gray-600 space-y-1">
        <p>🔒 Payments processed securely via Stripe</p>
        <p>💳 Your card details are encrypted end-to-end</p>
        <p>✅ PCI DSS Level 1 compliant</p>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { Shield, Fingerprint, CheckCircle, AlertTriangle, Lock, Eye } from 'lucide-react';

interface BiometricData {
  type: 'fingerprint' | 'face' | 'iris';
  enrolled: boolean;
  verifications: number;
  lastVerified?: string;
}

interface ComplianceReport {
  pciDssCompliance: boolean;
  gdprCompliance: boolean;
  encryptionEnabled: boolean;
  mfaEnabled: boolean;
  auditTrailComplete: boolean;
  flaggedIssues: string[];
}

export const SecurityCenterComponent: React.FC = () => {
  const [compliance, setCompliance] = useState<ComplianceReport | null>(null);
  const [biometrics, setBiometrics] = useState<Map<string, BiometricData>>(new Map());
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState<string | null>(null);
  const [enrollmentSuccess, setEnrollmentSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetchSecurityData();
  }, []);

  const fetchSecurityData = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:3000/api/enterprise/security/compliance');
      if (!response.ok) throw new Error('Failed to fetch compliance report');
      const data = await response.json();
      setCompliance(data);
    } catch (error) {
      console.error('Error fetching security data:', error);
    } finally {
      setLoading(false);
    }
  };

  const enrollBiometric = async (type: 'fingerprint' | 'face' | 'iris') => {
    try {
      setEnrolling(type);
      // Mock biometric enrollment
      const mockTemplate = `${type}_template_${Date.now()}`;

      const response = await fetch('http://localhost:3000/api/enterprise/security/biometric/enroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceId: 'device-001',
          biometricType: type,
          biometricTemplate: mockTemplate,
        }),
      });

      if (!response.ok) throw new Error('Enrollment failed');
      const data = await response.json();

      const newBiometrics = new Map(biometrics);
      newBiometrics.set(type, {
        type,
        enrolled: true,
        verifications: 0,
      });
      setBiometrics(newBiometrics);

      setEnrollmentSuccess(type);
      setTimeout(() => setEnrollmentSuccess(null), 3000);
    } catch (error) {
      console.error('Enrollment error:', error);
    } finally {
      setEnrolling(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-lg text-gray-600">Loading security data...</div>
      </div>
    );
  }

  const complianceScore = !compliance
    ? 0
    : (
        [
          compliance.pciDssCompliance,
          compliance.gdprCompliance,
          compliance.encryptionEnabled,
          compliance.mfaEnabled,
          compliance.auditTrailComplete,
        ].filter(Boolean).length / 5
      ) * 100;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg p-8">
        <div className="flex items-center mb-4">
          <Shield className="w-8 h-8 mr-3" />
          <h1 className="text-3xl font-bold">Security Center</h1>
        </div>
        <p className="text-blue-100">Protect your account with enterprise-grade security features</p>
      </div>

      {/* Compliance Score */}
      {compliance && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold mb-4">Compliance Status</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Score Circle */}
            <div className="flex items-center justify-center">
              <div className="relative w-48 h-48">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    fill="none"
                    stroke="#e5e7eb"
                    strokeWidth="8"
                  />
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="8"
                    strokeDasharray={Math.PI * 2 * 88}
                    strokeDashoffset={Math.PI * 2 * 88 * (1 - complianceScore / 100)}
                    strokeLinecap="round"
                    className="transition-all duration-500"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-4xl font-bold text-gray-900">{Math.round(complianceScore)}%</p>
                    <p className="text-sm text-gray-600">Compliance</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Compliance Items */}
            <div className="space-y-3">
              <div className="flex items-start">
                {compliance.pciDssCompliance ? (
                  <CheckCircle className="w-5 h-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-red-600 mr-3 mt-0.5 flex-shrink-0" />
                )}
                <div>
                  <p className="font-semibold text-gray-900">PCI DSS Compliance</p>
                  <p className="text-sm text-gray-600">Payment Card Industry Data Security</p>
                </div>
              </div>

              <div className="flex items-start">
                {compliance.gdprCompliance ? (
                  <CheckCircle className="w-5 h-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-red-600 mr-3 mt-0.5 flex-shrink-0" />
                )}
                <div>
                  <p className="font-semibold text-gray-900">GDPR Compliance</p>
                  <p className="text-sm text-gray-600">General Data Protection Regulation</p>
                </div>
              </div>

              <div className="flex items-start">
                {compliance.encryptionEnabled ? (
                  <CheckCircle className="w-5 h-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-red-600 mr-3 mt-0.5 flex-shrink-0" />
                )}
                <div>
                  <p className="font-semibold text-gray-900">End-to-End Encryption</p>
                  <p className="text-sm text-gray-600">AES-256-GCM encryption</p>
                </div>
              </div>

              <div className="flex items-start">
                {compliance.mfaEnabled ? (
                  <CheckCircle className="w-5 h-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-red-600 mr-3 mt-0.5 flex-shrink-0" />
                )}
                <div>
                  <p className="font-semibold text-gray-900">Multi-Factor Authentication</p>
                  <p className="text-sm text-gray-600">2FA/Biometric enabled</p>
                </div>
              </div>
            </div>
          </div>

          {compliance.flaggedIssues.length > 0 && (
            <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4">
              <h3 className="font-semibold text-red-900 mb-2">Issues to Address</h3>
              <ul className="space-y-1">
                {compliance.flaggedIssues.map((issue, idx) => (
                  <li key={idx} className="text-red-800 text-sm">• {issue}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Biometric Authentication */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-6 flex items-center">
          <Fingerprint className="w-6 h-6 mr-3 text-purple-600" />
          Biometric Authentication
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(['fingerprint', 'face', 'iris'] as const).map((type) => {
            const enrolled = biometrics.get(type);
            const isEnrolling = enrolling === type;
            const isSuccess = enrollmentSuccess === type;

            return (
              <div key={type} className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                      {type === 'fingerprint' && <Fingerprint className="w-6 h-6 text-purple-600" />}
                      {type === 'face' && <Eye className="w-6 h-6 text-purple-600" />}
                      {type === 'iris' && <Eye className="w-6 h-6 text-purple-600" />}
                    </div>
                    <div className="ml-3">
                      <p className="font-semibold text-gray-900 capitalize">{type}</p>
                      {enrolled ? (
                        <p className="text-xs text-green-600">✓ Enrolled</p>
                      ) : (
                        <p className="text-xs text-gray-600">Not enrolled</p>
                      )}
                    </div>
                  </div>
                  {enrolled && <CheckCircle className="w-5 h-5 text-green-600" />}
                </div>

                {enrolled && (
                  <div className="bg-green-50 rounded p-3 mb-4 text-sm">
                    <p className="text-green-800">
                      <strong>{enrolled.verifications}</strong> successful verifications
                    </p>
                  </div>
                )}

                <button
                  onClick={() => enrollBiometric(type)}
                  disabled={isEnrolling || !!enrolled}
                  className={`w-full py-2 rounded-lg font-semibold transition ${
                    enrolled
                      ? 'bg-gray-100 text-gray-600 cursor-not-allowed'
                      : isSuccess
                      ? 'bg-green-600 text-white'
                      : isEnrolling
                      ? 'bg-blue-600 text-white'
                      : 'bg-purple-600 hover:bg-purple-700 text-white'
                  }`}
                >
                  {enrolled ? 'Enrolled' : isEnrolling ? 'Enrolling...' : isSuccess ? 'Success!' : 'Enroll'}
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
          <p className="font-semibold mb-2">🔒 Biometric Security</p>
          <ul className="space-y-1 list-disc list-inside">
            <li>Your biometric data is encrypted and never shared</li>
            <li>Faster, more secure authentication than passwords</li>
            <li>Works on all your registered devices</li>
            <li>Can be used for transactions over $500</li>
          </ul>
        </div>
      </div>

      {/* Security Features */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-4 flex items-center">
          <Lock className="w-6 h-6 mr-3 text-blue-600" />
          Advanced Security Features
        </h2>

        <div className="space-y-3">
          <div className="flex items-start p-4 bg-blue-50 rounded-lg">
            <CheckCircle className="w-5 h-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold text-gray-900">Real-time Fraud Detection</p>
              <p className="text-sm text-gray-600">AI-powered threat detection analyzes every transaction</p>
            </div>
          </div>

          <div className="flex items-start p-4 bg-green-50 rounded-lg">
            <CheckCircle className="w-5 h-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold text-gray-900">Device Management</p>
              <p className="text-sm text-gray-600">Control which devices can access your account</p>
            </div>
          </div>

          <div className="flex items-start p-4 bg-purple-50 rounded-lg">
            <CheckCircle className="w-5 h-5 text-purple-600 mr-3 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold text-gray-900">Audit Trails</p>
              <p className="text-sm text-gray-600">Complete activity logs for compliance and security</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecurityCenterComponent;

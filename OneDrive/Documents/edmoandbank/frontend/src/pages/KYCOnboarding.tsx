import React, { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import api from '../utils/api';
import { PremiumButton, PremiumCard, PremiumInput } from '../components';
import { FiArrowLeft, FiArrowRight, FiCheck, FiShield, FiUploadCloud, FiMapPin, FiBriefcase, FiUser, FiCamera } from 'react-icons/fi';

interface OnboardingData {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  ssn: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone: string;
  employer: string;
  jobTitle: string;
  income: string;
  idDocument: File | null;
  addressProof: File | null;
  idDocumentUrl: string | null;
  addressProofUrl: string | null;
  faceVerificationUrl: string | null;
}

const STEPS = [
  { id: 1, title: 'Identity', icon: <FiUser /> },
  { id: 2, title: 'Origin', icon: <FiMapPin /> },
  { id: 3, title: 'Stature', icon: <FiBriefcase /> },
  { id: 4, title: 'Evidence', icon: <FiUploadCloud /> },
  { id: 5, title: 'Face', icon: <FiCamera /> },
  { id: 6, title: 'Verify', icon: <FiShield /> },
];

const KYCOnboarding: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Instantly redirect to pending verification, skipping info submission
  useEffect(() => {
    navigate('/account/pending-verification', { replace: true });
  }, [navigate]);
  
  // Webcam state
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');

  const [formData, setFormData] = useState<OnboardingData>({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    ssn: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'United States',
    phone: '',
    employer: '',
    jobTitle: '',
    income: '',
    idDocument: null,
    addressProof: null,
    idDocumentUrl: null,
    addressProofUrl: null,
    faceVerificationUrl: null,
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: 'idDocument' | 'addressProof') => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, [field]: file }));
      const reader = new FileReader();
      reader.onload = (event) => {
        const url = event.target?.result as string;
        setFormData(prev => ({ ...prev, [`${field}Url`]: url }));
      };
      reader.readAsDataURL(file);
    }
  };

  const validateStep = (s: number): boolean => {
    if (s === 1) {
      if (!formData.firstName || !formData.lastName || !formData.dateOfBirth) return false;
      if (formData.country === 'United States' && !formData.ssn) return false;
      return true;
    }
    if (s === 2) return !!(formData.street && formData.city && formData.state && formData.zipCode);
    if (s === 3) return !!(formData.phone && formData.employer && formData.jobTitle && formData.income);
    if (s === 4) return !!(formData.idDocument && formData.addressProof);
    if (s === 5) return !!(formData.faceVerificationUrl);
    return true;
  };

  const handleNext = () => {
    if (!validateStep(step)) {
      toast.error('Requirement matrix incomplete. Please finalize all fields.', {
        style: { background: '#0f172a', border: '1px solid rgba(244, 63, 94, 0.2)', color: '#fb7185' }
      });
      return;
    }
    if (step < 6) setStep(step + 1);
  };

  const startCamera = async () => {
    try {
      setCameraError('');
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        // Ensure playback starts – required on some browsers even with autoPlay
        await videoRef.current.play();
      }
      setIsCameraActive(true);
    } catch (err: any) {
      if (err.name === 'NotAllowedError') {
        setCameraError('Camera access denied. Please allow camera permission in your browser settings.');
      } else if (err.name === 'NotFoundError') {
        setCameraError('No camera found. Please connect a camera and try again.');
      } else {
        setCameraError('Could not start camera: ' + (err.message || 'Unknown error'));
      }
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    // Guard: only capture when video is actually playing real frames
    if (videoRef.current.readyState < 2 || videoRef.current.videoWidth === 0) {
      toast.error('Camera is still loading, please wait a moment and try again.');
      return;
    }
    const context = canvasRef.current.getContext('2d');
    if (context) {
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      context.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
      const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.9);
      setFormData(prev => ({ ...prev, faceVerificationUrl: dataUrl }));
      stopCamera();
    }
  };

  const retakePhoto = () => {
    setFormData(prev => ({ ...prev, faceVerificationUrl: null }));
    startCamera();
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const submissionData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        dateOfBirth: formData.dateOfBirth,
        ssn: formData.ssn,
        street: formData.street,
        city: formData.city,
        state: formData.state,
        zipCode: formData.zipCode,
        country: formData.country,
        phone: formData.phone,
        employer: formData.employer,
        jobTitle: formData.jobTitle,
        income: Number(formData.income),
        faceVerificationUrl: formData.faceVerificationUrl,
        idDocumentUrl: formData.idDocumentUrl,
        addressProofUrl: formData.addressProofUrl
      };

      await api.post('/kyc/submit', submissionData);
      
      toast.success('Identity matrix transmitted. Verification in progress.');
      navigate('/account/pending-verification');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Handshake failed. Encryption error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-black text-white relative overflow-hidden flex flex-col noise-overlay">
      <div className="absolute top-0 right-0 w-full h-full pointer-events-none opacity-20">
         <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] rounded-full bg-emerald-500/20 blur-[120px] animate-pulse" />
         <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full bg-blue-500/20 blur-[100px]" />
      </div>

      <div className="relative z-10 flex-1 flex flex-col max-w-2xl mx-auto w-full px-6 py-12 md:py-24">
        
        <div className="mb-12 text-center">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400 mb-6">
               <FiShield className="animate-pulse" /> Secure Identity Handshake
            </motion.div>
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-4 tracking-tight">Onboarding</h1>
            <p className="text-slate-400 font-medium">Establish your unique financial profile within our ecosystem.</p>
        </div>

        <div className="flex justify-between items-center mb-16 relative">
           <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-px bg-white/5" />
           <div className="absolute left-0 top-1/2 -translate-y-1/2 h-px bg-emerald-500 transition-all duration-500" style={{ width: `${((step - 1) / (STEPS.length - 1)) * 100}%` }} />
           
           {STEPS.map((item) => (
             <div key={item.id} className="relative z-10 flex flex-col items-center">
                <motion.div
                  animate={{ 
                    scale: step === item.id ? 1.1 : 1,
                    backgroundColor: step >= item.id ? 'rgb(16, 185, 129)' : 'rgb(30, 41, 59)',
                    borderColor: step === item.id ? 'rgba(16, 185, 129, 0.4)' : 'rgba(255,255,255,0.05)'
                  }}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold border-2 transition-colors duration-500 ${step >= item.id ? 'text-slate-900 border-emerald-400' : 'text-slate-500 border-transparent bg-slate-800'}`}
                >
                  {step > item.id ? <FiCheck /> : item.icon}
                </motion.div>
                <span className={`absolute top-full mt-3 text-[10px] font-bold uppercase tracking-widest transition-colors duration-500 ${step >= item.id ? 'text-white' : 'text-slate-600'}`}>
                  {item.title}
                </span>
             </div>
           ))}
        </div>

        <div className="flex-1 min-h-[400px]">
           <AnimatePresence mode="wait">
             <motion.div
               key={step}
               initial={{ opacity: 0, x: 20 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, x: -20 }}
               transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
             >
                <PremiumCard className="bg-[#0f1629]/60 border-white/5 backdrop-blur-3xl overflow-visible">
                   {step === 1 && (
                     <div className="space-y-6">
                       <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Country of Citizenship</label>
                          <select name="country" value={formData.country} onChange={handleInputChange} className="w-full bg-slate-800/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors">
                            <option value="United States">United States</option>
                            <option value="Canada">Canada</option>
                            <option value="United Kingdom">United Kingdom</option>
                            <option value="Australia">Australia</option>
                            <option value="Other">Other</option>
                          </select>
                       </div>
                       <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                             <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Legal Given Name</label>
                             <PremiumInput name="firstName" placeholder="First Name" value={formData.firstName} onChange={handleInputChange} />
                          </div>
                          <div className="space-y-2">
                             <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Family Name</label>
                             <PremiumInput name="lastName" placeholder="Last Name" value={formData.lastName} onChange={handleInputChange} />
                          </div>
                       </div>
                       <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Nativity Date</label>
                          <PremiumInput type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleInputChange} className="input-transparent-calendar" />
                       </div>
                       {formData.country === 'United States' && (
                         <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Tax ID / SSN Matrix (Last 4)</label>
                            <PremiumInput type="password" name="ssn" maxLength={4} placeholder="••••" value={formData.ssn} onChange={handleInputChange} />
                         </div>
                       )}
                     </div>
                   )}

                   {step === 2 && (
                     <div className="space-y-6">
                       <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Primary Residence</label>
                          <PremiumInput name="street" placeholder="Street Address" value={formData.street} onChange={handleInputChange} />
                       </div>
                       <div className="grid grid-cols-2 gap-4">
                          <PremiumInput name="city" placeholder="City" value={formData.city} onChange={handleInputChange} />
                          <PremiumInput name="state" placeholder="State/Region" value={formData.state} onChange={handleInputChange} />
                       </div>
                       <PremiumInput name="zipCode" placeholder="Postal / Zip Code" value={formData.zipCode} onChange={handleInputChange} />
                     </div>
                   )}

                   {step === 3 && (
                     <div className="space-y-6">
                       <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Communication Link</label>
                          <PremiumInput name="phone" placeholder="+1 (000) 000-0000" value={formData.phone} onChange={handleInputChange} />
                       </div>
                       <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Current Enterprise</label>
                          <PremiumInput name="employer" placeholder="Employer Name" value={formData.employer} onChange={handleInputChange} />
                       </div>
                       <div className="grid grid-cols-2 gap-4">
                          <PremiumInput name="jobTitle" placeholder="Your Title" value={formData.jobTitle} onChange={handleInputChange} />
                          <PremiumInput type="number" name="income" placeholder="Annual Liquid Income" value={formData.income} onChange={handleInputChange} />
                       </div>
                     </div>
                   )}

                   {step === 4 && (
                     <div className="space-y-8">
                        <div>
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-3">Sovereign Identity Evidence</label>
                          <div className="relative group">
                             <input type="file" onChange={(e) => handleFileChange(e, 'idDocument')} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                             <div className={`p-8 rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center gap-3 ${formData.idDocument ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-white/10 hover:border-white/20 bg-white/3'}`}>
                                <FiUploadCloud className={`text-2xl ${formData.idDocument ? 'text-emerald-400' : 'text-slate-500'}`} />
                                <p className="text-sm font-bold">{formData.idDocument ? formData.idDocument.name : 'Upload Government ID'}</p>
                                <p className="text-[10px] text-slate-500">Passport, Driver License, or National ID</p>
                             </div>
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-3">Residency Evidence</label>
                          <div className="relative group">
                             <input type="file" onChange={(e) => handleFileChange(e, 'addressProof')} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                             <div className={`p-8 rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center gap-3 ${formData.addressProof ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-white/10 hover:border-white/20 bg-white/3'}`}>
                                <FiUploadCloud className={`text-2xl ${formData.addressProof ? 'text-emerald-400' : 'text-slate-500'}`} />
                                <p className="text-sm font-bold">{formData.addressProof ? formData.addressProof.name : 'Upload Utility / Bank Proof'}</p>
                                <p className="text-[10px] text-slate-500">Document must be dated within 90 days</p>
                             </div>
                          </div>
                        </div>
                     </div>
                   )}

                   {step === 5 && (
                     <div className="space-y-6 flex flex-col items-center justify-center text-center">
                        <div>
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 block mb-3">Live Face Verification</label>
                          <p className="text-xs text-slate-400 mb-6">We need to match your face with the sovereign identity evidence provided.</p>
                        </div>

                        {formData.faceVerificationUrl ? (
                          <div className="space-y-4">
                            <div className="w-48 h-48 rounded-full overflow-hidden border-4 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.3)] mx-auto">
                               <img src={formData.faceVerificationUrl} alt="Face Verification" className="w-full h-full object-cover" />
                            </div>
                            <PremiumButton variant="secondary" onClick={retakePhoto} className="w-full">
                               Retake Scan
                            </PremiumButton>
                          </div>
                        ) : (
                          <div className="w-full space-y-4">
                            <div className={isCameraActive ? "space-y-4 flex flex-col items-center animate-in fade-in duration-300" : "hidden"}>
                              <div className="relative w-64 h-64 rounded-full overflow-hidden border-4 border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.2)] mx-auto">
                                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover scale-110" />
                              </div>
                              <canvas ref={canvasRef} className="hidden" />
                              <PremiumButton onClick={capturePhoto} className="w-full shadow-[0_0_20px_rgba(16,185,129,0.2)]">
                                 Capture Identity
                              </PremiumButton>
                            </div>
                            <div className={!isCameraActive ? "py-12 border-2 border-dashed border-white/10 rounded-2xl bg-white/5 flex flex-col items-center justify-center cursor-pointer hover:border-emerald-500/50 transition-colors" : "hidden"} onClick={startCamera}>
                               <FiCamera className="text-4xl text-slate-400 mb-4" />
                               <p className="text-sm font-bold text-white mb-2">Initialize Facial Scanner</p>
                               <p className="text-[10px] text-slate-500 px-8 text-center">Please ensure you are in a well-lit environment and remove any accessories obscuring your face.</p>
                               {cameraError && <p className="text-xs text-red-500 mt-4">{cameraError}</p>}
                            </div>
                          </div>
                        )}
                     </div>
                   )}

                   {step === 6 && (
                     <div className="space-y-6">
                        <div className="bg-white/3 border border-white/5 rounded-2xl p-6 space-y-4">
                           {[
                             { label: 'Full Accession Name', value: `${formData.firstName} ${formData.lastName}` },
                             { label: 'Residential Node', value: `${formData.city}, ${formData.state}, ${formData.country}` },
                             { label: 'Estimated Annual Liquidity', value: `$${Number(formData.income).toLocaleString()}` },
                             { label: 'Biometrics Captured', value: formData.faceVerificationUrl ? 'Verified' : 'Pending' },
                           ].map((item, i) => (
                             <div key={i} className="flex justify-between items-end border-b border-white/5 pb-3">
                               <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{item.label}</span>
                               <span className="text-sm font-bold text-white">{item.value}</span>
                             </div>
                           ))}
                        </div>
                        <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-6 flex gap-4">
                           <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0"><FiCheck /></div>
                           <p className="text-xs text-slate-300 leading-relaxed">By submitting, you certify that all data provided is accurate. Our AI systems and Admin Council will now verify your stature across global financial registries.</p>
                        </div>
                     </div>
                   )}

                   <div className="flex gap-4 mt-8 pt-6 border-t border-white/5">
                      {step > 1 && (
                        <PremiumButton variant="secondary" onClick={() => setStep(step - 1)} className="flex-1">
                           <FiArrowLeft className="mr-2" /> Back
                        </PremiumButton>
                      )}
                      
                      {step < 6 ? (
                        <PremiumButton onClick={handleNext} className="flex-1">
                           Continue Protocol <FiArrowRight className="ml-2" />
                        </PremiumButton>
                      ) : (
                        <PremiumButton onClick={handleSubmit} loading={loading} className="flex-1 shadow-[0_0_30px_rgba(16,185,129,0.3)]">
                           {loading ? 'Transmitting...' : 'Authenticate & Submit'}
                        </PremiumButton>
                      )}
                   </div>
                </PremiumCard>
             </motion.div>
           </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default KYCOnboarding;

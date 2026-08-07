import React, { useState, useEffect } from 'react';
import { 
  X, CreditCard, QrCode, Building2, ShieldCheck, 
  Lock, CheckCircle2, AlertCircle, ArrowRight, Loader2, RefreshCw
} from 'lucide-react';
import { useShop } from '../context/ShopContext.js';

const PARTNER_BANKS = [
  { id: 'jpm', name: 'JPMorgan Chase', logo: '🏛️' },
  { id: 'boa', name: 'Bank of America', logo: '🏦' },
  { id: 'hdfc', name: 'HDFC Bank', logo: '🏢' },
  { id: 'icici', name: 'ICICI Bank', logo: '🏪' }
];

export const PaymentModal = () => {
  const { isPaymentOpen, setIsPaymentOpen, finalTotal, processCheckout, user } = useShop();

  const [activeMethod, setActiveMethod] = useState('card');
  const [step, setStep] = useState('details');

  // Form states
  const [cardNumber, setCardNumber] = useState('4532 8901 2345 6789');
  const [cardExpiry, setCardExpiry] = useState('08/28');
  const [cardCvv, setCardCvv] = useState('892');
  const [cardHolder, setCardHolder] = useState(user?.name || 'Shopper Demo');

  const [upiVpa, setUpiVpa] = useState('shopper@upi');
  const [selectedBank, setSelectedBank] = useState('jpm');
  const [otpInput, setOtpInput] = useState('123456');
  const [otpTimer, setOtpTimer] = useState(60);

  const [errorMessage, setErrorMessage] = useState(null);

  // Delivery Address State
  const [address, setAddress] = useState({
    fullName: user?.name || 'Shopper Demo',
    street: '742 Evergreen Terrace',
    city: 'Springfield',
    state: 'IL',
    zipCode: '62704',
    phone: '+1 (555) 019-2834'
  });

  // OTP Countdown timer effect
  useEffect(() => {
    let interval = null;
    if (step === 'otp' && otpTimer > 0) {
      interval = setInterval(() => setOtpTimer(t => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [step, otpTimer]);

  if (!isPaymentOpen) return null;

  const handleInitiatePayment = (e) => {
    e.preventDefault();
    setErrorMessage(null);

    if (activeMethod === 'card') {
      if (cardNumber.replace(/\s/g, '').length < 16) {
        setErrorMessage('Please enter a valid 16-digit card number.');
        return;
      }
      // Trigger 3D Secure OTP modal step
      setStep('otp');
      setOtpTimer(60);
      return;
    }

    if (activeMethod === 'upi') {
      if (!upiVpa.includes('@')) {
        setErrorMessage('Please enter a valid Virtual Payment Address (e.g., user@upi).');
        return;
      }
    }

    // Direct submit for UPI, Net Banking, PayPal
    executeFinalCheckout();
  };

  const handleVerifyOtpSubmit = (e) => {
    e.preventDefault();
    if (!otpInput || otpInput.trim().length < 4) {
      setErrorMessage('Please enter valid 6-digit OTP (demo: 123456)');
      return;
    }
    executeFinalCheckout();
  };

  const executeFinalCheckout = async () => {
    setStep('processing');
    setErrorMessage(null);

    const paymentDetails = {
      method: activeMethod,
      cardNumber,
      cardExpiry,
      cardCvv,
      cardHolder,
      upiVpa,
      bankName: selectedBank,
      otp: otpInput
    };

    // Simulate API delay
    setTimeout(async () => {
      const res = await processCheckout(paymentDetails, address);
      if (!res.success) {
        setErrorMessage(res.message || 'Payment authorization failed');
        setStep('details');
      }
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div 
        className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-600/20 border border-brand-500/30 flex items-center justify-center text-brand-400">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Simulated Payment Gateway</h2>
              <p className="text-xs text-slate-400">Total Payable: <strong className="text-brand-400">₹{finalTotal.toLocaleString('en-IN')}</strong></p>
            </div>
          </div>
          <button
            onClick={() => setIsPaymentOpen(false)}
            className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-6">
          {errorMessage && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-400 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* STEP 1: Payment Details & Address */}
          {step === 'details' && (
            <div className="space-y-6">
              {/* Payment Methods Selector Tabs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => setActiveMethod('card')}
                  className={`p-3 rounded-2xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition ${
                    activeMethod === 'card' 
                      ? 'bg-brand-600/20 border-brand-500 text-brand-300 shadow-md' 
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <CreditCard className="w-5 h-5" />
                  <span>Credit/Debit</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveMethod('upi')}
                  className={`p-3 rounded-2xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition ${
                    activeMethod === 'upi' 
                      ? 'bg-brand-600/20 border-brand-500 text-brand-300 shadow-md' 
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <QrCode className="w-5 h-5" />
                  <span>UPI & QR</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveMethod('netbanking')}
                  className={`p-3 rounded-2xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition ${
                    activeMethod === 'netbanking' 
                      ? 'bg-brand-600/20 border-brand-500 text-brand-300 shadow-md' 
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Building2 className="w-5 h-5" />
                  <span>Net Banking</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveMethod('paypal')}
                  className={`p-3 rounded-2xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition ${
                    activeMethod === 'paypal' 
                      ? 'bg-brand-600/20 border-brand-500 text-brand-300 shadow-md' 
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="font-extrabold text-sm text-sky-400">PayPal</span>
                  <span>Express</span>
                </button>
              </div>

              {/* Form by Active Method */}
              <form onSubmit={handleInitiatePayment} className="space-y-4">
                {/* Method 1: Credit / Debit Card */}
                {activeMethod === 'card' && (
                  <div className="space-y-3 bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                    <div>
                      <label className="text-xs font-semibold text-slate-400 block mb-1">Card Number</label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        placeholder="4532 8901 2345 6789"
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500 font-mono"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-semibold text-slate-400 block mb-1">Expiry Date</label>
                        <input
                          type="text"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          placeholder="MM/YY"
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500 font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-400 block mb-1">CVV / CVC</label>
                        <input
                          type="password"
                          maxLength={4}
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          placeholder="•••"
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500 font-mono"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-400 block mb-1">Cardholder Name</label>
                      <input
                        type="text"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500"
                      />
                    </div>
                  </div>
                )}

                {/* Method 2: UPI & Live QR Code */}
                {activeMethod === 'upi' && (
                  <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-center gap-6">
                    <div className="bg-white p-3 rounded-2xl shadow-lg flex flex-col items-center">
                      {/* Live Generated QR Code Simulation */}
                      <svg className="w-32 h-32" viewBox="0 0 100 100">
                        <rect x="0" y="0" width="100" height="100" fill="white" />
                        {/* QR Corners */}
                        <rect x="10" y="10" width="25" height="25" fill="#0f172a" />
                        <rect x="15" y="15" width="15" height="15" fill="white" />
                        <rect x="18" y="18" width="9" height="9" fill="#0f172a" />

                        <rect x="65" y="10" width="25" height="25" fill="#0f172a" />
                        <rect x="70" y="15" width="15" height="15" fill="white" />
                        <rect x="73" y="18" width="9" height="9" fill="#0f172a" />

                        <rect x="10" y="65" width="25" height="25" fill="#0f172a" />
                        <rect x="15" y="70" width="15" height="15" fill="white" />
                        <rect x="18" y="73" width="9" height="9" fill="#0f172a" />

                        {/* QR Pixels */}
                        <rect x="40" y="15" width="8" height="8" fill="#0f172a" />
                        <rect x="50" y="25" width="8" height="8" fill="#0f172a" />
                        <rect x="40" y="40" width="20" height="20" fill="#0284c7" />
                        <rect x="65" y="65" width="10" height="10" fill="#0f172a" />
                        <rect x="80" y="75" width="8" height="8" fill="#0f172a" />
                      </svg>
                      <span className="text-[10px] font-bold text-slate-700 mt-1 uppercase">Scan to Pay</span>
                    </div>

                    <div className="flex-1 w-full space-y-3">
                      <div>
                        <label className="text-xs font-semibold text-slate-400 block mb-1">Or Enter Virtual Payment Address (VPA)</label>
                        <input
                          type="text"
                          value={upiVpa}
                          onChange={(e) => setUpiVpa(e.target.value)}
                          placeholder="username@upi"
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500"
                        />
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Supports GPay, PhonePe, Paytm, BHIM, and all bank UPI apps.
                      </p>
                    </div>
                  </div>
                )}

                {/* Method 3: Net Banking */}
                {activeMethod === 'netbanking' && (
                  <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800 space-y-3">
                    <label className="text-xs font-semibold text-slate-400 block">Select Partner Bank</label>
                    <div className="grid grid-cols-2 gap-3">
                      {PARTNER_BANKS.map(bank => (
                        <button
                          key={bank.id}
                          type="button"
                          onClick={() => setSelectedBank(bank.id)}
                          className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2.5 transition ${
                            selectedBank === bank.id 
                              ? 'bg-brand-600/20 border-brand-500 text-white' 
                              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          <span className="text-lg">{bank.logo}</span>
                          <span>{bank.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Method 4: PayPal Express */}
                {activeMethod === 'paypal' && (
                  <div className="p-6 bg-slate-950/60 rounded-2xl border border-slate-800 text-center space-y-3">
                    <div className="text-2xl font-extrabold text-sky-400 font-sans tracking-tight">PayPal</div>
                    <p className="text-xs text-slate-300">
                      Click below to authorize instant payment via your saved PayPal wallet balance or linked card.
                    </p>
                  </div>
                )}

                {/* Delivery Address Review */}
                <div className="p-4 bg-slate-950/40 rounded-2xl border border-slate-800/80 space-y-2">
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">Shipping Address:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <input
                      type="text"
                      placeholder="Street Address"
                      value={address.street}
                      onChange={(e) => setAddress(prev => ({ ...prev, street: e.target.value }))}
                      className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200"
                    />
                    <input
                      type="text"
                      placeholder="City, State Zip"
                      value={`${address.city}, ${address.state} ${address.zipCode}`}
                      onChange={(e) => {
                        const parts = e.target.value.split(',');
                        setAddress(prev => ({ ...prev, city: parts[0] || prev.city }));
                      }}
                      className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200"
                    />
                  </div>
                </div>

                {/* Submit Action */}
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-bold py-3.5 px-4 rounded-xl shadow-xl shadow-brand-600/30 transition text-sm"
                >
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <span>Authorize Payment • ₹{finalTotal.toLocaleString('en-IN')}</span>
                </button>
              </form>
            </div>
          )}

          {/* STEP 2: Simulated 3D Secure OTP Modal Step */}
          {step === 'otp' && (
            <form onSubmit={handleVerifyOtpSubmit} className="space-y-6 text-center py-4">
              <div className="w-14 h-14 rounded-full bg-brand-600/20 border border-brand-500/40 text-brand-400 flex items-center justify-center mx-auto">
                <ShieldCheck className="w-7 h-7" />
              </div>

              <div>
                <h3 className="text-lg font-bold text-white">3D Secure OTP Verification</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                  A 6-digit one-time passcode was sent to your registered phone number.
                </p>
                <div className="mt-2 text-xs font-semibold text-brand-400 bg-brand-500/10 py-1 px-3 rounded-full inline-block">
                  Preset Demo OTP: <strong>123456</strong>
                </div>
              </div>

              <div className="max-w-xs mx-auto">
                <input
                  type="text"
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  className="w-full text-center text-2xl font-mono font-bold tracking-widest bg-slate-950 border border-slate-700 rounded-2xl py-3 text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div className="text-xs text-slate-500 flex items-center justify-center gap-2">
                <span>Resend OTP in: <strong className="text-slate-300 font-mono">{otpTimer}s</strong></span>
                {otpTimer === 0 && (
                  <button type="button" onClick={() => setOtpTimer(60)} className="text-brand-400 hover:underline">
                    Resend Code
                  </button>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep('details')}
                  className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-brand-600/30"
                >
                  Verify & Complete Order
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: Processing State */}
          {step === 'processing' && (
            <div className="text-center py-12 space-y-4">
              <Loader2 className="w-12 h-12 text-brand-400 animate-spin mx-auto" />
              <h3 className="text-lg font-bold text-white">Authorizing Payment...</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Securing 256-bit payment verification and generating your real-time order tracking details.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

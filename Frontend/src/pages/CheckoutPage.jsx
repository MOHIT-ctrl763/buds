import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { api } from '../lib/api';
import EmailOtpVerifier from '../components/EmailOtpVerifier';
import { ShieldCheck, CheckCircle2, CreditCard, QrCode, Truck, ArrowLeft, Sparkles, Award, Lock } from 'lucide-react';

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(true), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const CheckoutPage = () => {
  const { cartItems, cartSubtotal, appliedPromo, clearCart } = useCart();
  const navigate = useNavigate();

  const [authChecked, setAuthChecked] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [emailVerified, setEmailVerified] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    engravingNotes: ''
  });

  useEffect(() => {
    const token = localStorage.getItem('rocko_customer_token');
    if (!token) {
      setAuthChecked(true);
      setLoggedInUser(null);
      return;
    }
    api
      .getMe(token)
      .then((res) => {
        if (res.user) {
          setLoggedInUser(res.user);
          const parts = (res.user.name || '').trim().split(' ');
          setFormData((prev) => ({
            ...prev,
            firstName: prev.firstName || parts[0] || '',
            lastName: prev.lastName || parts.slice(1).join(' ') || '',
            email: prev.email || res.user.email || '',
            city: prev.city || res.user.city || '',
          }));
          setEmailVerified(true);
        } else {
          setLoggedInUser(null);
        }
      })
      .catch(() => {
        localStorage.removeItem('rocko_customer_token');
        setLoggedInUser(null);
      })
      .finally(() => setAuthChecked(true));
  }, []);

  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [paymentRef, setPaymentRef] = useState('');
  const [pinInfo, setPinInfo] = useState(null);
  const [pinError, setPinError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!/^[1-9][0-9]{5}$/.test(formData.pincode)) {
      setPinInfo(null);
      setPinError(formData.pincode.length === 6 ? 'Please enter a valid 6-digit Indian PIN code.' : '');
      return;
    }
    let active = true;
    api
      .checkPincode(formData.pincode)
      .then((res) => {
        if (!active) return;
        setPinInfo(res.data);
        setPinError('');
        if (res.data && !res.data.codAvailable && paymentMethod === 'cod') {
          setPaymentMethod('upi');
        }
      })
      .catch((err) => {
        if (!active) return;
        setPinInfo(null);
        setPinError(err.message || 'PIN code not serviceable');
      });
    return () => {
      active = false;
    };
  }, [formData.pincode]);

  const discountAmount = appliedPromo ? Math.round(cartSubtotal * appliedPromo.discountPercent) : 0;
  const totalPayable = Math.max(0, cartSubtotal - discountAmount);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === 'phone') {
      const digitsOnly = value.replace(/\D/g, '').slice(0, 10);
      setFormData({ ...formData, phone: digitsOnly });
      return;
    }
    if (name === 'pincode') {
      const digitsOnly = value.replace(/\D/g, '').slice(0, 6);
      setFormData({ ...formData, pincode: digitsOnly });
      return;
    }
    if (name === 'email') {
      const isAccountEmail =
        loggedInUser?.email && value.trim().toLowerCase() === loggedInUser.email.toLowerCase();
      setEmailVerified(Boolean(isAccountEmail));
    }
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!loggedInUser) {
      navigate('/account?redirect=/checkout');
      return;
    }
    if (!emailVerified) {
      setSubmitError('Please verify your email address with OTP before placing the order.');
      return;
    }
    if (!/^[0-9]{10}$/.test(formData.phone)) {
      setSubmitError('Contact number must be exactly 10 digits (numbers only).');
      return;
    }
    if (cartItems.length === 0) {
      setSubmitError('Your bag is empty. Please add an item before checking out.');
      return;
    }
    setSubmitting(true);
    setSubmitError('');
    try {
      const payload = {
        ...formData,
        paymentMethod,
        promoCode: appliedPromo?.code || null,
        items: cartItems.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
          selectedColor: item.selectedColor,
          engravingText: item.engravingText || '',
        })),
      };

      if (paymentMethod === 'cod') {
        const res = await api.createOrder(payload);
        setOrderId(res.data.orderId);
        setPaymentRef('');
        setOrderPlaced(true);
        clearCart();
        setSubmitting(false);
        return;
      }

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        throw new Error('Unable to load Razorpay payment gateway. Please check your internet connection.');
      }

      const paymentOrderRes = await api.createPaymentOrder(payload);
      const { keyId, razorpayOrderId, amount, currency } = paymentOrderRes.data;

      const rzp = new window.Razorpay({
        key: keyId,
        amount,
        currency,
        name: 'Aud Acoustics',
        description: `Order (${cartItems.length} item${cartItems.length > 1 ? 's' : ''})`,
        order_id: razorpayOrderId,
        prefill: {
          name: `${formData.firstName} ${formData.lastName}`.trim(),
          email: formData.email,
          contact: formData.phone,
        },
        notes: {
          preferred_method: paymentMethod,
          city: formData.city,
        },
        theme: {
          color: '#e11d1d',
        },
        handler: async (response) => {
          try {
            const verifyRes = await api.verifyPaymentOrder({
              ...payload,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            setOrderId(verifyRes.data.orderId);
            setPaymentRef(response.razorpay_payment_id);
            setOrderPlaced(true);
            clearCart();
          } catch (verifyErr) {
            setSubmitError(verifyErr.message || 'Payment succeeded, but verification failed. Please contact support.');
          } finally {
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
            setSubmitError('Payment was cancelled before completion. You can try again anytime.');
          },
        },
      });

      rzp.on('payment.failed', (resp) => {
        setSubmitting(false);
        setSubmitError(resp?.error?.description || 'Payment failed. Please try another payment method.');
      });

      rzp.open();
    } catch (err) {
      setSubmitError(err.message || 'Unable to initiate payment. Please try again.');
      setSubmitting(false);
    }
  };

  if (authChecked && !loggedInUser) {
    return (
      <div className="bg-[#f6f6f7] text-[#111113] min-h-screen pt-36 pb-20 px-5">
        <div className="max-w-md mx-auto luxury-card rounded-3xl p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#111113] text-white flex items-center justify-center mx-auto mb-4">
            <Lock className="w-6 h-6 text-[#e11d1d]" />
          </div>
          <h1 className="text-2xl font-bold text-[#111113] mb-2 font-display">
            Sign In to Place Your Order
          </h1>
          <p className="text-xs text-zinc-500 mb-6 leading-relaxed">
            For secure white-glove delivery and automatic 3-year warranty registration, please sign in or create an account before checkout.
          </p>
          <button
            type="button"
            onClick={() => navigate('/account?redirect=/checkout')}
            className="w-full py-3.5 rounded-full bg-[#111113] hover:bg-[#e11d1d] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            Sign In / Create Account
          </button>
          <Link
            to="/cart"
            className="inline-block mt-4 text-xs text-zinc-500 hover:text-[#111113] underline"
          >
            Return to Bag
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#f6f6f7] text-[#111113] min-h-screen pt-32 pb-20">
      <div className="max-w-[1100px] mx-auto px-5 sm:px-6">
        
        <Link
          to="/cart"
          className="inline-flex items-center gap-2 text-xs text-zinc-500 hover:text-[#e11d1d] mb-6 transition-colors uppercase tracking-wider font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Bag</span>
        </Link>

        <div className="flex items-center justify-between mb-8 pb-4 border-b border-zinc-200">
          <h1 className="text-2xl sm:text-3xl font-black text-[#111113] font-display">
            White-Glove Concierge Checkout
          </h1>
          <span className="text-xs text-[#e11d1d] font-bold uppercase tracking-widest hidden sm:flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            256-Bit Encrypted Atelier Portal
          </span>
        </div>

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Delivery & Payment Details */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Step 1: Customer & Shipping Address */}
            <div className="luxury-card p-6 sm:p-7 rounded-2xl">
              <h3 className="text-sm font-bold text-[#111113] mb-4 flex items-center gap-2 uppercase tracking-wider">
                <span className="w-6 h-6 rounded-full bg-[#e11d1d] text-white text-xs font-black flex items-center justify-center">1</span>
                <span>Recipient & Delivery Address</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10.5px] text-zinc-500 uppercase tracking-wider mb-1 font-semibold">First Name *</label>
                  <input
                    type="text"
                    name="firstName"
                    required
                    value={formData.firstName}
                    onChange={handleInputChange}
                    placeholder="e.g. Aryan"
                    className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3.5 py-2.5 text-xs text-[#111113] focus:outline-none focus:border-[#e11d1d]"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] text-zinc-500 uppercase tracking-wider mb-1 font-semibold">Last Name</label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    placeholder="e.g. Singhania"
                    className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3.5 py-2.5 text-xs text-[#111113] focus:outline-none focus:border-[#e11d1d]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[10.5px] text-zinc-500 uppercase tracking-wider mb-1 font-semibold">Email for VIP Dispatch Updates *</label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="aryan@luxury.com"
                    className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3.5 py-2.5 text-xs text-[#111113] focus:outline-none focus:border-[#e11d1d]"
                  />
                  <EmailOtpVerifier
                    email={formData.email}
                    verified={emailVerified}
                    onVerifiedChange={setEmailVerified}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[10.5px] text-zinc-500 uppercase tracking-wider mb-1 font-semibold">10-Digit Contact Number *</label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    name="phone"
                    required
                    maxLength={10}
                    pattern="[0-9]{10}"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="9876543210"
                    className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3.5 py-2.5 text-xs font-mono text-[#111113] focus:outline-none focus:border-[#e11d1d]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[10.5px] text-zinc-500 uppercase tracking-wider mb-1 font-semibold">Residence / Penthouse Address *</label>
                  <input
                    type="text"
                    name="address"
                    required
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="Villa / Suite No., Tower, Street"
                    className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3.5 py-2.5 text-xs text-[#111113] focus:outline-none focus:border-[#e11d1d]"
                  />
                </div>

                <div>
                  <label className="block text-[10.5px] text-zinc-500 uppercase tracking-wider mb-1 font-semibold">City *</label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={formData.city}
                    onChange={handleInputChange}
                    placeholder="e.g. Mumbai"
                    className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3.5 py-2.5 text-xs text-[#111113] focus:outline-none focus:border-[#e11d1d]"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] text-zinc-500 uppercase tracking-wider mb-1 font-semibold">Postal PIN Code *</label>
                  <input
                    type="text"
                    name="pincode"
                    required
                    value={formData.pincode}
                    onChange={handleInputChange}
                    placeholder="6-digit postal code"
                    className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3.5 py-2.5 text-xs text-[#111113] focus:outline-none focus:border-[#e11d1d]"
                  />
                  {pinError && (
                    <p className="text-[10.5px] text-[#e11d1d] mt-1 font-medium">{pinError}</p>
                  )}
                  {pinInfo && (
                    <p className="text-[10.5px] text-emerald-700 mt-1 font-semibold">
                      Est. Delivery by {pinInfo.estimatedDateLabel} • {pinInfo.courierSuggested} ({pinInfo.zone})
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Step 2: Payment Method */}
            <div className="luxury-card p-6 sm:p-7 rounded-2xl">
              <h3 className="text-sm font-bold text-[#111113] mb-4 flex items-center gap-2 uppercase tracking-wider">
                <span className="w-6 h-6 rounded-full bg-[#e11d1d] text-white text-xs font-black flex items-center justify-center">2</span>
                <span>Select Luxury Settlement Protocol</span>
              </h3>

              <div className="space-y-3">
                {/* UPI */}
                <label className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
                  paymentMethod === 'upi' ? 'bg-[#e11d1d]/10 border-[#e11d1d]' : 'bg-[#f6f6f7] border-zinc-200'
                }`}>
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'upi'}
                      onChange={() => setPaymentMethod('upi')}
                      className="accent-[#e11d1d]"
                    />
                    <div className="text-left">
                      <span className="text-xs font-bold text-[#111113] block">Instant UPI & QR (PhonePe / GPay / Paytm)</span>
                      <span className="text-[11px] text-zinc-500">Zero surcharge, instant priority atelier dispatch</span>
                    </div>
                  </div>
                  <QrCode className="w-5 h-5 text-emerald-400" />
                </label>

                {/* Card */}
                <label className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
                  paymentMethod === 'card' ? 'bg-[#e11d1d]/10 border-[#e11d1d]' : 'bg-[#f6f6f7] border-zinc-200'
                }`}>
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'card'}
                      onChange={() => setPaymentMethod('card')}
                      className="accent-[#e11d1d]"
                    />
                    <div className="text-left">
                      <span className="text-xs font-bold text-[#111113] block">Credit / Debit Card (Amex, Visa, Mastercard)</span>
                      <span className="text-[11px] text-zinc-500">Complimentary 0% Interest EMI available</span>
                    </div>
                  </div>
                  <CreditCard className="w-5 h-5 text-[#e11d1d]" />
                </label>

                {/* COD */}
                <label className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                  pinInfo && !pinInfo.codAvailable
                    ? 'bg-zinc-100 border-zinc-200 opacity-60 cursor-not-allowed'
                    : paymentMethod === 'cod'
                    ? 'bg-[#e11d1d]/10 border-[#e11d1d] cursor-pointer'
                    : 'bg-[#f6f6f7] border-zinc-200 cursor-pointer'
                }`}>
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment"
                      disabled={Boolean(pinInfo && !pinInfo.codAvailable)}
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="accent-[#e11d1d]"
                    />
                    <div className="text-left">
                      <span className="text-xs font-bold text-[#111113] block">Cash on White-Glove Handover</span>
                      <span className="text-[11px] text-zinc-500">
                        {pinInfo && !pinInfo.codAvailable
                          ? `COD unavailable for PIN ${pinInfo.pincode} (${pinInfo.zone})`
                          : 'Inspect presentation box upon courier arrival'}
                      </span>
                    </div>
                  </div>
                  <Truck className="w-5 h-5 text-zinc-600" />
                </label>
              </div>
            </div>

          </div>

          {/* Right Column: Order Review */}
          <div className="lg:col-span-5">
            <div className="luxury-card rounded-2xl p-6 sticky top-32">
              <h3 className="text-sm font-bold text-[#111113] mb-4 pb-4 border-b border-zinc-200 font-display uppercase tracking-wider">
                Order Review ({cartItems.length})
              </h3>

              <div className="max-h-60 overflow-y-auto space-y-3 mb-5 pr-1 divide-y divide-zinc-200">
                {cartItems.map((item) => (
                  <div key={`${item.id}-${item.selectedColor}`} className="pt-2.5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3 text-left">
                      <img src={item.highResImage || item.image} alt={item.name} className="w-11 h-11 object-contain rounded bg-[#f6f6f7] p-1 border border-zinc-200" />
                      <div>
                        <span className="font-bold text-[#111113] block">{item.name}</span>
                        <span className="text-[10px] text-zinc-500">Qty: {item.quantity} • {item.selectedColor}</span>
                      </div>
                    </div>
                    <span className="font-bold text-[#111113]">₹{(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
              </div>

              {/* Total Summary */}
              <div className="border-t border-zinc-200 pt-4 space-y-2.5 text-xs text-left">
                <div className="flex items-center justify-between text-zinc-500">
                  <span>Subtotal</span>
                  <span className="text-[#111113] font-semibold">₹{cartSubtotal.toLocaleString()}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex items-center justify-between text-emerald-500 font-semibold">
                    <span>Privilege Discount ({appliedPromo?.code})</span>
                    <span>-₹{discountAmount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-zinc-500">
                  <span>White-Glove Shipping</span>
                  <span className="text-[#e11d1d] font-bold">COMPLIMENTARY</span>
                </div>
                <div className="flex items-center justify-between text-zinc-500">
                  <span>Bespoke Engraving & Box</span>
                  <span className="text-zinc-600 font-medium">INCLUDED</span>
                </div>
                <div className="flex items-center justify-between text-base font-black text-[#111113] pt-3 border-t border-zinc-200">
                  <span>Total Payable</span>
                  <span className="text-[#111113]">₹{totalPayable.toLocaleString()}</span>
                </div>
              </div>

              {submitError && (
                <p className="text-xs text-red-500 mt-4 text-center">{submitError}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-gold-sheen w-full mt-6 py-4 px-6 rounded-full bg-gradient-to-r from-[#e11d1d] to-[#b91c1c] hover:from-[#f5f4f0] hover:to-[#e11d1d] disabled:opacity-60 text-black text-xs font-black tracking-widest uppercase transition-all shadow-xl shadow-[#e11d1d]/25 cursor-pointer"
              >
                {submitting
                  ? paymentMethod === 'cod'
                    ? 'Confirming Acquisition...'
                    : 'Processing Payment...'
                  : paymentMethod === 'cod'
                  ? 'Confirm COD Order'
                  : `Pay ₹${totalPayable.toLocaleString()} with Razorpay`}
              </button>

              <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-zinc-500">
                <ShieldCheck className="w-4 h-4 text-[#e11d1d]" />
                <span>
                  {paymentMethod === 'cod'
                    ? '3-Year Warranty & Certificate Dispatched with Order'
                    : 'Secured by Razorpay • UPI, Cards & Netbanking'}
                </span>
              </div>
            </div>
          </div>

        </form>

        {/* Order Success Modal */}
        {orderPlaced && (
          <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-2xl flex items-center justify-center p-5">
            <div className="max-w-md w-full p-8 rounded-3xl bg-white border border-[#e11d1d]/50 text-center shadow-2xl animate-fade-in">
              <div className="w-16 h-16 rounded-full bg-[#e11d1d]/20 text-[#e11d1d] flex items-center justify-center mx-auto mb-5 border border-[#e11d1d]/40">
                <Award className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-black text-[#111113] mb-2 font-display">Bespoke Order Confirmed</h2>
              <p className={`text-xs text-[#e11d1d] font-mono font-bold tracking-widest ${paymentRef ? 'mb-1' : 'mb-4'}`}>
                ACQUISITION ID: {orderId}
              </p>
              {paymentRef && (
                <p className="text-[11px] text-emerald-600 font-mono font-semibold mb-4">
                  PAYMENT PAID • REF: {paymentRef}
                </p>
              )}
              <p className="text-xs text-zinc-600 leading-relaxed mb-6">
                Thank you for acquiring Aud acoustics. Your serial-numbered creation is undergoing final acoustic testing and white-glove packaging. Dispatch confirmation sent to <span className="text-[#111113] font-semibold">{formData.email || 'your email'}</span>.
              </p>
              <button
                onClick={() => navigate('/')}
                className="btn-gold-sheen w-full py-3.5 px-6 rounded-full bg-[#111113] text-white text-xs font-extrabold tracking-wider uppercase hover:bg-[#27272a] transition-colors shadow-lg"
              >
                Return to Atelier
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default CheckoutPage;

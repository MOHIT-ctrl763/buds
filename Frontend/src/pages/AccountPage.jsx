import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  User,
  LogOut,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Package,
  Clock,
  CheckCircle2,
  Copy,
  Check,
  Award,
  Printer,
  Truck,
} from 'lucide-react';
import { api } from '../lib/api';
import { printOrderInvoice } from '../lib/printInvoice';
import { useSettings } from '../context/SettingsContext';
import profileBg from '../assets/images/profile-bg.jpg';
import EmailOtpVerifier from '../components/EmailOtpVerifier';
import ShipmentTracker from '../components/ShipmentTracker';

const TOKEN_KEY = 'rocko_customer_token';

const STATUS_BADGE = {
  confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  calibrating: 'bg-amber-50 text-amber-700 border-amber-200',
  shipped: 'bg-purple-50 text-purple-700 border-purple-200',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
};

const AccountPage = () => {
  const navigate = useNavigate();
  const settings = useSettings();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '';
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orderTab, setOrderTab] = useState('current'); // 'current' | 'past'
  const [expandedTrackId, setExpandedTrackId] = useState('');
  const [copiedId, setCopiedId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [emailVerified, setEmailVerified] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', city: 'Mumbai' });
  const [actionModal, setActionModal] = useState(null); // { type: 'cancel' | 'return', order }
  const [actionReason, setActionReason] = useState('');
  const [actionUpi, setActionUpi] = useState('');
  const [actionSubmitting, setActionSubmitting] = useState(false);
  const [actionError, setActionError] = useState('');

  const loadCustomerOrders = (token) => {
    setOrdersLoading(true);
    api
      .getMyOrders(token)
      .then((res) => {
        if (Array.isArray(res.data)) setOrders(res.data);
      })
      .catch(() => setOrders([]))
      .finally(() => setOrdersLoading(false));
  };

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return;
    api
      .getMe(token)
      .then((res) => {
        if (res.user) {
          setUser(res.user);
          loadCustomerOrders(token);
        }
      })
      .catch(() => localStorage.removeItem(TOKEN_KEY));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mode === 'register' && !emailVerified) {
      setError('Please verify your email with OTP first.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res =
        mode === 'login'
          ? await api.login({ email: form.email, password: form.password })
          : await api.register(form);
      localStorage.setItem(TOKEN_KEY, res.token);
      setUser(res.user);
      loadCustomerOrders(res.token);
      if (redirectTo) {
        navigate(redirectTo);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setOrders([]);
  };

  const copyOrderId = (id) => {
    navigator.clipboard?.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(''), 2000);
  };

  const currentOrders = orders.filter((o) =>
    ['confirmed', 'calibrating', 'shipped'].includes(o.status)
  );
  const pastOrders = orders.filter((o) =>
    ['delivered', 'cancelled'].includes(o.status)
  );
  const displayedOrders = orderTab === 'current' ? currentOrders : pastOrders;

  if (user) {
    return (
      <div className="relative min-h-screen pt-28 pb-24 text-[#111113] overflow-hidden">
        {/* Professional Earbuds Brand Background Image */}
        <div
          className="fixed inset-0 z-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${profileBg})` }}
        />
        <div className="fixed inset-0 z-0 bg-black/25" />

        <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
          {/* Profile Card */}
          <div className="rounded-3xl bg-white/95 backdrop-blur-xl border border-white/60 p-6 sm:p-8 shadow-2xl text-left space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 pb-5">
              <div className="flex items-center gap-3.5">
                <div className="w-13 h-13 rounded-2xl bg-[#111113] text-white flex items-center justify-center font-bold text-lg shadow-md">
                  {user.name?.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#e11d1d] flex items-center gap-1">
                    <Award className="w-3 h-3" />
                    Aud Verified Member
                  </span>
                  <h1 className="text-xl sm:text-2xl font-bold text-[#111113]">{user.name}</h1>
                  <p className="text-xs text-zinc-500">{user.email}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-zinc-200 text-xs font-bold text-[#e11d1d] hover:bg-red-50 cursor-pointer self-start sm:self-auto"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[#f6f6f7] border border-zinc-200">
                <span className="text-zinc-500 block">City</span>
                <span className="font-bold text-[#111113]">{user.city || 'Mumbai'}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-[#f6f6f7] border border-zinc-200">
                <span className="text-zinc-500 block">Active Orders</span>
                <span className="font-bold text-[#e11d1d]">{currentOrders.length}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-[#f6f6f7] border border-zinc-200">
                <span className="text-zinc-500 block">Past Orders</span>
                <span className="font-bold text-[#111113]">{pastOrders.length}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2 text-[11px] text-zinc-500">
                <ShieldCheck className="w-4 h-4 text-[#e11d1d]" />
                <span>3-Year White-Glove Warranty & 30-Day In-Home Trial Active</span>
              </div>
              <Link
                to="/products"
                className="py-2.5 px-5 rounded-full bg-[#111113] hover:bg-[#e11d1d] text-white text-xs font-bold uppercase tracking-wider transition-colors inline-flex items-center gap-1.5"
              >
                <span>Shop Collection</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Orders History Card (Current & Past) */}
          <div className="rounded-3xl bg-white/95 backdrop-blur-xl border border-white/60 p-6 sm:p-8 shadow-2xl text-left">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-zinc-200">
              <div>
                <h2 className="text-lg font-bold text-[#111113] flex items-center gap-2">
                  <Package className="w-5 h-5 text-[#e11d1d]" />
                  <span>My Acquisitions & Orders</span>
                </h2>
                <p className="text-xs text-zinc-500">
                  Track your current shipments or review past deliveries.
                </p>
              </div>

              <div className="flex items-center gap-2 bg-[#f6f6f7] p-1 rounded-xl border border-zinc-200 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setOrderTab('current')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    orderTab === 'current'
                      ? 'bg-[#111113] text-white'
                      : 'text-zinc-600 hover:text-[#111113]'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Current ({currentOrders.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOrderTab('past')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    orderTab === 'past'
                      ? 'bg-[#111113] text-white'
                      : 'text-zinc-600 hover:text-[#111113]'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Past ({pastOrders.length})</span>
                </button>
              </div>
            </div>

            {ordersLoading ? (
              <p className="text-xs text-zinc-500 py-8 text-center">Loading your orders...</p>
            ) : displayedOrders.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <p className="text-xs text-zinc-500">
                  {orderTab === 'current'
                    ? 'You have no active orders in progress.'
                    : 'No past delivered or cancelled orders yet.'}
                </p>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#111113] text-white text-xs font-bold uppercase tracking-wider"
                >
                  Explore Earbuds
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {displayedOrders.map((order) => (
                  <div
                    key={order.orderId}
                    className="p-4 rounded-2xl bg-[#f6f6f7] border border-zinc-200 space-y-3 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-[#111113] text-sm">
                          {order.orderId}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyOrderId(order.orderId)}
                          className="p-1 rounded-md bg-white border border-zinc-200 text-zinc-500 hover:text-[#111113] cursor-pointer"
                          title="Copy Order ID"
                        >
                          {copiedId === order.orderId ? (
                            <Check className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                        <span className="text-[11px] text-zinc-400">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                            STATUS_BADGE[order.status] || 'bg-white text-zinc-700'
                          }`}
                        >
                          {order.status}
                        </span>
                        <span className="font-bold text-[#111113] text-sm price-nums">
                          ₹{Number(order.totalAmount).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="divide-y divide-zinc-200/70 border-t border-zinc-200 pt-2">
                      {order.items?.map((item, idx) => (
                        <div key={idx} className="py-1.5 flex items-center justify-between">
                          <div>
                            <span className="font-semibold text-[#111113]">
                              {item.name} × {item.quantity}
                            </span>
                            <span className="text-zinc-500 ml-2">({item.selectedColor})</span>
                            {item.engravingText && (
                              <span className="text-[#e11d1d] ml-2 font-medium">
                                • Engraving: "{item.engravingText}"
                              </span>
                            )}
                          </div>
                          <span className="font-semibold text-zinc-700 price-nums">
                            ₹{(item.price * item.quantity).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Return / Cancel Status & Customer Actions */}
                    <div className="pt-2 border-t border-zinc-200/70 flex flex-wrap items-center justify-between gap-2">
                      <div className="text-[11px] text-zinc-500">
                        {order.status === 'cancelled' && order.cancelReason && (
                          <span>Cancelled: {order.cancelReason}</span>
                        )}
                        {order.returnRequest?.status && order.returnRequest.status !== 'none' && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold uppercase">
                            Return: {order.returnRequest.status}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedTrackId((prev) => (prev === order.orderId ? '' : order.orderId))
                          }
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                            expandedTrackId === order.orderId
                              ? 'bg-[#111113] text-white border-[#111113]'
                              : 'border-zinc-300 bg-white hover:border-[#111113] text-[#111113]'
                          }`}
                        >
                          <Truck className="w-3 h-3 text-[#e11d1d]" />
                          <span>
                            {expandedTrackId === order.orderId
                              ? 'Hide Tracking'
                              : order.shipping?.awb
                              ? `Track (${order.shipping.awb})`
                              : 'Track Shipment'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => printOrderInvoice(order, settings)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-zinc-300 bg-white hover:border-[#111113] text-[#111113] text-[11px] font-bold cursor-pointer transition-colors"
                        >
                          <Printer className="w-3 h-3" />
                          <span>Invoice</span>
                        </button>
                        {['confirmed', 'calibrating'].includes(order.status) && (
                          <button
                            type="button"
                            onClick={() => {
                              setActionModal({ type: 'cancel', order });
                              setActionReason('');
                              setActionError('');
                            }}
                            className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-[11px] font-bold cursor-pointer transition-colors"
                          >
                            Cancel Order
                          </button>
                        )}
                        {order.status === 'delivered' &&
                          (!order.returnRequest?.status || order.returnRequest.status === 'none') && (
                            <button
                              type="button"
                              onClick={() => {
                                setActionModal({ type: 'return', order });
                                setActionReason('');
                                setActionUpi('');
                                setActionError('');
                              }}
                              className="px-3 py-1.5 rounded-lg border border-zinc-300 bg-white hover:border-[#111113] text-[#111113] text-[11px] font-bold cursor-pointer transition-colors"
                            >
                              Request Return / Refund
                            </button>
                          )}
                      </div>
                    </div>

                    {expandedTrackId === order.orderId && (
                      <div className="pt-2">
                        <ShipmentTracker order={order} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Cancel / Return Request Modal */}
        {actionModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-zinc-200 w-full max-w-md p-6 shadow-2xl space-y-4">
              <h3 className="text-base font-bold text-[#111113]">
                {actionModal.type === 'cancel'
                  ? `Cancel Order ${actionModal.order.orderId}`
                  : `Request Return / Refund (${actionModal.order.orderId})`}
              </h3>
              <p className="text-xs text-zinc-500">
                {actionModal.type === 'cancel'
                  ? 'Your order has not been shipped yet. Please share a brief reason for cancellation.'
                  : actionModal.order.paymentMethod === 'cod'
                  ? 'Since this was a COD order, please enter your UPI ID for the refund transfer.'
                  : 'Prepaid refunds are credited back to your original payment method within 5–7 business days after approval.'}
              </p>

              {actionError && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                  {actionError}
                </div>
              )}

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setActionSubmitting(true);
                  setActionError('');
                  try {
                    if (actionModal.type === 'cancel') {
                      await api.cancelMyOrder(actionModal.order.orderId, actionReason);
                    } else {
                      await api.requestReturnOrder(actionModal.order.orderId, {
                        reason: actionReason,
                        refundUpi: actionUpi,
                      });
                    }
                    setActionModal(null);
                    const tok = localStorage.getItem(TOKEN_KEY);
                    if (tok) loadCustomerOrders(tok);
                  } catch (err) {
                    setActionError(err.message || 'Request failed');
                  } finally {
                    setActionSubmitting(false);
                  }
                }}
                className="space-y-3"
              >
                <div>
                  <label className="block text-[11px] font-bold uppercase text-zinc-500 mb-1">
                    Reason *
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder={
                      actionModal.type === 'cancel'
                        ? 'e.g. Ordered by mistake / want different color'
                        : 'e.g. Defective piece / sound issue / wrong item'
                    }
                    value={actionReason}
                    onChange={(e) => setActionReason(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs resize-none focus:outline-none focus:border-[#111113]"
                  />
                </div>

                {actionModal.type === 'return' && actionModal.order.paymentMethod === 'cod' && (
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-zinc-500 mb-1">
                      Your UPI ID for Refund *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. name@okaxis"
                      value={actionUpi}
                      onChange={(e) => setActionUpi(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs focus:outline-none focus:border-[#111113]"
                    />
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setActionModal(null)}
                    className="px-4 py-2 rounded-xl border border-zinc-200 text-xs font-bold text-zinc-600 cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={actionSubmitting}
                    className="px-5 py-2 rounded-xl bg-[#111113] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    {actionSubmitting
                      ? 'Submitting...'
                      : actionModal.type === 'cancel'
                      ? 'Confirm Cancel'
                      : 'Submit Request'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative min-h-screen pt-32 pb-24 text-[#111113] overflow-hidden">
      {/* Professional Earbuds Brand Background Image */}
      <div
        className="fixed inset-0 z-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${profileBg})` }}
      />
      <div className="fixed inset-0 z-0 bg-black/25" />

      <div className="relative z-10 max-w-md mx-auto px-5">
        <div className="rounded-3xl bg-white/95 backdrop-blur-xl border border-white/70 p-8 text-left shadow-2xl">
          <div className="flex items-center gap-2 text-[#e11d1d] text-[11px] font-bold uppercase tracking-[0.22em] mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Aud Account</span>
          </div>
          <h1 className="text-2xl font-bold text-[#111113] mb-1 font-display">
            {mode === 'login' ? 'Welcome Back' : 'Create VIP Account'}
          </h1>
          <p className="text-xs text-zinc-500 mb-6">
            {mode === 'login'
              ? 'Sign in to view your current & past orders and 3-year warranty.'
              : 'Join Aud for express checkout and order tracking.'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block font-semibold text-zinc-600 mb-1">Full Name *</label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Aryan Singhania"
                    className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#e11d1d]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-zinc-600 mb-1">City</label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="Mumbai"
                    className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#e11d1d]"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block font-semibold text-zinc-600 mb-1">Email *</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  setEmailVerified(false);
                }}
                placeholder="you@domain.com"
                className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#e11d1d]"
              />
              {mode === 'register' && (
                <EmailOtpVerifier
                  email={form.email}
                  purpose="register"
                  verified={emailVerified}
                  onVerifiedChange={setEmailVerified}
                />
              )}
            </div>

            <div>
              <label className="block font-semibold text-zinc-600 mb-1">Password *</label>
              <input
                required
                minLength={6}
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Minimum 6 characters"
                className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#e11d1d]"
              />
            </div>

            {error && <p className="text-xs text-[#e11d1d] font-semibold">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-[#111113] hover:bg-[#e11d1d] disabled:opacity-60 text-white font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <User className="w-3.5 h-3.5" />
              <span>{loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}</span>
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-zinc-200 text-center text-xs text-zinc-500">
            {mode === 'login' ? (
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className="text-[#e11d1d] font-semibold hover:underline cursor-pointer"
              >
                New to Aud? Create an account
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className="text-[#e11d1d] font-semibold hover:underline cursor-pointer"
              >
                Already have an account? Sign in
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountPage;

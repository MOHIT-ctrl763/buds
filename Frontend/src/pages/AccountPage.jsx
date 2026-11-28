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
} from 'lucide-react';
import { api } from '../lib/api';
import profileBg from '../assets/images/profile-bg.jpg';
import EmailOtpVerifier from '../components/EmailOtpVerifier';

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
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '';
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orderTab, setOrderTab] = useState('current'); // 'current' | 'past'
  const [copiedId, setCopiedId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [emailVerified, setEmailVerified] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', city: 'Mumbai' });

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
                    rocKo Atelier Verified Member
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
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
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
            <span>rocKo Atelier Account</span>
          </div>
          <h1 className="text-2xl font-bold text-[#111113] mb-1 font-display">
            {mode === 'login' ? 'Welcome Back' : 'Create VIP Account'}
          </h1>
          <p className="text-xs text-zinc-500 mb-6">
            {mode === 'login'
              ? 'Sign in to view your current & past orders and 3-year warranty.'
              : 'Join rocKo Atelier for express checkout and order tracking.'}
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
                New to rocKo? Create an account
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

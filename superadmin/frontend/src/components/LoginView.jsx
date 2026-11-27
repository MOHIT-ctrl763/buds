import React, { useState } from 'react';
import { ShieldCheck, Lock } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

const LoginView = () => {
  const { login } = useAdmin();
  const [email, setEmail] = useState('mohit@rocko-audio.com');
  const [password, setPassword] = useState('Admin@123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f6f7] flex items-center justify-center p-5">
      <div className="max-w-md w-full admin-card rounded-3xl p-8">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#111113] text-white flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-[#e11d1d]" />
          </div>
          <div>
            <span className="text-[10px] font-bold tracking-[0.22em] text-[#e11d1d] uppercase block">
              rocKo Atelier
            </span>
            <h1 className="text-lg font-bold text-[#111113]">Super Admin Portal</h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-zinc-600 mb-1">Admin Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#e11d1d]"
            />
          </div>
          <div>
            <label className="block font-semibold text-zinc-600 mb-1">Access Passkey</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#e11d1d]"
            />
          </div>
          {error && <p className="text-xs text-[#e11d1d] font-medium">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#111113] hover:bg-[#e11d1d] disabled:opacity-60 text-white font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{loading ? 'Authenticating...' : 'Enter Command Center'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginView;

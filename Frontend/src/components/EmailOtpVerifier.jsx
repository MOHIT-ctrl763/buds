import React, { useState, useEffect } from 'react';
import { CheckCircle2, Mail, Loader2 } from 'lucide-react';
import { api } from '../lib/api';

const EmailOtpVerifier = ({ email, verified, onVerifiedChange, purpose = '' }) => {
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    setOtpSent(false);
    setOtp('');
    setMsg('');
    setErr('');
  }, [email]);

  const handleSend = async () => {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErr('Enter a valid email first');
      return;
    }
    setSending(true);
    setErr('');
    setMsg('');
    try {
      const res = await api.sendOtp(email.trim(), purpose);
      setOtpSent(true);
      setMsg(res.message || 'OTP sent to your email');
    } catch (e) {
      setErr(e.message || 'Failed to send OTP');
    } finally {
      setSending(false);
    }
  };

  const handleVerify = async () => {
    if (otp.length !== 6) {
      setErr('Enter 6-digit OTP');
      return;
    }
    setVerifying(true);
    setErr('');
    try {
      await api.verifyOtp(email.trim(), otp);
      onVerifiedChange(true);
      setMsg('Email verified!');
    } catch (e) {
      setErr(e.message || 'Invalid OTP');
    } finally {
      setVerifying(false);
    }
  };

  if (verified) {
    return (
      <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600">
        <CheckCircle2 className="w-3.5 h-3.5" />
        <span>Email verified via OTP</span>
      </div>
    );
  }

  return (
    <div className="mt-2 space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleSend}
          disabled={sending}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111113] hover:bg-[#e11d1d] disabled:opacity-60 text-white text-[10.5px] font-bold uppercase tracking-wider cursor-pointer transition-colors"
        >
          {sending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Mail className="w-3 h-3" />}
          <span>{sending ? 'Sending...' : otpSent ? 'Resend OTP' : 'Send Email OTP'}</span>
        </button>

        {otpSent && (
          <>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="6-digit OTP"
              className="w-28 bg-white border border-zinc-300 rounded-lg px-2.5 py-1 text-xs font-mono tracking-widest focus:outline-none focus:border-[#e11d1d]"
            />
            <button
              type="button"
              onClick={handleVerify}
              disabled={verifying}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-[10.5px] font-bold uppercase tracking-wider cursor-pointer"
            >
              {verifying ? 'Checking...' : 'Verify OTP'}
            </button>
          </>
        )}
      </div>
      {msg && <p className="text-[11px] text-emerald-600 font-medium">{msg}</p>}
      {err && <p className="text-[11px] text-[#e11d1d] font-medium">{err}</p>}
    </div>
  );
};

export default EmailOtpVerifier;

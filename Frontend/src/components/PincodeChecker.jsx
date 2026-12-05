import React, { useState } from 'react';
import { MapPin, Truck, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../lib/api';

const PincodeChecker = () => {
  const [pincode, setPincode] = useState('');
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleCheck = async (e) => {
    e.preventDefault();
    if (!/^[1-9][0-9]{5}$/.test(pincode)) {
      setError('Enter a valid 6-digit Indian PIN code.');
      setResult(null);
      return;
    }
    setChecking(true);
    setError('');
    try {
      const res = await api.checkPincode(pincode);
      setResult(res.data);
    } catch (err) {
      setResult(null);
      setError(err.message || 'PIN code not serviceable');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="p-4 rounded-2xl bg-white border border-zinc-200 mb-8 text-xs">
      <div className="flex items-center justify-between mb-2.5">
        <span className="font-bold text-[#111113] uppercase tracking-wider flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-[#e11d1d]" />
          <span>Check Delivery & COD</span>
        </span>
        <span className="text-[10px] font-semibold text-emerald-600 uppercase">Free Shipping</span>
      </div>

      <form onSubmit={handleCheck} className="flex items-center gap-2">
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={pincode}
          onChange={(e) => {
            setPincode(e.target.value.replace(/\D/g, '').slice(0, 6));
            setError('');
          }}
          placeholder="Enter 6-digit PIN (e.g. 400001)"
          className="flex-1 bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2 text-xs font-mono text-[#111113] focus:outline-none focus:border-[#e11d1d]"
        />
        <button
          type="submit"
          disabled={checking}
          className="px-4 py-2 rounded-xl bg-[#111113] hover:bg-[#e11d1d] text-white text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-60"
        >
          {checking ? 'Checking...' : 'Check'}
        </button>
      </form>

      {error && (
        <p className="mt-2 text-[11px] text-[#e11d1d] flex items-center gap-1 font-medium">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}

      {result && (
        <div className="mt-2.5 pt-2.5 border-t border-zinc-100 space-y-1 text-[11px]">
          <p className="font-bold text-emerald-700 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>
              Delivery by {result.estimatedDateLabel} ({result.minDays}-{result.maxDays} days)
            </span>
          </p>
          <p className="text-zinc-500 flex items-center gap-1.5">
            <Truck className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <span>
              {result.courierSuggested} • {result.zone} •{' '}
              {result.codAvailable ? 'COD & Prepaid Available' : 'Prepaid Only (No COD)'}
            </span>
          </p>
        </div>
      )}
    </div>
  );
};

export default PincodeChecker;

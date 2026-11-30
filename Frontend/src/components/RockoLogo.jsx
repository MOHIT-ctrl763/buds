import React from 'react';

const RockoLogo = ({ className = '', variant = 'dark' }) => {
  const isLight = variant === 'light';
  const textColor = isLight ? 'text-white' : 'text-[#111113]';
  const subColor = isLight ? 'text-zinc-400' : 'text-zinc-500';
  const badgeBg = isLight
    ? 'bg-white text-[#111113]'
    : 'bg-[#111113] text-white';

  return (
    <div
      className={`inline-flex items-center gap-2.5 select-none group ${className}`}
      aria-label="Aud Audio"
    >
      {/* Custom Acoustic Soundwave Emblem */}
      <div
        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl ${badgeBg} flex items-center justify-center shadow-sm transition-transform duration-300 group-hover:scale-105 relative overflow-hidden`}
      >
        <svg
          className="w-4 h-4 sm:w-[18px] sm:h-[18px]"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="3" y="9" width="2.6" height="6" rx="1.3" fill="currentColor" opacity="0.65" />
          <rect x="7.5" y="5" width="2.6" height="14" rx="1.3" fill="#e11d1d" />
          <rect x="12" y="3" width="2.6" height="18" rx="1.3" fill="currentColor" />
          <rect x="16.5" y="7" width="2.6" height="10" rx="1.3" fill="#e11d1d" />
          <rect x="21" y="10" width="2" height="4" rx="1" fill="currentColor" opacity="0.65" />
        </svg>
      </div>

      {/* Wordmark */}
      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-[-0.04em] text-[22px] sm:text-[25px] leading-none ${textColor}`}
        >
          Aud<span className="text-[#e11d1d]">.</span>
        </span>
        <span
          className={`text-[7.5px] font-bold tracking-[0.3em] uppercase mt-0.5 ${subColor}`}
        >
          AUDIO
        </span>
      </div>
    </div>
  );
};

export default RockoLogo;

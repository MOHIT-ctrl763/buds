import React from 'react';

const RockoLogo = ({ className = 'h-7 w-auto', variant = 'dark' }) => {
  const textColor = variant === 'light' ? 'text-white' : 'text-[#111113]';
  return (
    <div
      className={`inline-flex items-center select-none group transition-transform duration-300 group-hover:scale-[1.03] ${className}`}
      aria-label="Aud"
    >
      <span
        className={`font-display font-black tracking-[-0.05em] text-2xl sm:text-[26px] leading-none ${textColor}`}
      >
        Aud<span className="text-[#e11d1d]">.</span>
      </span>
    </div>
  );
};

export default RockoLogo;

import React from 'react';

const RockoLogo = ({ className = '', variant = 'dark' }) => {
  const isLight = variant === 'light';
  const colorClass = isLight ? 'text-white' : 'text-[#111113]';

  return (
    <div
      className={`inline-flex items-center select-none group ${colorClass} ${className}`}
      aria-label="Aud"
    >
      <svg
        viewBox="0 0 226 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-8 sm:h-9 w-auto transition-transform duration-300 group-hover:scale-[1.03]"
      >
        {/* Left Symmetrical Soundwave Bars */}
        <rect x="4" y="25" width="4.5" height="6" rx="2.25" fill="currentColor" />
        <rect x="12" y="20" width="4.5" height="16" rx="2.25" fill="currentColor" />
        <rect x="20" y="13" width="4.5" height="30" rx="2.25" fill="currentColor" />
        <rect x="28" y="8" width="4.5" height="40" rx="2.25" fill="currentColor" />
        <rect x="36" y="16" width="4.5" height="24" rx="2.25" fill="currentColor" />

        {/* Geometric "A" with Curved Swoosh */}
        <path
          d="M49 46 L72 10 L95 46 H84 L72 24.5 L60 46 H49 Z"
          fill="currentColor"
        />
        <path
          d="M54 37.5 Q70 24.5 91 27 Q74 30 57.5 41.5 Z"
          fill="currentColor"
        />

        {/* Wide Rounded "u" */}
        <path
          d="M101 21 H110 V35 C110 38.8 113 40.3 118 40.3 C123 40.3 126 38.8 126 35 V21 H135 V36 C135 43 128 46.5 118 46.5 C108 46.5 101 43 101 36 V21 Z"
          fill="currentColor"
        />

        {/* Wide Rounded "d" */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M168 11 H177 V36 C177 43 170 46.5 160 46.5 C150 46.5 142 42 142 33.5 C142 25 150 20.5 160 20.5 C163.5 20.5 166 21.5 168 23 V11 Z M168 33.5 C168 28.5 164.5 26.3 159.5 26.3 C154.5 26.3 151 28.8 151 33.5 C151 38.2 154.5 40.7 159.5 40.7 C164.5 40.7 168 38.5 168 33.5 Z"
          fill="currentColor"
        />

        {/* Right Symmetrical Soundwave Bars */}
        <rect x="185" y="16" width="4.5" height="24" rx="2.25" fill="currentColor" />
        <rect x="193" y="8" width="4.5" height="40" rx="2.25" fill="currentColor" />
        <rect x="201" y="13" width="4.5" height="30" rx="2.25" fill="currentColor" />
        <rect x="209" y="20" width="4.5" height="16" rx="2.25" fill="currentColor" />
        <rect x="217" y="25" width="4.5" height="6" rx="2.25" fill="currentColor" />
      </svg>
    </div>
  );
};

export default RockoLogo;

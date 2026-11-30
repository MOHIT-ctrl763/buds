import React from 'react';
import audLogo from '../assets/images/aud-logo.png';

const AudLogo = ({ className = 'h-7 w-auto', variant = 'dark' }) => {
  return (
    <div className="inline-flex items-center group">
      <img
        src={audLogo}
        alt="Aud"
        className={`${className} object-contain select-none transition-transform duration-300 group-hover:scale-[1.03] ${
          variant === 'light'
            ? 'mix-blend-screen'
            : 'invert mix-blend-multiply'
        }`}
      />
    </div>
  );
};

export default AudLogo;

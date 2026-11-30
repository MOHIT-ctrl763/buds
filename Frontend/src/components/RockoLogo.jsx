import React from 'react';
import audLogo from '../assets/images/aud-logo.png';

const AudLogo = ({ className = 'h-8 w-24', variant = 'dark' }) => {
  return (
    <div className="inline-flex items-center justify-center overflow-hidden group">
      <img
        src={audLogo}
        alt="Aud"
        className={`${className} object-cover scale-[1.9] select-none transition-transform duration-300 group-hover:scale-[2.0] ${
          variant === 'light'
            ? 'mix-blend-screen'
            : 'invert mix-blend-multiply'
        }`}
      />
    </div>
  );
};

export default AudLogo;

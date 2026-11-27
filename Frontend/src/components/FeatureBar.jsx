import React from 'react';
import { BatteryCharging, Zap, ShieldCheck } from 'lucide-react';

const features = [
  {
    icon: (
      <svg className="w-5 h-5 text-[#e11d1d]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M4 10v4M8 6v12M12 3v18M16 8v8M20 11v2" />
      </svg>
    ),
    title: 'Hi-Fi Sound',
    desc: 'Crystal Clear Audio',
  },
  {
    icon: <BatteryCharging className="w-5 h-5 text-[#e11d1d]" />,
    title: '48H Playtime',
    desc: 'Music Non-Stop',
  },
  {
    icon: <Zap className="w-5 h-5 text-[#e11d1d]" />,
    title: 'Fast Charging',
    desc: '10 Min = 3H',
  },
  {
    icon: <ShieldCheck className="w-5 h-5 text-[#e11d1d]" />,
    title: '1 Year Warranty',
    desc: 'Buy Worry-Free',
  },
];

const FeatureBar = () => {
  return (
    <section className="relative border-y border-zinc-200 bg-white py-4 sm:py-7 z-20">
      <div className="max-w-[1240px] mx-auto px-3 sm:px-6">
        <div className="grid grid-cols-4 gap-1.5 sm:gap-4 lg:gap-0 items-start sm:items-center">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className={`flex flex-col sm:flex-row items-center text-center sm:text-left gap-1.5 sm:gap-3.5 px-1 sm:px-3 group transition-transform duration-300 hover:translate-y-[-2px] ${
                idx !== features.length - 1 ? 'lg:border-r lg:border-zinc-200' : ''
              }`}
            >
              {/* Icon Frame */}
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#f6f6f7] border border-zinc-200 flex items-center justify-center shrink-0">
                {feature.icon}
              </div>

              {/* Text */}
              <div>
                <h4 className="text-[10px] sm:text-[13px] font-bold text-[#111113] tracking-tight sm:tracking-wide leading-tight">
                  {feature.title}
                </h4>
                <p className="text-[9px] sm:text-[11.5px] text-zinc-500 leading-tight mt-0.5">
                  {feature.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeatureBar;

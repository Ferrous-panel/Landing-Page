import React from 'react';

interface FerrousLogoProps {
  size?: 'sm' | 'md' | 'lg';
  subtitle?: string;
}

export const FerrousLogo: React.FC<FerrousLogoProps> = ({ size = 'md', subtitle }) => {
  const iconClass = {
    sm: 'w-8 h-8',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
  }[size];

  return (
    <span className="inline-flex items-center gap-2.5 select-none min-w-0">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconClass} shrink-0`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="fp-gear-grad" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FB923C" />
            <stop offset="50%" stopColor="#EA580C" />
            <stop offset="100%" stopColor="#9A3412" />
          </linearGradient>
          <linearGradient id="fp-core-grad" x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
        </defs>
        <path
          d="M29 3h6l1.2 4.6a22.5 22.5 0 0 1 5.1 2.1l4.1-2.4 4.2 4.2-2.4 4.1a22.5 22.5 0 0 1 2.1 5.1L54 22v6l-4.6 1.2a22.5 22.5 0 0 1 0 5.6L54 36v6l-4.7 1.3a22.5 22.5 0 0 1-2.1 5.1l2.4 4.1-4.2 4.2-4.1-2.4a22.5 22.5 0 0 1-5.1 2.1L35 61h-6l-1.2-4.6a22.5 22.5 0 0 1-5.1-2.1l-4.1 2.4-4.2-4.2 2.4-4.1a22.5 22.5 0 0 1-2.1-5.1L10 42v-6l4.6-1.2a22.5 22.5 0 0 1 0 5.6L10 28v-6l4.7-1.3a22.5 22.5 0 0 1 2.1-5.1l-2.4-4.1 4.2-4.2 4.1 2.4a22.5 22.5 0 0 1 5.1-2.1L29 3Z"
          fill="url(#fp-gear-grad)"
        />
        <polygon
          points="32,11 49,21 49,43 32,53 15,43 15,21"
          fill="url(#fp-core-grad)"
          stroke="#F97316"
          strokeWidth="1.75"
        />
        <path d="M23 22h18v4.5H28v5h10v4.5H28V44h-5V22Z" fill="#F8FAFC" />
        <path d="M36 36h6v8h-6v-8Z" fill="#F97316" />
        <circle cx="41" cy="24.25" r="2.25" fill="#FB923C" />
      </svg>
      <span className="flex flex-col leading-none min-w-0">
        <span className="text-[15px] sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white font-display truncate">
          Ferrous<span className="text-orange-600 dark:text-orange-500">Ecosystem</span>
        </span>
        {subtitle && (
          <span className="hidden min-[380px]:block text-[10px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5 truncate">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
};

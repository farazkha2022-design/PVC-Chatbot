import React from 'react';

interface PrimeLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const PrimeLogo: React.FC<PrimeLogoProps> = ({ className = '', size = 'md' }) => {
  const heightClass = size === 'sm' ? 'h-9' : size === 'lg' ? 'h-16' : 'h-12';

  return (
    <div className={`flex flex-col items-center justify-center select-none ${className}`}>
      {/* Vascular Tree SVG Icon (Blue Arterial/Venous + Red Branch) */}
      <svg
        viewBox="0 0 200 120"
        className={`${heightClass} w-auto drop-shadow-xs`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Left Blue Vascular Branch */}
        <g stroke="#1E6091" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M 90 100 C 85 80, 80 60, 82 40 C 83 30, 88 20, 92 10" strokeWidth="5" />
          <path d="M 82 60 C 70 50, 60 45, 52 40" strokeWidth="4" />
          <path d="M 60 45 C 50 35, 45 30, 42 22" strokeWidth="3" />
          <path d="M 50 35 C 42 38, 38 42, 35 48" strokeWidth="2.5" />
          <path d="M 82 45 C 72 32, 65 25, 62 18" strokeWidth="3" />
          <path d="M 65 25 C 60 20, 58 12, 58 8" strokeWidth="2" />
          <path d="M 84 30 C 80 22, 78 15, 78 10" strokeWidth="2.5" />
          <path d="M 86 75 C 75 72, 68 75, 62 82" strokeWidth="3" />
          <path d="M 68 75 C 62 68, 58 65, 52 64" strokeWidth="2.5" />
        </g>

        {/* Right Red Vascular Branch */}
        <g stroke="#E13845" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M 110 100 C 115 80, 120 60, 118 40 C 117 30, 112 20, 108 10" strokeWidth="5" />
          <path d="M 118 60 C 130 50, 140 45, 148 40" strokeWidth="4" />
          <path d="M 140 45 C 150 35, 155 30, 158 22" strokeWidth="3" />
          <path d="M 150 35 C 158 38, 162 42, 165 48" strokeWidth="2.5" />
          <path d="M 118 45 C 128 32, 135 25, 138 18" strokeWidth="3" />
          <path d="M 135 25 C 140 20, 142 12, 142 8" strokeWidth="2" />
          <path d="M 116 30 C 120 22, 122 15, 122 10" strokeWidth="2.5" />
          <path d="M 114 75 C 125 72, 132 75, 138 82" strokeWidth="3" />
          <path d="M 132 75 C 138 68, 142 65, 148 64" strokeWidth="2.5" />
        </g>
      </svg>

      {/* Typography: PRIME VASCULAR CARE */}
      <div className="text-center mt-0.5">
        <span
          className="block font-serif font-bold text-gray-950 tracking-widest leading-none text-xl sm:text-2xl"
          style={{ fontFamily: "'Times New Roman', Georgia, serif" }}
        >
          PRIME
        </span>
        <span className="block text-[9px] sm:text-[10px] font-semibold text-gray-700 tracking-[0.25em] uppercase leading-tight -mt-0.5">
          VASCULAR CARE
        </span>
      </div>
    </div>
  );
};

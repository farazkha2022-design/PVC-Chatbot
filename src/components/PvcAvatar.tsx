import React from 'react';

interface PvcAvatarProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  showOnlineDot?: boolean;
}

export const PvcAvatar: React.FC<PvcAvatarProps> = ({
  size = 'sm',
  className = '',
  showOnlineDot = false,
}) => {
  const dimensionClasses = {
    xs: 'w-8 h-8',
    sm: 'w-10 h-10',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
  }[size];

  const dotClasses = {
    xs: 'w-2 h-2 -bottom-0.5 -right-0.5',
    sm: 'w-2.5 h-2.5 bottom-0 right-0',
    md: 'w-3 h-3 bottom-0 right-0 border-2',
    lg: 'w-3.5 h-3.5 bottom-0.5 right-0.5 border-2',
  }[size];

  return (
    <div className={`relative inline-block shrink-0 ${className}`}>
      <div
        className={`${dimensionClasses} rounded-full bg-white flex items-center justify-center p-0.5 border border-slate-200 shadow-xs ring-2 ring-[#E13845]/30 overflow-hidden select-none`}
        title="Prime Vascular Care"
      >
        {/* Full Prime Vascular Care Logo SVG (Tree + Name) */}
        <svg
          viewBox="0 0 200 210"
          className="w-full h-full object-contain p-0.5"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Left Blue Vascular Branch */}
          <g stroke="#1E6091" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 90 98 C 85 78, 80 58, 82 38 C 83 26, 88 16, 92 6" strokeWidth="6" />
            <path d="M 82 58 C 70 48, 60 43, 52 38" strokeWidth="4.5" />
            <path d="M 60 43 C 50 33, 45 28, 42 20" strokeWidth="3.5" />
            <path d="M 50 33 C 42 36, 38 40, 35 46" strokeWidth="3" />
            <path d="M 82 43 C 72 30, 65 23, 62 16" strokeWidth="3.5" />
            <path d="M 65 23 C 60 18, 58 10, 58 6" strokeWidth="2.5" />
            <path d="M 84 28 C 80 20, 78 13, 78 8" strokeWidth="3" />
            <path d="M 86 73 C 75 70, 68 73, 62 80" strokeWidth="3.5" />
            <path d="M 68 73 C 62 66, 58 63, 52 62" strokeWidth="3" />
          </g>

          {/* Right Red Vascular Branch */}
          <g stroke="#E13845" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 110 98 C 115 78, 120 58, 118 38 C 117 26, 112 16, 108 6" strokeWidth="6" />
            <path d="M 118 58 C 130 48, 140 43, 148 38" strokeWidth="4.5" />
            <path d="M 140 43 C 150 33, 155 28, 158 20" strokeWidth="3.5" />
            <path d="M 150 33 C 158 36, 162 40, 165 46" strokeWidth="3" />
            <path d="M 118 43 C 128 30, 135 23, 138 16" strokeWidth="3.5" />
            <path d="M 135 23 C 140 18, 142 10, 142 6" strokeWidth="2.5" />
            <path d="M 116 28 C 120 20, 122 13, 122 8" strokeWidth="3" />
            <path d="M 114 73 C 125 70, 132 73, 138 80" strokeWidth="3.5" />
            <path d="M 132 73 C 138 66, 142 63, 148 62" strokeWidth="3" />
          </g>

          {/* Typography: PRIME */}
          <text
            x="100"
            y="148"
            textAnchor="middle"
            fill="#0B132B"
            fontSize="44"
            fontWeight="bold"
            fontFamily="'Times New Roman', Georgia, serif"
            letterSpacing="3"
          >
            PRIME
          </text>

          {/* Typography: VASCULAR CARE */}
          <text
            x="100"
            y="178"
            textAnchor="middle"
            fill="#1E293B"
            fontSize="18"
            fontWeight="bold"
            fontFamily="system-ui, -apple-system, sans-serif"
            letterSpacing="5"
          >
            VASCULAR CARE
          </text>
        </svg>
      </div>

      {showOnlineDot && (
        <span
          className={`absolute ${dotClasses} bg-emerald-500 border-white rounded-full shadow-xs`}
        ></span>
      )}
    </div>
  );
};


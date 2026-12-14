import React from 'react';

interface ArtisanIllustrationProps {
  variant?: 'pour-over' | 'matcha' | 'cold-brew' | 'canele';
  title?: string;
}

export const ArtisanIllustration: React.FC<ArtisanIllustrationProps> = ({
  variant = 'pour-over',
  title,
}) => {
  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#F1F5F9] via-[#F8FAFC] to-[#E2E8F0] p-6"
      aria-label={title || 'Fah Coffee artisan item'}
    >
      <div className="pointer-events-none absolute inset-0 opacity-40">
        <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id={`grid-${variant}`} width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#CBD5E1" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#grid-${variant})`} />
        </svg>
      </div>

      {variant === 'pour-over' && (
        <svg
          viewBox="0 0 180 140"
          className="relative z-10 h-32 w-40 drop-shadow-sm"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <ellipse cx="90" cy="122" rx="46" ry="7" fill="#CBD5E1" fillOpacity="0.65" />
          {/* Dripper */}
          <path d="M56 26 L124 26 L102 62 L78 62 Z" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M68 26 L79 58" stroke="#93C5FD" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M84 26 L88 58" stroke="#93C5FD" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M100 26 L96 58" stroke="#93C5FD" strokeWidth="1.5" strokeLinecap="round" />
          {/* Drip Collar */}
          <rect x="68" y="62" width="44" height="6" rx="2" fill="#1E3A8A" />
          {/* Server Carafe */}
          <path
            d="M74 68 L106 68 L120 112 C121 116 118 120 113 120 L67 120 C62 120 59 116 60 112 Z"
            fill="#FFFFFF"
            fillOpacity="0.85"
            stroke="#0F172A"
            strokeWidth="2.2"
          />
          {/* Coffee Liquid */}
          <path
            d="M66 92 C78 88 102 96 114 92 L119 112 C120 116 117 119 112 119 L68 119 C63 119 60 116 61 112 Z"
            fill="#78350F"
            fillOpacity="0.88"
          />
          {/* Drop */}
          <circle cx="90" cy="78" r="2.6" fill="#78350F" />
          {/* Handle */}
          <path d="M111 76 C128 76 130 102 117 104" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
          {/* Steam */}
          <path d="M78 16 C75 11 81 8 78 3" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M92 18 C89 12 95 9 92 4" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M105 16 C102 11 108 8 105 3" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )}

      {variant === 'matcha' && (
        <svg
          viewBox="0 0 180 140"
          className="relative z-10 h-32 w-40 drop-shadow-sm"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <ellipse cx="90" cy="122" rx="48" ry="7" fill="#CBD5E1" fillOpacity="0.65" />
          {/* Chawan Bowl */}
          <path
            d="M46 66 L134 66 L126 110 C124 117 116 121 106 121 L74 121 C64 121 56 117 54 110 Z"
            fill="#FFFFFF"
            stroke="#0F172A"
            strokeWidth="2.2"
          />
          {/* Matcha Cream */}
          <path d="M51 74 C70 70 110 78 129 74 L126 96 L54 96 Z" fill="#4D7C0F" fillOpacity="0.22" />
          <ellipse cx="90" cy="66" rx="44" ry="7" fill="#65A30D" fillOpacity="0.85" stroke="#0F172A" strokeWidth="2" />
          {/* Chasen Whisk */}
          <rect x="115" y="18" width="12" height="20" rx="3" transform="rotate(18 115 18)" fill="#D97706" fillOpacity="0.35" stroke="#0F172A" strokeWidth="1.8" />
          <path d="M111 38 L100 62 M116 39 L107 64 M121 41 L115 64" stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="80" cy="66" r="2" fill="#ECFCCB" />
          <circle cx="95" cy="67" r="1.5" fill="#ECFCCB" />
        </svg>
      )}

      {variant === 'cold-brew' && (
        <svg
          viewBox="0 0 180 140"
          className="relative z-10 h-32 w-40 drop-shadow-sm"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <ellipse cx="90" cy="124" rx="34" ry="6" fill="#CBD5E1" fillOpacity="0.7" />
          {/* Bottle Cap */}
          <rect x="80" y="16" width="20" height="10" rx="2" fill="#1E3A8A" />
          {/* Bottle Body */}
          <path
            d="M82 26 L98 26 L101 44 C108 50 114 58 114 68 L114 116 C114 120 110 123 105 123 L75 123 C70 123 66 120 66 116 L66 68 C66 58 72 50 79 44 Z"
            fill="#451A03"
            fillOpacity="0.92"
            stroke="#0F172A"
            strokeWidth="2.2"
          />
          {/* Label */}
          <rect x="70" y="66" width="40" height="40" rx="2" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
          <line x1="76" y1="76" x2="104" y2="76" stroke="#1E3A8A" strokeWidth="2.2" />
          <line x1="76" y1="84" x2="98" y2="84" stroke="#64748B" strokeWidth="1.5" />
          <line x1="76" y1="91" x2="94" y2="91" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="76" y1="98" x2="102" y2="98" stroke="#1E3A8A" strokeWidth="1.2" />
        </svg>
      )}

      {variant === 'canele' && (
        <svg
          viewBox="0 0 180 140"
          className="relative z-10 h-32 w-40 drop-shadow-sm"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <ellipse cx="90" cy="120" rx="54" ry="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          {/* Fluted Canelé 1 */}
          <path
            d="M66 48 C66 42 74 40 84 40 C94 40 102 42 102 48 L108 112 C108 115 97 117 84 117 C71 117 60 115 60 112 Z"
            fill="#78350F"
            stroke="#0F172A"
            strokeWidth="2"
          />
          <path d="M74 42 L71 115 M84 40 L84 117 M94 42 L97 115" stroke="#451A03" strokeWidth="1.6" />
          <ellipse cx="84" cy="45" rx="14" ry="4" fill="#92400E" stroke="#451A03" strokeWidth="1.2" />
          {/* Fluted Canelé 2 (Smaller front right) */}
          <path
            d="M102 68 C102 63 108 61 116 61 C124 61 130 63 130 68 L134 114 C134 117 126 118 116 118 C106 118 98 117 98 114 Z"
            fill="#92400E"
            stroke="#0F172A"
            strokeWidth="2"
          />
          <path d="M110 62 L108 117 M116 61 L116 118 M122 62 L124 117" stroke="#451A03" strokeWidth="1.5" />
        </svg>
      )}
    </div>
  );
};

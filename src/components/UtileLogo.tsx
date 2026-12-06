import React from 'react';

interface UtileLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
  showSubtext?: boolean;
}

/**
 * Official UEI Diamond Emblem inspired directly by https://www.utile.co.th/images/logo/large-1695282915644.png
 */
export const UtileLogo: React.FC<UtileLogoProps> = ({
  variant = 'light',
  compact = false,
  showSubtext = true,
}) => {
  const isDarkBg = variant === 'dark';
  const strokeColor = isDarkBg ? '#FFFFFF' : '#08257B';
  const fillColor = isDarkBg ? '#FFFFFF' : '#08257B';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`relative flex items-center justify-center rounded-xl shrink-0 ${
          isDarkBg
            ? 'bg-white/10 border border-white/20 p-1.5'
            : 'bg-[#08257B]/5 border border-[#08257B]/15 p-1.5'
        }`}
      >
        <svg
          width={compact ? 34 : 42}
          height={compact ? 24 : 30}
          viewBox="0 0 120 78"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="UEI Utile Engineering Logo"
        >
          {/* Outer Diamond */}
          <polygon
            points="60,4 115,39 60,74 5,39"
            stroke={strokeColor}
            strokeWidth="3.5"
            fill="none"
          />
          {/* Stylized UEI geometric monogram inside diamond */}
          {/* U (left) */}
          <path
            d="M17 39 L37 26 L37 34 L27 40 L37 46 L37 21 L44 17 L44 61 L17 44 Z"
            fill={fillColor}
            opacity="0.95"
          />
          {/* E (center) */}
          <path
            d="M49 15 L71 15 L71 23 L57 23 L57 35 L69 35 L69 43 L57 43 L57 55 L71 55 L71 63 L49 63 Z"
            fill={fillColor}
          />
          {/* I (right) */}
          <path
            d="M76 17 L84 22 L84 35 L103 39 L84 43 L84 56 L76 61 Z"
            fill={fillColor}
            opacity="0.95"
          />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight min-w-0">
          <div className="flex items-center gap-1.5">
            <span
              className={`font-display font-bold tracking-tight text-base sm:text-lg ${
                isDarkBg ? 'text-white' : 'text-[#08257B]'
              }`}
            >
              UTILE
            </span>
            <span
              className={`text-[10px] font-semibold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                isDarkBg
                  ? 'bg-[#0071AE] text-white'
                  : 'bg-[#08257B] text-white'
              }`}
            >
              Service Center
            </span>
          </div>
          {showSubtext && (
            <p
              className={`text-[11px] truncate ${
                isDarkBg ? 'text-blue-200/85' : 'text-[#474747]'
              }`}
            >
              Internal Service Operations • UEI
            </p>
          )}
        </div>
      )}
    </div>
  );
};

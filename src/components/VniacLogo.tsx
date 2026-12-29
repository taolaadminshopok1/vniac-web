import React from 'react';

interface VniacLogoProps {
  className?: string;
  compact?: boolean;
  light?: boolean;
}

/**
 * Custom inline SVG logo: minimalist sharp Shield-V emblem on the left
 * paired with bold VNIAC wordmark and a Crimson (#DC2626) accent bar under A.
 */
export const VniacLogo: React.FC<VniacLogoProps> = ({
  className = '',
  compact = false,
  light = true,
}) => {
  const fg = light ? '#F5F0E6' : '#09090B';
  const shieldFill = light ? '#09090B' : '#FAF8F4';
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={compact ? 24 : 28}
        height={compact ? 24 : 28}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer sharp faceted shield */}
        <path
          d="M4 5.5L16 2.5L28 5.5V15.5C28 22.8 22.8 27.6 16 30C9.2 27.6 4 22.8 4 15.5V5.5Z"
          stroke={fg}
          strokeWidth="2.1"
          fill={shieldFill}
        />
        {/* Inner stepped V chevron */}
        <path
          d="M9.5 10.5L16 23.2L22.5 10.5"
          stroke={fg}
          strokeWidth="2.6"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        {/* Crimson core notch */}
        <rect x="14.2" y="8.2" width="3.6" height="3.6" fill="#DC2626" />
      </svg>

      {!compact && (
        <svg
          width="88"
          height="22"
          viewBox="0 0 88 22"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="VNIAC"
        >
          {/* V */}
          <path d="M1 3H4.8L8.8 14.5L12.8 3H16.6L10.6 18.5H7L1 3Z" fill={fg} />
          {/* N */}
          <path d="M19.5 3H23.1L30.2 13.1V3H33.7V18.5H30.3L23 8.1V18.5H19.5V3Z" fill={fg} />
          {/* I */}
          <path d="M38.2 3H41.9V18.5H38.2V3Z" fill={fg} />
          {/* A */}
          <path
            d="M52.8 3H56.6L62.8 18.5H58.9L57.7 15.2H51.6L50.4 18.5H46.6L52.8 3ZM56.6 12.1L54.7 6.8L52.7 12.1H56.6Z"
            fill={fg}
          />
          {/* Crimson accent bar directly under letter A */}
          <rect x="46.6" y="19.6" width="16.2" height="2.4" fill="#DC2626" />
          {/* C */}
          <path
            d="M73.5 18.8C68.6 18.8 65.4 15.5 65.4 10.75C65.4 6 68.6 2.7 73.5 2.7C76.8 2.7 79.3 4.2 80.5 6.8L77.2 8.2C76.5 6.6 75.2 5.8 73.5 5.8C70.6 5.8 69.1 7.8 69.1 10.75C69.1 13.7 70.6 15.7 73.5 15.7C75.3 15.7 76.6 14.9 77.3 13.2L80.6 14.6C79.4 17.3 76.8 18.8 73.5 18.8Z"
            fill={fg}
          />
        </svg>
      )}
    </span>
  );
};

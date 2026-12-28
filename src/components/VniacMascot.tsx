import React from 'react';

interface VniacMascotProps {
  size?: number;
  className?: string;
  onClick?: () => void;
  title?: string;
}

/**
 * Custom inline SVG pixel-art VNIAC Shield-Golem mini mascot.
 * Zero default emojis — sharp blocky Minecraft silhouette with crimson core jewel & tiny arms.
 */
export const VniacMascot: React.FC<VniacMascotProps> = ({
  size = 54,
  className = '',
  onClick,
  title = 'VNIAC Shield-Golem',
}) => {
  const content = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ imageRendering: 'pixelated' }}
      className={className}
      role="img"
      aria-label={title}
    >
      {/* Top obsidian antenna crest */}
      <rect x="7" y="0" width="2" height="2" fill="#DC2626" />
      <rect x="6" y="1" width="4" height="1" fill="#F5F0E6" />
      {/* Helmet outer obsidian block */}
      <rect x="2" y="2" width="12" height="9" fill="#0A0A0C" />
      <rect x="3" y="3" width="10" height="7" fill="#2A2D38" />
      {/* Warm cream faceplate */}
      <rect x="4" y="4" width="8" height="5" fill="#F5F0E6" />
      {/* Tiny determined eyebrow */}
      <rect x="4" y="4" width="8" height="1" fill="#52525B" />
      {/* Glowing crimson eyes */}
      <rect x="5" y="5" width="2" height="2" fill="#DC2626" />
      <rect x="9" y="5" width="2" height="2" fill="#DC2626" />
      <rect x="5" y="5" width="1" height="1" fill="#FFF5E6" />
      <rect x="9" y="5" width="1" height="1" fill="#FFF5E6" />
      {/* Shield nose / mouth rivet */}
      <rect x="7" y="6" width="2" height="3" fill="#3F4452" />
      {/* Golem chest shield body */}
      <rect x="3" y="11" width="10" height="4" fill="#0A0A0C" />
      <rect x="4" y="11" width="8" height="3" fill="#3F4452" />
      <rect x="7" y="12" width="2" height="2" fill="#DC2626" />
      {/* Stubby peeking arms */}
      <rect x="1" y="11" width="2" height="4" fill="#525666" />
      <rect x="13" y="11" width="2" height="4" fill="#525666" />
      {/* Emerald corner rivets */}
      <rect x="3" y="3" width="1" height="1" fill="#10B981" />
      <rect x="12" y="3" width="1" height="1" fill="#10B981" />
      {/* Feet */}
      <rect x="4" y="15" width="3" height="1" fill="#0A0A0C" />
      <rect x="9" y="15" width="3" height="1" fill="#0A0A0C" />
    </svg>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="inline-flex focus:outline-none hover:-translate-y-0.5 active:translate-y-0 transition-transform"
        aria-label={title}
      >
        {content}
      </button>
    );
  }
  return content;
};

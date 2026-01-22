import React from 'react';

interface SpectralPrismLogoProps {
  size?: number;
  className?: string;
  animated?: boolean;
}

// Simple prism triangle - clean, minimal design with cyan color
export const SpectralPrismLogo: React.FC<SpectralPrismLogoProps> = ({
  size = 32,
  className = '',
  animated = false,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Simple prism triangle - cyan only */}
      <path
        d="M50 15L85 85H15L50 15Z"
        stroke="#22D3EE"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animated ? 'animate-pulse' : ''}
      />
      {/* Subtle inner glow */}
      <path
        d="M50 25L75 78H25L50 25Z"
        fill="#22D3EE"
        opacity="0.1"
      />
    </svg>
  );
};

// Compact version for sidebar header
export const SpectralPrismLogoCompact: React.FC<SpectralPrismLogoProps> = ({
  size = 24,
  className = '',
  animated = false,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Simple prism triangle - cyan only */}
      <path
        d="M16 4L28 28H4L16 4Z"
        stroke="#22D3EE"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animated ? 'animate-pulse' : ''}
      />
      {/* Subtle fill */}
      <path
        d="M16 8L24 25H8L16 8Z"
        fill="#22D3EE"
        opacity="0.1"
      />
    </svg>
  );
};

export default SpectralPrismLogo;

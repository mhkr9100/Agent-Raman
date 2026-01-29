import React from 'react';

interface SpectralPrismLogoProps {
  size?: number;
  className?: string;
  animated?: boolean;
}

// Updated Logo using the new assets
export const SpectralPrismLogo: React.FC<SpectralPrismLogoProps> = ({
  size = 32,
  className = '',
  animated = false,
}) => {
  return (
    <div className={`relative flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg className={`w-full h-full ${animated ? 'animate-pulse' : ''}`} viewBox="0 0 24 24" fill="none">
        <path d="M12 2L22 12L12 22L2 12L12 2Z" stroke="#22D3EE" strokeWidth="1.5" fill="#22D3EE" fillOpacity="0.1" />
        <path d="M12 6L18 12L12 18L6 12L12 6Z" stroke="#94A3B8" strokeWidth="1" fill="#94A3B8" fillOpacity="0.2" />
        <circle cx="12" cy="12" r="1.5" fill="#22D3EE" />
      </svg>
    </div>
  );
};

// Compact version for sidebar header
export const SpectralPrismLogoCompact: React.FC<SpectralPrismLogoProps> = ({
  size = 24,
  className = '',
  animated = false,
}) => {
  return (
    <div className={`relative flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg className={`w-full h-full ${animated ? 'animate-pulse' : ''}`} viewBox="0 0 24 24" fill="none">
        <path d="M12 2L22 12L12 22L2 12L12 2Z" stroke="#22D3EE" strokeWidth="2" />
        <path d="M12 8L16 12L12 16L8 12L12 8Z" fill="#94A3B8" fillOpacity="0.4" />
      </svg>
    </div>
  );
};

export default SpectralPrismLogo;

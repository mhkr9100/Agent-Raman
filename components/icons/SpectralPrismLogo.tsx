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
      <img
        src="/logo_new.png"
        alt="Scatter AI"
        className={`w-full h-full object-contain ${animated ? 'animate-pulse' : ''}`}
      />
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
      <img
        src="/logo_new.png"
        alt="Scatter AI"
        className={`w-full h-full object-contain ${animated ? 'animate-pulse' : ''}`}
      />
    </div>
  );
};

export default SpectralPrismLogo;

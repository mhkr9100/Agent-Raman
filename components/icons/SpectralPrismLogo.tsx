import React from 'react';

interface SpectralPrismLogoProps {
  size?: number;
  className?: string;
  animated?: boolean;
}

export const SpectralPrismLogo: React.FC<SpectralPrismLogoProps> = ({
  size = 32,
  className = '',
  animated = false,
}) => {
  const spectralColors = ['#22D3EE', '#60A5FA', '#818CF8', '#A78BFA', '#D946EF'];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Gradient for prism edge */}
        <linearGradient id="prism_edge" x1="50" y1="15" x2="50" y2="85" gradientUnits="userSpaceOnUse">
          <stop stopColor="#E2E8F0" stopOpacity="0.8" />
          <stop offset="1" stopColor="#94A3B8" stopOpacity="0.3" />
        </linearGradient>

        {/* Subtle glass fill */}
        <linearGradient id="prism_glass" x1="50" y1="15" x2="50" y2="85" gradientUnits="userSpaceOnUse">
          <stop stopColor="white" stopOpacity="0.1" />
          <stop offset="1" stopColor="white" stopOpacity="0.05" />
        </linearGradient>

        {/* Spectral gradient for animated version */}
        <linearGradient id="spectral_stroke" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="50%" stopColor="#818CF8" />
          <stop offset="100%" stopColor="#D946EF" />
        </linearGradient>
      </defs>

      {/* Prism triangle */}
      <path
        d="M50 15L85 85H15L50 15Z"
        stroke={animated ? "url(#spectral_stroke)" : "url(#prism_edge)"}
        strokeWidth="2"
        fill="url(#prism_glass)"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* White beam entering from left */}
      <path
        d="M0 45 L38 58"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
        className={animated ? 'animate-pulse' : ''}
      />

      {/* Impact point */}
      <circle cx="38" cy="58" r="2" fill="white" />

      {/* Spectral rays exiting right */}
      {spectralColors.map((color, i) => {
        const yOffset = 40 + (i * 10); // 40, 50, 60, 70, 80
        return (
          <path
            key={i}
            d={`M62 58 L100 ${yOffset}`}
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
            className={animated ? 'animate-pulse' : ''}
            style={animated ? { animationDelay: `${i * 100}ms` } : undefined}
          />
        );
      })}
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
      <defs>
        <linearGradient id="prism_compact" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="50%" stopColor="#818CF8" />
          <stop offset="100%" stopColor="#D946EF" />
        </linearGradient>
      </defs>

      {/* Prism triangle */}
      <path
        d="M16 4L28 28H4L16 4Z"
        stroke="url(#prism_compact)"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Input beam */}
      <path
        d="M1 16H10"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Output rays */}
      <path d="M22 14L31 8" stroke="#22D3EE" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M22 16H31" stroke="#818CF8" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M22 18L31 24" stroke="#D946EF" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
};

export default SpectralPrismLogo;

import React from 'react';

interface LoadingSpinnerProps {
  width?: number;
  height?: number;
  className?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  width = 60,
  height = 30,
  className = ""
}) => {
  return (
    <div className={`flex items-center justify-center ${className}`} aria-label="Loading">
      <svg width={width} height={height} viewBox="0 0 60 30" fill="none" xmlns="http://www.w3.org/2000/svg">
        <style>
          {`
            /* Input Beam: Shoots in, hits center, fades out */
            @keyframes beam-in {
              0% { stroke-dashoffset: 20; opacity: 0; }
              20% { opacity: 1; }
              50% { stroke-dashoffset: 0; opacity: 1; }
              51% { opacity: 0; }
              100% { stroke-dashoffset: 0; opacity: 0; }
            }

            /* Output Rays: Wait for impact, then shoot out */
            @keyframes scatter {
              0% { stroke-dashoffset: 30; opacity: 0; }
              45% { stroke-dashoffset: 30; opacity: 0; } /* Wait for input beam */
              50% { opacity: 1; }
              100% { stroke-dashoffset: 0; opacity: 0; }
            }

            .beam {
              stroke-dasharray: 20;
              stroke-dashoffset: 20;
              animation: beam-in 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
            }

            .ray {
              stroke-dasharray: 30;
              stroke-dashoffset: 30;
              animation: scatter 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
            }
          `}
        </style>

        {/* The Prism Glass (Triangle) */}
        <path
          d="M30 5 L40 25 H20 L30 5Z"
          stroke="#22D3EE"
          fill="rgba(34,211,238,0.05)"
          strokeWidth="1"
          opacity="0.6"
        />

        {/* Input Beam (White) */}
        <line x1="0" y1="18" x2="26" y2="18" stroke="white" strokeWidth="2" className="beam" />

        {/* Refraction Point Glint */}
        <circle cx="28" cy="18" r="1.5" fill="#22D3EE" className="ray" style={{ animationDelay: '0s', opacity: 0 }} />

        {/* Scattered Output Rays (Cyan with varying opacity) */}

        {/* Top Ray */}
        <line x1="32" y1="16" x2="55" y2="8" stroke="#22D3EE" strokeWidth="1.5" className="ray" />

        {/* Middle Ray */}
        <line x1="32" y1="18" x2="55" y2="18" stroke="#22D3EE" strokeWidth="1.5" className="ray" opacity="0.7" />

        {/* Bottom Ray */}
        <line x1="32" y1="20" x2="55" y2="28" stroke="#22D3EE" strokeWidth="1.5" className="ray" opacity="0.4" />
      </svg>
    </div>
  );
};

export default LoadingSpinner;

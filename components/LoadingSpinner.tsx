import React from 'react';

interface LoadingSpinnerProps {
    width?: number;
    height?: number;
    className?: string;
    theme?: 'light' | 'dark';
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ width = 60, height = 40, className = "", theme = 'light' }) => {
  const color = theme === 'dark' ? 'white' : 'black';
  
  // Normalized coordinates for a 100x100 viewbox (even though container is width/height)
  // Prism: (50, 15), (15, 75), (85, 75)
  const beamY = 52;
  const entryX = 28.5;
  const exitX = 71.5;

  return (
    <div className={`flex items-center justify-center ${className}`} aria-label="Processing">
      <svg width={width} height={height} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <style>
          {`
            @keyframes beam-travel {
              0% { stroke-dashoffset: 40; opacity: 0; }
              20% { opacity: 1; }
              50% { stroke-dashoffset: 0; opacity: 1; }
              100% { stroke-dashoffset: 0; opacity: 1; }
            }
            @keyframes scatter-fan {
              0% { stroke-dashoffset: 50; opacity: 0; }
              50% { stroke-dashoffset: 50; opacity: 0; }
              75% { opacity: 1; }
              100% { stroke-dashoffset: 0; opacity: 1; }
            }
            @keyframes prism-pulse {
              0% { opacity: 0.2; }
              50% { opacity: 1; stroke-width: 6; }
              100% { opacity: 0.2; }
            }
            .beam-path {
              stroke-dasharray: 40;
              stroke-dashoffset: 40;
              animation: beam-travel 2s infinite ease-in-out;
            }
            .scatter-path {
              stroke-dasharray: 50;
              stroke-dashoffset: 50;
              animation: scatter-fan 2s infinite ease-out;
            }
            .prism-body {
              animation: prism-pulse 2s infinite ease-in-out;
            }
          `}
        </style>
        
        {/* Prism Triangle */}
        <path 
            d="M50 15 L85 75 L15 75 Z" 
            stroke={color} 
            strokeWidth="5" 
            strokeLinejoin="round" 
            className="prism-body"
            opacity="0.2"
        />
        
        {/* Incoming Beam */}
        <line x1="2" y1={beamY} x2={entryX} y2={beamY} stroke={color} strokeWidth="4" strokeLinecap="round" className="beam-path" />
        
        {/* Scattered Rays */}
        <line x1={exitX} y1={beamY} x2="95" y2="28" stroke={color} strokeWidth="3" strokeLinecap="round" className="scatter-path" />
        <line x1={exitX} y1={beamY} x2="98" y2={beamY} stroke={color} strokeWidth="3" strokeLinecap="round" className="scatter-path" />
        <line x1={exitX} y1={beamY} x2="95" y2="76" stroke={color} strokeWidth="3" strokeLinecap="round" className="scatter-path" />
      </svg>
    </div>
  );
};
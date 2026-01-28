import React from 'react';

// Spectrum Icon: 2x2 blocks
export const SpectrumIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="4" width="7" height="7" rx="1.5" fill="currentColor" fillOpacity="0.9" />
        <rect x="13" y="4" width="7" height="7" rx="1.5" fill="currentColor" fillOpacity="0.5" />
        <rect x="4" y="13" width="7" height="7" rx="1.5" fill="currentColor" fillOpacity="0.5" />
        <rect x="13" y="13" width="7" height="7" rx="1.5" fill="currentColor" fillOpacity="0.2" />
    </svg>
);

// Agent Icon: Sleek Rhombus
export const RhombusIcon: React.FC<{ className?: string; color?: string }> = ({ className = "w-5 h-5", color = "currentColor" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 3L21 12L12 21L3 12L12 3Z" fill={color} stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
);

// Group Icon: Circular Rhombuses Touching (Audi-inspired but circular)
export const GroupRhombusIcon: React.FC<{ className?: string; color?: string }> = ({ className = "w-6 h-6", color = "currentColor" }) => (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Rhombus 1 - Top */}
        <path d="M24 8L30 14L24 20L18 14L24 8Z" fill={color} fillOpacity="0.9" />
        {/* Rhombus 2 - Right */}
        <path d="M40 24L34 30L28 24L34 18L40 24Z" fill={color} fillOpacity="0.7" />
        {/* Rhombus 3 - Bottom */}
        <path d="M24 40L18 34L24 28L30 34L24 40Z" fill={color} fillOpacity="0.5" />
        {/* Rhombus 4 - Left */}
        <path d="M8 24L14 18L20 24L14 30L8 24Z" fill={color} fillOpacity="0.3" />
        {/* Touching points connection or just visual clustering */}
        <circle cx="24" cy="24" r="4" fill={color} fillOpacity="0.2" />
    </svg>
);

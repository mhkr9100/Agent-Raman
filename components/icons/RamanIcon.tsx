
import React from 'react';

export const RamanIcon: React.FC<{ size?: number; className?: string }> = ({ size = 24, className = "" }) => (
    <svg 
        width={size} 
        height={size} 
        viewBox="0 0 100 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className={className}
    >
        {/* Prism Triangle */}
        <path 
            d="M50 15L85 85H15L50 15Z" 
            stroke="url(#prism_edge)" 
            strokeWidth="2" 
            fill="url(#prism_glass)"
        />
        
        {/* Incoming Beam (White) */}
        <path 
            d="M0 45 L38 58" 
            stroke="white" 
            strokeWidth="3" 
            strokeLinecap="round"
            style={{ filter: 'drop-shadow(0 0 2px white)' }}
        />

        {/* Refraction Point Glint */}
        <circle cx="38" cy="58" r="2" fill="white" />

        {/* Outgoing Scattered Beams */}
        <path d="M62 58 L100 40" stroke="#22D3EE" strokeWidth="2" strokeOpacity="0.9" /> {/* Cyan */}
        <path d="M62 58 L100 50" stroke="#38BDF8" strokeWidth="2" strokeOpacity="0.9" /> {/* Light Blue */}
        <path d="M62 58 L100 60" stroke="#818CF8" strokeWidth="2" strokeOpacity="0.9" /> {/* Indigo */}
        <path d="M62 58 L100 70" stroke="#A855F7" strokeWidth="2" strokeOpacity="0.9" /> {/* Purple */}
        <path d="M62 58 L100 80" stroke="#D946EF" strokeWidth="2" strokeOpacity="0.9" /> {/* Fuchsia */}

        <defs>
            <linearGradient id="prism_edge" x1="50" y1="15" x2="50" y2="85" gradientUnits="userSpaceOnUse">
                <stop stopColor="#E2E8F0" stopOpacity="0.8"/>
                <stop offset="1" stopColor="#94A3B8" stopOpacity="0.3"/>
            </linearGradient>
            <linearGradient id="prism_glass" x1="50" y1="15" x2="50" y2="85" gradientUnits="userSpaceOnUse">
                <stop stopColor="white" stopOpacity="0.1"/>
                <stop offset="1" stopColor="white" stopOpacity="0.05"/>
            </linearGradient>
        </defs>
    </svg>
);

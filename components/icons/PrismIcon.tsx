
import React from 'react';

export const PrismIcon: React.FC<{ size?: number; className?: string }> = ({ size = 24, className = "" }) => (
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
            stroke="currentColor"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
        {/* Light ray entering */}
        <path d="M5 50H25" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        {/* Light rays emanating */}
        <path d="M65 40L90 25" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M70 50H95" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M65 60L90 75" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
);

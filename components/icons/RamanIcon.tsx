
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
        {/* Simple Prism Triangle - Cyan only */}
        <path
            d="M50 15L85 85H15L50 15Z"
            stroke="#22D3EE"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
        />

        {/* Subtle inner fill */}
        <path
            d="M50 25L75 78H25L50 25Z"
            fill="#22D3EE"
            opacity="0.1"
        />
    </svg>
);

import React from 'react';

export const ScatterIcon: React.FC<{ size?: number; className?: string; theme?: 'light' | 'dark' }> = ({ size = 24, className = "", theme = 'light' }) => {
    const color = theme === 'dark' ? 'white' : 'black';
    
    // Triangle Vertices: Top(50, 15), BottomLeft(15, 75), BottomRight(85, 75)
    // Beam Y-axis level for entry/exit
    const beamY = 52;
    // Intersection points calculated to match the triangle edges perfectly
    const entryX = 28.5; 
    const exitX = 71.5;

    return (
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
                d="M50 15 L85 75 L15 75 Z" 
                stroke={color} 
                strokeWidth="5" 
                strokeLinejoin="round"
                fill="none"
            />
            
            {/* Incoming Beam - Ends exactly at the edge */}
            <path 
                d={`M2 ${beamY} L${entryX} ${beamY}`} 
                stroke={color} 
                strokeWidth="4" 
                strokeLinecap="round"
            />

            {/* Scattered Beams - Arranged for better balance, all start exactly at the right edge */}
            {/* Top ray */}
            <path d={`M${exitX} ${beamY} L96 28`} stroke={color} strokeWidth="3.5" strokeLinecap="round" />
            {/* Middle ray */}
            <path d={`M${exitX} ${beamY} L98 ${beamY}`} stroke={color} strokeWidth="3.5" strokeLinecap="round" />
            {/* Bottom ray */}
            <path d={`M${exitX} ${beamY} L96 76`} stroke={color} strokeWidth="3.5" strokeLinecap="round" />
        </svg>
    );
};
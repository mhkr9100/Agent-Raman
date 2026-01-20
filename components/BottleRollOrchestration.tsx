import React from 'react';
import { Agent } from '../types';
import { THEME } from '../constants/theme';

interface BottleRollOrchestrationProps {
  agents: Agent[];
  activeAgentId?: string | null;
  isProcessing?: boolean;
  size?: number;
}

export const BottleRollOrchestration: React.FC<BottleRollOrchestrationProps> = ({
  agents,
  activeAgentId,
  isProcessing = false,
  size = 280,
}) => {
  const centerSize = size * 0.2; // Central prism size
  const orbitRadius = size * 0.35; // Distance from center to agents
  const agentSize = 48; // Individual agent circle size

  const getAgentPosition = (index: number, total: number) => {
    const angle = (index * 2 * Math.PI) / total - Math.PI / 2; // Start from top
    const x = Math.cos(angle) * orbitRadius;
    const y = Math.sin(angle) * orbitRadius;
    return { x, y, angle };
  };

  const getSpectralColor = (index: number) => {
    return THEME.spectralColors[index % THEME.spectralColors.length];
  };

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      {/* Rotating spectral orbit ring - visible when processing */}
      {isProcessing && (
        <svg
          className="absolute inset-0 animate-[spin_4s_linear_infinite]"
          viewBox="0 0 100 100"
          style={{ width: size, height: size }}
        >
          <defs>
            <linearGradient id="spectral_orbit" gradientUnits="userSpaceOnUse" x1="0" y1="50" x2="100" y2="50">
              <stop offset="0%" stopColor="#22D3EE" />
              <stop offset="33%" stopColor="#818CF8" />
              <stop offset="66%" stopColor="#D946EF" />
              <stop offset="100%" stopColor="#22D3EE" />
            </linearGradient>
          </defs>
          <circle
            cx="50"
            cy="50"
            r="35"
            fill="none"
            stroke="url(#spectral_orbit)"
            strokeWidth="0.5"
            strokeDasharray="8 4"
            opacity="0.6"
          />
        </svg>
      )}

      {/* Subtle static orbit ring */}
      <div
        className="absolute rounded-full border border-white/5"
        style={{
          width: orbitRadius * 2 + agentSize,
          height: orbitRadius * 2 + agentSize,
        }}
      />

      {/* Spectral beams from center to active agent */}
      {isProcessing && activeAgentId && (
        <svg
          className="absolute inset-0 pointer-events-none"
          style={{ width: size, height: size }}
        >
          <defs>
            <linearGradient id="beam_gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.8" />
              <stop offset="50%" stopColor="#818CF8" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#D946EF" stopOpacity="0.4" />
            </linearGradient>
          </defs>
          {agents.map((agent, index) => {
            if (agent.id !== activeAgentId) return null;
            const pos = getAgentPosition(index, agents.length);
            return (
              <line
                key={`beam-${agent.id}`}
                x1={size / 2}
                y1={size / 2}
                x2={size / 2 + pos.x}
                y2={size / 2 + pos.y}
                stroke="url(#beam_gradient)"
                strokeWidth="2"
                className="animate-pulse"
              />
            );
          })}
        </svg>
      )}

      {/* Central prism - rotated 45° diamond */}
      <div
        className={`absolute flex items-center justify-center bg-[#0a0a0a] border border-white/20 transform rotate-45 transition-all duration-300 ${
          isProcessing ? 'shadow-[0_0_30px_rgba(34,211,238,0.4)] border-cyan-400/50' : ''
        }`}
        style={{
          width: centerSize,
          height: centerSize,
          borderRadius: centerSize * 0.15,
        }}
      >
        {/* Inner prism icon */}
        <svg
          width={centerSize * 0.5}
          height={centerSize * 0.5}
          viewBox="0 0 24 24"
          fill="none"
          className="-rotate-45"
        >
          <defs>
            <linearGradient id="prism_center" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#22D3EE" />
              <stop offset="50%" stopColor="#818CF8" />
              <stop offset="100%" stopColor="#D946EF" />
            </linearGradient>
          </defs>
          <path
            d="M12 2L22 20H2L12 2Z"
            stroke="url(#prism_center)"
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Agent circles arranged in orbit */}
      {agents.map((agent, index) => {
        const pos = getAgentPosition(index, agents.length);
        const isActive = agent.id === activeAgentId;
        const color = getSpectralColor(index);

        return (
          <div
            key={agent.id}
            className={`absolute flex items-center justify-center rounded-full transition-all duration-300 ${
              isActive
                ? 'scale-125 border-2 border-white shadow-[0_0_20px_rgba(34,211,238,0.5)] z-10'
                : 'border border-white/10 hover:border-white/20'
            }`}
            style={{
              width: agentSize,
              height: agentSize,
              left: size / 2 + pos.x - agentSize / 2,
              top: size / 2 + pos.y - agentSize / 2,
              backgroundColor: isActive ? '#111111' : '#0a0a0a',
              boxShadow: isActive ? `0 0 20px ${color}40` : undefined,
            }}
          >
            <span className="text-xl">{agent.icon}</span>

            {/* Active indicator ring */}
            {isActive && isProcessing && (
              <div
                className="absolute inset-0 rounded-full animate-ping opacity-30"
                style={{ backgroundColor: color }}
              />
            )}

            {/* Agent name tooltip on hover */}
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              <span
                className="text-[10px] font-mono whitespace-nowrap px-1.5 py-0.5 rounded bg-black/80 border border-white/10"
                style={{ color }}
              >
                {agent.name}
              </span>
            </div>
          </div>
        );
      })}

      {/* Processing status text */}
      {isProcessing && activeAgentId && (
        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-center">
          <span className="text-xs text-gray-400 font-mono">
            {agents.find(a => a.id === activeAgentId)?.name || 'Processing'}...
          </span>
        </div>
      )}
    </div>
  );
};

export default BottleRollOrchestration;

/**
 * PrismProfileCard - Orchestra v3.5 Prism Core Display
 *
 * Glassmorphic card showing Prism's current state:
 * - Version (STABLE_3.5)
 * - Router State (Query/Solution/Task)
 * - Refraction State
 * - Active Domains
 */

import React from 'react';
import { PrismState, RouterState } from '../types';

interface PrismProfileCardProps {
  prismState: PrismState;
  isExpanded?: boolean;
  onClick?: () => void;
}

const ROUTER_STATE_CONFIG: Record<RouterState, { label: string; color: string; bg: string; description: string }> = {
  query: {
    label: 'QUERY',
    color: '#22D3EE',
    bg: 'rgba(34, 211, 238, 0.1)',
    description: 'Information Mode'
  },
  solution: {
    label: 'SOLUTION',
    color: '#FACC15',
    bg: 'rgba(250, 204, 21, 0.1)',
    description: 'Research Mode'
  },
  task: {
    label: 'TASK',
    color: '#EF4444',
    bg: 'rgba(239, 68, 68, 0.1)',
    description: 'Action Mode'
  }
};

export const PrismProfileCard: React.FC<PrismProfileCardProps> = ({
  prismState,
  isExpanded = false,
  onClick
}) => {
  const stateConfig = ROUTER_STATE_CONFIG[prismState.routerState];
  const activeCount = prismState.activeAgents.length;
  const pendingCount = prismState.pendingProposals.filter(p => p.status === 'pending').length;

  // Get unique active domains
  const activeDomains = [...new Set(
    prismState.refractionWeights
      .filter(w => w.inTaskSector)
      .flatMap(w => w.domains)
  )];

  return (
    <div
      onClick={onClick}
      className={`
        relative overflow-hidden rounded-xl cursor-pointer
        bg-gradient-to-br from-white/[0.08] to-white/[0.02]
        backdrop-blur-xl border border-white/10
        transition-all duration-300
        ${isExpanded ? 'p-4' : 'p-3'}
        hover:border-cyan-400/30 hover:shadow-[0_0_30px_rgba(34,211,238,0.1)]
      `}
    >
      {/* Spectral gradient overlay */}
      <div className="absolute inset-0 opacity-30 pointer-events-none">
        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-conic from-cyan-400 via-indigo-500 to-fuchsia-500 blur-3xl opacity-20" />
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {/* Prism Icon */}
            <div className="w-8 h-8 flex items-center justify-center">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 20L12 4L20 20H4Z"
                  stroke="url(#prismGradient)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M7 17L12 8L17 17H7Z"
                  fill="url(#prismGradientFill)"
                  opacity="0.3"
                />
                <defs>
                  <linearGradient id="prismGradient" x1="4" y1="20" x2="20" y2="4">
                    <stop stopColor="#22D3EE" />
                    <stop offset="0.5" stopColor="#818CF8" />
                    <stop offset="1" stopColor="#D946EF" />
                  </linearGradient>
                  <linearGradient id="prismGradientFill" x1="7" y1="17" x2="17" y2="8">
                    <stop stopColor="#22D3EE" />
                    <stop offset="1" stopColor="#818CF8" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            <div>
              <h3 className="text-white text-sm font-semibold">Prism Core</h3>
              <p className="text-gray-500 text-[10px] font-mono">
                {prismState.version}
              </p>
            </div>
          </div>

          {/* Router State Badge */}
          <div
            className="px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5"
            style={{ backgroundColor: stateConfig.bg, color: stateConfig.color }}
          >
            <div
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: stateConfig.color }}
            />
            {stateConfig.label}
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-2 mb-3">
          <div className="bg-black/30 rounded-lg p-2 text-center">
            <p className="text-cyan-400 text-lg font-bold">{activeCount}</p>
            <p className="text-gray-500 text-[9px] uppercase tracking-wider">Active</p>
          </div>
          <div className="bg-black/30 rounded-lg p-2 text-center">
            <p
              className="text-lg font-bold"
              style={{ color: pendingCount > 0 ? '#EF4444' : '#6B7280' }}
            >
              {pendingCount}
            </p>
            <p className="text-gray-500 text-[9px] uppercase tracking-wider">Pending</p>
          </div>
          <div className="bg-black/30 rounded-lg p-2 text-center">
            <p className="text-indigo-400 text-lg font-bold">{activeDomains.length}</p>
            <p className="text-gray-500 text-[9px] uppercase tracking-wider">Domains</p>
          </div>
        </div>

        {/* Refraction State */}
        {isExpanded && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-gray-500 text-[10px] uppercase tracking-wider">
                Refraction State
              </span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            {/* Active Domains */}
            <div className="flex flex-wrap gap-1">
              {activeDomains.length > 0 ? (
                activeDomains.map(domain => (
                  <span
                    key={domain}
                    className="px-2 py-0.5 bg-cyan-400/10 text-cyan-400 text-[10px] rounded-full capitalize"
                  >
                    {domain}
                  </span>
                ))
              ) : (
                <span className="text-gray-600 text-xs">No active domains</span>
              )}
            </div>

            {/* Last Refraction */}
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-gray-500">Last Refraction</span>
              <span className="text-gray-400 font-mono">
                {new Date(prismState.lastRefraction).toLocaleTimeString()}
              </span>
            </div>
          </div>
        )}

        {/* Pending Tasks Alert */}
        {pendingCount > 0 && (
          <div className="mt-2 p-2 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            <span className="text-red-400 text-xs">
              {pendingCount} task{pendingCount !== 1 ? 's' : ''} awaiting approval
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Compact inline version for the chat header
 */
export const PrismStateBadge: React.FC<{
  routerState: RouterState;
  activeCount: number;
}> = ({ routerState, activeCount }) => {
  const config = ROUTER_STATE_CONFIG[routerState];

  return (
    <div className="flex items-center gap-2">
      <div
        className="flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-medium"
        style={{ backgroundColor: config.bg, color: config.color }}
      >
        <div
          className="w-1.5 h-1.5 rounded-full"
          style={{ backgroundColor: config.color }}
        />
        {config.label}
      </div>
      <span className="text-gray-500 text-xs">
        {activeCount} agent{activeCount !== 1 ? 's' : ''} active
      </span>
    </div>
  );
};

export default PrismProfileCard;

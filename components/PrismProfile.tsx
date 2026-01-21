// components/PrismProfile.tsx
// Prism Profile Panel - Shows Prism's identity, abilities, and available powers

import React, { useState } from 'react';
import {
  PRISM_IDENTITY,
  PRISM_CAPABILITIES,
  getAvailableTools,
  getToolsRequiringSetup,
  getComingSoonTools,
  PrismTool,
} from '../prism/capabilities';

interface PrismProfileProps {
  onClose: () => void;
  isOpen: boolean;
}

const PrismProfile: React.FC<PrismProfileProps> = ({ onClose, isOpen }) => {
  const [activeTab, setActiveTab] = useState<'abilities' | 'tools' | 'coming_soon'>('abilities');

  const availableTools = getAvailableTools();
  const setupTools = getToolsRequiringSetup();
  const comingSoonTools = getComingSoonTools();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-[#050505] border border-white/10 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
        {/* Header with Prism Identity */}
        <div className="relative overflow-hidden">
          {/* Spectral gradient background */}
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 via-indigo-500/20 to-fuchsia-500/20" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(34,211,238,0.3),transparent_50%)]" />

          <div className="relative p-6">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <CloseIcon />
            </button>

            <div className="flex items-center gap-4">
              {/* Prism Logo */}
              <div className="relative">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-400 via-indigo-500 to-fuchsia-500 p-[2px]">
                  <div className="w-full h-full rounded-2xl bg-[#0a0a0a] flex items-center justify-center">
                    <PrismLogo className="w-12 h-12" />
                  </div>
                </div>
                {/* Glow effect */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-cyan-400/30 via-indigo-500/30 to-fuchsia-500/30 blur-xl -z-10" />
              </div>

              <div>
                <h2 className="text-2xl font-bold text-white">{PRISM_IDENTITY.name}</h2>
                <p className="text-cyan-400 font-medium">{PRISM_IDENTITY.title}</p>
                <p className="text-white/60 text-sm mt-1">Powered by {PRISM_IDENTITY.poweredBy}</p>
              </div>
            </div>

            <p className="text-white/70 mt-4 text-sm leading-relaxed">
              {PRISM_IDENTITY.description}
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-white/10 px-6">
          <TabButton
            active={activeTab === 'abilities'}
            onClick={() => setActiveTab('abilities')}
            count={PRISM_IDENTITY.abilities.length}
          >
            Core Abilities
          </TabButton>
          <TabButton
            active={activeTab === 'tools'}
            onClick={() => setActiveTab('tools')}
            count={availableTools.length}
            badge="active"
          >
            Available Powers
          </TabButton>
          <TabButton
            active={activeTab === 'coming_soon'}
            onClick={() => setActiveTab('coming_soon')}
            count={comingSoonTools.length + setupTools.length}
          >
            Coming Soon
          </TabButton>
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto max-h-[50vh]">
          {activeTab === 'abilities' && (
            <div className="space-y-3">
              {PRISM_IDENTITY.abilities.map((ability, index) => (
                <AbilityCard key={index} ability={ability} />
              ))}
            </div>
          )}

          {activeTab === 'tools' && (
            <div className="space-y-4">
              <p className="text-white/50 text-sm mb-4">
                These powers can be injected into agents during creation. Prism automatically selects the right tools based on your requirements.
              </p>
              <div className="grid gap-3">
                {availableTools.map(tool => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            </div>
          )}

          {activeTab === 'coming_soon' && (
            <div className="space-y-4">
              {setupTools.length > 0 && (
                <>
                  <h3 className="text-white/80 text-sm font-medium flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-yellow-400" />
                    Requires Setup
                  </h3>
                  <div className="grid gap-3 mb-6">
                    {setupTools.map(tool => (
                      <ToolCard key={tool.id} tool={tool} showSetup />
                    ))}
                  </div>
                </>
              )}

              <h3 className="text-white/80 text-sm font-medium flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-400" />
                Coming Soon
              </h3>
              <div className="grid gap-3">
                {comingSoonTools.map(tool => (
                  <ToolCard key={tool.id} tool={tool} comingSoon />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Stats */}
        <div className="border-t border-white/10 p-4 bg-[#0a0a0a]/50">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-6">
              <Stat label="Active Tools" value={availableTools.length} color="cyan" />
              <Stat label="Max Tools/Agent" value={PRISM_CAPABILITIES.maxToolsPerAgent} color="indigo" />
              <Stat label="Max Team Size" value={PRISM_CAPABILITIES.maxAgentsPerTeam} color="fuchsia" />
            </div>
            <div className="text-white/40 text-xs">
              v3.0 Fabricator Edition
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Sub-components

const TabButton: React.FC<{
  active: boolean;
  onClick: () => void;
  count: number;
  badge?: 'active' | 'new';
  children: React.ReactNode;
}> = ({ active, onClick, count, badge, children }) => (
  <button
    onClick={onClick}
    className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
      active
        ? 'border-cyan-400 text-cyan-400'
        : 'border-transparent text-white/50 hover:text-white/70'
    }`}
  >
    {children}
    <span className={`px-1.5 py-0.5 text-xs rounded-full ${
      active ? 'bg-cyan-400/20 text-cyan-400' : 'bg-white/10 text-white/50'
    }`}>
      {count}
    </span>
    {badge === 'active' && (
      <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
    )}
  </button>
);

const AbilityCard: React.FC<{ ability: { name: string; description: string; icon: string } }> = ({ ability }) => (
  <div className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-400/20 to-indigo-500/20 flex items-center justify-center text-xl">
      {ability.icon}
    </div>
    <div>
      <h4 className="text-white font-medium text-sm">{ability.name}</h4>
      <p className="text-white/50 text-xs mt-0.5">{ability.description}</p>
    </div>
  </div>
);

const ToolCard: React.FC<{
  tool: PrismTool;
  showSetup?: boolean;
  comingSoon?: boolean;
}> = ({ tool, showSetup, comingSoon }) => (
  <div className={`flex items-start gap-3 p-3 rounded-xl border transition-colors ${
    comingSoon
      ? 'bg-white/[0.02] border-white/5 opacity-60'
      : showSetup
      ? 'bg-yellow-500/5 border-yellow-500/20'
      : 'bg-white/5 border-white/5 hover:border-cyan-400/30'
  }`}>
    <div
      className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
      style={{ backgroundColor: `${tool.color}20` }}
    >
      {tool.icon}
    </div>
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2">
        <h4 className="text-white font-medium text-sm">{tool.name}</h4>
        {tool.provider && (
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-white/50">
            {tool.provider}
          </span>
        )}
        {comingSoon && (
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-400">
            Soon
          </span>
        )}
      </div>
      <p className="text-white/50 text-xs mt-0.5 line-clamp-2">{tool.description}</p>
      {showSetup && tool.setupUrl && (
        <a
          href={tool.setupUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-yellow-400 text-xs mt-1 inline-flex items-center gap-1 hover:underline"
        >
          Setup Guide <ExternalLinkIcon />
        </a>
      )}
    </div>
    {!comingSoon && !showSetup && (
      <div className="w-2 h-2 rounded-full bg-green-400 mt-2" title="Active" />
    )}
  </div>
);

const Stat: React.FC<{ label: string; value: number; color: 'cyan' | 'indigo' | 'fuchsia' }> = ({
  label,
  value,
  color,
}) => {
  const colorMap = {
    cyan: 'text-cyan-400',
    indigo: 'text-indigo-400',
    fuchsia: 'text-fuchsia-400',
  };

  return (
    <div className="flex items-center gap-2">
      <span className="text-white/40">{label}</span>
      <span className={`font-semibold ${colorMap[color]}`}>{value}</span>
    </div>
  );
};

// Icons

const CloseIcon = () => (
  <svg className="w-5 h-5 text-white/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const ExternalLinkIcon = () => (
  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
  </svg>
);

const PrismLogo: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 100 100" fill="none">
    {/* Triangle outline with gradient */}
    <defs>
      <linearGradient id="prism-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#22D3EE" />
        <stop offset="50%" stopColor="#818CF8" />
        <stop offset="100%" stopColor="#D946EF" />
      </linearGradient>
    </defs>
    <path
      d="M50 10 L90 80 L10 80 Z"
      stroke="url(#prism-gradient)"
      strokeWidth="3"
      fill="none"
    />
    {/* Inner glow */}
    <path
      d="M50 25 L75 70 L25 70 Z"
      fill="url(#prism-gradient)"
      opacity="0.1"
    />
    {/* Light beam entering */}
    <line x1="5" y1="45" x2="35" y2="45" stroke="#FFFFFF" strokeWidth="2" opacity="0.8" />
    {/* Spectral rays exiting */}
    <line x1="65" y1="60" x2="95" y2="35" stroke="#22D3EE" strokeWidth="1.5" opacity="0.9" />
    <line x1="65" y1="60" x2="95" y2="50" stroke="#818CF8" strokeWidth="1.5" opacity="0.9" />
    <line x1="65" y1="60" x2="95" y2="65" stroke="#D946EF" strokeWidth="1.5" opacity="0.9" />
  </svg>
);

export default PrismProfile;

/**
 * AgentResumeCard - Orchestra v3.5 Spectrum Resume Stack
 *
 * High-contrast card for RTRI-compliant agents featuring:
 * - Mission Strategy tagline
 * - Capability icons
 * - Commit Deployment button
 */

import React from 'react';
import { Agent, AgentResume } from '../types';
import { getModelDisplayName } from '../constants';

interface AgentResumeCardProps {
  agent: Agent;
  resume?: AgentResume;
  isDeployed?: boolean;
  onDeploy?: (agent: Agent) => void;
  onViewProfile?: (agent: Agent) => void;
}

// Extract RTRI data from agent's system instruction
const extractRTRI = (agent: Agent): Partial<AgentResume> => {
  const systemInstruction = agent.config.systemInstruction || '';

  // Extract mission strategy from role description
  let missionStrategy = agent.jobDescription || '';
  if (systemInstruction.includes('## ROLE')) {
    const roleMatch = systemInstruction.match(/## ROLE[^#]*?(?=##|$)/s);
    if (roleMatch) {
      missionStrategy = roleMatch[0].replace('## ROLE (R)', '').trim().split('\n')[0];
    }
  }

  // Extract DOs and DONTs
  const dos: string[] = [];
  const donts: string[] = [];
  const dosMatch = systemInstruction.match(/\*\*DOs\*\*:([\s\S]*?)(?=\*\*DONTs\*\*|$)/);
  const dontsMatch = systemInstruction.match(/\*\*DONTs\*\*:([\s\S]*?)(?=##|$)/);

  if (dosMatch) {
    dosMatch[1].split('\n').forEach(line => {
      const item = line.replace(/^[-*]\s*/, '').trim();
      if (item) dos.push(item);
    });
  }

  if (dontsMatch) {
    dontsMatch[1].split('\n').forEach(line => {
      const item = line.replace(/^[-*]\s*/, '').trim();
      if (item) donts.push(item);
    });
  }

  return {
    role: agent.role,
    missionStrategy,
    dos: dos.slice(0, 3),
    donts: donts.slice(0, 3),
    deploymentReady: true
  };
};

// Capability icons based on agent tools and role
const getCapabilityIcons = (agent: Agent): { icon: string; label: string; color: string }[] => {
  const capabilities: { icon: string; label: string; color: string }[] = [];

  // From tools
  agent.tools?.forEach(tool => {
    if (tool.enabled) {
      switch (tool.type) {
        case 'web_search':
          capabilities.push({ icon: '🔍', label: 'Search', color: '#22D3EE' });
          break;
        case 'image_generation':
          capabilities.push({ icon: '🎨', label: 'Image Gen', color: '#D946EF' });
          break;
        case 'code_execution':
          capabilities.push({ icon: '💻', label: 'Code', color: '#F97316' });
          break;
        case 'vision':
          capabilities.push({ icon: '👁️', label: 'Vision', color: '#8B5CF6' });
          break;
      }
    }
  });

  // From role
  if (agent.role.toLowerCase().includes('research')) {
    capabilities.push({ icon: '📊', label: 'Analysis', color: '#10B981' });
  }
  if (agent.role.toLowerCase().includes('content') || agent.role.toLowerCase().includes('copy')) {
    capabilities.push({ icon: '✍️', label: 'Writing', color: '#818CF8' });
  }
  if (agent.role.toLowerCase().includes('design') || agent.role.toLowerCase().includes('visual')) {
    capabilities.push({ icon: '🎨', label: 'Design', color: '#EC4899' });
  }
  if (agent.role.toLowerCase().includes('orchestrat')) {
    capabilities.push({ icon: '🔺', label: 'Orchestrate', color: '#22D3EE' });
  }

  return capabilities.slice(0, 4);
};

export const AgentResumeCard: React.FC<AgentResumeCardProps> = ({
  agent,
  resume: providedResume,
  isDeployed = false,
  onDeploy,
  onViewProfile
}) => {
  const resume = providedResume || extractRTRI(agent);
  const capabilities = getCapabilityIcons(agent);
  const modelName = getModelDisplayName(agent.model);

  return (
    <div className="group relative bg-[#0a0a0a] border border-white/10 rounded-xl overflow-hidden hover:border-cyan-400/30 transition-all duration-300">
      {/* Spectral accent line */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 opacity-50 group-hover:opacity-100 transition-opacity" />

      {/* Header */}
      <div className="p-4 border-b border-white/5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            {/* Agent Icon */}
            <div className="w-12 h-12 bg-gradient-to-br from-cyan-400/20 to-indigo-500/20 rounded-xl flex items-center justify-center text-2xl">
              {agent.icon}
            </div>

            <div>
              <h3 className="text-white font-semibold">{agent.name}</h3>
              <p className="text-cyan-400 text-xs font-medium">{agent.role}</p>
            </div>
          </div>

          {/* Status Badge */}
          {isDeployed ? (
            <div className="px-2 py-1 bg-green-500/20 border border-green-500/30 rounded-full flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 bg-green-400 rounded-full" />
              <span className="text-green-400 text-[10px] font-medium uppercase">Active</span>
            </div>
          ) : (
            <div className="px-2 py-1 bg-gray-500/20 border border-gray-500/30 rounded-full">
              <span className="text-gray-400 text-[10px] font-medium uppercase">Ready</span>
            </div>
          )}
        </div>
      </div>

      {/* Mission Strategy */}
      <div className="px-4 py-3 bg-white/[0.02]">
        <p className="text-gray-300 text-sm leading-relaxed line-clamp-2">
          "{resume.missionStrategy}"
        </p>
      </div>

      {/* Capabilities */}
      <div className="px-4 py-3 border-t border-white/5">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-gray-500 text-[10px] uppercase tracking-wider">Capabilities</span>
          <div className="flex-1 h-px bg-white/5" />
        </div>
        <div className="flex flex-wrap gap-2">
          {capabilities.map((cap, idx) => (
            <div
              key={idx}
              className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs"
              style={{ backgroundColor: `${cap.color}15`, color: cap.color }}
            >
              <span>{cap.icon}</span>
              <span>{cap.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Model Info */}
      <div className="px-4 py-2 border-t border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-gray-500 text-xs">Model:</span>
          <span className="text-gray-400 text-xs font-mono">{modelName}</span>
        </div>
        {agent.isSystem && (
          <span className="text-gray-600 text-[10px]">System Agent</span>
        )}
      </div>

      {/* Actions */}
      <div className="p-3 border-t border-white/5 flex items-center justify-between">
        <button
          onClick={() => onViewProfile?.(agent)}
          className="text-gray-400 hover:text-white text-xs transition-colors"
        >
          View Profile
        </button>
        <button
          onClick={() => onDeploy?.(agent)}
          disabled={isDeployed}
          className={`px-4 py-2 rounded-lg text-xs font-medium transition-all flex items-center gap-2 ${
            isDeployed
              ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
              : 'bg-gradient-to-r from-cyan-400 to-indigo-500 text-white hover:opacity-90'
          }`}
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="none">
            <path d="M10 2V18M10 2L16 8M10 2L4 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" transform="rotate(180 10 10)" />
          </svg>
          {isDeployed ? 'Deployed' : 'Commit Deployment'}
        </button>
      </div>
    </div>
  );
};

/**
 * Compact version for lists
 */
export const AgentResumeRow: React.FC<{
  agent: Agent;
  isActive?: boolean;
  onClick?: () => void;
}> = ({ agent, isActive, onClick }) => {
  const capabilities = getCapabilityIcons(agent);

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all ${
        isActive
          ? 'bg-cyan-400/10 border border-cyan-400/30'
          : 'hover:bg-white/5 border border-transparent'
      }`}
    >
      <div className="w-10 h-10 bg-gradient-to-br from-cyan-400/20 to-indigo-500/20 rounded-lg flex items-center justify-center text-xl">
        {agent.icon}
      </div>

      <div className="flex-1 min-w-0 text-left">
        <p className="text-white text-sm font-medium truncate">{agent.name}</p>
        <p className="text-gray-500 text-xs truncate">{agent.role}</p>
      </div>

      <div className="flex items-center gap-1">
        {capabilities.slice(0, 2).map((cap, idx) => (
          <span key={idx} className="text-sm" title={cap.label}>
            {cap.icon}
          </span>
        ))}
      </div>
    </button>
  );
};

export default AgentResumeCard;

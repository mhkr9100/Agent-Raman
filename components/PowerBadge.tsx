// components/PowerBadge.tsx
// Power Badge Component - Visual indicators for agent tools/powers

import React from 'react';
import { AgentTool, ToolType } from '../types';
import { CAPABILITY_REGISTRY, PrismTool } from '../prism/capabilities';

interface PowerBadgeProps {
  tool: AgentTool;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

/**
 * Get tool details from capability registry
 */
const getToolDetails = (toolId: string): PrismTool | undefined => {
  return CAPABILITY_REGISTRY[toolId];
};

/**
 * Get default icon and color for a tool type
 */
const getToolDefaults = (type: ToolType): { icon: string; color: string } => {
  const defaults: Record<ToolType, { icon: string; color: string }> = {
    web_search: { icon: '🔍', color: '#DE5833' },
    url_fetch: { icon: '🌐', color: '#3B82F6' },
    code_execution: { icon: '⚡', color: '#F7DF1E' },
    vision: { icon: '👁️', color: '#06B6D4' },
    calculator: { icon: '🧮', color: '#10B981' },
    json_parser: { icon: '📊', color: '#8B5CF6' },
    weather: { icon: '🌤️', color: '#0EA5E9' },
    news: { icon: '📰', color: '#EF4444' },
    image_generation: { icon: '🎨', color: '#EC4899' },
    file_read: { icon: '📄', color: '#F59E0B' },
    api_call: { icon: '🔗', color: '#6366F1' },
  };
  return defaults[type] || { icon: '⚙️', color: '#6B7280' };
};

/**
 * Single Power Badge
 */
export const PowerBadge: React.FC<PowerBadgeProps> = ({
  tool,
  size = 'sm',
  showLabel = false,
  className = '',
}) => {
  const registryTool = getToolDetails(tool.id);
  const defaults = getToolDefaults(tool.type);

  const icon = tool.icon || registryTool?.icon || defaults.icon;
  const color = tool.color || registryTool?.color || defaults.color;
  const name = tool.name || registryTool?.name || tool.type;

  const sizeClasses = {
    sm: 'w-5 h-5 text-xs',
    md: 'w-7 h-7 text-sm',
    lg: 'w-9 h-9 text-base',
  };

  return (
    <div
      className={`inline-flex items-center gap-1.5 ${className}`}
      title={`${name}${tool.enabled ? '' : ' (disabled)'}`}
    >
      <div
        className={`${sizeClasses[size]} rounded-md flex items-center justify-center transition-transform hover:scale-110`}
        style={{
          backgroundColor: `${color}20`,
          opacity: tool.enabled ? 1 : 0.5,
        }}
      >
        {icon}
      </div>
      {showLabel && (
        <span className="text-white/70 text-xs">{name}</span>
      )}
    </div>
  );
};

/**
 * Power Badges Group - Shows multiple badges in a row
 */
interface PowerBadgesProps {
  tools: AgentTool[];
  maxVisible?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const PowerBadges: React.FC<PowerBadgesProps> = ({
  tools,
  maxVisible = 4,
  size = 'sm',
  className = '',
}) => {
  if (!tools || tools.length === 0) return null;

  const visibleTools = tools.slice(0, maxVisible);
  const hiddenCount = tools.length - maxVisible;

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {visibleTools.map(tool => (
        <PowerBadge key={tool.id} tool={tool} size={size} />
      ))}
      {hiddenCount > 0 && (
        <div
          className={`${
            size === 'sm' ? 'w-5 h-5 text-[10px]' :
            size === 'md' ? 'w-7 h-7 text-xs' :
            'w-9 h-9 text-sm'
          } rounded-md bg-white/10 flex items-center justify-center text-white/50`}
          title={`${hiddenCount} more tool${hiddenCount > 1 ? 's' : ''}`}
        >
          +{hiddenCount}
        </div>
      )}
    </div>
  );
};

/**
 * Power Badge with Tooltip - Shows full details on hover
 */
interface PowerBadgeWithTooltipProps extends PowerBadgeProps {
  showTooltip?: boolean;
}

export const PowerBadgeWithTooltip: React.FC<PowerBadgeWithTooltipProps> = ({
  tool,
  size = 'md',
  showTooltip = true,
  className = '',
}) => {
  const registryTool = getToolDetails(tool.id);
  const defaults = getToolDefaults(tool.type);

  const icon = tool.icon || registryTool?.icon || defaults.icon;
  const color = tool.color || registryTool?.color || defaults.color;
  const name = tool.name || registryTool?.name || tool.type;
  const description = registryTool?.description || `${tool.type} capability`;

  const sizeClasses = {
    sm: 'w-6 h-6 text-sm',
    md: 'w-8 h-8 text-base',
    lg: 'w-10 h-10 text-lg',
  };

  return (
    <div className={`relative group ${className}`}>
      <div
        className={`${sizeClasses[size]} rounded-lg flex items-center justify-center cursor-pointer transition-all hover:scale-110`}
        style={{
          backgroundColor: `${color}20`,
          border: `1px solid ${color}40`,
          opacity: tool.enabled ? 1 : 0.5,
        }}
      >
        {icon}
      </div>

      {/* Tooltip */}
      {showTooltip && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
          <div className="bg-[#1a1a1a] border border-white/10 rounded-lg p-2 shadow-xl min-w-[180px]">
            <div className="flex items-center gap-2 mb-1">
              <span>{icon}</span>
              <span className="text-white text-sm font-medium">{name}</span>
              {!tool.enabled && (
                <span className="text-yellow-400 text-[10px]">OFF</span>
              )}
            </div>
            <p className="text-white/50 text-xs">{description}</p>
          </div>
          {/* Tooltip arrow */}
          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1">
            <div className="w-2 h-2 bg-[#1a1a1a] border-r border-b border-white/10 rotate-45" />
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Tool Type Icon Component - Just the icon for a tool type
 */
export const ToolTypeIcon: React.FC<{
  type: ToolType;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ type, size = 'sm', className = '' }) => {
  const { icon, color } = getToolDefaults(type);

  const sizeClasses = {
    sm: 'w-4 h-4 text-xs',
    md: 'w-6 h-6 text-sm',
    lg: 'w-8 h-8 text-base',
  };

  return (
    <div
      className={`${sizeClasses[size]} rounded flex items-center justify-center ${className}`}
      style={{ backgroundColor: `${color}15` }}
    >
      {icon}
    </div>
  );
};

/**
 * All Tools Display - Shows all tools with labels (for detail views)
 */
interface AllToolsDisplayProps {
  tools: AgentTool[];
  className?: string;
}

export const AllToolsDisplay: React.FC<AllToolsDisplayProps> = ({
  tools,
  className = '',
}) => {
  if (!tools || tools.length === 0) {
    return (
      <div className={`text-white/40 text-sm ${className}`}>
        No tools assigned
      </div>
    );
  }

  return (
    <div className={`space-y-2 ${className}`}>
      {tools.map(tool => {
        const registryTool = getToolDetails(tool.id);
        const defaults = getToolDefaults(tool.type);
        const icon = tool.icon || registryTool?.icon || defaults.icon;
        const color = tool.color || registryTool?.color || defaults.color;
        const name = tool.name || registryTool?.name || tool.type;
        const description = registryTool?.description;

        return (
          <div
            key={tool.id}
            className="flex items-center gap-3 p-2 rounded-lg bg-white/5 border border-white/5"
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-lg"
              style={{ backgroundColor: `${color}20` }}
            >
              {icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-white text-sm font-medium">{name}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded ${
                    tool.enabled
                      ? 'bg-green-500/20 text-green-400'
                      : 'bg-white/10 text-white/40'
                  }`}
                >
                  {tool.enabled ? 'Active' : 'Disabled'}
                </span>
              </div>
              {description && (
                <p className="text-white/40 text-xs truncate">{description}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default PowerBadge;

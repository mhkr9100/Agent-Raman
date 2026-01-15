// Raman AI Design System - Consistent Theme
// A professional AI workspace theme with unique branding

export const THEME = {
  // Core background colors
  background: {
    primary: '#0D1117',      // Main background (deepest)
    secondary: '#161B22',    // Sidebar/panels background
    tertiary: '#21262D',     // Cards/elevated surfaces
    elevated: '#30363D',     // Hover states, modals
  },

  // Accent colors
  accent: {
    primary: '#58A6FF',      // Primary actions, links (blue)
    secondary: '#7C3AED',    // Secondary accent (purple)
    success: '#3FB950',      // Success states, online indicators
    warning: '#D29922',      // Warnings
    danger: '#F85149',       // Destructive actions, errors
  },

  // Text colors
  text: {
    primary: '#F0F6FC',      // Main text
    secondary: '#8B949E',    // Muted/secondary text
    tertiary: '#6E7681',     // Very muted text
    inverse: '#0D1117',      // Text on light backgrounds
  },

  // Border colors
  border: {
    default: '#30363D',      // Default borders
    muted: '#21262D',        // Subtle borders
    emphasis: '#484F58',     // Emphasized borders
  },

  // Gradients for branding
  gradients: {
    primary: 'linear-gradient(135deg, #58A6FF 0%, #7C3AED 100%)',
    accent: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
    subtle: 'linear-gradient(180deg, rgba(88, 166, 255, 0.1) 0%, transparent 100%)',
  },

  // Shadows
  shadows: {
    sm: '0 1px 2px rgba(0, 0, 0, 0.3)',
    md: '0 4px 12px rgba(0, 0, 0, 0.4)',
    lg: '0 8px 24px rgba(0, 0, 0, 0.5)',
    glow: '0 0 20px rgba(88, 166, 255, 0.3)',
  },
} as const;

// CSS class utility for common theme patterns
export const themeClasses = {
  // Backgrounds
  bgPrimary: 'bg-[#0D1117]',
  bgSecondary: 'bg-[#161B22]',
  bgTertiary: 'bg-[#21262D]',
  bgElevated: 'bg-[#30363D]',

  // Text
  textPrimary: 'text-[#F0F6FC]',
  textSecondary: 'text-[#8B949E]',
  textTertiary: 'text-[#6E7681]',

  // Accents
  accentPrimary: 'text-[#58A6FF]',
  accentSuccess: 'text-[#3FB950]',
  accentDanger: 'text-[#F85149]',

  // Borders
  borderDefault: 'border-[#30363D]',
  borderMuted: 'border-[#21262D]',

  // Interactive states
  hoverBg: 'hover:bg-[#30363D]',
  activeBg: 'bg-[#58A6FF]/10',

  // Combined patterns
  card: 'bg-[#161B22] border border-[#30363D] rounded-xl',
  button: 'bg-[#21262D] hover:bg-[#30363D] text-[#F0F6FC] transition-colors',
  input: 'bg-[#0D1117] border border-[#30363D] text-[#F0F6FC] placeholder-[#6E7681]',
} as const;

// Provider colors for AI models
export const providerColors: Record<string, string> = {
  local: '#10B981',
  anthropic: '#D97706',
  amazon: '#FF9900',
  meta: '#0668E1',
  mistral: '#7C3AED',
  ai21: '#00D4AA',
  cohere: '#FF6B6B',
  google: '#4285F4',
  openai: '#10B981',
  default: '#58A6FF',
};

export const getProviderColor = (provider: string): string => {
  return providerColors[provider.toLowerCase()] || providerColors.default;
};

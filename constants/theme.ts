// Raman AI Design System - Enhanced Theme v2.0
// A modern, polished AI workspace theme with sophisticated visuals

export const THEME = {
  // Core background colors - enhanced depth
  background: {
    primary: '#0D1117',      // Main background (deepest)
    secondary: '#161B22',    // Sidebar/panels background
    tertiary: '#1C2128',     // Cards/elevated surfaces (enhanced)
    elevated: '#272B33',     // Hover states, modals (enhanced)
    surface: '#21262D',      // Input backgrounds
    overlay: 'rgba(13, 17, 23, 0.85)', // Modal overlays
  },

  // Accent colors - more vibrant
  accent: {
    primary: '#58A6FF',      // Primary actions, links (vibrant blue)
    secondary: '#7C3AED',    // Secondary accent (vivid purple)
    success: '#3FB950',      // Success states (vivid green)
    warning: '#D29922',      // Warnings (warm amber)
    danger: '#F85149',       // Destructive actions, errors (vivid red)
    info: '#58A6FF',         // Info states
  },

  // Text colors - improved contrast
  text: {
    primary: '#F0F6FC',      // Main text (high contrast)
    secondary: '#8B949E',    // Muted/secondary text
    tertiary: '#6E7681',     // Very muted text
    inverse: '#0D1117',      // Text on light backgrounds
    muted: '#484F58',        // Disabled/hint text
  },

  // Border colors - refined
  border: {
    default: '#30363D',      // Default borders
    subtle: '#21262D',       // Subtle borders
    emphasis: '#484F58',     // Emphasized borders
    highlight: 'rgba(88, 166, 255, 0.3)', // Highlight borders
  },

  // Gradients for branding - more sophisticated
  gradients: {
    primary: 'linear-gradient(135deg, #58A6FF 0%, #7C3AED 50%, #A855F7 100%)',
    accent: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
    success: 'linear-gradient(135deg, #3FB950 0%, #10B981 100%)',
    danger: 'linear-gradient(135deg, #F85149 0%, #DC2626 100%)',
    subtle: 'linear-gradient(180deg, rgba(88, 166, 255, 0.08) 0%, transparent 100%)',
    glow: 'linear-gradient(135deg, rgba(88, 166, 255, 0.2) 0%, rgba(124, 58, 237, 0.2) 100%)',
    mesh: 'radial-gradient(circle at 50% 0%, rgba(88, 166, 255, 0.12) 0%, transparent 50%)',
  },

  // Shadows - enhanced depth
  shadows: {
    sm: '0 1px 2px rgba(0, 0, 0, 0.4)',
    md: '0 4px 16px rgba(0, 0, 0, 0.5)',
    lg: '0 8px 32px rgba(0, 0, 0, 0.6)',
    xl: '0 16px 48px rgba(0, 0, 0, 0.7)',
    glow: '0 0 30px rgba(88, 166, 255, 0.25)',
    glowAccent: '0 0 30px rgba(124, 58, 237, 0.25)',
    inner: 'inset 0 2px 4px rgba(0, 0, 0, 0.3)',
    card: '0 2px 8px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(48, 54, 61, 0.4)',
    cardHover: '0 8px 24px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(88, 166, 255, 0.2)',
  },

  // Animation durations
  transitions: {
    fast: '150ms ease',
    normal: '250ms ease',
    slow: '350ms ease',
  },

  // Border radius
  radius: {
    sm: '6px',
    md: '10px',
    lg: '14px',
    xl: '20px',
    full: '9999px',
  },
} as const;

// CSS class utility for common theme patterns - Enhanced
export const themeClasses = {
  // Backgrounds
  bgPrimary: 'bg-[#0D1117]',
  bgSecondary: 'bg-[#161B22]',
  bgTertiary: 'bg-[#1C2128]',
  bgElevated: 'bg-[#272B33]',
  bgSurface: 'bg-[#21262D]',
  bgOverlay: 'bg-[#0D1117]/85',

  // Text
  textPrimary: 'text-[#F0F6FC]',
  textSecondary: 'text-[#8B949E]',
  textTertiary: 'text-[#6E7681]',
  textMuted: 'text-[#484F58]',
  textInverse: 'text-[#0D1117]',

  // Accents
  accentPrimary: 'text-[#58A6FF]',
  accentSecondary: 'text-[#7C3AED]',
  accentSuccess: 'text-[#3FB950]',
  accentDanger: 'text-[#F85149]',
  accentWarning: 'text-[#D29922]',

  // Accent backgrounds
  bgAccentPrimary: 'bg-[#58A6FF]',
  bgAccentSecondary: 'bg-[#7C3AED]',
  bgAccentSuccess: 'bg-[#3FB950]',
  bgAccentDanger: 'bg-[#F85149]',

  // Borders
  borderDefault: 'border-[#30363D]',
  borderSubtle: 'border-[#21262D]',
  borderEmphasis: 'border-[#484F58]',
  borderHighlight: 'border-[rgba(88,166,255,0.3)]',

  // Interactive states - enhanced
  hoverBg: 'hover:bg-[#272B33]',
  hoverBgLight: 'hover:bg-[#30363D]',
  activeBg: 'bg-[#58A6FF]/15',
  focusRing: 'focus:ring-2 focus:ring-[#58A6FF]/50 focus:border-transparent',

  // Transition
  transition: 'transition-all duration-250 ease-out',
  transitionFast: 'transition-all duration-150 ease-out',
  transitionSlow: 'transition-all duration-350 ease-out',

  // Combined patterns - enhanced
  card: 'bg-[#161B22] border border-[#30363D] rounded-xl shadow-card',
  cardHover: 'bg-[#1C2128] border-[#484F58] shadow-cardHover hover:border-[#58A6FF]/50',
  button: 'bg-[#21262D] hover:bg-[#272B33] text-[#F0F6FC] transition-all duration-200',
  buttonPrimary: 'bg-gradient-to-r from-[#58A6FF] to-[#7C3AED] hover:opacity-90 text-white shadow-lg',
  input: 'bg-[#21262D] border border-[#30363D] text-[#F0F6FC] placeholder-[#6E7681] focus:border-[#58A6FF] focus:ring-1 focus:ring-[#58A6FF]/50',
  
  // Glass effects
  glass: 'bg-[#161B22]/80 backdrop-blur-xl border border-[#30363D]/50',
  glassStrong: 'bg-[#0D1117]/90 backdrop-blur-2xl border border-[#30363D]/30',
} as const;

// Provider colors for AI models - enhanced with gradients
export const providerColors: Record<string, { color: string; gradient: string }> = {
  local: { color: '#10B981', gradient: 'from-emerald-500 to-teal-600' },
  anthropic: { color: '#D97706', gradient: 'from-amber-500 to-orange-600' },
  amazon: { color: '#FF9900', gradient: 'from-orange-500 to-amber-600' },
  meta: { color: '#0668E1', gradient: 'from-blue-500 to-indigo-600' },
  mistral: { color: '#7C3AED', gradient: 'from-violet-500 to-purple-600' },
  ai21: { color: '#00D4AA', gradient: 'from-teal-400 to-emerald-500' },
  cohere: { color: '#FF6B6B', gradient: 'from-red-400 to-rose-500' },
  google: { color: '#4285F4', gradient: 'from-blue-400 to-blue-600' },
  openai: { color: '#10B981', gradient: 'from-emerald-400 to-teal-500' },
  default: { color: '#58A6FF', gradient: 'from-blue-400 to-indigo-500' },
};

export const getProviderColor = (provider: string): string => {
  return providerColors[provider.toLowerCase()]?.color || providerColors.default.color;
};

export const getProviderGradient = (provider: string): string => {
  return providerColors[provider.toLowerCase()]?.gradient || providerColors.default.gradient;
};

// Animation keyframes for CSS
export const animations = {
  // Fade animations
  fadeIn: 'fade-in 0.3s ease-out',
  fadeOut: 'fade-out 0.2s ease-in',
  
  // Slide animations
  slideInUp: 'slide-in-up 0.3s ease-out',
  slideInDown: 'slide-in-down 0.3s ease-out',
  slideInLeft: 'slide-in-left 0.3s ease-out',
  slideInRight: 'slide-in-right 0.3s ease-out',
  
  // Scale animations
  scaleIn: 'scale-in 0.2s ease-out',
  scaleOut: 'scale-out 0.2s ease-in',
  
  // Pulse animations
  pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
  pulseSubtle: 'pulse-subtle 3s ease-in-out infinite',
  
  // Glow animation
  glow: 'glow 2s ease-in-out infinite alternate',
  
  // Spin
  spin: 'spin 1s linear infinite',
} as const;

// Status indicators
export const statusColors = {
  online: '#3FB950',
  away: '#D29922',
  busy: '#F85149',
  offline: '#6E7681',
  typing: '#58A6FF',
} as const;

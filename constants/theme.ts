// Raman AI Design System - Deep Void Theme v3.0
// "The Spectral Lab" - High-Tech Minimalist with Absolute Black

export const THEME = {
  // Deep Void background colors - absolute black foundation
  background: {
    primary: '#000000',      // Absolute Black (Void)
    secondary: '#050505',    // Sub-Void (sidebar/panels)
    tertiary: '#0a0a0a',     // Cards/elevated surfaces
    elevated: '#111111',     // Hover states, modals
    surface: '#080808',      // Input backgrounds
    overlay: 'rgba(0, 0, 0, 0.90)', // Modal overlays
  },

  // Spectral accent colors - prismatic refraction
  accent: {
    cyan: '#22D3EE',         // Primary spectral (General/Fast)
    indigo: '#818CF8',       // Secondary spectral (Logical/Deep)
    fuchsia: '#D946EF',      // Tertiary spectral (Creative/Image)
    primary: '#22D3EE',      // Alias for cyan
    secondary: '#818CF8',    // Alias for indigo
    success: '#22C55E',      // Success states
    warning: '#F59E0B',      // Warnings
    danger: '#EF4444',       // Destructive actions
    info: '#22D3EE',         // Info states
  },

  // Text colors - high contrast on void
  text: {
    primary: '#FFFFFF',      // Pure white
    secondary: '#9CA3AF',    // Gray-400
    tertiary: '#6B7280',     // Gray-500
    inverse: '#000000',      // Text on light backgrounds
    muted: '#4B5563',        // Gray-600
  },

  // Border colors - subtle white opacity
  border: {
    default: 'rgba(255, 255, 255, 0.1)',  // 10% white
    subtle: 'rgba(255, 255, 255, 0.05)',  // 5% white
    emphasis: 'rgba(255, 255, 255, 0.15)', // 15% white
    spectral: 'rgba(34, 211, 238, 0.3)',   // Cyan glow
  },

  // Spectral gradients for branding
  gradients: {
    spectral: 'linear-gradient(90deg, #22D3EE 0%, #818CF8 50%, #D946EF 100%)',
    spectralVertical: 'linear-gradient(180deg, #22D3EE 0%, #818CF8 50%, #D946EF 100%)',
    prism: 'linear-gradient(135deg, rgba(34, 211, 238, 0.2), rgba(129, 140, 248, 0.2), rgba(217, 70, 239, 0.2))',
    userBubble: 'linear-gradient(135deg, #001f3f 0%, #003366 100%)',
    primary: 'linear-gradient(135deg, #22D3EE 0%, #818CF8 50%, #D946EF 100%)',
    accent: 'linear-gradient(135deg, #818CF8 0%, #D946EF 100%)',
    success: 'linear-gradient(135deg, #22C55E 0%, #10B981 100%)',
    danger: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
    subtle: 'linear-gradient(180deg, rgba(34, 211, 238, 0.08) 0%, transparent 100%)',
    glow: 'linear-gradient(135deg, rgba(34, 211, 238, 0.2) 0%, rgba(129, 140, 248, 0.2) 100%)',
    mesh: 'radial-gradient(circle at 50% 0%, rgba(34, 211, 238, 0.12) 0%, transparent 50%)',
  },

  // Shadows - enhanced for void background
  shadows: {
    sm: '0 1px 2px rgba(0, 0, 0, 0.5)',
    md: '0 4px 16px rgba(0, 0, 0, 0.6)',
    lg: '0 8px 32px rgba(0, 0, 0, 0.7)',
    xl: '0 16px 48px rgba(0, 0, 0, 0.8)',
    glow: '0 0 30px rgba(34, 211, 238, 0.25)',
    glowCyan: '0 0 30px rgba(34, 211, 238, 0.3)',
    glowIndigo: '0 0 30px rgba(129, 140, 248, 0.3)',
    glowFuchsia: '0 0 30px rgba(217, 70, 239, 0.3)',
    inner: 'inset 0 2px 4px rgba(0, 0, 0, 0.4)',
    card: '0 2px 8px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.05)',
    cardHover: '0 8px 24px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(34, 211, 238, 0.2)',
  },

  // Spectral color array for rays/orbits
  spectralColors: ['#22D3EE', '#60A5FA', '#818CF8', '#A78BFA', '#D946EF'],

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

// CSS class utility for Deep Void theme patterns
export const themeClasses = {
  // Void Backgrounds
  bgPrimary: 'bg-black',
  bgSecondary: 'bg-[#050505]',
  bgTertiary: 'bg-[#0a0a0a]',
  bgElevated: 'bg-[#111111]',
  bgSurface: 'bg-[#080808]',
  bgOverlay: 'bg-black/90',

  // Text - high contrast
  textPrimary: 'text-white',
  textSecondary: 'text-gray-400',
  textTertiary: 'text-gray-500',
  textMuted: 'text-gray-600',
  textInverse: 'text-black',

  // Spectral Accents
  accentPrimary: 'text-cyan-400',
  accentSecondary: 'text-indigo-400',
  accentTertiary: 'text-fuchsia-500',
  accentCyan: 'text-cyan-400',
  accentIndigo: 'text-indigo-400',
  accentFuchsia: 'text-fuchsia-500',
  accentSuccess: 'text-green-500',
  accentDanger: 'text-red-500',
  accentWarning: 'text-amber-500',

  // Accent backgrounds
  bgAccentPrimary: 'bg-cyan-400',
  bgAccentSecondary: 'bg-indigo-400',
  bgAccentSuccess: 'bg-green-500',
  bgAccentDanger: 'bg-red-500',

  // Borders - white opacity
  borderDefault: 'border-white/10',
  borderSubtle: 'border-white/5',
  borderEmphasis: 'border-white/15',
  borderSpectral: 'border-cyan-400/30',

  // Interactive states
  hoverBg: 'hover:bg-[#111111]',
  hoverBgLight: 'hover:bg-white/5',
  activeBg: 'bg-cyan-400/15',
  focusRing: 'focus:ring-2 focus:ring-cyan-400/50 focus:border-transparent',

  // Transition
  transition: 'transition-all duration-250 ease-out',
  transitionFast: 'transition-all duration-150 ease-out',
  transitionSlow: 'transition-all duration-350 ease-out',

  // Combined patterns - Deep Void
  card: 'bg-[#0a0a0a] border border-white/10 rounded-xl',
  cardHover: 'bg-[#0a0a0a] border-white/15 hover:border-cyan-400/30',
  button: 'bg-[#080808] hover:bg-[#111111] text-white border border-white/10 transition-all duration-200',
  buttonPrimary: 'bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-500 hover:opacity-90 text-black font-medium shadow-lg',
  buttonSpectral: 'bg-gradient-to-r from-cyan-400 to-indigo-500 hover:opacity-90 text-black',
  input: 'bg-[#080808] border border-white/10 text-white placeholder-gray-500 focus:border-cyan-400/50 focus:ring-1 focus:ring-cyan-400/30',

  // Chat bubbles
  userBubble: 'bg-[#001f3f] border border-blue-900/30 rounded-2xl rounded-br-sm',
  agentBubble: 'bg-[#0a0a0a] border border-white/10 rounded-2xl rounded-bl-sm',

  // Glass effects
  glass: 'bg-[#050505]/80 backdrop-blur-xl border border-white/10',
  glassStrong: 'bg-black/90 backdrop-blur-2xl border border-white/5',
} as const;

// Provider colors for AI models - spectral themed
export const providerColors: Record<string, { color: string; gradient: string }> = {
  local: { color: '#22C55E', gradient: 'from-green-500 to-emerald-600' },
  anthropic: { color: '#D97706', gradient: 'from-amber-500 to-orange-600' },
  amazon: { color: '#FF9900', gradient: 'from-orange-500 to-amber-600' },
  meta: { color: '#22D3EE', gradient: 'from-cyan-400 to-blue-500' },
  mistral: { color: '#818CF8', gradient: 'from-indigo-400 to-purple-500' },
  ai21: { color: '#22D3EE', gradient: 'from-cyan-400 to-teal-500' },
  cohere: { color: '#D946EF', gradient: 'from-fuchsia-500 to-pink-500' },
  google: { color: '#60A5FA', gradient: 'from-blue-400 to-indigo-500' },
  openai: { color: '#22C55E', gradient: 'from-green-500 to-emerald-500' },
  stability: { color: '#D946EF', gradient: 'from-fuchsia-500 to-purple-600' },
  sagemaker: { color: '#22C55E', gradient: 'from-green-500 to-teal-500' },
  default: { color: '#22D3EE', gradient: 'from-cyan-400 to-indigo-500' },
};

export const getProviderColor = (provider: string): string => {
  return providerColors[provider.toLowerCase()]?.color || providerColors.default.color;
};

export const getProviderGradient = (provider: string): string => {
  return providerColors[provider.toLowerCase()]?.gradient || providerColors.default.gradient;
};

// Spectral color helper
export const getSpectralColor = (index: number): string => {
  return THEME.spectralColors[index % THEME.spectralColors.length];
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

  // Spectral animations
  spectralRotate: 'spectral-rotate 3s linear infinite',
  glowPulse: 'glow-pulse 2s ease-in-out infinite',

  // Glow animation
  glow: 'glow 2s ease-in-out infinite alternate',

  // Spin
  spin: 'spin 1s linear infinite',
} as const;

// Status indicators - spectral themed
export const statusColors = {
  online: '#22C55E',
  away: '#F59E0B',
  busy: '#EF4444',
  offline: '#6B7280',
  typing: '#22D3EE',
} as const;

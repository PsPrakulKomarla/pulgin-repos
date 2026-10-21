// Multi-Style Presets Architecture
// Components and wrappers support 6 distinct design aesthetics

export type StylePreset = 'minimal' | 'origin' | 'enterprise' | 'glow' | 'ios' | 'brutalist';

export interface StyleTokens {
  card: string;
  cardHover: string;
  cardBorder: string;
  background: string;
  backgroundElevated: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentHover: string;
  accentMuted: string;
  accentText: string;
  buttonPrimary: string;
  buttonPrimaryHover: string;
  buttonSecondary: string;
  buttonSecondaryHover: string;
  buttonGhost: string;
  buttonGhostHover: string;
  input: string;
  inputFocus: string;
  badge: string;
  shadow: string;
  shadowHover: string;
  radius: string;
  transition: string;
}

export const stylePresets: Record<StylePreset, StyleTokens> = {
  minimal: {
    card: 'bg-white dark:bg-zinc-950',
    cardHover: 'hover:bg-zinc-50 dark:hover:bg-zinc-900',
    cardBorder: 'border-zinc-200 dark:border-zinc-800',
    background: 'bg-zinc-50 dark:bg-zinc-950',
    backgroundElevated: 'bg-white dark:bg-zinc-950',
    border: 'border-zinc-200 dark:border-zinc-800',
    textPrimary: 'text-zinc-950 dark:text-zinc-50',
    textSecondary: 'text-zinc-600 dark:text-zinc-400',
    textMuted: 'text-zinc-500 dark:text-zinc-500',
    accent: 'text-blue-600 dark:text-blue-400',
    accentHover: 'hover:text-blue-700 dark:hover:text-blue-300',
    accentMuted: 'bg-blue-50 dark:bg-blue-950/30',
    accentText: 'text-blue-600 dark:text-blue-400',
    buttonPrimary: 'bg-zinc-950 dark:bg-white text-white dark:text-zinc-950',
    buttonPrimaryHover: 'hover:bg-zinc-700 dark:hover:bg-zinc-300',
    buttonSecondary: 'bg-zinc-100 dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50',
    buttonSecondaryHover: 'hover:bg-zinc-200 dark:hover:bg-zinc-700',
    buttonGhost: 'text-zinc-600 dark:text-zinc-400',
    buttonGhostHover: 'hover:bg-zinc-100 dark:hover:bg-zinc-800',
    input: 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700',
    inputFocus: 'focus:border-blue-500 focus:ring-blue-500',
    badge: 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300',
    shadow: 'shadow-sm',
    shadowHover: 'hover:shadow-md',
    radius: 'rounded-lg',
    transition: 'transition-all duration-200 ease-out',
  },
  origin: {
    card: 'bg-white/80 dark:bg-zinc-950/80 backdrop-blur-sm',
    cardHover: 'hover:bg-white/90 dark:hover:bg-zinc-950/90',
    cardBorder: 'border-white/20 dark:border-zinc-800/50',
    background: 'bg-gradient-to-b from-zinc-50 to-white dark:from-zinc-950 dark:to-zinc-900',
    backgroundElevated: 'bg-white/60 dark:bg-zinc-900/60 backdrop-blur-md',
    border: 'border-white/30 dark:border-zinc-800/50',
    textPrimary: 'text-zinc-950 dark:text-zinc-50',
    textSecondary: 'text-zinc-600 dark:text-zinc-400',
    textMuted: 'text-zinc-500 dark:text-zinc-500',
    accent: 'text-indigo-600 dark:text-indigo-400',
    accentHover: 'hover:text-indigo-700 dark:hover:text-indigo-300',
    accentMuted: 'bg-indigo-50/50 dark:bg-indigo-950/30',
    accentText: 'text-indigo-600 dark:text-indigo-400',
    buttonPrimary: 'bg-indigo-600 dark:bg-indigo-500 text-white hover:bg-indigo-700 dark:hover:bg-indigo-600',
    buttonPrimaryHover: '',
    buttonSecondary: 'bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm border-white/20 dark:border-zinc-800/50 text-zinc-950 dark:text-zinc-50',
    buttonSecondaryHover: 'hover:bg-white dark:hover:bg-zinc-900',
    buttonGhost: 'text-zinc-600 dark:text-zinc-400',
    buttonGhostHover: 'hover:bg-zinc-100/50 dark:hover:bg-zinc-800/50',
    input: 'bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm border-white/30 dark:border-zinc-800/50',
    inputFocus: 'focus:border-indigo-500 focus:ring-indigo-500/20',
    badge: 'bg-indigo-50/80 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 backdrop-blur-sm',
    shadow: 'shadow-[0_1px_3px_rgba(0,0,0,0.05),0_1px_2px_rgba(0,0,0,0.03)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)]',
    shadowHover: 'hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_4px_12px_rgba(0,0,0,0.4)]',
    radius: 'rounded-xl',
    transition: 'transition-all duration-300 ease-out',
  },
  enterprise: {
    card: 'bg-white dark:bg-zinc-950',
    cardHover: 'hover:bg-zinc-50 dark:hover:bg-zinc-900',
    cardBorder: 'border-zinc-200 dark:border-zinc-800',
    background: 'bg-zinc-100 dark:bg-zinc-950',
    backgroundElevated: 'bg-white dark:bg-zinc-950',
    border: 'border-zinc-200 dark:border-zinc-800',
    textPrimary: 'text-zinc-950 dark:text-zinc-50',
    textSecondary: 'text-zinc-700 dark:text-zinc-300',
    textMuted: 'text-zinc-500 dark:text-zinc-500',
    accent: 'text-blue-600 dark:text-blue-400',
    accentHover: 'hover:text-blue-700 dark:hover:text-blue-300',
    accentMuted: 'bg-blue-50 dark:bg-blue-950/30',
    accentText: 'text-blue-600 dark:text-blue-400',
    buttonPrimary: 'bg-blue-600 dark:bg-blue-500 text-white hover:bg-blue-700 dark:hover:bg-blue-600',
    buttonPrimaryHover: '',
    buttonSecondary: 'bg-white dark:bg-zinc-900 border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300',
    buttonSecondaryHover: 'hover:bg-zinc-50 dark:hover:bg-zinc-800',
    buttonGhost: 'text-zinc-600 dark:text-zinc-400',
    buttonGhostHover: 'hover:bg-zinc-100 dark:hover:bg-zinc-800',
    input: 'bg-white dark:bg-zinc-900 border-zinc-300 dark:border-zinc-700',
    inputFocus: 'focus:border-blue-500 focus:ring-blue-500/20',
    badge: 'bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300',
    shadow: 'shadow-sm',
    shadowHover: 'hover:shadow-md',
    radius: 'rounded-md',
    transition: 'transition-all duration-150 ease-out',
  },
  glow: {
    card: 'bg-zinc-950/80 dark:bg-zinc-950/80 backdrop-blur-sm border-cyan-500/10 dark:border-cyan-500/10',
    cardHover: 'hover:border-cyan-500/30 dark:hover:border-cyan-500/30',
    cardBorder: 'border-cyan-500/10 dark:border-cyan-500/10',
    background: 'bg-zinc-950 dark:bg-zinc-950',
    backgroundElevated: 'bg-zinc-900/80 dark:bg-zinc-900/80 backdrop-blur-md',
    border: 'border-zinc-800 dark:border-zinc-800',
    textPrimary: 'text-white dark:text-white',
    textSecondary: 'text-zinc-300 dark:text-zinc-300',
    textMuted: 'text-zinc-500 dark:text-zinc-500',
    accent: 'text-cyan-400 dark:text-cyan-400',
    accentHover: 'hover:text-cyan-300 dark:hover:text-cyan-300',
    accentMuted: 'bg-cyan-500/10 dark:bg-cyan-500/10',
    accentText: 'text-cyan-400 dark:text-cyan-400',
    buttonPrimary: 'bg-cyan-500/20 dark:bg-cyan-500/20 text-cyan-400 border-cyan-500/30 hover:bg-cyan-500/30 dark:hover:bg-cyan-500/30',
    buttonPrimaryHover: '',
    buttonSecondary: 'bg-zinc-800/50 dark:bg-zinc-800/50 text-zinc-300 border-zinc-700',
    buttonSecondaryHover: 'hover:bg-zinc-800 dark:hover:bg-zinc-800',
    buttonGhost: 'text-zinc-400',
    buttonGhostHover: 'hover:bg-zinc-800/50',
    input: 'bg-zinc-900/50 dark:bg-zinc-900/50 border-zinc-700 dark:border-zinc-700',
    inputFocus: 'focus:border-cyan-500 focus:ring-cyan-500/20',
    badge: 'bg-cyan-500/10 dark:bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    shadow: 'shadow-[0_0_20px_rgba(6,182,212,0.1)]',
    shadowHover: 'hover:shadow-[0_0_30px_rgba(6,182,212,0.2)]',
    radius: 'rounded-xl',
    transition: 'transition-all duration-300 ease-out',
  },
  ios: {
    card: 'bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl',
    cardHover: 'hover:bg-white/90 dark:hover:bg-zinc-950/90',
    cardBorder: 'border-white/20 dark:border-zinc-800/30',
    background: 'bg-gradient-to-b from-blue-50 to-white dark:from-zinc-950 dark:to-zinc-900',
    backgroundElevated: 'bg-white/60 dark:bg-zinc-900/60 backdrop-blur-xl',
    border: 'border-white/30 dark:border-zinc-800/30',
    textPrimary: 'text-zinc-950 dark:text-zinc-50',
    textSecondary: 'text-zinc-600 dark:text-zinc-400',
    textMuted: 'text-zinc-500 dark:text-zinc-500',
    accent: 'text-blue-500 dark:text-blue-400',
    accentHover: 'hover:text-blue-600 dark:hover:text-blue-300',
    accentMuted: 'bg-blue-100/50 dark:bg-blue-950/30',
    accentText: 'text-blue-600 dark:text-blue-400',
    buttonPrimary: 'bg-blue-500 dark:bg-blue-500 text-white hover:bg-blue-600 dark:hover:bg-blue-600',
    buttonPrimaryHover: '',
    buttonSecondary: 'bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border-white/20 dark:border-zinc-800/30 text-zinc-950 dark:text-zinc-50',
    buttonSecondaryHover: 'hover:bg-white dark:hover:bg-zinc-900',
    buttonGhost: 'text-zinc-600 dark:text-zinc-400',
    buttonGhostHover: 'hover:bg-zinc-100/50 dark:hover:bg-zinc-800/50',
    input: 'bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border-white/30 dark:border-zinc-800/30',
    inputFocus: 'focus:border-blue-500 focus:ring-blue-500/20',
    badge: 'bg-blue-100/80 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 backdrop-blur-xl',
    shadow: 'shadow-[0_2px_8px_rgba(0,0,0,0.06)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.3)]',
    shadowHover: 'hover:shadow-[0_8px_24px_rgba(0,0,0,0.1)] dark:hover:shadow-[0_8px_24px_rgba(0,0,0,0.4)]',
    radius: 'rounded-2xl',
    transition: 'transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]',
  },
  brutalist: {
    card: 'bg-white dark:bg-zinc-950',
    cardHover: 'hover:translate-y-[-2px] hover:shadow-[4px_4px_0_rgb(0,0,0)] dark:hover:shadow-[4px_4px_0_rgb(255,255,255)]',
    cardBorder: 'border-2 border-zinc-950 dark:border-white',
    background: 'bg-zinc-100 dark:bg-zinc-950',
    backgroundElevated: 'bg-white dark:bg-zinc-950',
    border: 'border-2 border-zinc-950 dark:border-white',
    textPrimary: 'text-zinc-950 dark:text-white',
    textSecondary: 'text-zinc-700 dark:text-zinc-300',
    textMuted: 'text-zinc-500 dark:text-zinc-500',
    accent: 'text-zinc-950 dark:text-white',
    accentHover: 'hover:text-zinc-700 dark:hover:text-zinc-300',
    accentMuted: 'bg-zinc-200 dark:bg-zinc-800',
    accentText: 'text-zinc-950 dark:text-white',
    buttonPrimary: 'bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 border-2 border-zinc-950 dark:border-white hover:translate-y-[-2px] hover:shadow-[4px_4px_0_rgb(0,0,0)] dark:hover:shadow-[4px_4px_0_rgb(255,255,255)]',
    buttonPrimaryHover: '',
    buttonSecondary: 'bg-transparent border-2 border-zinc-950 dark:border-white text-zinc-950 dark:text-white',
    buttonSecondaryHover: 'hover:bg-zinc-950 dark:hover:bg-white hover:text-white dark:hover:text-zinc-950',
    buttonGhost: 'text-zinc-950 dark:text-white',
    buttonGhostHover: 'hover:underline',
    input: 'bg-white dark:bg-zinc-950 border-2 border-zinc-950 dark:border-white',
    inputFocus: 'focus:border-zinc-950 dark:focus:border-white focus:ring-0',
    badge: 'bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 border-2 border-zinc-950 dark:border-white',
    shadow: 'shadow-[4px_4px_0_rgb(0,0,0)] dark:shadow-[4px_4px_0_rgb(255,255,255)]',
    shadowHover: '',
    radius: 'rounded-none',
    transition: 'transition-transform duration-100 ease-out',
  },
};

export function getStylePreset(preset: StylePreset): StyleTokens {
  return stylePresets[preset];
}

export function getStylePresetClass(preset: StylePreset, token: keyof StyleTokens): string {
  return stylePresets[preset][token];
}
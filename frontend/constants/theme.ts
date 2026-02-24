// Pulso Theme - iOS 17 Glassmorphism Style
// Brand: Pulso - "¡TU RITMO, TU PROGRESO!"

export const Colors = {
  // Background
  background: '#000000',
  backgroundSecondary: '#0a0a0f',
  surface: 'rgba(20, 20, 28, 0.8)',
  surfaceLight: 'rgba(40, 40, 55, 0.6)',
  
  // Brand Primary - Cyan Pulso
  primary: '#00ffec',
  primaryLight: 'rgba(0, 255, 236, 0.15)',
  primaryGlow: 'rgba(0, 255, 236, 0.4)',
  primaryDark: '#00c4b8',
  
  // Coach accent (cyan primary)
  coach: '#00ffec',
  coachLight: 'rgba(0, 255, 236, 0.15)',
  coachGlow: 'rgba(0, 255, 236, 0.4)',
  
  // Athlete accent (warmer cyan)
  athlete: '#00e5cc',
  athleteLight: 'rgba(0, 229, 204, 0.15)',
  athleteGlow: 'rgba(0, 229, 204, 0.4)',
  
  // Status colors
  success: '#00ff88',
  warning: '#ffcc00',
  error: '#ff4757',
  info: '#00ffec',
  
  // Text
  textPrimary: 'rgba(255, 255, 255, 1)',
  textSecondary: 'rgba(255, 255, 255, 0.75)',
  textTertiary: 'rgba(255, 255, 255, 0.55)',
  textMuted: 'rgba(255, 255, 255, 0.35)',
  
  // Borders
  border: 'rgba(255, 255, 255, 0.08)',
  borderLight: 'rgba(255, 255, 255, 0.04)',
  borderActive: 'rgba(0, 255, 236, 0.3)',
  
  // Tab bar
  tabBarBg: 'rgba(10, 10, 15, 0.92)',
  tabBarBorder: 'rgba(255, 255, 255, 0.06)',
  
  // RPE Colors
  rpe1: '#00ff88',
  rpe3: '#66ff99',
  rpe5: '#ffcc00',
  rpe7: '#ff9900',
  rpe9: '#ff4757',
  
  // Zone colors
  z1: '#00ff88',
  z2: '#00ffec',
  z3: '#ffcc00',
  z4: '#ff9900',
  z5: '#ff4757',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
};

export const BorderRadius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  full: 9999,
};

export const Typography = {
  // Font sizes
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 28,
  xxxl: 36,
  display: 48,
  hero: 56,
  
  // Font weights
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  heavy: '800' as const,
};

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  glow: (color: string) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 12,
  }),
};

// Brand info
export const Brand = {
  name: 'Pulso',
  tagline: '¡TU RITMO, TU PROGRESO!',
  color: '#00ffec',
};

// Pulso Theme - iOS 17 Glassmorphism Style
// Brand: Pulso - "¡TU RITMO, TU PROGRESO!"

import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { RFValue } from 'react-native-responsive-fontsize';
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
  xs: wp(1), // 4
  sm: wp(2), // 8
  md: wp(4), // 16
  lg: wp(6), // 24
  xl: wp(8), // 32
  xxl: wp(12), // 48
  xxxl: wp(16), // 64
};

export const BorderRadius = {
  xs: wp(1.5), // 6
  sm: wp(2.5), // 10
  md: wp(3.5), // 14
  lg: wp(4.5), // 18
  xl: wp(6), // 24
  xxl: wp(8), // 32
  xxxl: wp(10), // 40
  full: 9999,
};

export const Typography = {
  // Font sizes (Reduced ~30%)
  xs: RFValue(8),
  sm: RFValue(9),
  md: RFValue(11),
  lg: RFValue(12),
  xl: RFValue(14),
  xxl: RFValue(20),
  xxxl: RFValue(25),
  display: RFValue(34),
  hero: RFValue(39),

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

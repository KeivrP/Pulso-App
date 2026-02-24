import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Platform, Image } from 'react-native';
import { router } from 'expo-router';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
  withSequence,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Typography } from '../constants/theme';
import { useStore } from '../store/useStore';



// Pulso Logo SVG (cyan version)

export default function RoleSelection() {
  const { role, setRole, loadRole } = useStore();
  const [showOnboarding, setShowOnboarding] = useState(true);

  const coachScale = useSharedValue(1);
  const athleteScale = useSharedValue(1);
  const pulseAnim = useSharedValue(1);
  const logoOpacity = useSharedValue(0);
  const contentOpacity = useSharedValue(0);

  useEffect(() => {
    loadRole().then(() => {
      const currentRole = useStore.getState().role;
      if (currentRole === 'coach') {
        router.replace('/(coach)/heatmap');
      } else if (currentRole === 'athlete') {
        router.replace('/(athlete)/home');
      }
    });

    // Animate logo pulse
    pulseAnim.value = withSequence(
      withTiming(1.05, { duration: 800 }),
      withTiming(1, { duration: 800 })
    );

    // Fade in animations
    logoOpacity.value = withDelay(300, withTiming(1, { duration: 800 }));
    contentOpacity.value = withDelay(600, withTiming(1, { duration: 600 }));
  }, []);

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: pulseAnim.value }],
  }));

  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
  }));

  const coachAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: coachScale.value }],
  }));

  const athleteAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: athleteScale.value }],
  }));

  const handleSelectRole = async (selectedRole: 'coach' | 'athlete') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await setRole(selectedRole);
    if (selectedRole === 'coach') {
      router.replace('/(coach)/heatmap');
    } else {
      router.replace('/(athlete)/home');
    }
  };

  const handlePressIn = (roleType: 'coach' | 'athlete') => {
    if (roleType === 'coach') {
      coachScale.value = withSpring(0.97, { damping: 15 });
    } else {
      athleteScale.value = withSpring(0.97, { damping: 15 });
    }
  };

  const handlePressOut = (roleType: 'coach' | 'athlete') => {
    if (roleType === 'coach') {
      coachScale.value = withSpring(1, { damping: 15 });
    } else {
      athleteScale.value = withSpring(1, { damping: 15 });
    }
  };

  return (
    <View style={styles.container}>
      {/* Background with gradient */}
      <LinearGradient
        colors={['#000000', '#050810', '#000000']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Subtle glow effect */}
      <View style={styles.glowContainer}>
        <LinearGradient
          colors={['transparent', 'rgba(0, 255, 236, 0.03)', 'transparent']}
          style={styles.glowGradient}
        />
      </View>

      <SafeAreaView style={styles.safeArea}>
        {/* Logo Section */}
        <Animated.View style={[styles.logoSection, logoAnimatedStyle]}>
          <Image source={require('../assets/images/home-logo.png')} style={styles.logo} />
        </Animated.View>

        {/* Role Selection Cards */}
        <Animated.View style={[styles.cardsSection, contentAnimatedStyle]}>
          <Text style={styles.selectTitle}>¿Cómo usarás Pulso?</Text>

          {/* Coach Card */}
          <Animated.View style={coachAnimatedStyle}>
            <Pressable
              onPress={() => handleSelectRole('coach')}
              onPressIn={() => handlePressIn('coach')}
              onPressOut={() => handlePressOut('coach')}
            >
              <View style={styles.roleCard}>
                {Platform.OS === 'ios' && (
                  <BlurView intensity={25} style={StyleSheet.absoluteFill} tint="dark" />
                )}
                <LinearGradient
                  colors={['rgba(0, 255, 236, 0.08)', 'rgba(0, 255, 236, 0.02)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />
                <View style={styles.roleContent}>
                  <View style={styles.roleIconContainer}>
                    <Ionicons name="clipboard" size={wp('7.5%')} color={Colors.primary} />
                  </View>
                  <View style={styles.roleTextContainer}>
                    <Text style={styles.roleTitle}>Soy Entrenador</Text>
                    <Text style={styles.roleDescription}>
                      Gestiona atletas, planifica y monitorea
                    </Text>
                  </View>
                  <View style={styles.roleArrow}>
                    <Ionicons name="chevron-forward" size={wp('6.5%')} color={Colors.primary} />
                  </View>
                </View>
              </View>
            </Pressable>
          </Animated.View>

          {/* Athlete Card */}
          <Animated.View style={athleteAnimatedStyle}>
            <Pressable
              onPress={() => handleSelectRole('athlete')}
              onPressIn={() => handlePressIn('athlete')}
              onPressOut={() => handlePressOut('athlete')}
            >
              <View style={styles.roleCard}>
                {Platform.OS === 'ios' && (
                  <BlurView intensity={25} style={StyleSheet.absoluteFill} tint="dark" />
                )}
                <LinearGradient
                  colors={['rgba(0, 255, 236, 0.08)', 'rgba(0, 255, 236, 0.02)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />
                <View style={styles.roleContent}>
                  <View style={styles.roleIconContainer}>
                    <Ionicons name="fitness" size={wp('7.5%')} color={Colors.primary} />
                  </View>
                  <View style={styles.roleTextContainer}>
                    <Text style={styles.roleTitle}>Soy Atleta</Text>
                    <Text style={styles.roleDescription}>
                      Sigue tu plan y registra tu progreso
                    </Text>
                  </View>
                  <View style={styles.roleArrow}>
                    <Ionicons name="chevron-forward" size={wp('6.5%')} color={Colors.primary} />
                  </View>
                </View>
              </View>
            </Pressable>
          </Animated.View>
        </Animated.View>

        {/* Footer */}
        <Animated.View style={[styles.footer, contentAnimatedStyle]}>
          <Text style={styles.footerText}>Puedes cambiar de rol en ajustes</Text>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  glowContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: hp('50%'),
  },
  glowGradient: {
    flex: 1,
  },
  logo: {
    width: wp('64%'),
    height: hp('18%'),
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  logoSection: {
    alignItems: 'center',
    paddingTop: Spacing.xxxl,
    paddingBottom: Spacing.xl,
  },
  logoWrapper: {
    marginBottom: Spacing.md,
  },
  tagline: {
    fontSize: Typography.sm,
    fontWeight: Typography.medium,
    color: Colors.primary,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  cardsSection: {
    flex: 1,
    justifyContent: 'center',
    gap: Spacing.md,
  },
  selectTitle: {
    fontSize: Typography.xl,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  roleCard: {
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    backgroundColor: Platform.OS === 'android' ? 'rgba(20, 20, 28, 0.9)' : 'transparent',
  },
  roleContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  roleIconContainer: {
    width: wp('14%'),
    height: wp('14%'),
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleTextContainer: {
    flex: 1,
  },
  roleTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginBottom: hp('0.5%'),
  },
  roleDescription: {
    fontSize: Typography.sm,
    color: Colors.textTertiary,
  },
  roleArrow: {
    width: wp('10%'),
    height: wp('10%'),
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    alignItems: 'center',
    paddingBottom: Spacing.xl,
  },
  footerText: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
  },
});

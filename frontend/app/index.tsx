import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Platform, Image, Modal, ScrollView, Alert } from 'react-native';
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
  FadeIn,
  FadeInDown,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Typography } from '../constants/theme';
import { useStore } from '../store/useStore';

type AuthState = 'landing' | 'role-select';

export default function RoleSelection() {
  const insets = useSafeAreaInsets();
  const { role, setRole, loadRole } = useStore();
  const [authState, setAuthState] = useState<AuthState>('landing');
  const [isLoading, setIsLoading] = useState(false);
  const [userName, setUserName] = useState('');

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

  // Simulate OAuth login
  const handleGoogleLogin = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsLoading(true);
    
    // Simulate OAuth delay
    setTimeout(() => {
      setIsLoading(false);
      setUserName('Usuario Demo');
      setAuthState('role-select');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, 1200);
  };

  const handleAppleLogin = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsLoading(true);
    
    // Simulate OAuth delay
    setTimeout(() => {
      setIsLoading(false);
      setUserName('Usuario Demo');
      setAuthState('role-select');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, 1200);
  };

  const handleDemoLogin = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setUserName('Usuario Demo');
    setAuthState('role-select');
  };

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

  // Landing Screen with Auth Options
  if (authState === 'landing') {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#000000', '#050810', '#000000']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        <View style={styles.glowContainer}>
          <LinearGradient
            colors={['transparent', 'rgba(0, 255, 236, 0.04)', 'transparent']}
            style={styles.glowGradient}
          />
        </View>

        <SafeAreaView style={styles.safeArea}>
          <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Logo Section */}
            <Animated.View style={[styles.logoSection, logoAnimatedStyle]}>
              <Image source={require('../assets/images/home-logo.png')} style={styles.logo} resizeMode="contain" />
              <Text style={styles.taglineSmall}>Tu entrenamiento, potenciado</Text>
            </Animated.View>

            {/* Auth Section */}
            <Animated.View style={[styles.authSection, contentAnimatedStyle]}>
              <Text style={styles.welcomeTitle}>Bienvenido a Pulso</Text>
              <Text style={styles.welcomeSubtitle}>
                Inicia sesión para sincronizar tu progreso en todos tus dispositivos
              </Text>

              {/* Google Sign In */}
              <Pressable 
                style={[styles.authButton, styles.googleButton]}
                onPress={handleGoogleLogin}
                disabled={isLoading}
              >
                <View style={styles.authButtonContent}>
                  <View style={styles.googleIconWrap}>
                    <Ionicons name="logo-google" size={wp(5)} color="#fff" />
                  </View>
                  <Text style={styles.authButtonText}>
                    {isLoading ? 'Conectando...' : 'Continuar con Google'}
                  </Text>
                </View>
              </Pressable>

              {/* Apple Sign In (iOS only display, works on both as demo) */}
              <Pressable 
                style={[styles.authButton, styles.appleButton]}
                onPress={handleAppleLogin}
                disabled={isLoading}
              >
                <View style={styles.authButtonContent}>
                  <Ionicons name="logo-apple" size={wp(5.5)} color="#000" />
                  <Text style={[styles.authButtonText, { color: '#000' }]}>
                    {isLoading ? 'Conectando...' : 'Continuar con Apple'}
                  </Text>
                </View>
              </Pressable>

              {/* Divider */}
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>o</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Demo Mode */}
              <Pressable 
                style={[styles.authButton, styles.demoButton]}
                onPress={handleDemoLogin}
              >
                <View style={styles.authButtonContent}>
                  <Ionicons name="flash-outline" size={wp(5)} color={Colors.primary} />
                  <Text style={[styles.authButtonText, { color: Colors.primary }]}>
                    Probar sin cuenta (Demo)
                  </Text>
                </View>
              </Pressable>
            </Animated.View>

            {/* Footer */}
            <Animated.View style={[styles.footer, contentAnimatedStyle]}>
              <Text style={styles.termsText}>
                Al continuar, aceptas nuestros{' '}
                <Text style={styles.termsLink}>Términos de Servicio</Text>
                {' '}y{' '}
                <Text style={styles.termsLink}>Política de Privacidad</Text>
              </Text>
            </Animated.View>
          </ScrollView>
        </SafeAreaView>
      </View>
    );
  }

  // Role Selection Screen (after auth)
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#000000', '#050810', '#000000']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.glowContainer}>
        <LinearGradient
          colors={['transparent', 'rgba(0, 255, 236, 0.03)', 'transparent']}
          style={styles.glowGradient}
        />
      </View>

      <SafeAreaView style={styles.safeArea}>
        {/* Welcome Header */}
        <Animated.View entering={FadeIn.duration(500)} style={styles.welcomeHeader}>
          <View style={styles.avatarPlaceholder}>
            <Ionicons name="person" size={wp(8)} color={Colors.primary} />
          </View>
          <Text style={styles.welcomeBackTitle}>¡Hola, {userName}!</Text>
          <Text style={styles.welcomeBackSubtitle}>Selecciona cómo usarás Pulso hoy</Text>
        </Animated.View>

        {/* Role Selection Cards */}
        <Animated.View style={[styles.cardsSection, contentAnimatedStyle]}>
          {/* Coach Card */}
          <Animated.View entering={FadeInDown.delay(200).duration(400)} style={coachAnimatedStyle}>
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
                  colors={['rgba(0, 212, 255, 0.1)', 'rgba(0, 212, 255, 0.03)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />
                <View style={styles.roleAccent} />
                <View style={styles.roleContent}>
                  <View style={[styles.roleIconContainer, { backgroundColor: 'rgba(0,212,255,0.15)' }]}>
                    <Ionicons name="clipboard" size={wp(7)} color={Colors.coach} />
                  </View>
                  <View style={styles.roleTextContainer}>
                    <Text style={styles.roleTitle}>Soy Entrenador</Text>
                    <Text style={styles.roleDescription}>
                      Gestiona atletas, planifica y monitorea
                    </Text>
                    <View style={styles.roleFeatures}>
                      <View style={styles.featureTag}>
                        <Ionicons name="people-outline" size={wp(3)} color={Colors.coach} />
                        <Text style={[styles.featureText, { color: Colors.coach }]}>Atletas</Text>
                      </View>
                      <View style={styles.featureTag}>
                        <Ionicons name="analytics-outline" size={wp(3)} color={Colors.coach} />
                        <Text style={[styles.featureText, { color: Colors.coach }]}>Métricas</Text>
                      </View>
                    </View>
                  </View>
                  <View style={[styles.roleArrow, { backgroundColor: 'rgba(0,212,255,0.15)' }]}>
                    <Ionicons name="chevron-forward" size={wp(6)} color={Colors.coach} />
                  </View>
                </View>
              </View>
            </Pressable>
          </Animated.View>

          {/* Athlete Card */}
          <Animated.View entering={FadeInDown.delay(350).duration(400)} style={athleteAnimatedStyle}>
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
                  colors={['rgba(0, 255, 236, 0.1)', 'rgba(0, 255, 236, 0.03)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />
                <View style={[styles.roleAccent, { backgroundColor: Colors.primary }]} />
                <View style={styles.roleContent}>
                  <View style={styles.roleIconContainer}>
                    <Ionicons name="fitness" size={wp(7)} color={Colors.primary} />
                  </View>
                  <View style={styles.roleTextContainer}>
                    <Text style={styles.roleTitle}>Soy Atleta</Text>
                    <Text style={styles.roleDescription}>
                      Sigue tu plan y registra tu progreso
                    </Text>
                    <View style={styles.roleFeatures}>
                      <View style={styles.featureTag}>
                        <Ionicons name="calendar-outline" size={wp(3)} color={Colors.primary} />
                        <Text style={styles.featureText}>Plan</Text>
                      </View>
                      <View style={styles.featureTag}>
                        <Ionicons name="trending-up-outline" size={wp(3)} color={Colors.primary} />
                        <Text style={styles.featureText}>Progreso</Text>
                      </View>
                    </View>
                  </View>
                  <View style={styles.roleArrow}>
                    <Ionicons name="chevron-forward" size={wp(6)} color={Colors.primary} />
                  </View>
                </View>
              </View>
            </Pressable>
          </Animated.View>
        </Animated.View>

        {/* Footer */}
        <Animated.View entering={FadeInDown.delay(500).duration(400)} style={styles.footer}>
          <Pressable onPress={() => setAuthState('landing')} style={styles.switchAccountBtn}>
            <Ionicons name="swap-horizontal" size={wp(4)} color={Colors.textMuted} />
            <Text style={styles.switchAccountText}>Cambiar cuenta</Text>
          </Pressable>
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
    height: hp(50),
  },
  glowGradient: {
    flex: 1,
  },
  logo: {
    width: wp(55),
    height: hp(14),
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: Spacing.xxl,
  },
  
  // Logo Section
  logoSection: {
    alignItems: 'center',
    paddingTop: hp(6),
    paddingBottom: Spacing.lg,
  },
  taglineSmall: {
    fontSize: Typography.sm,
    color: Colors.textTertiary,
    marginTop: Spacing.xs,
  },

  // Auth Section
  authSection: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: hp(5),
  },
  welcomeTitle: {
    fontSize: Typography.xxl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  welcomeSubtitle: {
    fontSize: Typography.md,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginBottom: Spacing.xxl,
    lineHeight: 22,
    paddingHorizontal: Spacing.lg,
  },

  // Auth Buttons
  authButton: {
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  authButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
    gap: Spacing.md,
  },
  authButtonText: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: '#fff',
  },
  googleButton: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  googleIconWrap: {
    width: wp(7),
    height: wp(7),
    borderRadius: wp(3.5),
    backgroundColor: 'rgba(66,133,244,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  appleButton: {
    backgroundColor: '#fff',
  },
  demoButton: {
    backgroundColor: 'rgba(0,255,236,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(0,255,236,0.3)',
  },

  // Divider
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  dividerText: {
    color: Colors.textMuted,
    paddingHorizontal: Spacing.md,
    fontSize: Typography.sm,
  },

  // Terms
  termsText: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: Spacing.md,
  },
  termsLink: {
    color: Colors.primary,
  },

  // Welcome Header (Role Select)
  welcomeHeader: {
    alignItems: 'center',
    paddingTop: hp(4),
    paddingBottom: Spacing.xl,
  },
  avatarPlaceholder: {
    width: wp(18),
    height: wp(18),
    borderRadius: wp(9),
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  welcomeBackTitle: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  welcomeBackSubtitle: {
    fontSize: Typography.md,
    color: Colors.textTertiary,
  },

  // Cards Section
  cardsSection: {
    flex: 1,
    justifyContent: 'center',
    gap: Spacing.lg,
  },
  roleCard: {
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    backgroundColor: Platform.OS === 'android' ? 'rgba(20, 20, 28, 0.95)' : 'transparent',
  },
  roleAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    backgroundColor: Colors.primary,
  },
  roleContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    paddingLeft: Spacing.xl,
    gap: Spacing.md,
  },
  roleIconContainer: {
    width: wp(14),
    height: wp(14),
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
    marginBottom: 4,
  },
  roleDescription: {
    fontSize: Typography.sm,
    color: Colors.textTertiary,
    marginBottom: Spacing.sm,
  },
  roleFeatures: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  featureTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    backgroundColor: 'rgba(0,255,236,0.08)',
    borderRadius: BorderRadius.full,
  },
  featureText: {
    fontSize: Typography.xs,
    color: Colors.primary,
    fontWeight: Typography.medium,
  },
  roleArrow: {
    width: wp(10),
    height: wp(10),
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Footer
  footer: {
    alignItems: 'center',
    paddingBottom: Spacing.xl,
  },
  footerText: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
  },
  switchAccountBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  switchAccountText: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
  },
});

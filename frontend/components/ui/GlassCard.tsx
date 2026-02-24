import React from 'react';
import { View, StyleSheet, ViewStyle, StyleProp, Pressable, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Colors, BorderRadius, Spacing, Shadows } from '../../constants/theme';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  accentColor?: string;
  intensity?: number;
  noPadding?: boolean;
  noAnimation?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  onPress,
  accentColor,
  intensity = 50,
  noPadding = false,
  noAnimation = false,
}) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!noAnimation) {
      scale.value = withSpring(0.98, { damping: 15 });
    }
    if (onPress) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handlePressOut = () => {
    if (!noAnimation) {
      scale.value = withSpring(1, { damping: 15 });
    }
  };

  const cardContent = (
    <View style={[
      styles.card,
      accentColor && { borderColor: accentColor },
      !noPadding && styles.padding,
      style,
    ]}>
      {Platform.OS === 'ios' ? (
        <BlurView intensity={intensity} style={StyleSheet.absoluteFill} tint="dark" />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.androidBlur]} />
      )}
      <View style={styles.content}>
        {children}
      </View>
    </View>
  );

  if (onPress) {
    return (
      <Animated.View style={animatedStyle}>
        <Pressable
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
        >
          {cardContent}
        </Pressable>
      </Animated.View>
    );
  }

  return cardContent;
};

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    ...Shadows.md,
  },
  padding: {
    padding: Spacing.lg,
  },
  androidBlur: {
    backgroundColor: 'rgba(30, 30, 40, 0.85)',
  },
  content: {
    position: 'relative',
    zIndex: 1,
  },
});

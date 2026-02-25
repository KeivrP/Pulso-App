import React from 'react';
import { Text, StyleSheet, ViewStyle, TextStyle, Pressable, ActivityIndicator, Platform, View } from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Colors, BorderRadius, Spacing, Typography } from '../../constants/theme';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

interface GlassButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  accentColor?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  size?: 'small' | 'medium' | 'large';
}

export const GlassButton: React.FC<GlassButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  accentColor = Colors.coach,
  icon,
  disabled = false,
  loading = false,
  style,
  textStyle,
  size = 'medium',
}) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.96, { damping: 15 });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15 });
  };

  const sizeStyles = {
    small: { height: wp(10), paddingHorizontal: Spacing.md },
    medium: { height: wp(13), paddingHorizontal: Spacing.lg },
    large: { height: wp(15), paddingHorizontal: Spacing.xl },
  };

  const textSizes = {
    small: Typography.sm,
    medium: Typography.md,
    large: Typography.lg,
  };

  const getBackgroundColor = () => {
    if (disabled) return 'rgba(50, 50, 60, 0.3)';
    switch (variant) {
      case 'primary': return accentColor;
      case 'secondary': return 'rgba(50, 50, 60, 0.6)';
      case 'danger': return 'rgba(255, 59, 48, 0.15)'; // Colors.error with opacity
      case 'ghost': return 'transparent';
      default: return accentColor;
    }
  };

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        style={[
          styles.button,
          sizeStyles[size],
          { backgroundColor: getBackgroundColor() },
          variant === 'ghost' && styles.ghostBorder,
          variant === 'danger' && { borderColor: 'rgba(255, 59, 48, 0.3)' },
          disabled && styles.disabled,
          style,
        ]}
      >
        {Platform.OS === 'ios' && variant === 'secondary' && (
          <BlurView intensity={30} style={StyleSheet.absoluteFill} tint="dark" />
        )}
        {loading ? (
          <ActivityIndicator color={Colors.textPrimary} />
        ) : (
          <View style={styles.content}>
            {icon && <View style={styles.icon}>{icon}</View>}
            <Text style={[
              styles.text,
              { fontSize: textSizes[size] },
              variant === 'primary' && styles.primaryText,
              variant === 'danger' && styles.dangerText,
              disabled && styles.disabledText,
              textStyle,
            ]}>
              {title}
            </Text>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    overflow: 'hidden',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  icon: {
    marginRight: Spacing.sm,
  },
  text: {
    color: Colors.textPrimary,
    fontWeight: Typography.semibold,
  },
  primaryText: {
    color: '#000',
    fontWeight: Typography.bold,
  },
  ghostBorder: {
    borderColor: Colors.border,
  },
  disabled: {
    opacity: 0.5,
  },
  disabledText: {
    color: Colors.textMuted,
  },
  dangerText: {
    color: Colors.error,
  },
});

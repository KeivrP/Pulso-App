import React from 'react';
import { Text, StyleSheet, ViewStyle, Pressable, Platform, View } from 'react-native';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Colors, BorderRadius, Spacing, Typography } from '../../constants/theme';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
  icon?: React.ReactNode;
  style?: ViewStyle;
  small?: boolean;
}

export const Chip: React.FC<ChipProps> = ({
  label,
  selected = false,
  onPress,
  variant = 'default',
  icon,
  style,
  small = false,
}) => {
  const variantColors = {
    default: Colors.surface,
    success: Colors.success,
    warning: Colors.warning,
    error: Colors.error,
    info: Colors.info,
  };
  
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.();
  };
  
  const content = (
    <View style={[
      styles.chip,
      small && styles.chipSmall,
      selected && styles.selected,
      selected && { borderColor: variantColors[variant] },
      variant !== 'default' && !selected && { borderColor: `${variantColors[variant]}40` },
      style,
    ]}>
      {Platform.OS === 'ios' && (
        <BlurView intensity={20} style={StyleSheet.absoluteFill} tint="dark" />
      )}
      <View style={styles.content}>
        {icon && <View style={styles.icon}>{icon}</View>}
        <Text style={[
          styles.label,
          small && styles.labelSmall,
          selected && { color: variantColors[variant] },
        ]}>
          {label}
        </Text>
      </View>
    </View>
  );
  
  if (onPress) {
    return (
      <Pressable onPress={handlePress}>
        {content}
      </Pressable>
    );
  }
  
  return content;
};

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: 'rgba(50, 50, 60, 0.5)',
    overflow: 'hidden',
  },
  chipSmall: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  selected: {
    backgroundColor: 'rgba(0, 212, 255, 0.15)',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  icon: {
    marginRight: Spacing.xs,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: Typography.sm,
    fontWeight: Typography.medium,
  },
  labelSmall: {
    fontSize: Typography.xs,
  },
});

import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, BorderRadius } from '../../constants/theme';

type CellStatus = 'completed' | 'missed' | 'partial' | 'rest' | 'pending';

interface HeatmapCellProps {
  status: CellStatus;
  size?: 'small' | 'medium' | 'large';
  style?: ViewStyle;
  glow?: boolean;
}

export const HeatmapCell: React.FC<HeatmapCellProps> = ({
  status,
  size = 'medium',
  style,
  glow = true,
}) => {
  const sizeStyles = {
    small: { width: 24, height: 24 },
    medium: { width: 32, height: 32 },
    large: { width: 40, height: 40 },
  };
  
  const iconSizes = {
    small: 12,
    medium: 16,
    large: 20,
  };
  
  const statusConfig = {
    completed: { bg: Colors.success, icon: 'checkmark' as const, iconColor: '#000' },
    missed: { bg: Colors.error, icon: 'close' as const, iconColor: '#fff' },
    partial: { bg: Colors.warning, icon: 'remove' as const, iconColor: '#000' },
    rest: { bg: 'rgba(100, 100, 120, 0.5)', icon: 'remove' as const, iconColor: Colors.textMuted },
    pending: { bg: 'rgba(50, 50, 60, 0.5)', icon: null, iconColor: '' },
  };
  
  const config = statusConfig[status];
  
  return (
    <View style={[
      styles.cell,
      sizeStyles[size],
      { backgroundColor: config.bg },
      glow && status !== 'pending' && status !== 'rest' && {
        shadowColor: config.bg,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.6,
        shadowRadius: 8,
        elevation: 4,
      },
      style,
    ]}>
      {config.icon && (
        <Ionicons name={config.icon} size={iconSizes[size]} color={config.iconColor} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  cell: {
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

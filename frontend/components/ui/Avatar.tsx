import React from 'react';
import { View, Text, StyleSheet, ViewStyle, Image } from 'react-native';
import { Colors, BorderRadius, Typography } from '../../constants/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

interface AvatarProps {
  initials: string;
  imageUrl?: string;
  size?: 'small' | 'medium' | 'large' | 'xlarge';
  variant?: 'coach' | 'athlete' | 'neutral';
  style?: ViewStyle;
  status?: 'active' | 'injured' | 'vacation';
}

export const Avatar: React.FC<AvatarProps> = ({
  initials,
  imageUrl,
  size = 'medium',
  variant = 'neutral',
  style,
  status,
}) => {
  const sizeStyles = {
    small: { width: wp(8), height: wp(8), fontSize: Typography.xs },
    medium: { width: wp(12), height: wp(12), fontSize: Typography.md },
    large: { width: wp(16), height: wp(16), fontSize: Typography.xl },
    xlarge: { width: wp(24), height: wp(24), fontSize: Typography.xxxl },
  };

  const getGradient = (): [string, string] => {
    switch (variant) {
      case 'coach': return [Colors.coach, '#0088cc'];
      case 'athlete': return [Colors.athlete, '#cc4400'];
      default: return ['#4a4a6a', '#2a2a4a'];
    }
  };

  const statusColors = {
    active: Colors.success,
    injured: Colors.error,
    vacation: Colors.warning,
  };

  return (
    <View style={[styles.container, style]}>
      <View style={[
        styles.avatar,
        { width: sizeStyles[size].width, height: sizeStyles[size].height },
      ]}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={StyleSheet.absoluteFill} />
        ) : (
          <>
            <LinearGradient
              colors={getGradient()}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <Text style={[
              styles.initials,
              { fontSize: sizeStyles[size].fontSize },
            ]}>
              {initials}
            </Text>
          </>
        )}
      </View>
      {status && (
        <View style={[
          styles.statusDot,
          { backgroundColor: statusColors[status] },
          size === 'small' && styles.statusDotSmall,
        ]} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  avatar: {
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  initials: {
    color: Colors.textPrimary,
    fontWeight: Typography.bold,
  },
  statusDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: wp(3.5),
    height: wp(3.5),
    borderRadius: BorderRadius.full,
    borderWidth: 2,
    borderColor: Colors.background,
  },
  statusDotSmall: {
    width: wp(2.5),
    height: wp(2.5),
  },
});

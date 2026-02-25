import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { GlassCard, Avatar } from '../../components/ui';
import { mockAlerts } from '../../constants/mockData';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

export default function AlertsScreen() {
  const handleAlertPress = (alert: typeof mockAlerts[0]) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (alert.athleteId) {
      router.push(`/(coach)/athlete/${alert.athleteId}`);
    }
  };
  
  const getAlertConfig = (type: string) => {
    switch (type) {
      case 'danger':
        return { icon: 'alert-circle', color: Colors.error, bg: `${Colors.error}20` };
      case 'warning':
        return { icon: 'warning', color: Colors.warning, bg: `${Colors.warning}20` };
      case 'success':
        return { icon: 'trophy', color: Colors.success, bg: `${Colors.success}20` };
      case 'info':
        return { icon: 'information-circle', color: Colors.info, bg: `${Colors.info}20` };
      default:
        return { icon: 'ellipse', color: Colors.textMuted, bg: Colors.surface };
    }
  };
  
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={wp(7)} color={Colors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>Alertas del día</Text>
        <View style={styles.badgeContainer}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{mockAlerts.length}</Text>
          </View>
        </View>
      </Animated.View>
      
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {mockAlerts.map((alert, index) => {
          const config = getAlertConfig(alert.type);
          return (
            <Animated.View 
              key={alert.id}
              entering={FadeInDown.delay(index * 100).duration(400)}
            >
              <GlassCard
                style={styles.alertCard}
                onPress={() => handleAlertPress(alert)}
                accentColor={config.color}
              >
                <View style={styles.alertContent}>
                  <View style={[
                    styles.alertIcon,
                    { backgroundColor: config.bg }
                  ]}>
                    <Ionicons 
                      name={config.icon as any} 
                      size={wp(6)} 
                      color={config.color} 
                    />
                  </View>
                  <View style={styles.alertInfo}>
                    <View style={styles.alertHeader}>
                      <Text style={styles.alertAthlete}>{alert.athleteName}</Text>
                      <Text style={styles.alertTime}>{alert.timestamp}</Text>
                    </View>
                    <Text style={styles.alertTitle}>{alert.title}</Text>
                    <Text style={styles.alertMessage} numberOfLines={2}>
                      {alert.message}
                    </Text>
                    {alert.action && (
                      <Text style={[styles.alertAction, { color: config.color }]}>
                        {alert.action} →
                      </Text>
                    )}
                  </View>
                </View>
              </GlassCard>
            </Animated.View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  backButton: {
    padding: Spacing.xs,
  },
  headerTitle: {
    flex: 1,
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginLeft: Spacing.sm,
  },
  badgeContainer: {
    padding: Spacing.xs,
  },
  badge: {
    backgroundColor: Colors.error,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    minWidth: 24,
    alignItems: 'center',
  },
  badgeText: {
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    color: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: hp(5),
  },
  alertCard: {
    marginBottom: Spacing.md,
  },
  alertContent: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  alertIcon: {
    width: wp(12),
    height: wp(12),
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertInfo: {
    flex: 1,
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  alertAthlete: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
  alertTime: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
  },
  alertTitle: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  alertMessage: {
    fontSize: Typography.sm,
    color: Colors.textTertiary,
    lineHeight: 18,
  },
  alertAction: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    marginTop: Spacing.sm,
  },
});

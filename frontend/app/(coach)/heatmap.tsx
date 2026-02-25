import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { GlassCard, Avatar, HeatmapCell, Chip } from '../../components/ui';
import { mockAthletes, mockWeeklyCompliance, mockAlerts, coach } from '../../constants/mockData';
import { useStore } from '../../store/useStore';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

const DAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

export default function HeatmapScreen() {
  const { currentWeek, setCurrentWeek } = useStore();

  const handleWeekChange = (direction: 'prev' | 'next') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentWeek(direction === 'prev' ? Math.max(1, currentWeek - 1) : Math.min(16, currentWeek + 1));
  };

  const handleAthletePress = (athleteId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/(coach)/athlete/${athleteId}`);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Mapa de Calor</Text>
          <Text style={styles.headerSubtitle}>Cumplimiento semanal</Text>
        </View>
        <View style={styles.headerRight}>
          <Pressable onPress={() => router.push('/(coach)/profile')} style={styles.profileButton}>
            <Image source={coach.avatar} style={styles.coachAvatar} />
          </Pressable>
          <Pressable onPress={() => router.push('/(coach)/alerts')} style={styles.alertButton}>
            <View style={styles.alertBadge}>
              <Ionicons name="notifications" size={wp(6)} color={Colors.coach} />
              <View style={styles.alertDot} />
            </View>
          </Pressable>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(100).duration(400)}>
        <GlassCard style={styles.weekSelector}>
          <View style={styles.weekSelectorContent}>
            <Pressable onPress={() => handleWeekChange('prev')} style={styles.weekArrow}>
              <Ionicons name="chevron-back" size={wp(6)} color={Colors.textSecondary} />
            </Pressable>
            <View style={styles.weekInfo}>
              <Text style={styles.weekLabel}>SEMANA</Text>
              <Text style={styles.weekNumber}>{currentWeek}</Text>
            </View>
            <Pressable onPress={() => handleWeekChange('next')} style={styles.weekArrow}>
              <Ionicons name="chevron-forward" size={wp(6)} color={Colors.textSecondary} />
            </Pressable>
          </View>
        </GlassCard>
      </Animated.View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Heatmap Table */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)}>
          <GlassCard style={styles.heatmapCard}>
            <Text style={styles.sectionTitle}>Cumplimiento</Text>

            {/* Days Header */}
            <View style={styles.heatmapHeader}>
              <View style={styles.athleteNameCol} />
              {DAYS.map((day) => (
                <View key={day} style={styles.dayCol}>
                  <Text style={styles.dayLabel}>{day}</Text>
                </View>
              ))}
            </View>

            {/* Athletes Rows */}
            {mockAthletes.slice(0, 5).map((athlete, index) => (
              <Pressable
                key={athlete.id}
                onPress={() => handleAthletePress(athlete.id)}
                style={styles.heatmapRow}
              >
                <View style={styles.athleteNameCol}>
                  <Avatar initials={athlete.initials} size="small" variant="coach" />
                  <Text style={styles.athleteName} numberOfLines={1}>
                    {athlete.name.split(' ')[0]}
                  </Text>
                </View>
                {mockWeeklyCompliance[athlete.id]?.map((day, dayIndex) => (
                  <View key={dayIndex} style={styles.dayCol}>
                    <HeatmapCell status={day.status} size="small" />
                  </View>
                ))}
              </Pressable>
            ))}
          </GlassCard>
        </Animated.View>

        {/* Legend */}
        <Animated.View entering={FadeInDown.delay(300).duration(400)} style={styles.legendContainer}>
          <Chip label="OK" variant="success" small />
          <Chip label="Faltó" variant="error" small />
          <Chip label="Nota" variant="warning" small />
          <Chip label="Descanso" small />
        </Animated.View>

        {/* Alerts Preview */}
        <Animated.View entering={FadeInDown.delay(400).duration(400)}>
          <Text style={styles.sectionTitle}>Alertas del día</Text>
          {mockAlerts.slice(0, 2).map((alert) => (
            <GlassCard
              key={alert.id}
              style={styles.alertCard}
              onPress={() => router.push(`/(coach)/athlete/${alert.athleteId}`)}
            >
              <View style={styles.alertHeader}>
                <View style={[
                  styles.alertIcon,
                  { backgroundColor: alert.type === 'danger' ? Colors.error : alert.type === 'warning' ? Colors.warning : Colors.success }
                ]}>
                  <Ionicons
                    name={alert.type === 'danger' ? 'alert-circle' : alert.type === 'warning' ? 'warning' : 'trophy'}
                    size={wp(4)}
                    color="#000"
                  />
                </View>
                <View style={styles.alertContent}>
                  <Text style={styles.alertTitle}>{alert.athleteName}</Text>
                  <Text style={styles.alertMessage} numberOfLines={2}>{alert.message}</Text>
                </View>
              </View>
            </GlassCard>
          ))}
        </Animated.View>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  headerTitle: {
    fontSize: Typography.xxl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  headerSubtitle: {
    fontSize: Typography.sm,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  profileButton: {
    padding: Spacing.xs,
  },
  alertButton: {
    padding: Spacing.sm,
  },
  alertBadge: {
    position: 'relative',
  },
  alertDot: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: wp(2),
    height: wp(2),
    borderRadius: wp(1),
    backgroundColor: Colors.error,
  },
  weekSelector: {
    marginHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  weekSelectorContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  weekArrow: {
    padding: Spacing.sm,
  },
  coachAvatar: {
    width: wp(10),
    height: wp(10),
    borderRadius: wp(5),
  },
  weekInfo: {
    alignItems: 'center',
  },
  weekLabel: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
    letterSpacing: 1,
  },
  weekNumber: {
    fontSize: Typography.xxl,
    fontWeight: Typography.bold,
    color: Colors.coach,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: hp(15),
  },
  heatmapCard: {
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  heatmapHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  athleteNameCol: {
    width: wp(25),
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  dayCol: {
    flex: 1,
    alignItems: 'center',
  },
  dayLabel: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
    color: Colors.textMuted,
  },
  heatmapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  athleteName: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    flex: 1,
  },
  legendContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  alertCard: {
    marginBottom: Spacing.sm,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  alertIcon: {
    width: wp(8),
    height: wp(8),
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  alertMessage: {
    fontSize: Typography.sm,
    color: Colors.textTertiary,
    lineHeight: 18,
  },
});

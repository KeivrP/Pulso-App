import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Colors, Spacing, BorderRadius, Typography } from '../../../constants/theme';
import { GlassCard, GlassButton, Avatar, Chip } from '../../../components/ui';
import { mockAthletes, mockSessions } from '../../../constants/mockData';

export default function AthleteProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const athlete = mockAthletes.find(a => a.id === id);

  if (!athlete) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Atleta no encontrado</Text>
      </SafeAreaView>
    );
  }

  const completedSessions = mockSessions.filter(s => s.completed);

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active': return 'Activo';
      case 'injured': return 'Lesionado';
      case 'vacation': return 'Vacaciones';
      default: return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return Colors.success;
      case 'injured': return Colors.error;
      case 'vacation': return Colors.warning;
      default: return Colors.textMuted;
    }
  };

  const getRPEColor = (rpe: number) => {
    if (rpe <= 4) return Colors.success;
    if (rpe <= 6) return Colors.warning;
    return Colors.error;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color={Colors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>Perfil</Text>
        <Pressable style={styles.moreButton}>
          <Ionicons name="ellipsis-horizontal" size={24} color={Colors.textPrimary} />
        </Pressable>
      </Animated.View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Profile Card */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)}>
          <GlassCard style={styles.profileCard}>
            <View style={styles.profileHeader}>
              <Avatar initials={athlete.initials} size="xlarge" variant="coach" />
              <View style={styles.profileInfo}>
                <Text style={styles.profileName}>{athlete.name}</Text>
                <Text style={styles.profileMeta}>{athlete.group} · {athlete.goal}</Text>
                <View style={[
                  styles.statusBadge,
                  { backgroundColor: `${getStatusColor(athlete.status)}20` }
                ]}>
                  <View style={[
                    styles.statusDot,
                    { backgroundColor: getStatusColor(athlete.status) }
                  ]} />
                  <Text style={[
                    styles.statusText,
                    { color: getStatusColor(athlete.status) }
                  ]}>
                    {getStatusLabel(athlete.status)}
                  </Text>
                </View>
              </View>
            </View>

            {/* Stats */}
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{athlete.vam}</Text>
                <Text style={styles.statLabel}>VAM km/h</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{athlete.fcMax}</Text>
                <Text style={styles.statLabel}>FC MAX</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: Colors.coach }]}>{athlete.compliance}%</Text>
                <Text style={styles.statLabel}>CUMPL.</Text>
              </View>
            </View>
          </GlassCard>
        </Animated.View>

        {/* Note Card */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)}>
          <GlassCard style={styles.noteCard} accentColor={Colors.warning}>
            <View style={styles.noteHeader}>
              <Ionicons name="chatbubble" size={20} color={Colors.warning} />
              <Text style={styles.noteTitle}>Nota de hoy</Text>
            </View>
            <Text style={styles.noteText}>
              &quot;Me dolió el gemelo derecho al final del rodaje. ¿Sigo con las series mañana?&quot;
            </Text>
          </GlassCard>
        </Animated.View>

        {/* Actions */}
        <Animated.View entering={FadeInDown.delay(300).duration(400)} style={styles.actionsRow}>
          <GlassButton
            title="Mensaje"
            onPress={() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)}
            variant="secondary"
            icon={<Ionicons name="chatbubble-outline" size={18} color={Colors.textPrimary} />}
            style={styles.actionButton}
          />
          <GlassButton
            title="Editar plan"
            onPress={() => router.push('/(coach)/planner')}
            variant="secondary"
            icon={<Ionicons name="calendar-outline" size={18} color={Colors.textPrimary} />}
            style={styles.actionButton}
          />
        </Animated.View>

        {/* Recent Sessions */}
        <Animated.View entering={FadeInDown.delay(400).duration(400)}>
          <Text style={styles.sectionTitle}>Últimas sesiones</Text>
          {completedSessions.map((session) => (
            <GlassCard key={session.id} style={styles.sessionCard}>
              <View style={styles.sessionHeader}>
                <View>
                  <Text style={styles.sessionDate}>
                    {new Date(session.date).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' })}
                  </Text>
                  <Text style={styles.sessionTitle}>{session.title}</Text>
                </View>
                {session.rpe && (
                  <View style={[
                    styles.rpeBadge,
                    { backgroundColor: `${getRPEColor(session.rpe)}20` }
                  ]}>
                    <Text style={[
                      styles.rpeText,
                      { color: getRPEColor(session.rpe) }
                    ]}>
                      RPE {session.rpe}
                    </Text>
                  </View>
                )}
              </View>
              {session.note && (
                <Text style={styles.sessionNote} numberOfLines={2}>
                  &quot;{session.note}&quot;
                </Text>
              )}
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  backButton: {
    padding: Spacing.xs,
  },
  headerTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
  moreButton: {
    padding: Spacing.xs,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: 120,
  },
  errorText: {
    color: Colors.textPrimary,
    fontSize: Typography.lg,
    textAlign: 'center',
    marginTop: Spacing.xxl,
  },
  profileCard: {
    marginBottom: Spacing.md,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: Typography.xxl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  profileMeta: {
    fontSize: Typography.md,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    marginTop: Spacing.sm,
    gap: Spacing.xs,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: Typography.sm,
    fontWeight: Typography.medium,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: Typography.xxl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  statLabel: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: Colors.border,
  },
  noteCard: {
    marginBottom: Spacing.md,
  },
  noteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  noteTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.warning,
  },
  noteText: {
    fontSize: Typography.md,
    color: Colors.textSecondary,
    fontStyle: 'italic',
    lineHeight: 22,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  actionButton: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  sessionCard: {
    marginBottom: Spacing.sm,
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  sessionDate: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
    textTransform: 'capitalize',
  },
  sessionTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginTop: 2,
  },
  rpeBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  rpeText: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
  },
  sessionNote: {
    fontSize: Typography.sm,
    color: Colors.textTertiary,
    fontStyle: 'italic',
    marginTop: Spacing.sm,
  },
});

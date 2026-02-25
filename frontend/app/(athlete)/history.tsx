import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { GlassCard, Chip } from '../../components/ui';
import { mockSessions } from '../../constants/mockData';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

export default function HistoryScreen() {
  const completedSessions = mockSessions.filter(s => s.completed).reverse();

  const getRPEColor = (rpe: number) => {
    if (rpe <= 4) return Colors.success;
    if (rpe <= 6) return Colors.warning;
    return Colors.error;
  };

  const getSessionTypeColor = (type: string) => {
    switch (type) {
      case 'series': return Colors.error;
      case 'fondo': return Colors.success;
      case 'rodaje': return Colors.info;
      case 'umbral': return Colors.warning;
      case 'descanso': return Colors.textMuted;
      default: return Colors.primary;
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
        <Text style={styles.headerTitle}>Mi Historial</Text>
      </Animated.View>

      {/* Mini Calendar */}
      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.calendarRow}>
        {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((day, i) => (
          <View key={i} style={styles.calendarDay}>
            <Text style={styles.calendarDayLabel}>{day}</Text>
          </View>
        ))}
      </Animated.View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Timeline */}
        {completedSessions.map((session, index) => (
          <Animated.View
            key={session.id}
            entering={FadeInDown.delay(index * 100).duration(400)}
          >
            <View style={styles.timelineItem}>
              {/* Timeline Line */}
              <View style={styles.timelineLine}>
                <View style={[
                  styles.timelineDot,
                  { backgroundColor: getSessionTypeColor(session.type) }
                ]} />
                {index < completedSessions.length - 1 && (
                  <View style={styles.timelineConnector} />
                )}
              </View>

              {/* Session Card */}
              <GlassCard style={styles.historyCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.dateBadge}>
                    <Text style={styles.dateDay}>
                      {format(new Date(session.date), 'EEE', { locale: es }).toUpperCase()}
                    </Text>
                    <Text style={styles.dateNumber}>
                      {format(new Date(session.date), 'd')}
                    </Text>
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={styles.sessionTitle}>{session.title}</Text>
                    <View style={styles.sessionMeta}>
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
                  </View>
                </View>

                <View style={styles.statsRow}>
                  <View style={styles.statItem}>
                    <Ionicons name="time-outline" size={wp(4)} color={Colors.textMuted} />
                    <Text style={styles.statText}>{session.actualTime || session.duration}</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Ionicons name="navigate-outline" size={wp(4)} color={Colors.textMuted} />
                    <Text style={styles.statText}>{session.actualDistance || session.distance}</Text>
                  </View>
                </View>

                {session.note && (
                  <View style={styles.noteContainer}>
                    <Text style={styles.noteText}>&quot;{session.note}&quot;</Text>
                  </View>
                )}
              </GlassCard>
            </View>
          </Animated.View>
        ))}

        {completedSessions.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="time-outline" size={wp(12)} color={Colors.textMuted} />
            <Text style={styles.emptyText}>Aún no hay sesiones completadas</Text>
          </View>
        )}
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
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  headerTitle: {
    fontSize: Typography.xxl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  calendarRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  calendarDay: {
    flex: 1,
    alignItems: 'center',
  },
  calendarDayLabel: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
    color: Colors.textMuted,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: hp(15),
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
  },
  timelineLine: {
    width: wp(6),
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  timelineDot: {
    width: wp(3),
    height: wp(3),
    borderRadius: wp(1.5),
  },
  timelineConnector: {
    flex: 1,
    width: wp(0.5),
    backgroundColor: Colors.border,
    marginVertical: 4,
  },
  historyCard: {
    flex: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  dateBadge: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 107, 53, 0.15)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.md,
  },
  dateDay: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
    color: Colors.primary,
  },
  dateNumber: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.primary,
  },
  cardInfo: {
    flex: 1,
  },
  sessionTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  sessionMeta: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  rpeBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  rpeText: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  statText: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
  },
  noteContainer: {
    padding: Spacing.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: BorderRadius.md,
  },
  noteText: {
    fontSize: Typography.sm,
    color: Colors.textTertiary,
    fontStyle: 'italic',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxl,
  },
  emptyText: {
    fontSize: Typography.md,
    color: Colors.textMuted,
    marginTop: Spacing.md,
  },
});

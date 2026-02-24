import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { format, addDays, startOfWeek, isSameDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { GlassCard, Chip } from '../../components/ui';
import { mockSessions } from '../../constants/mockData';

export default function PlanScreen() {
  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const [selectedDay, setSelectedDay] = useState(today);
  const [expandedSession, setExpandedSession] = useState<string | null>(null);

  const getSessionForDate = (date: Date) => {
    return mockSessions.find(s => isSameDay(new Date(s.date), date));
  };

  const handleDayPress = (day: Date) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedDay(day);
  };

  const toggleSession = (sessionId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExpandedSession(expandedSession === sessionId ? null : sessionId);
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

  const getRPEColor = (rpe: number) => {
    if (rpe <= 4) return Colors.success;
    if (rpe <= 6) return Colors.warning;
    return Colors.error;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
        <Text style={styles.headerTitle}>Mi Plan</Text>
        <Text style={styles.headerSubtitle}>Sem 8 de 16</Text>
      </Animated.View>

      {/* Week Picker */}
      <Animated.View entering={FadeInDown.delay(100).duration(400)}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.weekPicker}
        >
          {weekDays.map((day, index) => {
            const isSelected = isSameDay(day, selectedDay);
            const isToday = isSameDay(day, today);
            const session = getSessionForDate(day);

            return (
              <Pressable
                key={index}
                onPress={() => handleDayPress(day)}
                style={[
                  styles.dayButton,
                  isSelected && styles.dayButtonSelected,
                ]}
              >
                <Text style={[
                  styles.dayName,
                  isSelected && styles.dayNameSelected,
                ]}>
                  {format(day, 'EEE', { locale: es })}
                </Text>
                <View style={[
                  styles.dayNumber,
                  isToday && styles.dayNumberToday,
                ]}>
                  <Text style={[
                    styles.dayNumberText,
                    isSelected && styles.dayNumberTextSelected,
                    isToday && styles.dayNumberTextToday,
                  ]}>
                    {format(day, 'd')}
                  </Text>
                </View>
                {session && (
                  <View style={[
                    styles.sessionIndicator,
                    { backgroundColor: getSessionTypeColor(session.type) },
                    session.completed && styles.sessionIndicatorCompleted,
                  ]} />
                )}
              </Pressable>
            );
          })}
        </ScrollView>
      </Animated.View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Sessions List */}
        {weekDays.map((day, index) => {
          const session = getSessionForDate(day);
          if (!session) return null;

          const isExpanded = expandedSession === session.id;
          const isToday = isSameDay(day, today);

          return (
            <Animated.View
              key={session.id}
              entering={FadeInDown.delay(index * 50).duration(400)}
            >
              <GlassCard
                style={[
                  styles.sessionCard,
                  session.completed && styles.sessionCardCompleted,
                ]}
                onPress={() => toggleSession(session.id)}
                accentColor={isToday ? Colors.primary : undefined}
              >
                <View style={styles.sessionHeader}>
                  <View style={styles.sessionLeft}>
                    <Text style={[
                      styles.sessionDay,
                      isToday && { color: Colors.primary }
                    ]}>
                      {isToday ? 'HOY' : format(day, 'EEE d', { locale: es }).toUpperCase()}
                    </Text>
                    <Text style={[
                      styles.sessionTitle,
                      session.completed && styles.sessionTitleCompleted,
                    ]}>
                      {session.title}
                    </Text>
                  </View>
                  <View style={styles.sessionRight}>
                    {session.completed ? (
                      <View style={styles.completedBadge}>
                        <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
                        {session.rpe && (
                          <Text style={[
                            styles.rpeText,
                            { color: getRPEColor(session.rpe) }
                          ]}>
                            RPE {session.rpe}
                          </Text>
                        )}
                      </View>
                    ) : (
                      <View style={[
                        styles.typeBadge,
                        { backgroundColor: `${getSessionTypeColor(session.type)}30` }
                      ]}>
                        <Text style={[
                          styles.typeText,
                          { color: getSessionTypeColor(session.type) }
                        ]}>
                          {session.type}
                        </Text>
                      </View>
                    )}
                    <Ionicons
                      name={isExpanded ? 'chevron-up' : 'chevron-down'}
                      size={20}
                      color={Colors.textMuted}
                    />
                  </View>
                </View>

                {isExpanded && (
                  <Animated.View entering={FadeIn.duration(200)} style={styles.sessionDetails}>
                    <Text style={styles.sessionDescription}>
                      {session.description}
                    </Text>
                    <View style={styles.sessionMeta}>
                      <Chip
                        label={session.completed ? session.actualTime || session.duration : session.duration}
                        small
                        icon={<Ionicons name="time-outline" size={12} color={Colors.textSecondary} />}
                      />
                      <Chip
                        label={session.completed ? session.actualDistance || session.distance : session.distance}
                        small
                        icon={<Ionicons name="navigate-outline" size={12} color={Colors.textSecondary} />}
                      />
                      <Chip label={session.zone} small />
                    </View>
                    {session.note && (
                      <View style={styles.noteContainer}>
                        <Ionicons name="chatbubble" size={14} color={Colors.textMuted} />
                        <Text style={styles.noteText}>&quot;{session.note}&quot;</Text>
                      </View>
                    )}
                  </Animated.View>
                )}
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
  weekPicker: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
    gap: Spacing.sm,
  },
  dayButton: {
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    backgroundColor: 'rgba(50, 50, 60, 0.3)',
    minWidth: 52,
  },
  dayButtonSelected: {
    backgroundColor: 'rgba(255, 107, 53, 0.2)',
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  dayName: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    marginBottom: Spacing.xs,
  },
  dayNameSelected: {
    color: Colors.primary,
  },
  dayNumber: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNumberToday: {
    backgroundColor: Colors.primary,
  },
  dayNumberText: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
  dayNumberTextSelected: {
    color: Colors.primary,
  },
  dayNumberTextToday: {
    color: '#000',
  },
  sessionIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: Spacing.xs,
  },
  sessionIndicatorCompleted: {
    opacity: 0.5,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: 120,
  },
  sessionCard: {
    marginBottom: Spacing.md,
  },
  sessionCardCompleted: {
    opacity: 0.8,
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  sessionLeft: {
    flex: 1,
  },
  sessionDay: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
    color: Colors.textMuted,
    marginBottom: 2,
  },
  sessionTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
  sessionTitleCompleted: {
    textDecorationLine: 'line-through',
    color: Colors.textTertiary,
  },
  sessionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  rpeText: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
  },
  typeBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  typeText: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
    textTransform: 'capitalize',
  },
  sessionDetails: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  sessionDescription: {
    fontSize: Typography.sm,
    color: Colors.textTertiary,
    lineHeight: 20,
    marginBottom: Spacing.md,
  },
  sessionMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  noteContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    marginTop: Spacing.md,
    padding: Spacing.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: BorderRadius.md,
  },
  noteText: {
    flex: 1,
    fontSize: Typography.sm,
    color: Colors.textTertiary,
    fontStyle: 'italic',
  },
});

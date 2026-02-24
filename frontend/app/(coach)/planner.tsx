import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { format, addDays, startOfWeek, isSameDay, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, getDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { GlassCard, GlassButton, Avatar, Chip } from '../../components/ui';
import { mockAthletes, mockSessions } from '../../constants/mockData';
import { useStore } from '../../store/useStore';

export default function PlannerScreen() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedAthlete, setSelectedAthlete] = useState(mockAthletes[0]);
  const [showAthleteModal, setShowAthleteModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  
  const today = new Date();
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: startDate, end: addDays(startDate, 41) });
  
  const weekDays = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  
  const handlePrevMonth = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentMonth(subMonths(currentMonth, 1));
  };
  
  const handleNextMonth = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentMonth(addMonths(currentMonth, 1));
  };
  
  const handleDatePress = (date: Date) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedDate(date);
  };
  
  const handleAthleteSelect = (athlete: typeof mockAthletes[0]) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedAthlete(athlete);
    setShowAthleteModal(false);
  };
  
  const getSessionForDate = (date: Date) => {
    return mockSessions.find(s => isSameDay(new Date(s.date), date));
  };
  
  const getSessionTypeColor = (type: string) => {
    switch (type) {
      case 'series': return Colors.error;
      case 'fondo': return Colors.success;
      case 'rodaje': return Colors.info;
      case 'umbral': return Colors.warning;
      case 'descanso': return Colors.textMuted;
      default: return Colors.textTertiary;
    }
  };
  
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
        <Text style={styles.headerTitle}>Planificador</Text>
      </Animated.View>
      
      {/* Athlete Selector */}
      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.selectorContainer}>
        <GlassCard 
          style={styles.athleteSelector} 
          onPress={() => setShowAthleteModal(true)}
        >
          <View style={styles.selectorContent}>
            <Text style={styles.selectorLabel}>Atleta:</Text>
            <View style={styles.selectedAthlete}>
              <Avatar initials={selectedAthlete.initials} size="small" variant="coach" />
              <Text style={styles.selectedName}>{selectedAthlete.name}</Text>
              <Ionicons name="chevron-down" size={20} color={Colors.textSecondary} />
            </View>
          </View>
        </GlassCard>
      </Animated.View>
      
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Month Header */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)}>
          <GlassCard style={styles.calendarCard}>
            <View style={styles.monthHeader}>
              <Pressable onPress={handlePrevMonth} style={styles.monthArrow}>
                <Ionicons name="chevron-back" size={24} color={Colors.textSecondary} />
              </Pressable>
              <Text style={styles.monthTitle}>
                {format(currentMonth, 'MMMM yyyy', { locale: es })}
              </Text>
              <Pressable onPress={handleNextMonth} style={styles.monthArrow}>
                <Ionicons name="chevron-forward" size={24} color={Colors.textSecondary} />
              </Pressable>
            </View>
            
            {/* Week Days Header */}
            <View style={styles.weekDaysRow}>
              {weekDays.map((day) => (
                <View key={day} style={styles.weekDayCell}>
                  <Text style={styles.weekDayLabel}>{day}</Text>
                </View>
              ))}
            </View>
            
            {/* Calendar Grid */}
            <View style={styles.calendarGrid}>
              {days.map((day, index) => {
                const isCurrentMonth = day.getMonth() === currentMonth.getMonth();
                const isToday = isSameDay(day, today);
                const isSelected = selectedDate && isSameDay(day, selectedDate);
                const session = getSessionForDate(day);
                
                return (
                  <Pressable
                    key={index}
                    onPress={() => handleDatePress(day)}
                    style={[
                      styles.dayCell,
                      isSelected && styles.dayCellSelected,
                    ]}
                  >
                    <View style={[
                      styles.dayNumber,
                      isToday && styles.todayCircle,
                    ]}>
                      <Text style={[
                        styles.dayText,
                        !isCurrentMonth && styles.dayTextMuted,
                        isToday && styles.dayTextToday,
                      ]}>
                        {format(day, 'd')}
                      </Text>
                    </View>
                    {session && isCurrentMonth && (
                      <View style={[
                        styles.sessionDot,
                        { backgroundColor: getSessionTypeColor(session.type) }
                      ]} />
                    )}
                  </Pressable>
                );
              })}
            </View>
          </GlassCard>
        </Animated.View>
        
        {/* Selected Day Session */}
        {selectedDate && (
          <Animated.View entering={FadeInDown.duration(300)}>
            <Text style={styles.sectionTitle}>
              {format(selectedDate, "EEEE d 'de' MMMM", { locale: es })}
            </Text>
            {getSessionForDate(selectedDate) ? (
              <GlassCard style={styles.sessionCard}>
                <View style={styles.sessionHeader}>
                  <View style={[
                    styles.sessionBadge,
                    { backgroundColor: getSessionTypeColor(getSessionForDate(selectedDate)!.type) }
                  ]}>
                    <Text style={styles.sessionBadgeText}>
                      {getSessionForDate(selectedDate)!.type.toUpperCase()}
                    </Text>
                  </View>
                  {getSessionForDate(selectedDate)!.completed && (
                    <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
                  )}
                </View>
                <Text style={styles.sessionTitle}>
                  {getSessionForDate(selectedDate)!.title}
                </Text>
                <Text style={styles.sessionDescription}>
                  {getSessionForDate(selectedDate)!.description}
                </Text>
                <View style={styles.sessionMeta}>
                  <Chip label={getSessionForDate(selectedDate)!.duration} small icon={<Ionicons name="time-outline" size={12} color={Colors.textSecondary} />} />
                  <Chip label={getSessionForDate(selectedDate)!.distance} small icon={<Ionicons name="navigate-outline" size={12} color={Colors.textSecondary} />} />
                  <Chip label={getSessionForDate(selectedDate)!.zone} small />
                </View>
              </GlassCard>
            ) : (
              <GlassCard style={styles.emptySession}>
                <Ionicons name="add-circle-outline" size={32} color={Colors.textMuted} />
                <Text style={styles.emptyText}>Sin sesión programada</Text>
                <GlassButton 
                  title="Añadir sesión" 
                  onPress={() => {}} 
                  variant="secondary"
                  size="small"
                />
              </GlassCard>
            )}
          </Animated.View>
        )}
      </ScrollView>
      
      {/* Athlete Selection Modal */}
      <Modal
        visible={showAthleteModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowAthleteModal(false)}
      >
        <Pressable 
          style={styles.modalOverlay}
          onPress={() => setShowAthleteModal(false)}
        >
          <Pressable style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Seleccionar Atleta</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {mockAthletes.map((athlete) => (
                <Pressable
                  key={athlete.id}
                  style={[
                    styles.modalItem,
                    selectedAthlete.id === athlete.id && styles.modalItemSelected,
                  ]}
                  onPress={() => handleAthleteSelect(athlete)}
                >
                  <Avatar initials={athlete.initials} size="medium" variant="coach" />
                  <View style={styles.modalItemInfo}>
                    <Text style={styles.modalItemName}>{athlete.name}</Text>
                    <Text style={styles.modalItemMeta}>{athlete.group}</Text>
                  </View>
                  {selectedAthlete.id === athlete.id && (
                    <Ionicons name="checkmark-circle" size={24} color={Colors.coach} />
                  )}
                </Pressable>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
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
  selectorContainer: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  athleteSelector: {
    padding: Spacing.md,
  },
  selectorContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  selectorLabel: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
  },
  selectedAthlete: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  selectedName: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: 120,
  },
  calendarCard: {
    marginBottom: Spacing.lg,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  monthArrow: {
    padding: Spacing.sm,
  },
  monthTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    textTransform: 'capitalize',
  },
  weekDaysRow: {
    flexDirection: 'row',
    marginBottom: Spacing.sm,
  },
  weekDayCell: {
    flex: 1,
    alignItems: 'center',
  },
  weekDayLabel: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
    color: Colors.textMuted,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
  },
  dayCellSelected: {
    backgroundColor: 'rgba(0, 212, 255, 0.15)',
    borderRadius: BorderRadius.md,
  },
  dayNumber: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.full,
  },
  todayCircle: {
    backgroundColor: Colors.coach,
  },
  dayText: {
    fontSize: Typography.sm,
    color: Colors.textPrimary,
  },
  dayTextMuted: {
    color: Colors.textMuted,
  },
  dayTextToday: {
    color: '#000',
    fontWeight: Typography.bold,
  },
  sessionDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
    textTransform: 'capitalize',
  },
  sessionCard: {
    marginBottom: Spacing.md,
  },
  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  sessionBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  sessionBadgeText: {
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
    color: '#000',
  },
  sessionTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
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
  emptySession: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl,
    gap: Spacing.md,
  },
  emptyText: {
    fontSize: Typography.md,
    color: Colors.textMuted,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'rgba(30, 30, 40, 0.98)',
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    paddingTop: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xxl,
    maxHeight: '70%',
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.textMuted,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: Spacing.lg,
  },
  modalTitle: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.sm,
    gap: Spacing.md,
  },
  modalItemSelected: {
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
  },
  modalItemInfo: {
    flex: 1,
  },
  modalItemName: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
  modalItemMeta: {
    fontSize: Typography.sm,
    color: Colors.textTertiary,
  },
});

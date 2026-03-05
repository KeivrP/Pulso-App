import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Modal, Platform, Image, Linking } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { format, parseISO, isBefore, isAfter, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, addMonths, subMonths } from 'date-fns';
import { es } from 'date-fns/locale';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { GlassCard, GlassButton, Chip } from '../../components/ui';
import { allRaces, nationalRaces, internationalRaces, Race } from '../../constants/racesData';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { RFValue } from 'react-native-responsive-fontsize';

type FilterType = 'all' | 'national' | 'international';

export default function RacesScreen() {
  const insets = useSafeAreaInsets();
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedRace, setSelectedRace] = useState<Race | null>(null);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [enrolledRaces, setEnrolledRaces] = useState<Set<string>>(new Set());
  const [planRequestedRaces, setPlanRequestedRaces] = useState<Set<string>>(new Set());

  const today = new Date();

  const filteredRaces = activeFilter === 'all' 
    ? allRaces 
    : activeFilter === 'national' 
      ? nationalRaces 
      : internationalRaces;

  // Calendar setup
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarDays = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startPadding = monthStart.getDay() === 0 ? 6 : monthStart.getDay() - 1;
  const paddedDays = [...Array(startPadding).fill(null), ...calendarDays];

  const racesInMonth = filteredRaces.filter(race => 
    isSameMonth(parseISO(race.date), currentMonth)
  );

  const getRaceForDate = (date: Date) => 
    filteredRaces.find(race => isSameDay(parseISO(race.date), date));

  const handleEnroll = (raceId: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setEnrolledRaces(prev => {
      const newSet = new Set(prev);
      if (newSet.has(raceId)) {
        newSet.delete(raceId);
      } else {
        newSet.add(raceId);
      }
      return newSet;
    });
  };

  const handleRequestPlan = (race: Race) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setPlanRequestedRaces(prev => new Set(prev).add(race.id));
    setShowPlanModal(false);
    setSelectedRace(null);
  };

  const getTypeColor = (type: string) => 
    type === 'national' ? Colors.primary : Colors.warning;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={wp(7)} color={Colors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>Calendario de Carreras</Text>
        <View style={{ width: wp(7) }} />
      </Animated.View>

      {/* Filters */}
      <Animated.View entering={FadeInDown.delay(100).duration(400)}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContainer}
        >
          <Chip
            label={`Todas (${allRaces.length})`}
            selected={activeFilter === 'all'}
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setActiveFilter('all'); }}
            variant={activeFilter === 'all' ? 'info' : 'default'}
          />
          <Chip
            label={`Nacionales (${nationalRaces.length})`}
            selected={activeFilter === 'national'}
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setActiveFilter('national'); }}
            variant={activeFilter === 'national' ? 'info' : 'default'}
          />
          <Chip
            label={`Internacionales (${internationalRaces.length})`}
            selected={activeFilter === 'international'}
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setActiveFilter('international'); }}
            variant={activeFilter === 'international' ? 'warning' : 'default'}
          />
        </ScrollView>
      </Animated.View>

      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: hp(15) + insets.bottom }]}
      >
        {/* Mini Calendar */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)}>
          <GlassCard style={styles.calendarCard}>
            <View style={styles.monthRow}>
              <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setCurrentMonth(subMonths(currentMonth, 1)); }} style={styles.monthArrow}>
                <Ionicons name="chevron-back" size={wp(6)} color={Colors.textSecondary} />
              </Pressable>
              <Text style={styles.monthLabel}>{format(currentMonth, 'MMMM yyyy', { locale: es })}</Text>
              <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setCurrentMonth(addMonths(currentMonth, 1)); }} style={styles.monthArrow}>
                <Ionicons name="chevron-forward" size={wp(6)} color={Colors.textSecondary} />
              </Pressable>
            </View>

            {/* Weekday Headers */}
            <View style={styles.weekRow}>
              {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(day => (
                <View key={day} style={styles.weekCell}>
                  <Text style={styles.weekLabel}>{day}</Text>
                </View>
              ))}
            </View>

            {/* Calendar Grid */}
            <View style={styles.calendarGrid}>
              {paddedDays.map((day, index) => {
                if (!day) return <View key={`pad-${index}`} style={styles.dayCell} />;
                const race = getRaceForDate(day);
                const isToday = isSameDay(day, today);
                return (
                  <Pressable 
                    key={index} 
                    style={[styles.dayCell, race && styles.dayCellWithRace]}
                    onPress={() => race && setSelectedRace(race)}
                  >
                    <View style={[styles.dayNum, isToday && styles.todayNum]}>
                      <Text style={[styles.dayText, isToday && styles.todayText]}>
                        {format(day, 'd')}
                      </Text>
                    </View>
                    {race && (
                      <View style={[styles.raceDot, { backgroundColor: getTypeColor(race.type) }]} />
                    )}
                  </Pressable>
                );
              })}
            </View>

            {/* Races this month */}
            {racesInMonth.length > 0 && (
              <View style={styles.monthRaces}>
                <Text style={styles.monthRacesTitle}>Este mes ({racesInMonth.length})</Text>
                {racesInMonth.slice(0, 3).map(race => (
                  <Pressable key={race.id} onPress={() => setSelectedRace(race)} style={styles.miniRaceRow}>
                    <View style={[styles.miniRaceDot, { backgroundColor: getTypeColor(race.type) }]} />
                    <Text style={styles.miniRaceDate}>{format(parseISO(race.date), 'd MMM', { locale: es })}</Text>
                    <Text style={styles.miniRaceName} numberOfLines={1}>{race.name}</Text>
                  </Pressable>
                ))}
              </View>
            )}
          </GlassCard>
        </Animated.View>

        {/* Upcoming Races List */}
        <Animated.View entering={FadeInDown.delay(300).duration(400)}>
          <Text style={styles.sectionTitle}>Próximas Carreras</Text>
          {filteredRaces.filter(r => isAfter(parseISO(r.date), today)).slice(0, 10).map((race, index) => {
            const isEnrolled = enrolledRaces.has(race.id);
            const hasPlan = planRequestedRaces.has(race.id);
            return (
              <Animated.View key={race.id} entering={FadeInDown.delay(350 + index * 50).duration(300)}>
                <GlassCard 
                  style={styles.raceCard}
                  onPress={() => setSelectedRace(race)}
                  accentColor={getTypeColor(race.type)}
                >
                  <View style={styles.raceHeader}>
                    <View style={[styles.typeBadge, { backgroundColor: getTypeColor(race.type) }]}>
                      <Ionicons name={race.type === 'national' ? 'flag' : 'earth'} size={wp(3)} color="#000" />
                      <Text style={styles.typeBadgeText}>
                        {race.type === 'national' ? 'NAC' : 'INT'}
                      </Text>
                    </View>
                    <View style={styles.distanceRow}>
                      {race.distances.map(d => (
                        <View key={d} style={styles.distancePill}>
                          <Text style={styles.distanceText}>{d}</Text>
                        </View>
                      ))}
                    </View>
                  </View>

                  <Text style={styles.raceName}>{race.name}</Text>
                  <View style={styles.raceInfo}>
                    <View style={styles.infoItem}>
                      <Ionicons name="calendar-outline" size={wp(3.5)} color={Colors.textMuted} />
                      <Text style={styles.infoText}>{format(parseISO(race.date), "d 'de' MMM, yyyy", { locale: es })}</Text>
                    </View>
                    <View style={styles.infoItem}>
                      <Ionicons name="location-outline" size={wp(3.5)} color={Colors.textMuted} />
                      <Text style={styles.infoText}>{race.location}, {race.country}</Text>
                    </View>
                  </View>

                  {/* Status badges */}
                  <View style={styles.statusRow}>
                    {isEnrolled && (
                      <View style={[styles.statusBadge, { backgroundColor: 'rgba(0,255,136,0.15)' }]}>
                        <Ionicons name="checkmark-circle" size={wp(3.5)} color={Colors.success} />
                        <Text style={[styles.statusText, { color: Colors.success }]}>Inscrito</Text>
                      </View>
                    )}
                    {hasPlan && (
                      <View style={[styles.statusBadge, { backgroundColor: 'rgba(0,255,236,0.15)' }]}>
                        <Ionicons name="document-text" size={wp(3.5)} color={Colors.primary} />
                        <Text style={[styles.statusText, { color: Colors.primary }]}>Plan solicitado</Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.raceActions}>
                    <Pressable 
                      style={[styles.actionBtn, isEnrolled && styles.actionBtnActive]}
                      onPress={() => handleEnroll(race.id)}
                    >
                      <Ionicons 
                        name={isEnrolled ? "checkmark-circle" : "add-circle-outline"} 
                        size={wp(4.5)} 
                        color={isEnrolled ? Colors.success : Colors.textSecondary} 
                      />
                      <Text style={[styles.actionBtnText, isEnrolled && { color: Colors.success }]}>
                        {isEnrolled ? 'Inscrito' : 'Inscribirme'}
                      </Text>
                    </Pressable>
                    <Pressable 
                      style={[styles.actionBtn, hasPlan && styles.actionBtnActive]}
                      onPress={() => { setSelectedRace(race); setShowPlanModal(true); }}
                      disabled={hasPlan}
                    >
                      <Ionicons 
                        name={hasPlan ? "checkmark-done" : "fitness-outline"} 
                        size={wp(4.5)} 
                        color={hasPlan ? Colors.primary : Colors.textSecondary} 
                      />
                      <Text style={[styles.actionBtnText, hasPlan && { color: Colors.primary }]}>
                        {hasPlan ? 'Plan pedido' : 'Pedir plan'}
                      </Text>
                    </Pressable>
                  </View>
                </GlassCard>
              </Animated.View>
            );
          })}
        </Animated.View>
      </ScrollView>

      {/* Race Detail Modal */}
      <Modal visible={!!selectedRace && !showPlanModal} animationType="slide" transparent onRequestClose={() => setSelectedRace(null)}>
        <Pressable style={styles.modalOverlay} onPress={() => setSelectedRace(null)}>
          <View style={[styles.modalContent, { paddingBottom: insets.bottom + Spacing.lg }]} onStartShouldSetResponder={() => true}>
            <View style={styles.modalHandle} />
            {selectedRace && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.modalHeader}>
                  <View style={[styles.typeBadgeLarge, { backgroundColor: getTypeColor(selectedRace.type) }]}>
                    <Ionicons name={selectedRace.type === 'national' ? 'flag' : 'earth'} size={wp(5)} color="#000" />
                    <Text style={styles.typeBadgeLargeText}>
                      {selectedRace.type === 'national' ? 'Nacional' : 'Internacional'}
                    </Text>
                  </View>
                  <Pressable onPress={() => setSelectedRace(null)} style={styles.closeBtn}>
                    <Ionicons name="close" size={wp(6)} color={Colors.textMuted} />
                  </Pressable>
                </View>

                <Text style={styles.modalTitle}>{selectedRace.name}</Text>
                
                <View style={styles.modalInfoRow}>
                  <View style={styles.modalInfoItem}>
                    <Ionicons name="calendar" size={wp(5)} color={Colors.primary} />
                    <Text style={styles.modalInfoText}>{format(parseISO(selectedRace.date), "EEEE d 'de' MMMM, yyyy", { locale: es })}</Text>
                  </View>
                  <View style={styles.modalInfoItem}>
                    <Ionicons name="location" size={wp(5)} color={Colors.primary} />
                    <Text style={styles.modalInfoText}>{selectedRace.location}, {selectedRace.country}</Text>
                  </View>
                  <View style={styles.modalInfoItem}>
                    <Ionicons name="pricetag" size={wp(5)} color={Colors.warning} />
                    <Text style={styles.modalInfoText}>{selectedRace.price}</Text>
                  </View>
                  <View style={styles.modalInfoItem}>
                    <Ionicons name="time" size={wp(5)} color={Colors.error} />
                    <Text style={styles.modalInfoText}>Inscripción hasta: {format(parseISO(selectedRace.registrationDeadline), "d MMM yyyy", { locale: es })}</Text>
                  </View>
                </View>

                <View style={styles.distancesRow}>
                  {selectedRace.distances.map(d => (
                    <View key={d} style={styles.distancePillLarge}>
                      <Text style={styles.distancePillLargeText}>{d}</Text>
                    </View>
                  ))}
                </View>

                <Text style={styles.modalDescription}>{selectedRace.description}</Text>

                <View style={styles.modalFooter}>
                  <GlassButton
                    title={enrolledRaces.has(selectedRace.id) ? "Ya estás inscrito ✓" : "Inscribirme"}
                    onPress={() => handleEnroll(selectedRace.id)}
                    accentColor={enrolledRaces.has(selectedRace.id) ? Colors.success : Colors.primary}
                    icon={<Ionicons name={enrolledRaces.has(selectedRace.id) ? "checkmark-circle" : "add-circle"} size={wp(5)} color="#000" />}
                  />
                  <GlassButton
                    title={planRequestedRaces.has(selectedRace.id) ? "Plan solicitado ✓" : "Solicitar Plan de Entrenamiento"}
                    onPress={() => setShowPlanModal(true)}
                    variant="secondary"
                    disabled={planRequestedRaces.has(selectedRace.id)}
                    icon={<Ionicons name="fitness" size={wp(5)} color={planRequestedRaces.has(selectedRace.id) ? Colors.primary : Colors.textPrimary} />}
                    style={{ marginTop: Spacing.sm }}
                  />
                </View>
              </ScrollView>
            )}
          </View>
        </Pressable>
      </Modal>

      {/* Request Plan Modal */}
      <Modal visible={showPlanModal} animationType="slide" transparent onRequestClose={() => setShowPlanModal(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowPlanModal(false)}>
          <View style={[styles.planModalContent, { paddingBottom: insets.bottom + Spacing.lg }]} onStartShouldSetResponder={() => true}>
            <View style={styles.modalHandle} />
            {selectedRace && (
              <>
                <Text style={styles.planModalTitle}>Solicitar Plan de Entrenamiento</Text>
                <Text style={styles.planModalSubtitle}>Para: {selectedRace.name}</Text>
                
                <View style={styles.planInfo}>
                  <View style={styles.planInfoItem}>
                    <Ionicons name="calendar" size={wp(5)} color={Colors.primary} />
                    <View>
                      <Text style={styles.planInfoLabel}>Fecha de la carrera</Text>
                      <Text style={styles.planInfoValue}>{format(parseISO(selectedRace.date), "d 'de' MMMM, yyyy", { locale: es })}</Text>
                    </View>
                  </View>
                  <View style={styles.planInfoItem}>
                    <Ionicons name="time" size={wp(5)} color={Colors.warning} />
                    <View>
                      <Text style={styles.planInfoLabel}>Semanas disponibles</Text>
                      <Text style={styles.planInfoValue}>
                        {Math.ceil((parseISO(selectedRace.date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24 * 7))} semanas
                      </Text>
                    </View>
                  </View>
                </View>

                <Text style={styles.planNote}>
                  Tu entrenador recibirá esta solicitud y creará un plan personalizado según tu nivel actual y objetivos.
                </Text>

                <View style={styles.planModalFooter}>
                  <GlassButton
                    title="Enviar Solicitud"
                    onPress={() => handleRequestPlan(selectedRace)}
                    accentColor={Colors.success}
                    icon={<Ionicons name="send" size={wp(5)} color="#000" />}
                  />
                  <Pressable onPress={() => setShowPlanModal(false)} style={styles.cancelBtn}>
                    <Text style={styles.cancelBtnText}>Cancelar</Text>
                  </Pressable>
                </View>
              </>
            )}
          </View>
        </Pressable>
      </Modal>
    </View>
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
  backBtn: {
    padding: Spacing.xs,
  },
  headerTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
  filtersContainer: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    gap: Spacing.sm,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
  },
  
  // Calendar
  calendarCard: {
    marginBottom: Spacing.lg,
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  monthArrow: {
    padding: Spacing.sm,
  },
  monthLabel: {
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    textTransform: 'capitalize',
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: Spacing.sm,
  },
  weekCell: {
    flex: 1,
    alignItems: 'center',
  },
  weekLabel: {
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
  dayCellWithRace: {
    backgroundColor: 'rgba(0,255,236,0.05)',
    borderRadius: BorderRadius.sm,
  },
  dayNum: {
    width: wp(7),
    height: wp(7),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.full,
  },
  todayNum: {
    backgroundColor: Colors.primary,
  },
  dayText: {
    fontSize: Typography.sm,
    color: Colors.textPrimary,
  },
  todayText: {
    color: '#000',
    fontWeight: Typography.bold,
  },
  raceDot: {
    width: wp(1.5),
    height: wp(1.5),
    borderRadius: wp(0.75),
    marginTop: 2,
  },
  monthRaces: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  monthRacesTitle: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  miniRaceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
    gap: Spacing.sm,
  },
  miniRaceDot: {
    width: wp(2),
    height: wp(2),
    borderRadius: wp(1),
  },
  miniRaceDate: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
    width: wp(15),
  },
  miniRaceName: {
    fontSize: Typography.sm,
    color: Colors.textPrimary,
    flex: 1,
  },

  // Section
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },

  // Race Card
  raceCard: {
    marginBottom: Spacing.md,
  },
  raceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  typeBadgeText: {
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
    color: '#000',
  },
  distanceRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  distancePill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  distanceText: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    fontWeight: Typography.semibold,
  },
  raceName: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  raceInfo: {
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  infoText: {
    fontSize: Typography.sm,
    color: Colors.textTertiary,
  },
  statusRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  statusText: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
  },
  raceActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  actionBtnActive: {
    backgroundColor: 'rgba(0,255,236,0.08)',
  },
  actionBtnText: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    fontWeight: Typography.medium,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'rgba(20,20,28,0.98)',
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    paddingTop: Spacing.md,
    paddingHorizontal: Spacing.lg,
    maxHeight: '85%',
  },
  modalHandle: {
    width: wp(10),
    height: wp(1),
    backgroundColor: Colors.textMuted,
    borderRadius: wp(0.5),
    alignSelf: 'center',
    marginBottom: Spacing.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  typeBadgeLarge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  typeBadgeLargeText: {
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    color: '#000',
  },
  closeBtn: {
    padding: Spacing.xs,
  },
  modalTitle: {
    fontSize: Typography.xxl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  modalInfoRow: {
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  modalInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  modalInfoText: {
    fontSize: Typography.md,
    color: Colors.textSecondary,
  },
  distancesRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  distancePillLarge: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    backgroundColor: 'rgba(0,255,236,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0,255,236,0.3)',
  },
  distancePillLargeText: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.primary,
  },
  modalDescription: {
    fontSize: Typography.md,
    color: Colors.textTertiary,
    lineHeight: 24,
    marginBottom: Spacing.xl,
  },
  modalFooter: {
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },

  // Plan Modal
  planModalContent: {
    backgroundColor: 'rgba(20,20,28,0.98)',
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    paddingTop: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  planModalTitle: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  planModalSubtitle: {
    fontSize: Typography.md,
    color: Colors.textTertiary,
    marginBottom: Spacing.lg,
  },
  planInfo: {
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  planInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: BorderRadius.lg,
  },
  planInfoLabel: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
  },
  planInfoValue: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
  planNote: {
    fontSize: Typography.sm,
    color: Colors.textTertiary,
    lineHeight: 20,
    marginBottom: Spacing.lg,
    fontStyle: 'italic',
  },
  planModalFooter: {
    gap: Spacing.md,
  },
  cancelBtn: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  cancelBtnText: {
    fontSize: Typography.md,
    color: Colors.textMuted,
  },
});

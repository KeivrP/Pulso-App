import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Modal, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { format, addDays, startOfWeek, isSameDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { GlassCard, GlassButton, Chip } from '../../components/ui';
import { mockSessions, Session } from '../../constants/mockData';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { RFValue } from 'react-native-responsive-fontsize';

// ── Helpers ──
const typeColor = (t: string) => {
  switch (t) {
    case 'series': return Colors.error;
    case 'fondo': return Colors.success;
    case 'rodaje': return Colors.info;
    case 'umbral': return Colors.warning;
    case 'descanso': return Colors.textMuted;
    default: return Colors.primary;
  }
};

const typeIcon = (t: string): any => {
  switch (t) {
    case 'series': return 'flash';
    case 'fondo': return 'trail-sign';
    case 'rodaje': return 'walk';
    case 'umbral': return 'trending-up';
    case 'descanso': return 'bed';
    default: return 'fitness';
  }
};

const typeLabel = (t: string) => {
  switch (t) {
    case 'series': return 'Series';
    case 'fondo': return 'Fondo Largo';
    case 'rodaje': return 'Rodaje';
    case 'umbral': return 'Umbral';
    case 'descanso': return 'Descanso';
    default: return t;
  }
};

const intensityLabel = (i: string) => {
  switch (i) {
    case 'high': return { text: 'Carga Alta', clr: Colors.error };
    case 'medium': return { text: 'Carga Media', clr: Colors.warning };
    case 'low': return { text: 'Carga Baja', clr: Colors.success };
    default: return { text: i, clr: Colors.textMuted };
  }
};

const fmtTime = (totalSec: number) => {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = (n: number) => n.toString().padStart(2, '0');
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
};

export default function PlanScreen() {
  const insets = useSafeAreaInsets();
  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const [selectedDay, setSelectedDay] = useState(today);

  // Detail modal
  const [detailSession, setDetailSession] = useState<Session | null>(null);

  // GPS Tracking state
  const [tracking, setTracking] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [phaseElapsed, setPhaseElapsed] = useState(0);
  const [trackDist, setTrackDist] = useState(0);
  const [currentPhase, setCurrentPhase] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const sessionForDate = (d: Date) => mockSessions.find(s => isSameDay(new Date(s.date), d));
  const selectedSession = sessionForDate(selectedDay);

  // Build workout phases
  type Phase = { name: string; icon: string; color: string; type: 'warmup' | 'rep' | 'recovery' | 'cooldown' | 'run' };
  const buildPhases = (): Phase[] => {
    if (!selectedSession) return [];
    if (selectedSession.type === 'series') {
      const repMatch = selectedSession.title.match(/(\d+)\s*$/);
      const reps = repMatch ? parseInt(repMatch[1]) : 6;
      const distMatch = selectedSession.title.match(/(\d+)m/);
      const dist = distMatch ? distMatch[1] + 'm' : '400m';
      const p: Phase[] = [{ name: 'Calentamiento', icon: 'flame-outline', color: Colors.warning, type: 'warmup' }];
      for (let i = 1; i <= reps; i++) {
        p.push({ name: `Serie ${i} · ${dist}`, icon: 'flash', color: Colors.error, type: 'rep' });
        if (i < reps) p.push({ name: 'Recuperación', icon: 'pause-circle-outline', color: Colors.info, type: 'recovery' });
      }
      p.push({ name: 'Enfriamiento', icon: 'snow-outline', color: Colors.success, type: 'cooldown' });
      return p;
    }
    if (selectedSession.type === 'umbral') {
      return [
        { name: 'Calentamiento', icon: 'flame-outline', color: Colors.warning, type: 'warmup' },
        { name: 'Tempo / Umbral', icon: 'trending-up', color: Colors.warning, type: 'run' },
        { name: 'Enfriamiento', icon: 'snow-outline', color: Colors.success, type: 'cooldown' },
      ];
    }
    return [{ name: 'Corriendo', icon: 'walk', color: Colors.primary, type: 'run' }];
  };
  const phases = buildPhases();

  // Timer effect
  useEffect(() => {
    if (tracking) {
      timerRef.current = setInterval(() => {
        setElapsed(e => e + 1);
        setPhaseElapsed(pe => pe + 1);
        setTrackDist(d => d + 0.00303);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [tracking]);

  const startTracking = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setElapsed(0);
    setPhaseElapsed(0);
    setTrackDist(0);
    setCurrentPhase(0);
    setTracking(true);
  };

  const nextPhase = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (currentPhase < phases.length - 1) {
      setCurrentPhase(cp => cp + 1);
      setPhaseElapsed(0);
    } else {
      stopTracking();
    }
  };

  const stopTracking = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    setTracking(false);
  };

  const confirmStopTracking = () => {
    if (phases.length > 1 && currentPhase < phases.length - 1) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert(
        "Sesión Incompleta",
        "Aún no has terminado todas las fases de tu entrenamiento. ¿Seguro que deseas detener la sesión ahora?",
        [
          { text: "Continuar Entrenando", style: "cancel" },
          { text: "Sí, detener", style: "destructive", onPress: stopTracking }
        ]
      );
    } else {
      stopTracking();
    }
  };

  const livePace = elapsed > 10 && trackDist > 0 ? (elapsed / 60) / trackDist : 0;
  const fmtPace = (p: number) => {
    if (p === 0) return '--:--';
    const m = Math.floor(p);
    const s = Math.round((p - m) * 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <View style={[st.container, { paddingTop: insets.top }]}>
      {/* ═ HEADER ═ */}
      <Animated.View entering={FadeIn.duration(400)} style={st.header}>
        <Text style={st.headerTitle}>Mi Plan</Text>
        <Text style={st.headerSub}>Sem 8 de 16 · Maratón 2026</Text>
      </Animated.View>

      {/* ═ WEEK PICKER ═ */}
      <Animated.View entering={FadeInDown.delay(100).duration(400)}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.weekRow}>
          {weekDays.map((day, i) => {
            const sel = isSameDay(day, selectedDay);
            const td = isSameDay(day, today);
            const ses = sessionForDate(day);
            return (
              <Pressable key={i} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setSelectedDay(day); }} style={[st.dayBtn, sel && st.dayBtnSel]}>
                <Text style={[st.dayName, sel && { color: Colors.primary }]}>{format(day, 'EEE', { locale: es })}</Text>
                <View style={[st.dayNum, td && st.dayNumToday]}>
                  <Text style={[st.dayNumTxt, sel && { color: Colors.primary }, td && { color: '#000' }]}>{format(day, 'd')}</Text>
                </View>
                {ses && <View style={[st.dayDot, { backgroundColor: typeColor(ses.type) }, ses.completed && { opacity: 0.4 }]} />}
              </Pressable>
            );
          })}
        </ScrollView>
      </Animated.View>

      {/* ═ SELECTED DAY DETAIL ═ */}
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={st.scrollPad}>
        <Text style={st.dayTitle}>{format(selectedDay, "EEEE d 'de' MMMM", { locale: es })}</Text>

        {selectedSession ? (
          <Animated.View entering={FadeInDown.duration(300)}>
            {/* Main Session Card */}
            <GlassCard style={st.mainCard} accentColor={selectedSession.completed ? Colors.success : typeColor(selectedSession.type)}>
              {/* Type + Zone Row */}
              <View style={st.cardTopRow}>
                <View style={[st.typePill, { backgroundColor: typeColor(selectedSession.type) }]}>
                  <Ionicons name={typeIcon(selectedSession.type)} size={wp(3.5)} color="#000" />
                  <Text style={st.typePillTxt}>{typeLabel(selectedSession.type)}</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
                  <View style={st.zonePill}><Text style={st.zonePillTxt}>{selectedSession.zone}</Text></View>
                  {selectedSession.completed && (
                    <View style={[st.zonePill, { backgroundColor: 'rgba(0,255,136,0.15)' }]}>
                      <Ionicons name="checkmark-circle" size={wp(3.5)} color={Colors.success} />
                      <Text style={[st.zonePillTxt, { color: Colors.success }]}>Completada</Text>
                    </View>
                  )}
                </View>
              </View>

              {/* Title */}
              <Text style={st.cardTitle}>{selectedSession.title}</Text>

              {/* Description — the coach instruction */}
              <Text style={st.cardDesc}>{selectedSession.description}</Text>

              {/* Metrics */}
              <View style={st.metricsRow}>
                <View style={st.metricBox}>
                  <Ionicons name="time-outline" size={wp(5)} color={Colors.primary} />
                  <Text style={st.metricVal}>{selectedSession.completed ? (selectedSession.actualTime || selectedSession.duration) : selectedSession.duration}</Text>
                  <Text style={st.metricLabel}>Duración</Text>
                </View>
                <View style={st.metricBox}>
                  <Ionicons name="navigate-outline" size={wp(5)} color={Colors.primary} />
                  <Text style={st.metricVal}>{selectedSession.completed ? (selectedSession.actualDistance || selectedSession.distance) : selectedSession.distance}</Text>
                  <Text style={st.metricLabel}>Distancia</Text>
                </View>
                <View style={st.metricBox}>
                  <Ionicons name="speedometer-outline" size={wp(5)} color={intensityLabel(selectedSession.intensity).clr} />
                  <Text style={[st.metricVal, { color: intensityLabel(selectedSession.intensity).clr }]}>{intensityLabel(selectedSession.intensity).text.split(' ')[1]}</Text>
                  <Text style={st.metricLabel}>Intensidad</Text>
                </View>
              </View>

              {/* RPE if completed */}
              {selectedSession.completed && selectedSession.rpe && (
                <View style={st.rpeRow}>
                  <Text style={st.rpeLabel}>RPE registrado</Text>
                  <View style={[st.rpePill, { backgroundColor: `${selectedSession.rpe <= 4 ? Colors.success : selectedSession.rpe <= 6 ? Colors.warning : Colors.error}25` }]}>
                    <Text style={[st.rpePillTxt, { color: selectedSession.rpe <= 4 ? Colors.success : selectedSession.rpe <= 6 ? Colors.warning : Colors.error }]}>{selectedSession.rpe}/10</Text>
                  </View>
                </View>
              )}

              {/* Pace & HR if completed */}
              {selectedSession.completed && (selectedSession.avgPace || selectedSession.avgHR) && (
                <View style={st.extraRow}>
                  {selectedSession.avgPace && (
                    <View style={st.extraChip}>
                      <Ionicons name="speedometer" size={wp(3.5)} color={Colors.info} />
                      <Text style={st.extraChipTxt}>{selectedSession.avgPace}/km</Text>
                    </View>
                  )}
                  {selectedSession.avgHR && (
                    <View style={st.extraChip}>
                      <Ionicons name="heart" size={wp(3.5)} color={Colors.error} />
                      <Text style={st.extraChipTxt}>{selectedSession.avgHR} bpm</Text>
                    </View>
                  )}
                </View>
              )}

              {/* Note */}
              {selectedSession.note && (
                <View style={st.noteBox}>
                  <Ionicons name="chatbubble" size={wp(3.5)} color={Colors.warning} />
                  <Text style={st.noteTxt}>"{selectedSession.note}"</Text>
                </View>
              )}

              {/* ── START BUTTON (only for incomplete sessions) ── */}
              {!selectedSession.completed && selectedSession.type !== 'descanso' && (
                <GlassButton
                  title="Empezar Sesión 🏃"
                  onPress={startTracking}
                  accentColor={Colors.success}
                  icon={<Ionicons name="play" size={wp(5)} color="#000" />}
                  style={{ marginTop: Spacing.lg }}
                />
              )}

              {/* REST DAY MESSAGE */}
              {selectedSession.type === 'descanso' && (
                <View style={st.restMsg}>
                  <Ionicons name="moon" size={wp(8)} color={Colors.textMuted} />
                  <Text style={st.restTxt}>Día de descanso. ¡Recupera bien!</Text>
                </View>
              )}
            </GlassCard>
          </Animated.View>
        ) : (
          <GlassCard style={st.emptyCard}>
            <Ionicons name="calendar-outline" size={wp(10)} color={Colors.textMuted} />
            <Text style={st.emptyTxt}>Sin sesión programada para este día</Text>
          </GlassCard>
        )}

        {/* ── Upcoming Sessions (mini list) ── */}
        <Text style={st.sectionTitle}>Próximas Sesiones</Text>
        {mockSessions.filter(s => !s.completed).slice(0, 3).map((ses, i) => (
          <Pressable key={ses.id} onPress={() => setSelectedDay(new Date(ses.date))}>
            <Animated.View entering={FadeInDown.delay(i * 60).duration(300)}>
              <GlassCard style={st.upcomingCard}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md }}>
                  <View style={[st.upDot, { backgroundColor: typeColor(ses.type) }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={st.upDate}>{format(new Date(ses.date), 'EEE d', { locale: es })}</Text>
                    <Text style={st.upTitle}>{ses.title}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', gap: Spacing.sm, alignItems: 'center' }}>
                    <Chip label={ses.distance} small />
                    <Ionicons name="chevron-forward" size={wp(4)} color={Colors.textMuted} />
                  </View>
                </View>
              </GlassCard>
            </Animated.View>
          </Pressable>
        ))}
      </ScrollView>

      {/* ══════════════════════════════════════════════ */}
      {/* ══ GPS TRACKING MODAL ══ */}
      {/* ══════════════════════════════════════════════ */}
      <Modal visible={tracking} animationType="slide" transparent={false}>
        <View style={st.trackContainer}>
          <View style={[st.trackHeader, { paddingTop: insets.top + hp(2) }]}>
            <View style={st.trackLive}>
              <View style={st.trackLiveDot} />
              <Text style={st.trackLiveTxt}>EN VIVO</Text>
            </View>
            <Text style={st.trackSessionName} numberOfLines={1}>{selectedSession?.title}</Text>
          </View>

          {/* Phase Progress Bar */}
          {phases.length > 1 && (
            <View style={st.phaseBar}>
              {phases.map((ph, i) => (
                <View key={i} style={[st.phaseSegment, { flex: 1, backgroundColor: i < currentPhase ? ph.color : i === currentPhase ? `${ph.color}80` : 'rgba(255,255,255,0.08)' }]} />
              ))}
            </View>
          )}

          {/* Current Phase */}
          {phases.length > 0 && phases[currentPhase] && (
            <View style={[st.phaseCard, { borderColor: `${phases[currentPhase].color}40` }]}>
              <View style={[st.phaseIconCircle, { backgroundColor: `${phases[currentPhase].color}20` }]}>
                <Ionicons name={phases[currentPhase].icon as any} size={wp(7)} color={phases[currentPhase].color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={st.phaseLabel}>FASE ACTUAL</Text>
                <Text style={[st.phaseName, { color: phases[currentPhase].color }]}>{phases[currentPhase].name}</Text>
              </View>
              <View style={{ alignItems: 'center' }}>
                <Text style={st.phaseTimer}>{fmtTime(phaseElapsed)}</Text>
                <Text style={st.phaseTimerLabel}>en fase</Text>
              </View>
            </View>
          )}

          {/* Metrics */}
          <View style={st.trackMetrics}>
            <View style={st.trackMetricItem}>
              <Text style={st.trackMetricLabel}>TOTAL</Text>
              <Text style={st.trackMetricBig}>{fmtTime(elapsed)}</Text>
            </View>
            <View style={st.trackMetricDivider} />
            <View style={st.trackMetricItem}>
              <Text style={st.trackMetricLabel}>DIST</Text>
              <Text style={st.trackMetricBig}>{trackDist.toFixed(2)}</Text>
              <Text style={st.trackMetricUnit}>km</Text>
            </View>
            <View style={st.trackMetricDivider} />
            <View style={st.trackMetricItem}>
              <Text style={st.trackMetricLabel}>RITMO</Text>
              <Text style={st.trackMetricBig}>{fmtPace(livePace)}</Text>
              <Text style={st.trackMetricUnit}>/km</Text>
            </View>
          </View>

          {selectedSession && (
            <View style={st.trackZoneReminder}>
              <Text style={st.trackZoneHint}>Meta: {selectedSession.zone} · {selectedSession.distance} · {selectedSession.duration}</Text>
            </View>
          )}

          <View style={st.trackControls}>
            {phases.length > 1 && currentPhase < phases.length - 1 && (
              <Pressable style={st.nextPhaseBtn} onPress={nextPhase}>
                <Ionicons name="play-forward" size={wp(6)} color="#000" />
                <Text style={st.nextPhaseTxt}>Siguiente Fase</Text>
              </Pressable>
            )}
            <Pressable style={st.stopBtn} onPress={confirmStopTracking}>
              <Ionicons name="stop" size={wp(8)} color="#fff" />
            </Pressable>
            <Text style={st.stopLabel}>{phases.length > 1 && currentPhase === phases.length - 1 ? 'Finalizar Sesión' : 'Detener'}</Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ══════════════════════
// STYLES
// ══════════════════════
const st = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md },
  headerTitle: { fontSize: Typography.xxl, fontWeight: Typography.bold, color: Colors.textPrimary },
  headerSub: { fontSize: Typography.sm, color: Colors.textTertiary, marginTop: 2 },

  // Week picker
  weekRow: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.md, gap: Spacing.sm },
  dayBtn: { alignItems: 'center', padding: Spacing.md, borderRadius: BorderRadius.lg, backgroundColor: 'rgba(50,50,60,0.3)', minWidth: 52 },
  dayBtnSel: { backgroundColor: 'rgba(0,255,236,0.12)', borderWidth: 1, borderColor: Colors.primary },
  dayName: { fontSize: Typography.xs, color: Colors.textMuted, textTransform: 'uppercase', marginBottom: Spacing.xs },
  dayNum: { width: wp(8), height: wp(8), borderRadius: BorderRadius.full, alignItems: 'center', justifyContent: 'center' },
  dayNumToday: { backgroundColor: Colors.primary },
  dayNumTxt: { fontSize: Typography.md, fontWeight: Typography.semibold, color: Colors.textPrimary },
  dayDot: { width: wp(1.5), height: wp(1.5), borderRadius: wp(0.75), marginTop: Spacing.xs },
  scrollPad: { padding: Spacing.lg, paddingBottom: hp(15) },
  dayTitle: { fontSize: Typography.md, color: Colors.textSecondary, marginBottom: Spacing.md, textTransform: 'capitalize' },

  // Main session card
  mainCard: { marginBottom: Spacing.lg },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md, flexWrap: 'wrap', gap: Spacing.sm },
  typePill: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.sm },
  typePillTxt: { fontSize: Typography.xs, fontWeight: Typography.bold, color: '#000' },
  zonePill: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.sm, backgroundColor: 'rgba(255,255,255,0.1)' },
  zonePillTxt: { fontSize: Typography.xs, fontWeight: Typography.semibold, color: Colors.textSecondary },

  cardTitle: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.textPrimary, marginBottom: Spacing.sm },
  cardDesc: { fontSize: Typography.md, color: Colors.textTertiary, lineHeight: 22, marginBottom: Spacing.lg },

  metricsRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  metricBox: { flex: 1, alignItems: 'center', paddingVertical: Spacing.md, borderRadius: BorderRadius.lg, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: Colors.border, gap: Spacing.xs },
  metricVal: { fontSize: Typography.lg, fontWeight: Typography.bold, color: Colors.textPrimary },
  metricLabel: { fontSize: RFValue(9), color: Colors.textMuted },

  rpeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.sm, paddingHorizontal: Spacing.sm, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: BorderRadius.md, marginBottom: Spacing.md },
  rpeLabel: { fontSize: Typography.sm, color: Colors.textSecondary },
  rpePill: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: BorderRadius.full },
  rpePillTxt: { fontSize: Typography.md, fontWeight: Typography.bold },

  extraRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  extraChip: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: Colors.border },
  extraChipTxt: { fontSize: Typography.sm, color: Colors.textPrimary, fontWeight: Typography.medium },

  noteBox: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm, padding: Spacing.md, backgroundColor: 'rgba(255,204,0,0.06)', borderRadius: BorderRadius.md, borderWidth: 1, borderColor: 'rgba(255,204,0,0.12)' },
  noteTxt: { flex: 1, fontSize: Typography.sm, color: Colors.textSecondary, fontStyle: 'italic', lineHeight: 20 },

  restMsg: { alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.lg },
  restTxt: { fontSize: Typography.md, color: Colors.textMuted },

  emptyCard: { alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.xl, gap: Spacing.md },
  emptyTxt: { fontSize: Typography.md, color: Colors.textMuted },

  sectionTitle: { fontSize: Typography.lg, fontWeight: Typography.semibold, color: Colors.textPrimary, marginBottom: Spacing.md },
  upcomingCard: { marginBottom: Spacing.sm, padding: Spacing.md },
  upDot: { width: wp(3), height: wp(3), borderRadius: wp(1.5) },
  upDate: { fontSize: Typography.xs, color: Colors.textMuted, textTransform: 'capitalize' },
  upTitle: { fontSize: Typography.md, fontWeight: Typography.semibold, color: Colors.textPrimary },

  // ══ GPS Tracking Modal ══
  trackContainer: { flex: 1, backgroundColor: '#000' },
  trackHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingHorizontal: wp(5), paddingVertical: hp(1.5) },
  trackLive: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, paddingHorizontal: wp(3), paddingVertical: hp(0.5), borderRadius: BorderRadius.full, backgroundColor: 'rgba(255,59,48,0.2)' },
  trackLiveDot: { width: wp(2), height: wp(2), borderRadius: wp(1), backgroundColor: Colors.error },
  trackLiveTxt: { fontSize: RFValue(10), fontWeight: Typography.bold, color: Colors.error },
  trackSessionName: { fontSize: Typography.md, fontWeight: Typography.semibold, color: Colors.textPrimary, flex: 1 },

  phaseBar: { flexDirection: 'row', gap: 2, paddingHorizontal: wp(5), marginBottom: hp(1.5) },
  phaseSegment: { height: hp(0.5), borderRadius: hp(0.25) },
  phaseCard: { flexDirection: 'row', alignItems: 'center', marginHorizontal: wp(5), marginBottom: hp(1.5), padding: wp(4), borderRadius: BorderRadius.xl, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, gap: wp(3) },
  phaseIconCircle: { width: wp(14), height: wp(14), borderRadius: wp(7), alignItems: 'center', justifyContent: 'center' },
  phaseLabel: { fontSize: RFValue(9), color: Colors.textMuted, fontWeight: Typography.semibold, letterSpacing: 1, marginBottom: 2 },
  phaseName: { fontSize: Typography.lg, fontWeight: Typography.bold },
  phaseTimer: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.textPrimary },
  phaseTimerLabel: { fontSize: RFValue(9), color: Colors.textMuted },

  trackMetrics: { flexDirection: 'row', paddingHorizontal: wp(5), paddingVertical: hp(2), backgroundColor: 'rgba(255,255,255,0.03)', marginHorizontal: wp(5), borderRadius: BorderRadius.xl },
  trackMetricItem: { flex: 1, alignItems: 'center' },
  trackMetricLabel: { fontSize: RFValue(9), fontWeight: Typography.semibold, color: Colors.textMuted, marginBottom: hp(0.5), letterSpacing: 1 },
  trackMetricBig: { fontSize: RFValue(24), fontWeight: Typography.bold, color: Colors.textPrimary },
  trackMetricUnit: { fontSize: Typography.sm, color: Colors.textMuted },
  trackMetricDivider: { width: 1, backgroundColor: Colors.border, marginVertical: hp(0.5) },
  trackZoneReminder: { alignItems: 'center', paddingVertical: hp(1) },
  trackZoneHint: { fontSize: Typography.sm, color: Colors.textTertiary },
  nextPhaseBtn: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.primary, paddingHorizontal: wp(6), paddingVertical: hp(1.5), borderRadius: BorderRadius.full, marginBottom: hp(1.5) },
  nextPhaseTxt: { fontSize: Typography.md, fontWeight: Typography.bold, color: '#000' },
  trackControls: { alignItems: 'center', paddingBottom: hp(3), gap: hp(1) },
  stopBtn: { width: wp(16), height: wp(16), borderRadius: wp(8), backgroundColor: Colors.error, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'rgba(255,255,255,0.2)' },
  stopLabel: { fontSize: Typography.sm, color: Colors.textMuted },
});

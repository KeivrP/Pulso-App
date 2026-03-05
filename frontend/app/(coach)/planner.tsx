import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Modal, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { format, addDays, startOfWeek, isSameDay, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';
import { es } from 'date-fns/locale';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { GlassCard, GlassButton, Avatar, Chip } from '../../components/ui';
import { mockAthletes, mockSessions } from '../../constants/mockData';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { RFValue } from 'react-native-responsive-fontsize';

// ── Data constants ──
const SESSION_TYPES = [
  { id: 'rodaje', label: 'Rodaje', icon: 'walk' as const, color: Colors.info, desc: 'Trote suave' },
  { id: 'series', label: 'Series', icon: 'flash' as const, color: Colors.error, desc: 'Intervalos' },
  { id: 'fondo', label: 'Fondo', icon: 'trail-sign' as const, color: Colors.success, desc: 'Largo' },
  { id: 'tempo', label: 'Tempo', icon: 'trending-up' as const, color: Colors.warning, desc: 'Umbral' },
  { id: 'descanso', label: 'Descanso', icon: 'bed' as const, color: Colors.textMuted, desc: 'Recupera' },
];

const DURATIONS = [20, 30, 40, 45, 50, 60, 75, 90, 120];
const DISTANCES = [5, 8, 10, 12, 15, 18, 21, 25, 30, 42];
const REP_DISTANCES = ['200m', '400m', '600m', '800m', '1000m', '1200m', '1600m', '2000m'];
const REST_TIMES = [30, 45, 60, 90, 120, 150, 180];
const WARMUP_OPTS = ['5 min', '10 min', '15 min', '20 min'];
const COOLDOWN_OPTS = ['5 min', '10 min', '15 min'];

const INTENSITIES = [
  { id: 'easy', label: 'Easy', emoji: '😌', color: Colors.success },
  { id: 'mod', label: 'Mod', emoji: '💪', color: Colors.warning },
  { id: 'hard', label: 'Hard', emoji: '🔥', color: Colors.error },
];

// helper to parse "400m" → 0.4 km
const repDistKm = (rd: string) => {
  const n = parseInt(rd, 10);
  return n >= 100 ? n / 1000 : n;
};

export default function PlannerScreen() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedAthlete, setSelectedAthlete] = useState(mockAthletes[0]);
  const [showAthleteModal, setShowAthleteModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // ── Session form ──
  const [showModal, setShowModal] = useState(false);
  const [editingSession, setEditingSession] = useState(false);
  const [sessionType, setSessionType] = useState('rodaje');
  const [duration, setDuration] = useState(45);
  const [distance, setDistance] = useState(10);
  const [zone, setZone] = useState('Z2');
  const [intensity, setIntensity] = useState('mod');
  const [warmup, setWarmup] = useState(true);
  const [warmupTime, setWarmupTime] = useState('10 min');
  const [cooldown, setCooldown] = useState(true);
  const [cooldownTime, setCooldownTime] = useState('5 min');
  const [reps, setReps] = useState(6);
  const [repDist, setRepDist] = useState('400m');
  const [rest, setRest] = useState(90);
  const [notes, setNotes] = useState('');
  const [targetType, setTargetType] = useState<'time' | 'distance'>('time');
  const [tempoType, setTempoType] = useState<'continuo' | 'fraccionado'>('continuo');

  const isSeries = sessionType === 'series';
  const isTempo = sessionType === 'tempo';
  const isRest = sessionType === 'descanso';
  const isFractional = isSeries || (isTempo && tempoType === 'fraccionado');

  // ── Auto-calculated summary ──
  const summary = useMemo(() => {
    if (isRest) return { km: 0, min: 0 };

    let totalKm = 0;
    let totalMin = 0;

    // warmup
    const wMin = warmup ? parseInt(warmupTime, 10) : 0;
    totalMin += wMin;
    totalKm += wMin * 0.15; // ~9 km/h easy pace ≈ 0.15 km/min

    if (isFractional) {
      // fractional block (series or tempo fraccionado)
      const repKm = repDistKm(repDist);
      totalKm += reps * repKm;
      // estimate time per rep: ~4:30/km pace for intervals, ~4:45/km for tempo fractionals
      const pace = isTempo ? 4.75 : 4.5;
      const repMin = reps * (repKm * pace);
      const restMin = reps * (rest / 60);
      totalMin += repMin + restMin;
    } else {
      if (targetType === 'time') {
        totalMin += duration;
        // Tempo continuous is slightly faster than rodaje ~ 5.0 min/km
        const paceMultiplier = isTempo ? 0.2 : 0.16;
        totalKm += duration * paceMultiplier;
      } else {
        totalKm += distance;
        const speedMultiplier = isTempo ? 5.0 : 6.0;
        totalMin += distance * speedMultiplier;
      }
    }

    // cooldown
    const cMin = cooldown ? parseInt(cooldownTime, 10) : 0;
    totalMin += cMin;
    totalKm += cMin * 0.13; // slower jog

    return {
      km: Math.round(totalKm * 10) / 10,
      min: Math.round(totalMin),
    };
  }, [isFractional, isTempo, isRest, warmup, warmupTime, cooldown, cooldownTime, distance, duration, reps, repDist, rest, targetType]);

  // ── Calendar helpers ──
  const today = new Date();
  const monthStart = startOfMonth(currentMonth);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: startDate, end: addDays(startDate, 41) });
  const weekDays = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

  const prevMonth = () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setCurrentMonth(subMonths(currentMonth, 1)); };
  const nextMonth = () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setCurrentMonth(addMonths(currentMonth, 1)); };
  const pickDate = (d: Date) => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setSelectedDate(d); };
  const pickAthlete = (a: typeof mockAthletes[0]) => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setSelectedAthlete(a); setShowAthleteModal(false); };
  const sessionFor = (d: Date) => mockSessions.find(s => isSameDay(new Date(s.date), d));

  const typeColor = (t: string) => {
    switch (t) {
      case 'series': return Colors.error;
      case 'fondo': return Colors.success;
      case 'rodaje': return Colors.info;
      case 'tempo': return Colors.warning;
      case 'descanso': return Colors.textMuted;
      default: return Colors.textTertiary;
    }
  };

  const resetForm = () => {
    setSessionType('rodaje'); setDuration(45); setDistance(10); setZone('Z2'); setIntensity('mod');
    setWarmup(true); setWarmupTime('10 min'); setCooldown(true); setCooldownTime('5 min');
    setReps(6); setRepDist('400m'); setRest(90); setNotes(''); setTargetType('time'); setTempoType('continuo');
    setEditingSession(false);
  };

  const loadSessionForEdit = (ses: typeof mockSessions[0]) => {
    // Map session type (umbral -> tempo for our form)
    const mappedType = ses.type === 'umbral' ? 'tempo' : ses.type;
    setSessionType(mappedType);
    setZone(ses.zone);
    setNotes(ses.note || '');

    // Intensity
    if (ses.intensity === 'low') setIntensity('easy');
    else if (ses.intensity === 'medium') setIntensity('mod');
    else setIntensity('hard');

    // Parse duration from string like "~45min" or "~2h"
    const durMatch = ses.duration.match(/(\d+)/);
    if (durMatch) {
      const durVal = parseInt(durMatch[1], 10);
      if (ses.duration.includes('h')) setDuration(durVal * 60);
      else setDuration(durVal);
    }

    // Parse distance from string like "8km" or "~8km"
    const distMatch = ses.distance.match(/(\d+)/);
    if (distMatch) setDistance(parseInt(distMatch[1], 10));

    // Default targets
    setTargetType('time');
    setTempoType('continuo');
    setWarmup(true);
    setCooldown(true);

    setEditingSession(true);
    setShowModal(true);
  };

  // ── Reusable Stepper ──
  const Stepper = ({ value, onInc, onDec, color = Colors.primary }: {
    value: number; onInc: () => void; onDec: () => void; color?: string;
  }) => (
    <View style={st.stepperRow}>
      <Pressable style={st.stepperBtn} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onDec(); }}>
        <Ionicons name="remove" size={wp(5)} color={Colors.textSecondary} />
      </Pressable>
      <View style={[st.stepperValue, { borderColor: color }]}>
        <Text style={[st.stepperValueText, { color }]}>{value}</Text>
      </View>
      <Pressable style={st.stepperBtn} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onInc(); }}>
        <Ionicons name="add" size={wp(5)} color={Colors.textSecondary} />
      </Pressable>
    </View>
  );

  // ══════════════════════════════════════
  // RENDER
  // ══════════════════════════════════════
  return (
    <SafeAreaView style={st.container} edges={['top']}>
      <Animated.View entering={FadeIn.duration(400)} style={st.header}>
        <Text style={st.headerTitle}>Planificador</Text>
      </Animated.View>

      {/* Athlete Selector */}
      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={st.selectorWrap}>
        <GlassCard style={st.athleteSel} onPress={() => setShowAthleteModal(true)}>
          <View style={st.selContent}>
            <Text style={st.selLabel}>Atleta:</Text>
            <View style={st.selAthlete}>
              <Avatar initials={selectedAthlete.initials} size="small" variant="coach" />
              <Text style={st.selName}>{selectedAthlete.name}</Text>
              <Ionicons name="chevron-down" size={wp(5)} color={Colors.textSecondary} />
            </View>
          </View>
        </GlassCard>
      </Animated.View>

      <ScrollView style={st.scroll} showsVerticalScrollIndicator={false} contentContainerStyle={st.scrollPad}>
        {/* Calendar */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)}>
          <GlassCard style={st.calCard}>
            <View style={st.monthRow}>
              <Pressable onPress={prevMonth} style={st.mArrow}><Ionicons name="chevron-back" size={wp(6)} color={Colors.textSecondary} /></Pressable>
              <Text style={st.monthLabel}>{format(currentMonth, 'MMMM yyyy', { locale: es })}</Text>
              <Pressable onPress={nextMonth} style={st.mArrow}><Ionicons name="chevron-forward" size={wp(6)} color={Colors.textSecondary} /></Pressable>
            </View>
            <View style={st.wkRow}>
              {weekDays.map(d => <View key={d} style={st.wkCell}><Text style={st.wkLabel}>{d}</Text></View>)}
            </View>
            <View style={st.grid}>
              {days.map((day, i) => {
                const cur = day.getMonth() === currentMonth.getMonth();
                const td = isSameDay(day, today);
                const sel = selectedDate && isSameDay(day, selectedDate);
                const ses = sessionFor(day);
                return (
                  <Pressable key={i} onPress={() => pickDate(day)} style={[st.dayCell, sel && st.daySel]}>
                    <View style={[st.dayNum, td && st.todayC]}>
                      <Text style={[st.dayTxt, !cur && st.dayMuted, td && st.dayToday]}>{format(day, 'd')}</Text>
                    </View>
                    {ses && cur && <View style={[st.dot, { backgroundColor: typeColor(ses.type) }]} />}
                  </Pressable>
                );
              })}
            </View>
          </GlassCard>
        </Animated.View>

        {/* Selected Date */}
        {selectedDate && (
          <Animated.View entering={FadeInDown.duration(300)}>
            <Text style={st.secTitle}>{format(selectedDate, "EEEE d 'de' MMMM", { locale: es })}</Text>
            {sessionFor(selectedDate) ? (
              <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); loadSessionForEdit(sessionFor(selectedDate)!); }}>
                <GlassCard style={st.sesCard}>
                  <View style={st.sesHead}>
                    <View style={[st.sesBadge, { backgroundColor: typeColor(sessionFor(selectedDate)!.type) }]}>
                      <Text style={st.sesBadgeTxt}>{sessionFor(selectedDate)!.type.toUpperCase()}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
                      {sessionFor(selectedDate)!.completed && <Ionicons name="checkmark-circle" size={wp(5)} color={Colors.success} />}
                      <View style={st.editPill}>
                        <Ionicons name="create-outline" size={wp(3.5)} color={Colors.primary} />
                        <Text style={st.editPillTxt}>Editar</Text>
                      </View>
                    </View>
                  </View>
                  <Text style={st.sesTitle}>{sessionFor(selectedDate)!.title}</Text>
                  <Text style={st.sesDesc}>{sessionFor(selectedDate)!.description}</Text>
                  <View style={st.sesMeta}>
                    <Chip label={sessionFor(selectedDate)!.duration} small icon={<Ionicons name="time-outline" size={wp(3)} color={Colors.textSecondary} />} />
                    <Chip label={sessionFor(selectedDate)!.distance} small icon={<Ionicons name="navigate-outline" size={wp(3)} color={Colors.textSecondary} />} />
                    <Chip label={sessionFor(selectedDate)!.zone} small />
                  </View>
                </GlassCard>
              </Pressable>
            ) : (
              <GlassCard style={st.empty}>
                <Ionicons name="add-circle-outline" size={wp(8)} color={Colors.textMuted} />
                <Text style={st.emptyTxt}>Sin sesión programada</Text>
                <GlassButton title="Añadir sesión" onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setShowModal(true); }} variant="secondary" size="small" />
              </GlassCard>
            )}
          </Animated.View>
        )}
      </ScrollView>

      {/* ═══ ATHLETE MODAL ═══ */}
      <Modal visible={showAthleteModal} animationType="slide" transparent onRequestClose={() => setShowAthleteModal(false)}>
        <Pressable style={st.overlay} onPress={() => setShowAthleteModal(false)}>
          <Pressable style={st.sheet}>
            <View style={st.handle} />
            <Text style={st.sheetTitle}>Seleccionar Atleta</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {mockAthletes.map(a => (
                <Pressable key={a.id} style={[st.athItem, selectedAthlete.id === a.id && st.athItemSel]} onPress={() => pickAthlete(a)}>
                  <Avatar initials={a.initials} size="medium" variant="coach" />
                  <View style={st.athInfo}><Text style={st.athName}>{a.name}</Text><Text style={st.athMeta}>{a.group}</Text></View>
                  {selectedAthlete.id === a.id && <Ionicons name="checkmark-circle" size={wp(6)} color={Colors.coach} />}
                </Pressable>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      {/* ═══════════════════════════════════════════════ */}
      {/* ═══ ADD SESSION MODAL — Garmin-style ═══ */}
      {/* ═══════════════════════════════════════════════ */}
      <Modal visible={showModal} animationType="slide" transparent onRequestClose={() => setShowModal(false)}>
        <Pressable style={st.overlay} onPress={() => setShowModal(false)}>
          <View style={st.addSheet} onStartShouldSetResponder={() => true}>
            <View style={st.handle} />

            {/* Header */}
            <View style={st.addHead}>
              <View style={{ flex: 1 }}>
                <Text style={st.addTitle}>{editingSession ? 'Editar Sesión' : 'Nueva Sesión'}</Text>
                <Text style={st.addSub}>{selectedAthlete.name} · {selectedDate && format(selectedDate, "EEE d MMM", { locale: es })}</Text>
              </View>
              <Pressable onPress={() => { setShowModal(false); if (editingSession) resetForm(); }} style={st.closeBtn}>
                <Ionicons name="close" size={wp(6)} color={Colors.textMuted} />
              </Pressable>
            </View>

            {/* ── AUTO SUMMARY CARD ── */}
            {!isRest && (
              <View style={st.summaryCard}>
                <View style={st.summaryItem}>
                  <Ionicons name="navigate" size={wp(4)} color={Colors.primary} />
                  <Text style={st.summaryValue}>{summary.km} km</Text>
                </View>
                <View style={st.summaryDivider} />
                <View style={st.summaryItem}>
                  <Ionicons name="time" size={wp(4)} color={Colors.primary} />
                  <Text style={st.summaryValue}>~{summary.min} min</Text>
                </View>
                <View style={st.summaryDivider} />
                <View style={st.summaryItem}>
                  <Text style={st.summaryValue}>{zone}</Text>
                </View>
              </View>
            )}

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={st.formScroll}>

              {/* ── STEP 1: ACTIVITY TYPE ── */}
              <View style={st.sec}>
                <Text style={st.label}><Ionicons name="fitness" size={RFValue(14)} color={Colors.primary} /> Actividad</Text>
                <View style={st.typeGrid}>
                  {SESSION_TYPES.map(t => {
                    const on = sessionType === t.id;
                    return (
                      <Pressable key={t.id} style={[st.typeCard, on && { backgroundColor: t.color, borderColor: t.color }]}
                        onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setSessionType(t.id); }}>
                        <Ionicons name={t.icon} size={wp(5.5)} color={on ? '#000' : t.color} />
                        <Text style={[st.typeLabel, on && { color: '#000' }]}>{t.label}</Text>
                        <Text style={[st.typeDesc, on && { color: 'rgba(0,0,0,0.5)' }]}>{t.desc}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* ── STEP 1.5: TEMPO OPTIONS ── */}
              {isTempo && (
                <View style={[st.sec, { marginTop: -Spacing.sm }]}>
                  <View style={st.toggleRow}>
                    <Pressable style={[st.targetToggle, { flex: 1, justifyContent: 'center' }, tempoType === 'continuo' && st.targetToggleOn]} onPress={() => { Haptics.selectionAsync(); setTempoType('continuo'); }}>
                      <Text style={[st.targetToggleTxt, tempoType === 'continuo' && { color: '#000' }]}>Continuo</Text>
                    </Pressable>
                    <Pressable style={[st.targetToggle, { flex: 1, justifyContent: 'center' }, tempoType === 'fraccionado' && st.targetToggleOn]} onPress={() => { Haptics.selectionAsync(); setTempoType('fraccionado'); }}>
                      <Text style={[st.targetToggleTxt, tempoType === 'fraccionado' && { color: '#000' }]}>Fraccionado</Text>
                    </Pressable>
                  </View>
                </View>
              )}

              {/* ── STEP 2: WARMUP (Garmin-style step block) ── */}
              {!isRest && (
                <View style={st.sec}>
                  <View style={st.stepBlock}>
                    <View style={[st.stepIcon, { backgroundColor: 'rgba(255,180,0,0.15)' }]}>
                      <Ionicons name="flame" size={wp(4.5)} color={Colors.warning} />
                    </View>
                    <View style={st.stepContent}>
                      <View style={st.stepHeader}>
                        <Text style={st.stepTitle}>Calentamiento</Text>
                        <View style={st.toggleRow}>
                          <Pressable style={[st.miniToggle, warmup && st.miniToggleOn]} onPress={() => { Haptics.selectionAsync(); setWarmup(true); }}>
                            <Text style={[st.miniToggleTxt, warmup && { color: '#000' }]}>Sí</Text>
                          </Pressable>
                          <Pressable style={[st.miniToggle, !warmup && st.miniToggleOff]} onPress={() => { Haptics.selectionAsync(); setWarmup(false); }}>
                            <Text style={[st.miniToggleTxt, !warmup && { color: Colors.textPrimary }]}>No</Text>
                          </Pressable>
                        </View>
                      </View>
                      {warmup && (
                        <View style={st.chipRow}>
                          {WARMUP_OPTS.map(w => (
                            <Pressable key={w} style={[st.chip, warmupTime === w && st.chipOn]} onPress={() => { Haptics.selectionAsync(); setWarmupTime(w); }}>
                              <Text style={[st.chipTxt, warmupTime === w && st.chipTxtOn]}>{w}</Text>
                            </Pressable>
                          ))}
                        </View>
                      )}
                    </View>
                  </View>
                </View>
              )}

              {/* ── STEP 3A: MAIN BLOCK — Fractional (Series or Tempo Fraccionado) ── */}
              {isFractional && (
                <Animated.View entering={FadeInDown.duration(300)} style={st.sec}>
                  <View style={[st.stepBlock, { flexDirection: 'column', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.02)', padding: Spacing.md, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: isTempo ? 'rgba(255,180,0,0.1)' : 'rgba(255,71,87,0.1)' }]}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.sm }}>
                      <View style={[st.stepIcon, { backgroundColor: isTempo ? 'rgba(255,180,0,0.15)' : 'rgba(255,71,87,0.15)', marginTop: 0, width: wp(8), height: wp(8) }]}>
                        <Ionicons name="repeat" size={wp(4)} color={isTempo ? Colors.warning : Colors.error} />
                      </View>
                      <Text style={st.stepTitle}>{isTempo ? 'Tempo Fraccionado' : 'Intervalos'}</Text>
                    </View>

                    <View style={{ width: '100%', alignItems: 'center' }}>
                      <Text style={[st.miniLabel, { textAlign: 'center' }]}>Repeticiones</Text>
                      <Stepper value={reps} onInc={() => setReps(r => Math.min(r + 1, 20))} onDec={() => setReps(r => Math.max(r - 1, 1))} color={isTempo ? Colors.warning : Colors.error} />

                      <Text style={[st.miniLabel, { marginTop: Spacing.md, textAlign: 'center' }]}>Distancia por Rep</Text>
                      <View style={{ width: '100%' }}>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.chipScrollCenter}>
                          {REP_DISTANCES.map(rd => (
                            <Pressable key={rd} style={[st.chip, repDist === rd && { backgroundColor: isTempo ? Colors.warning : Colors.error, borderColor: isTempo ? Colors.warning : Colors.error }]}
                              onPress={() => { Haptics.selectionAsync(); setRepDist(rd); }}>
                              <Text style={[st.chipTxt, repDist === rd && { color: '#000', fontWeight: Typography.bold }]}>{rd}</Text>
                            </Pressable>
                          ))}
                        </ScrollView>
                      </View>

                      <Text style={[st.miniLabel, { marginTop: Spacing.md, textAlign: 'center' }]}>Recuperación {isTempo && '(Corta)'}</Text>
                      <View style={{ width: '100%' }}>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.chipScrollCenter}>
                          {REST_TIMES.filter(rt => !isTempo || rt <= 120).map(rt => (
                            <Pressable key={rt} style={[st.chip, rest === rt && { backgroundColor: Colors.info, borderColor: Colors.info }]}
                              onPress={() => { Haptics.selectionAsync(); setRest(rt); }}>
                              <Text style={[st.chipTxt, rest === rt && { color: '#000', fontWeight: Typography.bold }]}>{rt}s</Text>
                            </Pressable>
                          ))}
                        </ScrollView>
                      </View>
                    </View>
                  </View>
                </Animated.View>
              )}

              {/* ── STEP 3B: MAIN BLOCK — Continuous (rodaje, fondo, tempo continuo) ── */}
              {!isFractional && !isRest && (
                <View style={st.sec}>
                  <View style={st.stepBlock}>
                    <View style={[st.stepIcon, { backgroundColor: `${typeColor(sessionType)}22` }]}>
                      <Ionicons name="fitness" size={wp(4.5)} color={typeColor(sessionType)} />
                    </View>
                    <View style={st.stepContent}>
                      <View style={st.stepHeader}>
                        <Text style={st.stepTitle}>Objetivo</Text>
                        <View style={st.toggleRow}>
                          <Pressable style={[st.targetToggle, targetType === 'time' && st.targetToggleOn]} onPress={() => { Haptics.selectionAsync(); setTargetType('time'); }}>
                            <Ionicons name="time" size={wp(3.5)} color={targetType === 'time' ? '#000' : Colors.textMuted} />
                            <Text style={[st.targetToggleTxt, targetType === 'time' && { color: '#000' }]}>Tiempo</Text>
                          </Pressable>
                          <Pressable style={[st.targetToggle, targetType === 'distance' && st.targetToggleOn]} onPress={() => { Haptics.selectionAsync(); setTargetType('distance'); }}>
                            <Ionicons name="navigate" size={wp(3.5)} color={targetType === 'distance' ? '#000' : Colors.textMuted} />
                            <Text style={[st.targetToggleTxt, targetType === 'distance' && { color: '#000' }]}>Distancia</Text>
                          </Pressable>
                        </View>
                      </View>

                      {targetType === 'time' ? (
                        <>
                          <Text style={st.miniLabel}>Duración (min)</Text>
                          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.chipRow}>
                            {DURATIONS.map(d => (
                              <Pressable key={d} style={[st.chip, duration === d && st.chipOn]} onPress={() => { Haptics.selectionAsync(); setDuration(d); }}>
                                <Text style={[st.chipTxt, duration === d && st.chipTxtOn]}>{d}'</Text>
                              </Pressable>
                            ))}
                          </ScrollView>
                        </>
                      ) : (
                        <>
                          <Text style={st.miniLabel}>Distancia (km)</Text>
                          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.chipRow}>
                            {DISTANCES.map(d => (
                              <Pressable key={d} style={[st.chip, distance === d && st.chipOn]} onPress={() => { Haptics.selectionAsync(); setDistance(d); }}>
                                <Text style={[st.chipTxt, distance === d && st.chipTxtOn]}>{d}K</Text>
                              </Pressable>
                            ))}
                          </ScrollView>
                        </>
                      )}
                    </View>
                  </View>
                </View>
              )}

              {/* ── STEP 4: COOLDOWN ── */}
              {!isRest && (
                <View style={st.sec}>
                  <View style={st.stepBlock}>
                    <View style={[st.stepIcon, { backgroundColor: 'rgba(0,212,255,0.15)' }]}>
                      <Ionicons name="snow" size={wp(4.5)} color={Colors.info} />
                    </View>
                    <View style={st.stepContent}>
                      <View style={st.stepHeader}>
                        <Text style={st.stepTitle}>Enfriamiento</Text>
                        <View style={st.toggleRow}>
                          <Pressable style={[st.miniToggle, cooldown && st.miniToggleOn]} onPress={() => { Haptics.selectionAsync(); setCooldown(true); }}>
                            <Text style={[st.miniToggleTxt, cooldown && { color: '#000' }]}>Sí</Text>
                          </Pressable>
                          <Pressable style={[st.miniToggle, !cooldown && st.miniToggleOff]} onPress={() => { Haptics.selectionAsync(); setCooldown(false); }}>
                            <Text style={[st.miniToggleTxt, !cooldown && { color: Colors.textPrimary }]}>No</Text>
                          </Pressable>
                        </View>
                      </View>
                      {cooldown && (
                        <View style={st.chipRow}>
                          {COOLDOWN_OPTS.map(c => (
                            <Pressable key={c} style={[st.chip, cooldownTime === c && st.chipOn]} onPress={() => { Haptics.selectionAsync(); setCooldownTime(c); }}>
                              <Text style={[st.chipTxt, cooldownTime === c && st.chipTxtOn]}>{c}</Text>
                            </Pressable>
                          ))}
                        </View>
                      )}
                    </View>
                  </View>
                </View>
              )}

              {/* ── STEP 5: ZONE & INTENSITY ── */}
              {!isRest && (
                <View style={st.sec}>
                  <Text style={st.label}><Ionicons name="heart" size={RFValue(14)} color={Colors.error} /> Zona</Text>
                  <View style={st.zoneRow}>
                    {['Z1', 'Z2', 'Z3', 'Z4', 'Z5'].map((z, i) => {
                      const zc = [Colors.z1, Colors.z2, Colors.z3, Colors.z4, Colors.z5];
                      const on = zone === z;
                      return (
                        <Pressable key={z} style={[st.zonePill, { borderColor: zc[i] }, on && { backgroundColor: zc[i] }]}
                          onPress={() => { Haptics.selectionAsync(); setZone(z); }}>
                          <Text style={[st.zoneTxt, on && { color: '#000', fontWeight: Typography.bold }]}>{z}</Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  <Text style={[st.label, { marginTop: Spacing.lg }]}><Ionicons name="speedometer" size={RFValue(14)} color={Colors.warning} /> Intensidad</Text>
                  <View style={st.intRow}>
                    {INTENSITIES.map(int => {
                      const on = intensity === int.id;
                      return (
                        <Pressable key={int.id} style={[st.intCard, on && { backgroundColor: int.color, borderColor: int.color }]}
                          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setIntensity(int.id); }}>
                          <Text style={st.intEmoji}>{int.emoji}</Text>
                          <Text style={[st.intLabel, on && { color: '#000', fontWeight: Typography.bold }]}>{int.label}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              )}

              {/* ── STEP 6: NOTE ── */}
              <View style={st.sec}>
                <Text style={st.label}><Ionicons name="chatbubble-outline" size={RFValue(14)} color={Colors.textSecondary} /> Nota</Text>
                <TextInput style={st.noteInput} value={notes} onChangeText={setNotes}
                  placeholder="Instrucción rápida..." placeholderTextColor={Colors.textMuted} maxLength={100} />
              </View>

            </ScrollView>

            {/* SAVE */}
            <View style={st.footer}>
              <GlassButton title={editingSession ? 'Actualizar Sesión' : 'Guardar Sesión'} onPress={() => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); setShowModal(false); resetForm(); }}
                accentColor={Colors.primary} icon={<Ionicons name="checkmark" size={wp(5)} color="#000" />} />
            </View>
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

// ══════════════════════
// STYLES
// ══════════════════════
const st = StyleSheet.create({
  // Layout
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md },
  headerTitle: { fontSize: Typography.xxl, fontWeight: Typography.bold, color: Colors.textPrimary },
  selectorWrap: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.md },
  athleteSel: { padding: Spacing.md },
  selContent: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  selLabel: { fontSize: Typography.sm, color: Colors.textMuted },
  selAthlete: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flex: 1 },
  selName: { fontSize: Typography.md, fontWeight: Typography.semibold, color: Colors.textPrimary, flex: 1 },
  scroll: { flex: 1 },
  scrollPad: { padding: Spacing.lg, paddingBottom: hp(15) },

  // Calendar
  calCard: { marginBottom: Spacing.lg },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.md },
  mArrow: { padding: Spacing.sm },
  monthLabel: { fontSize: Typography.lg, fontWeight: Typography.semibold, color: Colors.textPrimary, textTransform: 'capitalize' },
  wkRow: { flexDirection: 'row', marginBottom: Spacing.sm },
  wkCell: { flex: 1, alignItems: 'center' },
  wkLabel: { fontSize: Typography.xs, fontWeight: Typography.semibold, color: Colors.textMuted },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: '14.28%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center', padding: 2 },
  daySel: { backgroundColor: 'rgba(0,212,255,0.15)', borderRadius: BorderRadius.md },
  dayNum: { width: wp(8), height: wp(8), alignItems: 'center', justifyContent: 'center', borderRadius: BorderRadius.full },
  todayC: { backgroundColor: Colors.coach },
  dayTxt: { fontSize: Typography.sm, color: Colors.textPrimary },
  dayMuted: { color: Colors.textMuted },
  dayToday: { color: '#000', fontWeight: Typography.bold },
  dot: { width: wp(1.5), height: wp(1.5), borderRadius: wp(0.75), marginTop: 2 },

  // Session
  secTitle: { fontSize: Typography.md, fontWeight: Typography.semibold, color: Colors.textSecondary, marginBottom: Spacing.md, textTransform: 'capitalize' },
  sesCard: { marginBottom: Spacing.md },
  sesHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.sm },
  sesBadge: { paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.sm },
  sesBadgeTxt: { fontSize: Typography.xs, fontWeight: Typography.bold, color: '#000' },
  sesTitle: { fontSize: Typography.lg, fontWeight: Typography.semibold, color: Colors.textPrimary, marginBottom: Spacing.xs },
  sesDesc: { fontSize: Typography.sm, color: Colors.textTertiary, lineHeight: 20, marginBottom: Spacing.md },
  sesMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  editPill: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.full, backgroundColor: 'rgba(0,255,236,0.12)', borderWidth: 1, borderColor: 'rgba(0,255,236,0.25)' },
  editPillTxt: { fontSize: Typography.xs, fontWeight: Typography.semibold, color: Colors.primary },
  empty: { alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.xl, gap: Spacing.md },
  emptyTxt: { fontSize: Typography.md, color: Colors.textMuted },

  // Modal shared
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: 'rgba(30,30,40,0.98)', borderTopLeftRadius: BorderRadius.xxl, borderTopRightRadius: BorderRadius.xxl, paddingTop: Spacing.md, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xxl, maxHeight: hp(75), minHeight: hp(40) },
  handle: { width: wp(10), height: wp(1), backgroundColor: Colors.textMuted, borderRadius: wp(0.5), alignSelf: 'center', marginBottom: Spacing.lg },
  sheetTitle: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.textPrimary, marginBottom: Spacing.md },

  // Athlete list
  athItem: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, borderRadius: BorderRadius.lg, marginBottom: Spacing.sm, gap: Spacing.md },
  athItemSel: { backgroundColor: 'rgba(0,212,255,0.1)' },
  athInfo: { flex: 1 },
  athName: { fontSize: Typography.md, fontWeight: Typography.semibold, color: Colors.textPrimary },
  athMeta: { fontSize: Typography.sm, color: Colors.textTertiary },

  // Add Session Modal
  addSheet: { backgroundColor: 'rgba(12,12,18,0.98)', borderTopLeftRadius: BorderRadius.xxl, borderTopRightRadius: BorderRadius.xxl, paddingTop: Spacing.md, maxHeight: hp(92), minHeight: hp(60) },
  addHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: Spacing.lg, marginBottom: Spacing.sm },
  addTitle: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.textPrimary },
  addSub: { fontSize: Typography.sm, color: Colors.textTertiary, marginTop: 2, textTransform: 'capitalize' },
  closeBtn: { padding: Spacing.xs },
  formScroll: { paddingHorizontal: Spacing.lg, paddingBottom: hp(5) },
  footer: { padding: Spacing.lg, borderTopWidth: 1, borderTopColor: Colors.border, backgroundColor: 'rgba(12,12,18,0.98)' },

  // Summary Card
  summaryCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly',
    marginHorizontal: Spacing.lg, marginBottom: Spacing.md,
    paddingVertical: Spacing.md, borderRadius: BorderRadius.lg,
    backgroundColor: 'rgba(0,255,236,0.06)', borderWidth: 1, borderColor: 'rgba(0,255,236,0.2)',
  },
  summaryItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  summaryValue: { fontSize: Typography.md, fontWeight: Typography.bold, color: Colors.primary },
  summaryDivider: { width: 1, height: hp(2.5), backgroundColor: 'rgba(0,255,236,0.2)' },

  // Form
  sec: { marginBottom: Spacing.md },
  label: { fontSize: Typography.md, fontWeight: Typography.semibold, color: Colors.textPrimary, marginBottom: Spacing.sm },
  miniLabel: { fontSize: Typography.sm, color: Colors.textSecondary, marginBottom: Spacing.xs },

  // Step Block (Garmin-style)
  stepBlock: { flexDirection: 'row', gap: Spacing.md },
  stepIcon: { width: wp(10), height: wp(10), borderRadius: BorderRadius.lg, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  stepContent: { flex: 1 },
  stepHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.sm },
  stepTitle: { fontSize: Typography.md, fontWeight: Typography.bold, color: Colors.textPrimary },

  // Type Cards
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  typeCard: { width: wp(27), paddingVertical: Spacing.md, paddingHorizontal: Spacing.sm, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.border, alignItems: 'center', gap: Spacing.xs, backgroundColor: 'rgba(255,255,255,0.03)' },
  typeLabel: { fontSize: Typography.sm, fontWeight: Typography.semibold, color: Colors.textPrimary },
  typeDesc: { fontSize: RFValue(9), color: Colors.textMuted, textAlign: 'center' },

  // Chips
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  chipScrollCenter: { flexGrow: 1, justifyContent: 'center', gap: Spacing.sm, paddingHorizontal: Spacing.md },
  chip: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, borderWidth: 1, borderColor: Colors.border, backgroundColor: 'rgba(255,255,255,0.03)' },
  chipOn: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipTxt: { fontSize: Typography.sm, fontWeight: Typography.medium, color: Colors.textSecondary },
  chipTxtOn: { color: '#000', fontWeight: Typography.bold },

  // Mini Toggle
  toggleRow: { flexDirection: 'row', gap: Spacing.xs },
  miniToggle: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: BorderRadius.full, borderWidth: 1, borderColor: Colors.border },
  miniToggleOn: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  miniToggleOff: { backgroundColor: 'rgba(255,255,255,0.08)' },
  miniToggleTxt: { fontSize: Typography.xs, fontWeight: Typography.semibold, color: Colors.textMuted },

  // Stepper
  stepperRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.md, marginVertical: Spacing.xs },
  stepperBtn: { width: wp(10), height: wp(10), borderRadius: BorderRadius.full, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  stepperValue: { minWidth: wp(16), paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1.5, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.03)' },
  stepperValueText: { fontSize: Typography.xxl, fontWeight: Typography.bold },

  // Zone
  zoneRow: { flexDirection: 'row', gap: Spacing.sm },
  zonePill: { flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.lg, borderWidth: 1.5, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.03)' },
  zoneTxt: { fontSize: Typography.md, fontWeight: Typography.semibold, color: Colors.textSecondary },

  // Intensity
  intRow: { flexDirection: 'row', gap: Spacing.sm },
  intCard: { flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.border, alignItems: 'center', gap: Spacing.xs, backgroundColor: 'rgba(255,255,255,0.03)' },
  intEmoji: { fontSize: RFValue(22) },
  intLabel: { fontSize: Typography.sm, fontWeight: Typography.medium, color: Colors.textSecondary },

  // Note
  noteInput: { backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, padding: Spacing.md, color: Colors.textPrimary, fontSize: Typography.md },

  // Target Toggle
  targetToggle: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: 'transparent' },
  targetToggleOn: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  targetToggleTxt: { fontSize: Typography.xs, fontWeight: Typography.bold, color: Colors.textMuted },
});

import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform, Modal, TextInput, KeyboardAvoidingView, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { RFValue } from 'react-native-responsive-fontsize';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { GlassCard, GlassButton, Chip, Avatar } from '../../components/ui';
import { mockSessions, currentAthlete, mockNotifications } from '../../constants/mockData';
import { useStore } from '../../store/useStore';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  // Registration Form State
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [selectedRPE, setSelectedRPE] = useState<number | null>(null);
  const [sensation, setSensation] = useState<'amazing' | 'good' | 'normal' | 'bad' | 'terrible' | null>(null);
  const [completedTimes, setCompletedTimes] = useState<boolean | null>(null);
  const [reason, setReason] = useState('');
  const [athleteNote, setAthleteNote] = useState('');
  const [hasPhoto, setHasPhoto] = useState(false);
  const [sessionRegistered, setSessionRegistered] = useState(false);
  const [isCanceled, setIsCanceled] = useState(false);

  // GPS Tracking
  const [tracking, setTracking] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [phaseElapsed, setPhaseElapsed] = useState(0);
  const [trackDist, setTrackDist] = useState(0);
  const [currentPhase, setCurrentPhase] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Build workout phases from session type
  type Phase = { name: string; icon: string; color: string; type: 'warmup' | 'rep' | 'recovery' | 'cooldown' | 'run' };
  const buildPhases = (): Phase[] => {
    const ses = mockSessions.find(s => !s.completed);
    if (!ses) return [];
    if (ses.type === 'series') {
      // Parse reps from title like "Series 400m × 8" or description
      const repMatch = ses.title.match(/(\d+)\s*$/); // last number = reps
      const reps = repMatch ? parseInt(repMatch[1]) : 6;
      const distMatch = ses.title.match(/(\d+)m/);
      const dist = distMatch ? distMatch[1] + 'm' : '400m';
      const phases: Phase[] = [{ name: 'Calentamiento', icon: 'flame-outline', color: Colors.warning, type: 'warmup' }];
      for (let i = 1; i <= reps; i++) {
        phases.push({ name: `Serie ${i} · ${dist}`, icon: 'flash', color: Colors.error, type: 'rep' });
        if (i < reps) phases.push({ name: `Recuperación`, icon: 'pause-circle-outline', color: Colors.info, type: 'recovery' });
      }
      phases.push({ name: 'Enfriamiento', icon: 'snow-outline', color: Colors.success, type: 'cooldown' });
      return phases;
    }
    if (ses.type === 'umbral') {
      return [
        { name: 'Calentamiento', icon: 'flame-outline', color: Colors.warning, type: 'warmup' },
        { name: 'Tempo / Umbral', icon: 'trending-up', color: Colors.warning, type: 'run' },
        { name: 'Enfriamiento', icon: 'snow-outline', color: Colors.success, type: 'cooldown' },
      ];
    }
    // rodaje, fondo → single phase
    return [{ name: 'Corriendo', icon: 'walk', color: Colors.primary, type: 'run' }];
  };
  const phases = buildPhases();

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

  const fmtTime = (totalSec: number) => {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    const pad = (n: number) => n.toString().padStart(2, '0');
    return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
  };

  const livePace = elapsed > 10 && trackDist > 0 ? (elapsed / 60) / trackDist : 0;
  const fmtPace = (p: number) => {
    if (p === 0) return '--:--';
    const m = Math.floor(p);
    const s = Math.round((p - m) * 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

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
      // Last phase → stop
      stopTracking();
    }
  };

  const stopTracking = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    setTracking(false);
    setIsCanceled(false);
    setShowRegisterModal(true);
  };

  const confirmStopTracking = () => {
    if (phases.length > 1 && currentPhase < phases.length - 1) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert(
        "Sesión Incompleta",
        "Aún no has terminado todas las fases de tu entrenamiento. ¿Seguro que deseas detener y registrar la sesión ahora?",
        [
          { text: "Continuar Entrenando", style: "cancel" },
          { text: "Sí, detener", style: "destructive", onPress: stopTracking }
        ]
      );
    } else {
      stopTracking();
    }
  };

  const confirmCancelTracking = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert(
      "Cancelar Entrenamiento",
      "¿Estás seguro de que deseas cancelar y abandonar esta sesión?",
      [
        { text: "Volver", style: "cancel" },
        {
          text: "Sí, cancelar",
          style: "destructive",
          onPress: () => {
            setTracking(false);
            setIsCanceled(true);
            setCompletedTimes(false); // Force reason input
            setShowRegisterModal(true);
          }
        }
      ]
    );
  };

  const today = new Date();
  const todaySession = mockSessions.find(s => !s.completed);
  const completedThisWeek = mockSessions.filter(s => s.completed).length;
  const totalThisWeek = mockSessions.length;
  const unreadNotifications = mockNotifications.filter(n => !n.read).length;

  const getSessionTypeIcon = (type: string) => {
    switch (type) {
      case 'series': return 'flash';
      case 'fondo': return 'trail-sign';
      case 'rodaje': return 'walk';
      case 'umbral': return 'trending-up';
      case 'descanso': return 'bed';
      default: return 'fitness';
    }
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

  const getIntensityLabel = (intensity: string) => {
    switch (intensity) {
      case 'high': return 'Carga alta';
      case 'medium': return 'Carga media';
      case 'low': return 'Carga baja';
      default: return intensity;
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: hp(14) + insets.bottom }]}
      >
        {/* Header */}
        <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
          <View>
            <Text style={styles.dateText}>
              {format(today, "EEEE d 'de' MMMM", { locale: es })}
            </Text>
            <Text style={styles.greeting}>
              ¡Hola, {currentAthlete.name.split(' ')[0]}!
            </Text>
          </View>
          <View style={styles.headerRight}>
            <Pressable
              onPress={() => router.push('/(athlete)/profile')}
              style={styles.profileButton}
            >
              <Avatar initials={currentAthlete.initials} imageUrl={currentAthlete.avatar} size="small" />
            </Pressable>
            <Pressable
              onPress={() => router.push('/(athlete)/notifications')}
              style={styles.notificationButton}
            >
              <Ionicons name="notifications" size={wp(6)} color={Colors.primary} />
              {unreadNotifications > 0 && (
                <View style={styles.notificationBadge}>
                  <Text style={styles.notificationBadgeText}>{unreadNotifications}</Text>
                </View>
              )}
            </Pressable>
          </View>
        </Animated.View>

        {/* Today's Session Card */}
        {todaySession && !sessionRegistered && (
          <Animated.View entering={FadeInDown.delay(100).duration(400)}>
            <Pressable onPress={() => setShowRegisterModal(true)}>
              <LinearGradient
                colors={['rgba(0, 255, 236, 0.15)', 'rgba(0, 255, 236, 0.03)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.todayCard}
              >
                <View style={styles.todayHeader}>
                  <View style={[
                    styles.typeBadge,
                    { backgroundColor: getSessionTypeColor(todaySession.type) }
                  ]}>
                    <Ionicons
                      name={getSessionTypeIcon(todaySession.type) as any}
                      size={wp(4)}
                      color="#000"
                    />
                    <Text style={styles.typeBadgeText}>
                      {todaySession.type.toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.zoneChip}>
                    <Text style={styles.zoneText}>{todaySession.zone}</Text>
                  </View>
                </View>

                <Text style={styles.sessionTitle}>{todaySession.title}</Text>
                <Text style={styles.sessionDescription}>
                  {todaySession.description}
                </Text>

                <View style={styles.metaRow}>
                  <Chip
                    label={todaySession.duration}
                    small
                    icon={<Ionicons name="time-outline" size={wp(3)} color={Colors.textSecondary} />}
                  />
                  <Chip
                    label={todaySession.distance}
                    small
                    icon={<Ionicons name="navigate-outline" size={wp(3)} color={Colors.textSecondary} />}
                  />
                  <Chip
                    label={getIntensityLabel(todaySession.intensity)}
                    small
                    variant={todaySession.intensity === 'high' ? 'error' : todaySession.intensity === 'medium' ? 'warning' : 'success'}
                  />
                </View>

                <GlassButton
                  title="Empezar Sesión 🏃"
                  onPress={startTracking}
                  accentColor={Colors.success}
                  icon={<Ionicons name="play" size={wp(4.5)} color="#000" />}
                  style={styles.registerButton}
                />
                <Pressable
                  onPress={() => setShowRegisterModal(true)}
                  style={{ alignSelf: 'center', paddingVertical: Spacing.sm }}
                >
                  <Text style={{ color: Colors.textSecondary, fontSize: Typography.sm }}>
                    O registrar sin GPS →
                  </Text>
                </Pressable>
              </LinearGradient>
            </Pressable>
          </Animated.View>
        )}

        {/* Session Registered Success */}
        {sessionRegistered && todaySession && (
          <Animated.View entering={FadeInDown.duration(400)}>
            <LinearGradient
              colors={['rgba(0, 255, 136, 0.15)', 'rgba(0, 255, 136, 0.03)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.todayCard}
            >
              <View style={{ alignItems: 'center', gap: Spacing.md }}>
                <Ionicons name="checkmark-circle" size={wp(12)} color={Colors.success} />
                <Text style={[styles.sessionTitle, { textAlign: 'center' }]}>¡Sesión Registrada!</Text>
                <Text style={[styles.sessionDescription, { textAlign: 'center' }]}>{todaySession.title}</Text>
                {elapsed > 0 && (
                  <View style={{ flexDirection: 'row', gap: Spacing.lg }}>
                    <Text style={{ color: Colors.primary, fontSize: Typography.sm, fontWeight: Typography.semibold }}>⏱ {fmtTime(elapsed)}</Text>
                    <Text style={{ color: Colors.primary, fontSize: Typography.sm, fontWeight: Typography.semibold }}>📍 {trackDist.toFixed(2)} km</Text>
                    <Text style={{ color: Colors.primary, fontSize: Typography.sm, fontWeight: Typography.semibold }}>🏃 {fmtPace(livePace)}/km</Text>
                  </View>
                )}
                {selectedRPE && <Text style={{ color: Colors.textSecondary, fontSize: Typography.sm }}>RPE: {selectedRPE} · {sensation === 'amazing' ? '🤩' : sensation === 'good' ? '😊' : sensation === 'normal' ? '😐' : sensation === 'bad' ? '😫' : '🤕'}</Text>}
              </View>
            </LinearGradient>
          </Animated.View>
        )}

        {/* Quick Stats */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.statsRow}>
          <GlassCard style={styles.statCard}>
            <Text style={styles.statValue}>{completedThisWeek}/{totalThisWeek}</Text>
            <Text style={styles.statLabel}>Esta semana</Text>
          </GlassCard>
          <GlassCard style={styles.statCard}>
            <Text style={[styles.statValue, { color: Colors.primary }]}>
              {currentAthlete.compliance}%
            </Text>
            <Text style={styles.statLabel}>Cumplimiento</Text>
          </GlassCard>
          <GlassCard style={styles.statCard}>
            <Text style={styles.statValue}>6.2</Text>
            <Text style={styles.statLabel}>RPE Prom.</Text>
          </GlassCard>
        </Animated.View>

        {/* Upcoming Preview */}
        <Animated.View entering={FadeInDown.delay(300).duration(400)}>
          <Text style={styles.sectionTitle}>Próximas sesiones</Text>
          {mockSessions.filter(s => !s.completed).slice(1, 3).map((session, index) => (
            <GlassCard key={session.id} style={styles.upcomingCard}>
              <View style={styles.upcomingHeader}>
                <View style={[
                  styles.upcomingDot,
                  { backgroundColor: getSessionTypeColor(session.type) }
                ]} />
                <View style={styles.upcomingInfo}>
                  <Text style={styles.upcomingDate}>
                    {format(new Date(session.date), 'EEEE d', { locale: es })}
                  </Text>
                  <Text style={styles.upcomingTitle}>{session.title}</Text>
                </View>
                <Text style={styles.upcomingZone}>{session.zone}</Text>
              </View>
            </GlassCard>
          ))}
        </Animated.View>
      </ScrollView>

      {/* Register Session Modal */}
      <Modal
        visible={showRegisterModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowRegisterModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setShowRegisterModal(false)}
          >
            <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
              <View style={styles.modalHandle} />

              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: Spacing.xl }}>
                <Text style={styles.modalTitle}>
                  {isCanceled ? 'Entrenamiento Cancelado' : 'Registrar Sesión'}
                </Text>
                <Text style={styles.modalSubtitle}>
                  {todaySession?.title} · {format(today, "EEE d MMM", { locale: es })}
                </Text>

                {/* Tracked stats if they used GPS */}
                {elapsed > 0 && (
                  <View style={styles.trackedStatsRow}>
                    <View style={styles.trackedStatBox}>
                      <Ionicons name="time" size={wp(4)} color={Colors.primary} />
                      <Text style={styles.trackedStatVal}>{fmtTime(elapsed)}</Text>
                      <Text style={styles.trackedStatLbl}>Tiempo</Text>
                    </View>
                    <View style={styles.trackedStatBox}>
                      <Ionicons name="navigate" size={wp(4)} color={Colors.primary} />
                      <Text style={styles.trackedStatVal}>{trackDist.toFixed(2)} km</Text>
                      <Text style={styles.trackedStatLbl}>Distancia</Text>
                    </View>
                    <View style={styles.trackedStatBox}>
                      <Ionicons name="speedometer" size={wp(4)} color={Colors.primary} />
                      <Text style={styles.trackedStatVal}>{fmtPace(livePace)}</Text>
                      <Text style={styles.trackedStatLbl}>Ritmo/km</Text>
                    </View>
                  </View>
                )}

                {/* RPE Section - hidden if canceled */}
                {!isCanceled && (
                  <View style={styles.formSection}>
                    <Text style={styles.formLabel}>¿Qué tan duro fue? (RPE)</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rpeRow}>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                        <Pressable
                          key={num}
                          style={[
                            styles.rpeButton,
                            selectedRPE === num && styles.rpeButtonSelected
                          ]}
                          onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            setSelectedRPE(num);
                          }}
                        >
                          <Text style={[
                            styles.rpeButtonText,
                            selectedRPE === num && styles.rpeButtonTextSelected
                          ]}>{num}</Text>
                        </Pressable>
                      ))}
                    </ScrollView>
                  </View>
                )}

                {/* Sensations Section - hidden if canceled */}
                {!isCanceled && (
                  <View style={styles.formSection}>
                    <Text style={styles.formLabel}>¿Cómo te sentiste?</Text>
                    <View style={styles.sensationsRow}>
                      {[
                        { id: 'amazing', emoji: '🤩', label: 'Increíble' },
                        { id: 'good', emoji: '😊', label: 'Bien' },
                        { id: 'normal', emoji: '😐', label: 'Normal' },
                        { id: 'bad', emoji: '😫', label: 'Mal' },
                        { id: 'terrible', emoji: '🤕', label: 'Terrible' }
                      ].map((item) => (
                        <Pressable
                          key={item.id}
                          style={[styles.sensationBtn, sensation === item.id && styles.sensationBtnActive]}
                          onPress={() => {
                            Haptics.selectionAsync();
                            setSensation(item.id as any);
                          }}
                        >
                          <Text style={styles.sensationEmoji}>{item.emoji}</Text>
                          <Text style={[styles.sensationLabel, sensation === item.id && styles.sensationLabelActive]}>{item.label}</Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                )}

                {/* Times Compliance Section - hidden if canceled */}
                {!isCanceled && (
                  <View style={styles.formSection}>
                    <Text style={styles.formLabel}>¿Pudiste cumplir con los tiempos pautados?</Text>
                    <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
                      <Pressable
                        style={[styles.toggleBtn, completedTimes === true && styles.toggleBtnActive]}
                        onPress={() => {
                          Haptics.selectionAsync();
                          setCompletedTimes(true);
                        }}
                      >
                        <Ionicons name="checkmark-circle-outline" size={wp(5)} color={completedTimes === true ? Colors.primary : Colors.textMuted} />
                        <Text style={[styles.toggleBtnText, completedTimes === true && { color: Colors.primary }]}>Sí, los cumplí</Text>
                      </Pressable>
                      <Pressable
                        style={[styles.toggleBtn, completedTimes === false && styles.toggleBtnActiveError]}
                        onPress={() => {
                          Haptics.selectionAsync();
                          setCompletedTimes(false);
                        }}
                      >
                        <Ionicons name="close-circle-outline" size={wp(5)} color={completedTimes === false ? Colors.error : Colors.textMuted} />
                        <Text style={[styles.toggleBtnText, completedTimes === false && { color: Colors.error }]}>No los cumplí</Text>
                      </Pressable>
                    </View>
                  </View>
                )}

                {/* Reason Input (only if didn't complete OR if canceled) */}
                {(completedTimes === false || isCanceled) && (
                  <Animated.View entering={FadeInDown.duration(300)} style={styles.formSection}>
                    <Text style={[styles.formLabel, isCanceled && { color: Colors.error }]}>
                      {isCanceled ? 'Motivo de cancelación (Requerido)' : '¿Qué pasó? Cuéntale a tu entrenador'}
                    </Text>
                    <TextInput
                      style={[styles.reasonInput, isCanceled && { borderColor: 'rgba(255,59,48,0.3)' }]}
                      placeholder={isCanceled ? "Ej. Sentí un dolor agudo, empezó a llover fuerte..." : "Me faltó aire al final, sentí una molestia..."}
                      placeholderTextColor={Colors.textMuted}
                      multiline
                      numberOfLines={3}
                      value={reason}
                      onChangeText={setReason}
                    />
                  </Animated.View>
                )}

                {/* Image Upload Section */}
                <View style={styles.formSection}>
                  <Text style={styles.formLabel}>Evidencia (Opcional)</Text>
                  <Pressable
                    style={[styles.uploadBtn, hasPhoto && styles.uploadBtnActive]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setHasPhoto(!hasPhoto); // Mock toggle
                    }}
                  >
                    <Ionicons name={hasPhoto ? "image" : "cloud-upload-outline"} size={wp(6)} color={hasPhoto ? Colors.primary : Colors.textMuted} />
                    <Text style={[styles.uploadBtnText, hasPhoto && { color: Colors.primary }]}>
                      {hasPhoto ? "Captura agregada (Toca para quitar)" : "Subir captura de tu reloj o Strava"}
                    </Text>
                  </Pressable>
                </View>

                {/* General Note */}
                <View style={styles.formSection}>
                  <Text style={styles.formLabel}>Nota para tu coach (opcional)</Text>
                  <TextInput
                    style={styles.reasonInput}
                    placeholder="¿Cómo fueron los intervalos? ¿Alguna molestia?"
                    placeholderTextColor={Colors.textMuted}
                    multiline
                    numberOfLines={3}
                    value={athleteNote}
                    onChangeText={setAthleteNote}
                  />
                </View>

              </ScrollView>

              <View style={styles.modalFooter}>
                <GlassButton
                  title={isCanceled ? "Guardar Cancelación" : "Completar Sesión ✓"}
                  onPress={() => {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    setSessionRegistered(true);
                    setShowRegisterModal(false);
                  }}
                  disabled={isCanceled ? reason.trim().length === 0 : (!selectedRPE || !sensation)}
                  accentColor={isCanceled ? Colors.error : Colors.primary}
                  icon={<Ionicons name={isCanceled ? "close-circle" : "checkmark"} size={wp(5)} color="#000" />}
                />
              </View>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>

      {/* ═══ GPS TRACKING MODAL ═══ */}
      <Modal visible={tracking} animationType="slide" transparent={false}>
        <View style={styles.trackContainer}>
          {/* Header */}
          <View style={[styles.trackHeader, { paddingTop: insets.top + hp(2) }]}>
            <View style={styles.trackLive}>
              <View style={styles.trackLiveDot} />
              <Text style={styles.trackLiveTxt}>EN VIVO</Text>
            </View>
            <Text style={styles.trackSessionName} numberOfLines={1}>{todaySession?.title}</Text>
          </View>

          {/* Phase Progress Bar */}
          {phases.length > 1 && (
            <View style={styles.phaseBar}>
              {phases.map((ph, i) => (
                <View key={i} style={[styles.phaseSegment, { flex: 1, backgroundColor: i < currentPhase ? ph.color : i === currentPhase ? `${ph.color}80` : 'rgba(255,255,255,0.08)' }]} />
              ))}
            </View>
          )}

          {/* Current Phase Indicator */}
          {phases.length > 0 && phases[currentPhase] && (
            <View style={[styles.phaseCard, { borderColor: `${phases[currentPhase].color}40` }]}>
              <View style={[styles.phaseIconCircle, { backgroundColor: `${phases[currentPhase].color}20` }]}>
                <Ionicons name={phases[currentPhase].icon as any} size={wp(7)} color={phases[currentPhase].color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.phaseLabel}>FASE ACTUAL</Text>
                <Text style={[styles.phaseName, { color: phases[currentPhase].color }]}>{phases[currentPhase].name}</Text>
              </View>
              <View style={{ alignItems: 'center' }}>
                <Text style={styles.phaseTimer}>{fmtTime(phaseElapsed)}</Text>
                <Text style={styles.phaseTimerLabel}>en fase</Text>
              </View>
            </View>
          )}

          {/* Metrics */}
          <View style={styles.trackMetrics}>
            <View style={styles.trackMetricItem}>
              <Text style={styles.trackMetricLabel}>TOTAL</Text>
              <Text style={styles.trackMetricBig}>{fmtTime(elapsed)}</Text>
            </View>
            <View style={styles.trackMetricDivider} />
            <View style={styles.trackMetricItem}>
              <Text style={styles.trackMetricLabel}>DIST</Text>
              <Text style={styles.trackMetricBig}>{trackDist.toFixed(2)}</Text>
              <Text style={styles.trackMetricUnit}>km</Text>
            </View>
            <View style={styles.trackMetricDivider} />
            <View style={styles.trackMetricItem}>
              <Text style={styles.trackMetricLabel}>RITMO</Text>
              <Text style={styles.trackMetricBig}>{fmtPace(livePace)}</Text>
              <Text style={styles.trackMetricUnit}>/km</Text>
            </View>
          </View>

          {/* Zone Reminder */}
          {todaySession && (
            <View style={styles.trackZoneReminder}>
              <Text style={styles.trackZoneHint}>Meta: {todaySession.zone} · {todaySession.distance} · {todaySession.duration}</Text>
            </View>
          )}

          {/* Controls */}
          <View style={styles.trackControls}>
            {phases.length > 1 && currentPhase < phases.length - 1 && (
              <Pressable style={styles.nextPhaseBtn} onPress={nextPhase}>
                <Ionicons name="play-forward" size={wp(6)} color="#000" />
                <Text style={styles.nextPhaseTxt}>Siguiente Fase</Text>
              </Pressable>
            )}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: wp(8) }}>
              <Pressable style={styles.stopBtn} onPress={confirmStopTracking}>
                <Ionicons name="stop" size={wp(8)} color="#fff" />
              </Pressable>
            </View>
            <Text style={styles.stopLabel}>{phases.length > 1 && currentPhase === phases.length - 1 ? 'Finalizar Sesión' : 'Detener y Registrar'}</Text>

            <Pressable style={{ marginTop: hp(2) }} onPress={confirmCancelTracking}>
              <Text style={{ color: Colors.error, fontSize: Typography.sm, fontWeight: Typography.medium, textDecorationLine: 'underline' }}>
                Cancelar Entrenamiento
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View >
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: hp(14),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.lg,
  },
  dateText: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
    textTransform: 'capitalize',
  },
  greeting: {
    fontSize: Typography.xxl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginTop: hp(0.5),
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  profileButton: {
    padding: Spacing.xs,
  },
  notificationButton: {
    position: 'relative',
    padding: Spacing.sm,
  },
  notificationBadge: {
    position: 'absolute',
    top: hp(0.5),
    right: wp(1),
    backgroundColor: Colors.error,
    width: wp(4.5),
    height: wp(4.5),
    borderRadius: wp(2.25),
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationBadgeText: {
    fontSize: RFValue(10),
    fontWeight: Typography.bold,
    color: '#fff',
  },
  todayCard: {
    borderRadius: BorderRadius.xxl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  todayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    gap: Spacing.xs,
  },
  typeBadgeText: {
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
    color: '#000',
  },
  zoneChip: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  zoneText: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
    color: Colors.textSecondary,
  },
  sessionTitle: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  sessionDescription: {
    fontSize: Typography.md,
    color: Colors.textTertiary,
    lineHeight: 22,
    marginBottom: Spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  registerButton: {
    marginTop: Spacing.sm,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: Spacing.md,
  },
  statValue: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  statLabel: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  upcomingCard: {
    marginBottom: Spacing.sm,
    padding: Spacing.md,
  },
  upcomingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  upcomingDot: {
    width: wp(3),
    height: wp(3),
    borderRadius: wp(1.5),
  },
  upcomingInfo: {
    flex: 1,
  },
  upcomingDate: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
    textTransform: 'capitalize',
  },
  upcomingTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
  upcomingZone: {
    fontSize: Typography.sm,
    color: Colors.textTertiary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    padding: Spacing.xl,
    paddingBottom: Platform.OS === 'ios' ? 40 : Spacing.lg,
    maxHeight: hp(85),
    minHeight: hp(50),
  },
  modalHandle: {
    width: wp(10),
    height: wp(1),
    backgroundColor: Colors.border,
    borderRadius: wp(0.5),
    alignSelf: 'center',
    marginBottom: Spacing.xl,
  },
  modalTitle: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  modalSubtitle: {
    fontSize: Typography.md,
    color: Colors.textTertiary,
    marginBottom: Spacing.xl,
  },
  formSection: {
    marginBottom: Spacing.xl,
  },
  formLabel: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  rpeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingRight: Spacing.lg,
  },
  rpeButton: {
    width: wp(11),
    height: wp(11),
    borderRadius: wp(5.5),
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  rpeButtonSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  rpeButtonText: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textSecondary,
  },
  rpeButtonTextSelected: {
    color: '#000',
  },
  sensationsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sensationBtn: {
    alignItems: 'center',
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    flex: 1,
    marginHorizontal: 2,
  },
  sensationBtnActive: {
    backgroundColor: 'rgba(0, 255, 236, 0.1)',
    borderColor: Colors.primary,
    borderWidth: 1,
  },
  sensationEmoji: {
    fontSize: RFValue(24),
    marginBottom: Spacing.xs,
  },
  sensationLabel: {
    fontSize: RFValue(10),
    color: Colors.textMuted,
    textAlign: 'center',
  },
  sensationLabelActive: {
    color: Colors.primary,
    fontWeight: Typography.bold,
  },
  toggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  toggleBtnActive: {
    backgroundColor: 'rgba(0, 255, 236, 0.1)',
    borderColor: Colors.primary,
  },
  toggleBtnActiveError: {
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    borderColor: Colors.error,
  },
  toggleBtnText: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.textSecondary,
  },
  reasonInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    color: Colors.textPrimary,
    fontSize: Typography.md,
    minHeight: 80,
    textAlignVertical: 'top',
    borderColor: Colors.border,
    borderWidth: 1,
  },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    gap: Spacing.md,
  },
  uploadBtnActive: {
    backgroundColor: 'rgba(0, 255, 236, 0.05)',
    borderColor: Colors.primary,
    borderStyle: 'solid',
  },
  uploadBtnText: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
  },
  modalFooter: {
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },

  // Tracked stats in registration modal
  trackedStatsRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.lg },
  trackedStatBox: { flex: 1, alignItems: 'center', paddingVertical: Spacing.md, borderRadius: BorderRadius.lg, backgroundColor: 'rgba(0,255,236,0.06)', borderWidth: 1, borderColor: 'rgba(0,255,236,0.15)', gap: Spacing.xs },
  trackedStatVal: { fontSize: Typography.lg, fontWeight: Typography.bold, color: Colors.primary },
  trackedStatLbl: { fontSize: RFValue(9), color: Colors.textMuted },

  // GPS Tracking
  trackContainer: { flex: 1, backgroundColor: '#000' },
  trackHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingHorizontal: wp(5), paddingVertical: hp(1.5) },
  trackLive: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, paddingHorizontal: wp(3), paddingVertical: hp(0.5), borderRadius: BorderRadius.full, backgroundColor: 'rgba(255,59,48,0.2)' },
  trackLiveDot: { width: wp(2), height: wp(2), borderRadius: wp(1), backgroundColor: Colors.error },
  trackLiveTxt: { fontSize: RFValue(10), fontWeight: Typography.bold, color: Colors.error },
  trackSessionName: { fontSize: Typography.md, fontWeight: Typography.semibold, color: Colors.textPrimary, flex: 1 },

  // Phase bar
  phaseBar: { flexDirection: 'row', gap: 2, paddingHorizontal: wp(5), marginBottom: hp(1.5) },
  phaseSegment: { height: hp(0.5), borderRadius: hp(0.25) },

  // Phase Card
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

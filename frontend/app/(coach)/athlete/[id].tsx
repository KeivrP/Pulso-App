import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Modal, TextInput, TouchableWithoutFeedback } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Colors, Spacing, BorderRadius, Typography } from '../../../constants/theme';
import { GlassCard, GlassButton, Avatar, Chip } from '../../../components/ui';
import { mockAthletes, mockSessions, Session } from '../../../constants/mockData';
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
    default: return Colors.textTertiary;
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

const paceToSeconds = (pace: string) => {
  const [m, s] = pace.split(':').map(Number);
  return m * 60 + s;
};

const hrZone = (hr: number, maxHR: number) => {
  const pct = hr / maxHR;
  if (pct < 0.6) return 0; // Z1
  if (pct < 0.7) return 1; // Z2
  if (pct < 0.8) return 2; // Z3
  if (pct < 0.9) return 3; // Z4
  return 4; // Z5
};

const ZONE_COLORS = [Colors.z1, Colors.z2, Colors.z3, Colors.z4, Colors.z5];
const ZONE_LABELS = ['Z1', 'Z2', 'Z3', 'Z4', 'Z5'];
const WEEKDAY_LABELS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

export default function AthleteProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const athlete = mockAthletes.find(a => a.id === id);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [coachComments, setCoachComments] = useState<Record<string, string[]>>({});
  const [commentDraft, setCommentDraft] = useState('');

  // ── Chat State ──
  const [showChat, setShowChat] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [messages, setMessages] = useState([
    { id: '1', text: 'Hola Coach, ¿cómo ves el entreno de hoy?', sender: 'athlete', time: '10:30' },
    { id: '2', text: '¡Muy bien! Vi que el RPE fue bajo. ¿Te sentiste cómodo en el bloque de umbral?', sender: 'coach', time: '10:35' },
    { id: '3', text: 'Sí, las piernas respondieron al final.', sender: 'athlete', time: '10:38' },
  ]);

  if (!athlete) {
    return (
      <SafeAreaView style={st.container}>
        <Text style={st.errorText}>Atleta no encontrado</Text>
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

  // ── HR Zone Distribution ──
  const zoneDistribution = useMemo(() => {
    if (!selectedSession?.splits || !selectedSession.maxHR) return null;
    const counts = [0, 0, 0, 0, 0];
    selectedSession.splits.forEach(s => {
      const z = hrZone(s.hr, selectedSession.maxHR!);
      counts[z]++;
    });
    const total = selectedSession.splits.length;
    return counts.map(c => Math.round((c / total) * 100));
  }, [selectedSession]);

  // ── Pace chart bounds ──
  const paceBounds = useMemo(() => {
    if (!selectedSession?.splits) return { min: 240, max: 360 };
    const paces = selectedSession.splits.map(s => paceToSeconds(s.pace));
    return { min: Math.min(...paces), max: Math.max(...paces) };
  }, [selectedSession]);

  return (
    <SafeAreaView style={st.container} edges={['top']}>
      {/* Header */}
      <Animated.View entering={FadeIn.duration(400)} style={st.header}>
        <Pressable onPress={() => router.back()} style={st.backBtn}>
          <Ionicons name="chevron-back" size={wp(7)} color={Colors.textPrimary} />
        </Pressable>
        <Text style={st.headerTitle}>Perfil</Text>
        <Pressable style={st.moreBtn}>
          <Ionicons name="ellipsis-horizontal" size={wp(6)} color={Colors.textPrimary} />
        </Pressable>
      </Animated.View>

      <ScrollView style={st.scroll} showsVerticalScrollIndicator={false} contentContainerStyle={st.scrollPad}>
        {/* ═══ PROFILE CARD ═══ */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)}>
          <GlassCard style={st.profileCard}>
            <View style={st.profileHeader}>
              <Avatar initials={athlete.initials} size="xlarge" variant="coach" />
              <View style={st.profileInfo}>
                <Text style={st.profileName}>{athlete.name}</Text>
                <Text style={st.profileMeta}>{athlete.group} · {athlete.goal}</Text>
                <View style={[st.statusBadge, { backgroundColor: `${getStatusColor(athlete.status)}20` }]}>
                  <View style={[st.statusDot, { backgroundColor: getStatusColor(athlete.status) }]} />
                  <Text style={[st.statusText, { color: getStatusColor(athlete.status) }]}>
                    {getStatusLabel(athlete.status)}
                  </Text>
                </View>
              </View>
            </View>
            <View style={st.statsRow}>
              <View style={st.statItem}>
                <Text style={st.statValue}>{athlete.vam}</Text>
                <Text style={st.statLabel}>VAM km/h</Text>
              </View>
              <View style={st.statDivider} />
              <View style={st.statItem}>
                <Text style={st.statValue}>{athlete.fcMax}</Text>
                <Text style={st.statLabel}>FC MAX</Text>
              </View>
              <View style={st.statDivider} />
              <View style={st.statItem}>
                <Text style={[st.statValue, { color: Colors.coach }]}>{athlete.compliance}%</Text>
                <Text style={st.statLabel}>CUMPL.</Text>
              </View>
            </View>
          </GlassCard>
        </Animated.View>

        {/* ═══ NOTE CARD ═══ */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)}>
          <GlassCard style={st.noteCard} accentColor={Colors.warning}>
            <View style={st.noteHeader}>
              <Ionicons name="chatbubble" size={wp(5)} color={Colors.warning} />
              <Text style={st.noteTitle}>Nota de hoy</Text>
            </View>
            <Text style={st.noteText}>
              &quot;Me dolió el gemelo derecho al final del rodaje. ¿Sigo con las series mañana?&quot;
            </Text>
          </GlassCard>
        </Animated.View>

        {/* ═══ ACTIONS ═══ */}
        <Animated.View entering={FadeInDown.delay(300).duration(400)} style={st.actionsRow}>
          <GlassButton title="Mensaje" onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowChat(true); }} variant="secondary" icon={<Ionicons name="chatbubble-outline" size={wp(4.5)} color={Colors.textPrimary} />} style={st.actionBtn} />
          <GlassButton title="Editar plan" onPress={() => router.push('/(coach)/planner')} variant="secondary" icon={<Ionicons name="calendar-outline" size={wp(4.5)} color={Colors.textPrimary} />} style={st.actionBtn} />
        </Animated.View>

        {/* ═══ WEEKLY PLAN STRIP ═══ */}
        <Animated.View entering={FadeInDown.delay(350).duration(400)}>
          <Text style={st.sectionTitle}>Plan Semanal</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.sm, paddingBottom: Spacing.sm }}>
            {mockSessions.map((session, index) => {
              const color = typeColor(session.type);
              return (
                <Pressable key={session.id} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); if (session.completed && session.type !== 'descanso') setSelectedSession(session); }} style={[st.weekCard, session.completed && { borderColor: `${color}40` }]}>
                  <Text style={st.weekDay}>{WEEKDAY_LABELS[index]}</Text>
                  <View style={[st.weekDot, { backgroundColor: color }]} />
                  <Ionicons name={typeIcon(session.type)} size={wp(4)} color={color} />
                  <Text style={st.weekType} numberOfLines={1}>{session.type === 'descanso' ? 'Rest' : session.type.charAt(0).toUpperCase() + session.type.slice(1)}</Text>
                  <Text style={st.weekDist}>{session.distance}</Text>
                  {session.completed && (
                    <Ionicons name="checkmark-circle" size={wp(3.5)} color={Colors.success} style={{ marginTop: 2 }} />
                  )}
                </Pressable>
              );
            })}
          </ScrollView>
        </Animated.View>

        {/* ═══ RECENT SESSIONS ═══ */}
        <Animated.View entering={FadeInDown.delay(400).duration(400)}>
          <Text style={st.sectionTitle}>Últimas sesiones</Text>
          {completedSessions.map((session) => (
            <Pressable
              key={session.id}
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); if (session.type !== 'descanso') setSelectedSession(session); }}
            >
              <GlassCard style={st.sessionCard}>
                <View style={st.sessionHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={st.sessionDate}>
                      {new Date(session.date).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' })}
                    </Text>
                    <Text style={st.sessionTitle}>{session.title}</Text>
                  </View>
                  {session.rpe && (
                    <View style={[st.rpeBadge, { backgroundColor: `${getRPEColor(session.rpe)}20` }]}>
                      <Text style={[st.rpeText, { color: getRPEColor(session.rpe) }]}>RPE {session.rpe}</Text>
                    </View>
                  )}
                </View>

                {/* Pace + HR chips */}
                <View style={st.chipRow}>
                  {session.actualTime && <Chip label={session.actualTime} small icon={<Ionicons name="time-outline" size={wp(3)} color={Colors.textSecondary} />} />}
                  {session.actualDistance && <Chip label={session.actualDistance} small icon={<Ionicons name="navigate-outline" size={wp(3)} color={Colors.textSecondary} />} />}
                  {session.avgPace && <Chip label={`${session.avgPace} /km`} small icon={<Ionicons name="speedometer-outline" size={wp(3)} color={Colors.primary} />} />}
                  {session.avgHR && <Chip label={`${session.avgHR} bpm`} small icon={<Ionicons name="heart-outline" size={wp(3)} color={Colors.error} />} />}
                </View>

                {session.note && (
                  <Text style={st.sessionNote} numberOfLines={2}>&quot;{session.note}&quot;</Text>
                )}

                {/* View detail indicator */}
                {session.type !== 'descanso' && (
                  <View style={st.viewDetail}>
                    <Text style={st.viewDetailTxt}>Ver detalle</Text>
                    <Ionicons name="chevron-forward" size={wp(3.5)} color={Colors.primary} />
                  </View>
                )}
              </GlassCard>
            </Pressable>
          ))}
        </Animated.View>
      </ScrollView>

      {/* ═══════════════════════════════════════════════ */}
      {/* ═══ SESSION DETAIL MODAL — Garmin/Strava ═══ */}
      {/* ═══════════════════════════════════════════════ */}
      <Modal visible={!!selectedSession} animationType="slide" transparent onRequestClose={() => setSelectedSession(null)}>
        <Pressable style={st.overlay} onPress={() => setSelectedSession(null)}>
          <TouchableWithoutFeedback>
            <View style={st.detailSheet}>
              <View style={st.handle} />

              {selectedSession && (
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={st.detailScroll}>
                  {/* ── HEADER ── */}
                  <View style={st.detailHeader}>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.xs }}>
                        <View style={[st.typeBadge, { backgroundColor: typeColor(selectedSession.type) }]}>
                          <Ionicons name={typeIcon(selectedSession.type)} size={wp(3)} color="#000" />
                          <Text style={st.typeBadgeTxt}>{selectedSession.type.toUpperCase()}</Text>
                        </View>
                        {selectedSession.rpe && (
                          <View style={[st.rpeBadge, { backgroundColor: `${getRPEColor(selectedSession.rpe)}20` }]}>
                            <Text style={[st.rpeText, { color: getRPEColor(selectedSession.rpe) }]}>RPE {selectedSession.rpe}</Text>
                          </View>
                        )}
                      </View>
                      <Text style={st.detailTitle}>{selectedSession.title}</Text>
                      <Text style={st.detailDate}>
                        {new Date(selectedSession.date).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
                      </Text>
                    </View>
                    <Pressable onPress={() => setSelectedSession(null)} style={st.closeBtn}>
                      <Ionicons name="close" size={wp(6)} color={Colors.textMuted} />
                    </Pressable>
                  </View>

                  {/* ── METRIC ROW ── */}
                  <View style={st.metricRow}>
                    <View style={st.metricBox}>
                      <Text style={st.metricValue}>{selectedSession.actualDistance || selectedSession.distance}</Text>
                      <Text style={st.metricLabel}>Distancia</Text>
                    </View>
                    <View style={st.metricBox}>
                      <Text style={st.metricValue}>{selectedSession.actualTime || selectedSession.duration}</Text>
                      <Text style={st.metricLabel}>Tiempo</Text>
                    </View>
                    <View style={st.metricBox}>
                      <Text style={[st.metricValue, { color: Colors.primary }]}>{selectedSession.avgPace || '-'}</Text>
                      <Text style={st.metricLabel}>Ritmo /km</Text>
                    </View>
                    <View style={st.metricBox}>
                      <Text style={[st.metricValue, { color: Colors.error }]}>{selectedSession.avgHR || '-'}</Text>
                      <Text style={st.metricLabel}>FC Prom</Text>
                    </View>
                  </View>

                  {/* ── EXTRA STATS ── */}
                  <View style={st.extraRow}>
                    {selectedSession.maxHR && (
                      <View style={st.extraItem}>
                        <Ionicons name="heart" size={wp(3.5)} color={Colors.error} />
                        <Text style={st.extraValue}>{selectedSession.maxHR}</Text>
                        <Text style={st.extraLabel}>FC Max</Text>
                      </View>
                    )}
                    {selectedSession.cadence && (
                      <View style={st.extraItem}>
                        <Ionicons name="footsteps" size={wp(3.5)} color={Colors.info} />
                        <Text style={st.extraValue}>{selectedSession.cadence}</Text>
                        <Text style={st.extraLabel}>Cadencia</Text>
                      </View>
                    )}
                    {selectedSession.calories && (
                      <View style={st.extraItem}>
                        <Ionicons name="flame" size={wp(3.5)} color={Colors.warning} />
                        <Text style={st.extraValue}>{selectedSession.calories}</Text>
                        <Text style={st.extraLabel}>kcal</Text>
                      </View>
                    )}
                    {selectedSession.elevationGain != null && (
                      <View style={st.extraItem}>
                        <Ionicons name="trending-up" size={wp(3.5)} color={Colors.success} />
                        <Text style={st.extraValue}>{selectedSession.elevationGain}m</Text>
                        <Text style={st.extraLabel}>Desnivel</Text>
                      </View>
                    )}
                  </View>

                  {/* ── PACE CHART ── */}
                  {selectedSession.splits && selectedSession.splits.length > 0 && (
                    <View style={st.chartSection}>
                      <Text style={st.chartTitle}>
                        <Ionicons name="speedometer" size={RFValue(14)} color={Colors.primary} /> Ritmo por Kilómetro
                      </Text>
                      <View style={st.chartContainer}>
                        {selectedSession.splits.map((split, i) => {
                          const seconds = paceToSeconds(split.pace);
                          // Invert: faster pace = taller bar
                          const range = paceBounds.max - paceBounds.min || 1;
                          const heightPct = ((paceBounds.max - seconds) / range) * 60 + 30; // 30-90%
                          const zone = selectedSession.maxHR ? hrZone(split.hr, selectedSession.maxHR) : 1;
                          return (
                            <View key={i} style={st.barWrap}>
                              <Text style={st.barPace}>{split.pace}</Text>
                              <View style={[st.bar, { height: `${heightPct}%`, backgroundColor: ZONE_COLORS[zone] }]} />
                              <Text style={st.barLabel}>{split.km}</Text>
                            </View>
                          );
                        })}
                      </View>
                    </View>
                  )}

                  {/* ── HR ZONE DISTRIBUTION ── */}
                  {zoneDistribution && (
                    <View style={st.chartSection}>
                      <Text style={st.chartTitle}>
                        <Ionicons name="heart" size={RFValue(14)} color={Colors.error} /> Distribución Zonas FC
                      </Text>
                      <View style={st.zoneBarContainer}>
                        {zoneDistribution.map((pct, i) => (
                          pct > 0 ? (
                            <View key={i} style={[st.zoneSegment, { flex: pct, backgroundColor: ZONE_COLORS[i] }]}>
                              {pct >= 15 && <Text style={st.zoneSegTxt}>{ZONE_LABELS[i]}</Text>}
                            </View>
                          ) : null
                        ))}
                      </View>
                      <View style={st.zoneLegend}>
                        {zoneDistribution.map((pct, i) => (
                          <View key={i} style={st.zoneLegendItem}>
                            <View style={[st.zoneLegendDot, { backgroundColor: ZONE_COLORS[i] }]} />
                            <Text style={st.zoneLegendTxt}>{ZONE_LABELS[i]} {pct}%</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}

                  {/* ── SPLITS TABLE ── */}
                  {selectedSession.splits && selectedSession.splits.length > 0 && (
                    <View style={st.chartSection}>
                      <Text style={st.chartTitle}>
                        <Ionicons name="list" size={RFValue(14)} color={Colors.textSecondary} /> Parciales
                      </Text>
                      {/* Table Header */}
                      <View style={st.splitsHeaderRow}>
                        <Text style={[st.splitsHeaderCell, { flex: 0.8 }]}>Km</Text>
                        <Text style={[st.splitsHeaderCell, { flex: 1 }]}>Ritmo</Text>
                        <Text style={[st.splitsHeaderCell, { flex: 1 }]}>FC</Text>
                        <Text style={[st.splitsHeaderCell, { flex: 1 }]}>Elev.</Text>
                      </View>
                      {selectedSession.splits.map((split, i) => {
                        const zone = selectedSession.maxHR ? hrZone(split.hr, selectedSession.maxHR) : 1;
                        return (
                          <View key={i} style={[st.splitsRow, i % 2 === 0 && st.splitsRowAlt]}>
                            <Text style={[st.splitsCell, { flex: 0.8, fontWeight: Typography.bold }]}>{split.km}</Text>
                            <Text style={[st.splitsCell, { flex: 1, color: ZONE_COLORS[zone] }]}>{split.pace}</Text>
                            <Text style={[st.splitsCell, { flex: 1, color: ZONE_COLORS[zone] }]}>{split.hr}</Text>
                            <Text style={[st.splitsCell, { flex: 1 }]}>
                              {split.elevation != null ? `${split.elevation > 0 ? '+' : ''}${split.elevation}m` : '-'}
                            </Text>
                          </View>
                        );
                      })}
                    </View>
                  )}

                  {/* ── NOTE ── */}
                  {selectedSession.note && (
                    <View style={st.detailNoteCard}>
                      <Ionicons name="chatbubble" size={wp(4)} color={Colors.warning} />
                      <Text style={st.detailNoteText}>&quot;{selectedSession.note}&quot;</Text>
                    </View>
                  )}

                  {/* ── COACH COMMENT ── */}
                  <View style={st.commentSection}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.sm }}>
                      <Ionicons name="create" size={wp(4)} color={Colors.coach} />
                      <Text style={st.commentTitle}>Comentario del Coach</Text>
                    </View>

                    {/* Previous comments */}
                    {(coachComments[selectedSession.id] || []).map((c, i) => (
                      <View key={i} style={st.commentBubble}>
                        <Text style={st.commentBubbleTxt}>{c}</Text>
                        <Text style={st.commentTime}>Ahora</Text>
                      </View>
                    ))}

                    {/* Input */}
                    <View style={st.commentInputRow}>
                      <TextInput
                        style={st.commentInput}
                        value={commentDraft}
                        onChangeText={setCommentDraft}
                        placeholder="Escribe una corrección o feedback..."
                        placeholderTextColor={Colors.textMuted}
                        multiline
                        maxLength={300}
                      />
                      <Pressable
                        style={[st.commentSendBtn, !commentDraft.trim() && { opacity: 0.4 }]}
                        disabled={!commentDraft.trim()}
                        onPress={() => {
                          if (!commentDraft.trim() || !selectedSession) return;
                          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                          setCoachComments(prev => ({
                            ...prev,
                            [selectedSession.id]: [...(prev[selectedSession.id] || []), commentDraft.trim()],
                          }));
                          setCommentDraft('');
                        }}
                      >
                        <Ionicons name="send" size={wp(5)} color="#000" />
                      </Pressable>
                    </View>
                  </View>

                  {/* ── COACH ACTIONS ── */}
                  <View style={st.coachActions}>
                    <GlassButton title="Enviar Top 🎉" onPress={() => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); }} variant="secondary" icon={<Ionicons name="thumbs-up" size={wp(4)} color={Colors.success} />} style={{ flex: 1 }} />
                    <GlassButton title="Ajustar Plan" onPress={() => { setSelectedSession(null); router.push('/(coach)/planner'); }} variant="secondary" icon={<Ionicons name="create-outline" size={wp(4)} color={Colors.warning} />} style={{ flex: 1 }} />
                  </View>
                </ScrollView>
              )}
            </View>
          </TouchableWithoutFeedback>
        </Pressable>
      </Modal>

      {/* ═══════════════════════════════════════════════ */}
      {/* ═══ CHAT MODAL ═══ */}
      {/* ═══════════════════════════════════════════════ */}
      <Modal visible={showChat} animationType="slide" transparent onRequestClose={() => setShowChat(false)}>
        <View style={st.chatOverlay}>
          <View style={st.chatContainer}>
            {/* Header */}
            <View style={st.chatHeader}>
              <Pressable onPress={() => setShowChat(false)} style={{ padding: Spacing.xs }}>
                <Ionicons name="chevron-down" size={wp(6)} color={Colors.textPrimary} />
              </Pressable>
              <View style={st.chatHeaderInfo}>
                <Avatar initials={athlete.initials} size="small" variant="athlete" />
                <Text style={st.chatHeaderName}>{athlete.name}</Text>
              </View>
              <View style={{ width: wp(6) }} />
            </View>

            {/* Messages */}
            <ScrollView style={st.chatScroll} contentContainerStyle={st.chatContent} showsVerticalScrollIndicator={false}>
              {messages.map((msg) => {
                const isCoach = msg.sender === 'coach';
                return (
                  <View key={msg.id} style={[st.msgWrapper, isCoach ? st.msgCoach : st.msgAthlete]}>
                    <View style={[st.msgBubble, isCoach ? st.msgBubbleCoach : st.msgBubbleAthlete]}>
                      <Text style={[st.msgText, isCoach && { color: '#000' }]}>{msg.text}</Text>
                    </View>
                    <Text style={st.msgTime}>{msg.time}</Text>
                  </View>
                );
              })}
            </ScrollView>

            {/* Input */}
            <View style={st.chatInputWrap}>
              <TextInput
                style={st.chatInput}
                value={chatMessage}
                onChangeText={setChatMessage}
                placeholder="Escribe un mensaje..."
                placeholderTextColor={Colors.textMuted}
                multiline
                maxLength={500}
              />
              <Pressable
                style={[st.chatSendBtn, !chatMessage.trim() && { opacity: 0.4 }]}
                disabled={!chatMessage.trim()}
                onPress={() => {
                  if (!chatMessage.trim()) return;
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                  setMessages(prev => [...prev, {
                    id: Date.now().toString(),
                    text: chatMessage.trim(),
                    sender: 'coach',
                    time: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
                  }]);
                  setChatMessage('');
                }}
              >
                <Ionicons name="send" size={wp(5)} color="#000" />
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ══════════════════════
// STYLES
// ══════════════════════
const st = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.md, paddingVertical: Spacing.md },
  backBtn: { padding: Spacing.xs },
  headerTitle: { fontSize: Typography.lg, fontWeight: Typography.semibold, color: Colors.textPrimary },
  moreBtn: { padding: Spacing.xs },
  scroll: { flex: 1 },
  scrollPad: { padding: Spacing.lg, paddingBottom: hp(15) },
  errorText: { color: Colors.textPrimary, fontSize: Typography.lg, textAlign: 'center', marginTop: Spacing.xxl },

  // Profile
  profileCard: { marginBottom: Spacing.md },
  profileHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.lg, marginBottom: Spacing.lg },
  profileInfo: { flex: 1 },
  profileName: { fontSize: Typography.xxl, fontWeight: Typography.bold, color: Colors.textPrimary },
  profileMeta: { fontSize: Typography.md, color: Colors.textTertiary, marginTop: 2 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.full, marginTop: Spacing.sm, gap: Spacing.xs },
  statusDot: { width: wp(2), height: wp(2), borderRadius: wp(1) },
  statusText: { fontSize: Typography.sm, fontWeight: Typography.medium },
  statsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: Colors.border },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: Typography.xxl, fontWeight: Typography.bold, color: Colors.textPrimary },
  statLabel: { fontSize: Typography.xs, color: Colors.textMuted, marginTop: 2 },
  statDivider: { width: wp(0.25), height: wp(10), backgroundColor: Colors.border },

  // Note
  noteCard: { marginBottom: Spacing.md },
  noteHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.sm },
  noteTitle: { fontSize: Typography.md, fontWeight: Typography.semibold, color: Colors.warning },
  noteText: { fontSize: Typography.md, color: Colors.textSecondary, fontStyle: 'italic', lineHeight: 22 },

  // Actions
  actionsRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.lg },
  actionBtn: { flex: 1 },

  // Section
  sectionTitle: { fontSize: Typography.lg, fontWeight: Typography.semibold, color: Colors.textPrimary, marginBottom: Spacing.md },

  // Weekly Plan Strip
  weekCard: {
    width: wp(20), alignItems: 'center', paddingVertical: Spacing.md, paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.border,
    backgroundColor: 'rgba(255,255,255,0.03)', gap: Spacing.xs,
  },
  weekDay: { fontSize: Typography.sm, fontWeight: Typography.bold, color: Colors.textPrimary },
  weekDot: { width: wp(2), height: wp(2), borderRadius: wp(1) },
  weekType: { fontSize: RFValue(10), color: Colors.textSecondary, textAlign: 'center' },
  weekDist: { fontSize: RFValue(10), fontWeight: Typography.semibold, color: Colors.textMuted },

  // Session Cards
  sessionCard: { marginBottom: Spacing.sm },
  sessionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  sessionDate: { fontSize: Typography.sm, color: Colors.textMuted, textTransform: 'capitalize' },
  sessionTitle: { fontSize: Typography.md, fontWeight: Typography.semibold, color: Colors.textPrimary, marginTop: 2 },
  rpeBadge: { paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.sm },
  rpeText: { fontSize: Typography.sm, fontWeight: Typography.semibold },
  sessionNote: { fontSize: Typography.sm, color: Colors.textTertiary, fontStyle: 'italic', marginTop: Spacing.sm },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.sm },
  viewDetail: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: Spacing.xs, marginTop: Spacing.sm },
  viewDetailTxt: { fontSize: Typography.sm, color: Colors.primary, fontWeight: Typography.medium },

  // ═══ DETAIL MODAL ═══
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  detailSheet: { backgroundColor: 'rgba(12,12,18,0.98)', borderTopLeftRadius: BorderRadius.xxl, borderTopRightRadius: BorderRadius.xxl, paddingTop: Spacing.md, maxHeight: '93%', flex: 1 },
  handle: { width: wp(10), height: wp(1), backgroundColor: Colors.textMuted, borderRadius: wp(0.5), alignSelf: 'center', marginBottom: Spacing.md },
  detailScroll: { paddingHorizontal: Spacing.lg, paddingBottom: hp(5) },
  closeBtn: { padding: Spacing.xs },

  // Detail Header
  detailHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.md },
  typeBadge: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.sm },
  typeBadgeTxt: { fontSize: Typography.xs, fontWeight: Typography.bold, color: '#000' },
  detailTitle: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.textPrimary },
  detailDate: { fontSize: Typography.sm, color: Colors.textTertiary, textTransform: 'capitalize', marginTop: 2 },

  // Metrics
  metricRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  metricBox: {
    flex: 1, alignItems: 'center', paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg, backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1, borderColor: Colors.border,
  },
  metricValue: { fontSize: Typography.lg, fontWeight: Typography.bold, color: Colors.textPrimary },
  metricLabel: { fontSize: RFValue(9), color: Colors.textMuted, marginTop: 2, textTransform: 'uppercase' },

  // Extra stats
  extraRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: Spacing.lg, paddingVertical: Spacing.sm, backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: BorderRadius.md },
  extraItem: { alignItems: 'center', gap: 2 },
  extraValue: { fontSize: Typography.md, fontWeight: Typography.bold, color: Colors.textPrimary },
  extraLabel: { fontSize: RFValue(9), color: Colors.textMuted },

  // Pace Chart
  chartSection: { marginBottom: Spacing.lg },
  chartTitle: { fontSize: Typography.md, fontWeight: Typography.semibold, color: Colors.textPrimary, marginBottom: Spacing.md },
  chartContainer: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: hp(18), gap: 2, paddingBottom: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border },
  barWrap: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' },
  barPace: { fontSize: RFValue(7), color: Colors.textMuted, marginBottom: 2, textAlign: 'center' },
  bar: { width: '75%', borderRadius: BorderRadius.xs, minHeight: 4 },
  barLabel: { fontSize: RFValue(8), color: Colors.textSecondary, marginTop: 4, fontWeight: Typography.semibold },

  // Zone Distribution
  zoneBarContainer: { flexDirection: 'row', height: hp(3), borderRadius: BorderRadius.md, overflow: 'hidden', marginBottom: Spacing.sm },
  zoneSegment: { alignItems: 'center', justifyContent: 'center' },
  zoneSegTxt: { fontSize: RFValue(8), fontWeight: Typography.bold, color: '#000' },
  zoneLegend: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.md, flexWrap: 'wrap' },
  zoneLegendItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  zoneLegendDot: { width: wp(2), height: wp(2), borderRadius: wp(1) },
  zoneLegendTxt: { fontSize: RFValue(9), color: Colors.textSecondary },

  // Splits Table
  splitsHeaderRow: { flexDirection: 'row', paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border },
  splitsHeaderCell: { fontSize: Typography.xs, fontWeight: Typography.bold, color: Colors.textMuted, textTransform: 'uppercase' },
  splitsRow: { flexDirection: 'row', paddingVertical: Spacing.sm, borderBottomWidth: 0.5, borderBottomColor: 'rgba(255,255,255,0.04)' },
  splitsRowAlt: { backgroundColor: 'rgba(255,255,255,0.02)' },
  splitsCell: { fontSize: Typography.sm, color: Colors.textSecondary },

  // Note
  detailNoteCard: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm, padding: Spacing.md, backgroundColor: 'rgba(255,200,0,0.06)', borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: 'rgba(255,200,0,0.15)', marginBottom: Spacing.lg },
  detailNoteText: { flex: 1, fontSize: Typography.sm, color: Colors.textSecondary, fontStyle: 'italic', lineHeight: 20 },

  // Coach Actions
  coachActions: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.lg },

  // Coach Comment
  commentSection: { marginBottom: Spacing.lg },
  commentTitle: { fontSize: Typography.md, fontWeight: Typography.semibold, color: Colors.coach },
  commentBubble: {
    backgroundColor: 'rgba(0,255,236,0.08)', borderRadius: BorderRadius.lg,
    padding: Spacing.md, marginBottom: Spacing.sm,
    borderWidth: 1, borderColor: 'rgba(0,255,236,0.15)',
  },
  commentBubbleTxt: { fontSize: Typography.sm, color: Colors.textPrimary, lineHeight: 20 },
  commentTime: { fontSize: RFValue(9), color: Colors.textMuted, marginTop: Spacing.xs, textAlign: 'right' },
  commentInputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.sm },
  commentInput: {
    flex: 1, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: Colors.border,
    borderRadius: BorderRadius.lg, padding: Spacing.md, color: Colors.textPrimary,
    fontSize: Typography.sm, maxHeight: hp(12), minHeight: hp(5),
  },
  commentSendBtn: {
    width: wp(11), height: wp(11), borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
  },

  // ═══ CHAT MODAL ═══
  chatOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'flex-end' },
  chatContainer: { height: hp(85), backgroundColor: '#0a0a0f', borderTopLeftRadius: BorderRadius.xl, borderTopRightRadius: BorderRadius.xl, overflow: 'hidden' },
  chatHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border, backgroundColor: 'rgba(255,255,255,0.02)' },
  chatHeaderInfo: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  chatHeaderName: { fontSize: Typography.md, fontWeight: Typography.semibold, color: Colors.textPrimary },
  chatScroll: { flex: 1, padding: Spacing.md },
  chatContent: { paddingBottom: Spacing.xxl },
  msgWrapper: { marginBottom: Spacing.md, maxWidth: '80%' },
  msgCoach: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  msgAthlete: { alignSelf: 'flex-start', alignItems: 'flex-start' },
  msgBubble: { padding: Spacing.md, borderRadius: BorderRadius.lg },
  msgBubbleCoach: { backgroundColor: Colors.coach, borderBottomRightRadius: 4 },
  msgBubbleAthlete: { backgroundColor: 'rgba(255,255,255,0.1)', borderBottomLeftRadius: 4 },
  msgText: { fontSize: Typography.sm, color: Colors.textPrimary, lineHeight: 20 },
  msgTime: { fontSize: RFValue(8), color: Colors.textMuted, marginTop: 4, marginHorizontal: 4 },
  chatInputWrap: { flexDirection: 'row', alignItems: 'flex-end', padding: Spacing.md, gap: Spacing.sm, borderTopWidth: 1, borderTopColor: Colors.border, backgroundColor: 'rgba(255,255,255,0.02)', paddingBottom: hp(4) },
  chatInput: { flex: 1, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: BorderRadius.xl, paddingHorizontal: Spacing.md, paddingTop: Spacing.md, paddingBottom: Spacing.md, color: Colors.textPrimary, fontSize: Typography.sm, minHeight: hp(5), maxHeight: hp(12) },
  chatSendBtn: { width: wp(11), height: wp(11), borderRadius: BorderRadius.full, backgroundColor: Colors.coach, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
});

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform, Modal, TextInput, KeyboardAvoidingView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { GlassCard, GlassButton, Chip, Avatar } from '../../components/ui';
import { mockSessions, currentAthlete, mockNotifications } from '../../constants/mockData';
import { useStore } from '../../store/useStore';

export default function HomeScreen() {
  // Registration Form State
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [sensation, setSensation] = useState<'amazing' | 'good' | 'normal' | 'bad' | 'terrible' | null>(null);
  const [completedTimes, setCompletedTimes] = useState<boolean | null>(null);
  const [reason, setReason] = useState('');
  const [hasPhoto, setHasPhoto] = useState(false);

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
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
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
              <Ionicons name="notifications" size={24} color={Colors.primary} />
              {unreadNotifications > 0 && (
                <View style={styles.notificationBadge}>
                  <Text style={styles.notificationBadgeText}>{unreadNotifications}</Text>
                </View>
              )}
            </Pressable>
          </View>
        </Animated.View>

        {/* Today's Session Card */}
        {todaySession && (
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
                      size={16}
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
                    icon={<Ionicons name="time-outline" size={12} color={Colors.textSecondary} />}
                  />
                  <Chip
                    label={todaySession.distance}
                    small
                    icon={<Ionicons name="navigate-outline" size={12} color={Colors.textSecondary} />}
                  />
                  <Chip
                    label={getIntensityLabel(todaySession.intensity)}
                    small
                    variant={todaySession.intensity === 'high' ? 'error' : todaySession.intensity === 'medium' ? 'warning' : 'success'}
                  />
                </View>

                <GlassButton
                  title="Registrar Sesión"
                  onPress={() => setShowRegisterModal(true)}
                  accentColor={Colors.primary}
                  icon={<Ionicons name="pencil" size={18} color="#000" />}
                  style={styles.registerButton}
                />
              </LinearGradient>
            </Pressable>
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
                <Text style={styles.modalTitle}>Registrar Sesión</Text>
                <Text style={styles.modalSubtitle}>
                  {todaySession?.title} · {format(today, "EEE d MMM", { locale: es })}
                </Text>

                {/* RPE Section */}
                <View style={styles.formSection}>
                  <Text style={styles.formLabel}>¿Qué tan duro fue? (RPE)</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rpeRow}>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                      <Pressable
                        key={num}
                        style={[
                          styles.rpeButton,
                          // using a local un-mapped state just for demo purposes if RPE state is added later, or keeping logic simple
                          num === 7 && styles.rpeButtonSelected
                        ]}
                        onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
                      >
                        <Text style={[
                          styles.rpeButtonText,
                          num === 7 && styles.rpeButtonTextSelected
                        ]}>{num}</Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                </View>

                {/* Sensations Section */}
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

                {/* Times Compliance Section */}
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
                      <Ionicons name="checkmark-circle-outline" size={20} color={completedTimes === true ? Colors.primary : Colors.textMuted} />
                      <Text style={[styles.toggleBtnText, completedTimes === true && { color: Colors.primary }]}>Sí, los cumplí</Text>
                    </Pressable>
                    <Pressable
                      style={[styles.toggleBtn, completedTimes === false && styles.toggleBtnActiveError]}
                      onPress={() => {
                        Haptics.selectionAsync();
                        setCompletedTimes(false);
                      }}
                    >
                      <Ionicons name="close-circle-outline" size={20} color={completedTimes === false ? Colors.error : Colors.textMuted} />
                      <Text style={[styles.toggleBtnText, completedTimes === false && { color: Colors.error }]}>No los cumplí</Text>
                    </Pressable>
                  </View>
                </View>

                {/* Reason Input (only if didn't complete) */}
                {completedTimes === false && (
                  <Animated.View entering={FadeInDown.duration(300)} style={styles.formSection}>
                    <Text style={styles.formLabel}>¿Qué pasó? Cuéntale a tu entrenador</Text>
                    <TextInput
                      style={styles.reasonInput}
                      placeholder="Me faltó aire al final, sentí una molestia..."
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
                    <Ionicons name={hasPhoto ? "image" : "cloud-upload-outline"} size={24} color={hasPhoto ? Colors.primary : Colors.textMuted} />
                    <Text style={[styles.uploadBtnText, hasPhoto && { color: Colors.primary }]}>
                      {hasPhoto ? "Captura agregada (Toca para quitar)" : "Subir captura de tu reloj o Strava"}
                    </Text>
                  </Pressable>
                </View>

              </ScrollView>

              <View style={styles.modalFooter}>
                <GlassButton
                  title="Guardar Registro"
                  onPress={() => {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    // Reset state logic
                    setSensation(null);
                    setCompletedTimes(null);
                    setReason('');
                    setHasPhoto(false);
                    setShowRegisterModal(false);
                  }}
                  accentColor={Colors.primary}
                  icon={<Ionicons name="checkmark" size={20} color="#000" />}
                />
              </View>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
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
    paddingBottom: 120,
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
    marginTop: 4,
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
    top: 4,
    right: 4,
    backgroundColor: Colors.error,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationBadgeText: {
    fontSize: 10,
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
    width: 12,
    height: 12,
    borderRadius: 6,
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
    paddingBottom: Platform.OS === 'ios' ? 40 : Spacing.xl,
    maxHeight: '90%',
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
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
    width: 44,
    height: 44,
    borderRadius: 22,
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
    fontSize: 24,
    marginBottom: Spacing.xs,
  },
  sensationLabel: {
    fontSize: 10,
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
  }
});

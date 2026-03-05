import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList, Pressable, Modal, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { GlassCard, GlassButton, Avatar } from '../../components/ui';
import { mockTemplates, mockAthletes, Template } from '../../constants/mockData';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

export default function TemplatesScreen() {
  const [templates, setTemplates] = useState<Template[]>(mockTemplates);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);

  // Modal explicit modes
  const [modalMode, setModalMode] = useState<'view' | 'edit' | 'assign' | 'create'>('view');

  // Edit/Create Form State
  const [formName, setFormName] = useState('');
  const [formLoad, setFormLoad] = useState<'high' | 'medium' | 'low'>('medium');

  // Assign State
  const [selectedAthletes, setSelectedAthletes] = useState<Set<string>>(new Set());

  const openCreateModal = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setFormName('');
    setFormLoad('medium');
    setModalMode('create');
    setSelectedTemplate(null);
  };

  const openViewModal = (template: Template) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedTemplate(template);
    setModalMode('view');
  };

  const openEditModal = () => {
    if (!selectedTemplate) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setFormName(selectedTemplate.name);
    setFormLoad(selectedTemplate.load);
    setModalMode('edit');
  };

  const saveTemplate = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (modalMode === 'create') {
      const newTemp: Template = {
        id: Date.now().toString(),
        name: formName || 'Nueva Plantilla',
        sessions: 0,
        load: formLoad,
        week: 'Personalizada',
        days: [
          { day: 'LUN', session: 'Descanso', zone: '-' },
          { day: 'MAR', session: 'Descanso', zone: '-' },
          { day: 'MIÉ', session: 'Descanso', zone: '-' },
          { day: 'JUE', session: 'Descanso', zone: '-' },
          { day: 'VIE', session: 'Descanso', zone: '-' },
          { day: 'SÁB', session: 'Descanso', zone: '-' },
          { day: 'DOM', session: 'Descanso', zone: '-' },
        ],
      };
      setTemplates([newTemp, ...templates]);
      setModalMode('view');
      setSelectedTemplate(null);
    } else if (modalMode === 'edit' && selectedTemplate) {
      setTemplates(prev => prev.map(t =>
        t.id === selectedTemplate.id ? { ...t, name: formName, load: formLoad } : t
      ));
      setSelectedTemplate({ ...selectedTemplate, name: formName, load: formLoad });
      setModalMode('view');
    }
  };

  const toggleAthlete = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const newSet = new Set(selectedAthletes);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedAthletes(newSet);
  };

  const confirmAssignment = () => {
    if (selectedAthletes.size === 0) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSelectedTemplate(null);
    setSelectedAthletes(new Set());
    setModalMode('view');
  };

  // ── Helpers ──
  const getLoadColor = (load: string) => {
    switch (load) {
      case 'high': return Colors.error;
      case 'medium': return Colors.warning;
      case 'low': return Colors.success;
      default: return Colors.textMuted;
    }
  };

  const getZoneColor = (zone: string) => {
    switch (zone) {
      case 'Z1': return Colors.z1;
      case 'Z2': return Colors.z2;
      case 'Z3': return Colors.z3;
      case 'Z4': return Colors.z4;
      case 'Z5': return Colors.z5;
      default: return Colors.textMuted;
    }
  };

  // ── Render Template Card ──
  const renderTemplate = ({ item, index }: { item: Template; index: number }) => (
    <Animated.View entering={FadeInDown.delay(index * 100).duration(400)}>
      <GlassCard style={styles.templateCard} onPress={() => openViewModal(item)}>
        <View style={styles.templateHeader}>
          <View style={styles.templateInfo}>
            <Text style={styles.templateName}>{item.name}</Text>
            <Text style={styles.templateMeta}>{item.sessions} sesiones · {item.week}</Text>
          </View>
          <View style={[styles.loadBadge, { backgroundColor: `${getLoadColor(item.load)}30` }]}>
            <Text style={[styles.loadText, { color: getLoadColor(item.load) }]}>
              {item.load === 'high' ? 'Alta' : item.load === 'medium' ? 'Media' : 'Baja'}
            </Text>
          </View>
        </View>

        <View style={styles.daysPreview}>
          {item.days.slice(0, 4).map((day, idx) => (
            <View key={idx} style={styles.dayPreview}>
              <Text style={styles.dayPreviewLabel}>{day.day}</Text>
              <View style={[styles.dayPreviewDot, { backgroundColor: getZoneColor(day.zone) }]} />
            </View>
          ))}
          {item.days.length > 4 && (
            <View style={styles.moreIndicator}>
              <Text style={styles.moreText}>+{item.days.length - 4}</Text>
            </View>
          )}
        </View>
      </GlassCard>
    </Animated.View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* ═ HEADER ═ */}
      <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Plantillas</Text>
          <Text style={styles.headerSubtitle}>Semanas tipo prediseñadas</Text>
        </View>
        <Pressable style={styles.fabHeader} onPress={openCreateModal}>
          <Ionicons name="add" size={wp(6)} color="#000" />
        </Pressable>
      </Animated.View>

      {/* ═ LIST ═ */}
      <FlatList
        data={templates}
        renderItem={renderTemplate}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />

      {/* ═══════════════════════════════════════════════ */}
      {/* ═══ MULTI-PURPOSE MODAL ═══ */}
      {/* ═══════════════════════════════════════════════ */}
      <Modal visible={modalMode === 'create' || !!selectedTemplate} animationType="slide" transparent>
        <Pressable style={styles.modalOverlay} onPress={() => { setSelectedTemplate(null); setModalMode('view'); }}>
          <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalHandle} />

            {/* ──────── CREATE / EDIT MODE ──────── */}
            {(modalMode === 'create' || modalMode === 'edit') && (
              <View style={{ flex: 1 }}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{modalMode === 'create' ? 'Nueva Plantilla' : 'Editar Plantilla'}</Text>
                  <Pressable onPress={() => { setSelectedTemplate(null); setModalMode('view'); }}>
                    <Ionicons name="close-circle" size={wp(7)} color={Colors.textMuted} />
                  </Pressable>
                </View>

                <ScrollView style={styles.modalScroll}>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Nombre de la plantilla</Text>
                    <TextInput
                      style={styles.inputStyle}
                      value={formName}
                      onChangeText={setFormName}
                      placeholder="Ej. Semana Pico Maratón"
                      placeholderTextColor={Colors.textMuted}
                    />
                  </View>

                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>Carga semanal</Text>
                    <View style={styles.loadToggleRow}>
                      <Pressable style={[styles.loadToggle, formLoad === 'low' && { backgroundColor: `${Colors.success}30`, borderColor: Colors.success }]} onPress={() => setFormLoad('low')}>
                        <Text style={[styles.loadToggleTxt, formLoad === 'low' && { color: Colors.success }]}>Baja</Text>
                      </Pressable>
                      <Pressable style={[styles.loadToggle, formLoad === 'medium' && { backgroundColor: `${Colors.warning}30`, borderColor: Colors.warning }]} onPress={() => setFormLoad('medium')}>
                        <Text style={[styles.loadToggleTxt, formLoad === 'medium' && { color: Colors.warning }]}>Media</Text>
                      </Pressable>
                      <Pressable style={[styles.loadToggle, formLoad === 'high' && { backgroundColor: `${Colors.error}30`, borderColor: Colors.error }]} onPress={() => setFormLoad('high')}>
                        <Text style={[styles.loadToggleTxt, formLoad === 'high' && { color: Colors.error }]}>Alta</Text>
                      </Pressable>
                    </View>
                  </View>

                  {modalMode === 'edit' && selectedTemplate && (
                    <View style={styles.formGroup}>
                      <Text style={styles.formLabel}>Días (Solo lectura por ahora)</Text>
                      {selectedTemplate.days.map((day, i) => (
                        <View key={i} style={styles.dayRow}>
                          <Text style={styles.dayText}>{day.day}</Text>
                          <Text style={styles.daySession}>{day.session}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </ScrollView>

                <View style={styles.modalFooter}>
                  <GlassButton title="Guardar Cambios" onPress={saveTemplate} accentColor={Colors.primary} icon={<Ionicons name="save" size={wp(5)} color="#000" />} />
                </View>
              </View>
            )}

            {/* ──────── VIEW MODE ──────── */}
            {modalMode === 'view' && selectedTemplate && (
              <>
                <View style={styles.modalHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalTitle}>{selectedTemplate.name}</Text>
                    <Text style={styles.modalSubtitle}>
                      {selectedTemplate.sessions} sesiones · Carga {selectedTemplate.load === 'high' ? 'alta' : selectedTemplate.load === 'medium' ? 'media' : 'baja'}
                    </Text>
                  </View>
                  <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
                    <Pressable onPress={openEditModal} style={styles.iconBtn}>
                      <Ionicons name="create-outline" size={wp(6)} color={Colors.primary} />
                    </Pressable>
                    <Pressable onPress={() => setSelectedTemplate(null)}>
                      <Ionicons name="close-circle" size={wp(7)} color={Colors.textMuted} />
                    </Pressable>
                  </View>
                </View>

                <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                  {selectedTemplate.days.map((day, index) => (
                    <View key={index} style={styles.dayRow}>
                      <View style={styles.dayLabel}>
                        <Text style={styles.dayText}>{day.day}</Text>
                      </View>
                      <View style={styles.dayContent}>
                        <Text style={styles.daySession}>{day.session}</Text>
                        {day.zone !== '-' && (
                          <View style={[styles.zoneBadge, { backgroundColor: `${getZoneColor(day.zone)}30` }]}>
                            <Text style={[styles.zoneText, { color: getZoneColor(day.zone) }]}>{day.zone}</Text>
                          </View>
                        )}
                      </View>
                    </View>
                  ))}
                </ScrollView>

                <View style={styles.modalFooter}>
                  <GlassButton title="Asignar a Atletas" onPress={() => { setSelectedAthletes(new Set()); setModalMode('assign'); }} accentColor={Colors.coach} icon={<Ionicons name="people" size={wp(5)} color="#000" />} />
                </View>
              </>
            )}

            {/* ──────── ASSIGN MODE ──────── */}
            {modalMode === 'assign' && selectedTemplate && (
              <View style={{ flex: 1 }}>
                <View style={styles.modalHeader}>
                  <Pressable onPress={() => setModalMode('view')} style={{ marginRight: Spacing.sm }}>
                    <Ionicons name="chevron-back" size={wp(6)} color={Colors.textPrimary} />
                  </Pressable>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalTitle}>Asignar Plantilla</Text>
                    <Text style={styles.modalSubtitle} numberOfLines={1}>{selectedTemplate.name}</Text>
                  </View>
                  <Pressable onPress={() => { setSelectedTemplate(null); setModalMode('view'); }}>
                    <Ionicons name="close-circle" size={wp(7)} color={Colors.textMuted} />
                  </Pressable>
                </View>

                <ScrollView style={styles.modalScroll}>
                  {mockAthletes.map(athlete => {
                    const isSel = selectedAthletes.has(athlete.id);
                    return (
                      <Pressable key={athlete.id} style={[styles.athleteChoiceRow, isSel && styles.athleteChoiceSel]} onPress={() => toggleAthlete(athlete.id)}>
                        <Avatar initials={athlete.initials} size="small" variant="coach" />
                        <View style={{ flex: 1, marginLeft: Spacing.md }}>
                          <Text style={styles.athleteChoiceName}>{athlete.name}</Text>
                          <Text style={styles.athleteChoiceGroup}>{athlete.group}</Text>
                        </View>
                        <Ionicons name={isSel ? "checkmark-circle" : "ellipse-outline"} size={wp(6)} color={isSel ? Colors.coach : Colors.textMuted} />
                      </Pressable>
                    );
                  })}
                </ScrollView>

                <View style={styles.modalFooter}>
                  <GlassButton title={`Confirmar (${selectedAthletes.size})`} onPress={confirmAssignment} disabled={selectedAthletes.size === 0} accentColor={Colors.success} icon={<Ionicons name="checkmark-done" size={wp(5)} color="#000" />} />
                </View>
              </View>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

// ══════════════════════
// STYLES
// ══════════════════════
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md },
  headerTitle: { fontSize: Typography.xxl, fontWeight: Typography.bold, color: Colors.textPrimary },
  headerSubtitle: { fontSize: Typography.sm, color: Colors.textTertiary, marginTop: 2 },
  fabHeader: { width: wp(10), height: wp(10), borderRadius: wp(5), backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  listContainer: { padding: Spacing.lg, paddingBottom: hp(15) },

  templateCard: { marginBottom: Spacing.md },
  templateHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.md },
  templateInfo: { flex: 1 },
  templateName: { fontSize: Typography.lg, fontWeight: Typography.semibold, color: Colors.textPrimary },
  templateMeta: { fontSize: Typography.sm, color: Colors.textTertiary, marginTop: 2 },
  loadBadge: { paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.sm },
  loadText: { fontSize: Typography.xs, fontWeight: Typography.semibold },

  daysPreview: { flexDirection: 'row', gap: Spacing.md },
  dayPreview: { alignItems: 'center', gap: Spacing.xs },
  dayPreviewLabel: { fontSize: Typography.xs, color: Colors.textMuted },
  dayPreviewDot: { width: wp(2), height: wp(2), borderRadius: wp(1) },
  moreIndicator: { alignItems: 'center', justifyContent: 'center' },
  moreText: { fontSize: Typography.xs, color: Colors.textMuted },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.7)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: 'rgba(30, 30, 40, 0.98)', borderTopLeftRadius: BorderRadius.xxl, borderTopRightRadius: BorderRadius.xxl, paddingTop: Spacing.md, maxHeight: hp(85), minHeight: hp(50) },
  modalHandle: { width: wp(10), height: wp(1), backgroundColor: Colors.textMuted, borderRadius: wp(0.5), alignSelf: 'center', marginBottom: Spacing.lg },

  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.lg, marginBottom: Spacing.lg },
  modalTitle: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.textPrimary },
  modalSubtitle: { fontSize: Typography.sm, color: Colors.textTertiary, marginTop: Spacing.xs },
  iconBtn: { padding: Spacing.xs, backgroundColor: 'rgba(0,255,236,0.1)', borderRadius: BorderRadius.full },

  modalScroll: { paddingHorizontal: Spacing.lg },
  dayRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border },
  dayLabel: { width: wp(12.5) },
  dayText: { fontSize: Typography.sm, fontWeight: Typography.semibold, color: Colors.coach },
  dayContent: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  daySession: { fontSize: Typography.md, color: Colors.textPrimary, flex: 1 },
  zoneBadge: { paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.sm },
  zoneText: { fontSize: Typography.xs, fontWeight: Typography.semibold },
  modalFooter: { padding: Spacing.lg, paddingBottom: Spacing.xxl },

  // Forms
  formGroup: { marginBottom: Spacing.lg },
  formLabel: { fontSize: Typography.sm, color: Colors.textSecondary, marginBottom: Spacing.sm },
  inputStyle: { backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, padding: Spacing.md, color: Colors.textPrimary, fontSize: Typography.md },
  loadToggleRow: { flexDirection: 'row', gap: Spacing.sm },
  loadToggle: { flex: 1, paddingVertical: Spacing.md, alignItems: 'center', borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, backgroundColor: 'rgba(255,255,255,0.02)' },
  loadToggleTxt: { fontSize: Typography.sm, color: Colors.textSecondary, fontWeight: Typography.medium },

  // Assign List
  athleteChoiceRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.md, paddingHorizontal: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border },
  athleteChoiceSel: { backgroundColor: 'rgba(0,255,236,0.05)' },
  athleteChoiceName: { fontSize: Typography.md, fontWeight: Typography.semibold, color: Colors.textPrimary },
  athleteChoiceGroup: { fontSize: Typography.sm, color: Colors.textMuted },
});

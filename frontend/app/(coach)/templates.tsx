import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList, Pressable, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { GlassCard, GlassButton, Chip } from '../../components/ui';
import { mockTemplates, Template } from '../../constants/mockData';

export default function TemplatesScreen() {
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  
  const handleTemplatePress = (template: Template) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedTemplate(template);
  };
  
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
  
  const renderTemplate = ({ item, index }: { item: Template; index: number }) => (
    <Animated.View entering={FadeInDown.delay(index * 100).duration(400)}>
      <GlassCard
        style={styles.templateCard}
        onPress={() => handleTemplatePress(item)}
      >
        <View style={styles.templateHeader}>
          <View style={styles.templateInfo}>
            <Text style={styles.templateName}>{item.name}</Text>
            <Text style={styles.templateMeta}>
              {item.sessions} sesiones · {item.week}
            </Text>
          </View>
          <View style={[
            styles.loadBadge,
            { backgroundColor: `${getLoadColor(item.load)}30` }
          ]}>
            <Text style={[styles.loadText, { color: getLoadColor(item.load) }]}>
              {item.load === 'high' ? 'Alta' : item.load === 'medium' ? 'Media' : 'Baja'}
            </Text>
          </View>
        </View>
        
        <View style={styles.daysPreview}>
          {item.days.slice(0, 4).map((day, idx) => (
            <View key={idx} style={styles.dayPreview}>
              <Text style={styles.dayPreviewLabel}>{day.day}</Text>
              <View style={[
                styles.dayPreviewDot,
                { backgroundColor: getZoneColor(day.zone) }
              ]} />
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
      {/* Header */}
      <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
        <Text style={styles.headerTitle}>Plantillas</Text>
        <Text style={styles.headerSubtitle}>Semanas tipo prediseñadas</Text>
      </Animated.View>
      
      {/* Templates List */}
      <FlatList
        data={mockTemplates}
        renderItem={renderTemplate}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
      
      {/* Template Detail Modal */}
      <Modal
        visible={!!selectedTemplate}
        animationType="slide"
        transparent
        onRequestClose={() => setSelectedTemplate(null)}
      >
        <Pressable 
          style={styles.modalOverlay}
          onPress={() => setSelectedTemplate(null)}
        >
          <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalHandle} />
            
            {selectedTemplate && (
              <>
                <View style={styles.modalHeader}>
                  <View>
                    <Text style={styles.modalTitle}>{selectedTemplate.name}</Text>
                    <Text style={styles.modalSubtitle}>
                      {selectedTemplate.sessions} sesiones · Carga {selectedTemplate.load === 'high' ? 'alta' : selectedTemplate.load === 'medium' ? 'media' : 'baja'} · {selectedTemplate.week}
                    </Text>
                  </View>
                  <Pressable onPress={() => setSelectedTemplate(null)}>
                    <Ionicons name="close-circle" size={28} color={Colors.textMuted} />
                  </Pressable>
                </View>
                
                <ScrollView 
                  style={styles.modalScroll}
                  showsVerticalScrollIndicator={false}
                >
                  {selectedTemplate.days.map((day, index) => (
                    <View key={index} style={styles.dayRow}>
                      <View style={styles.dayLabel}>
                        <Text style={styles.dayText}>{day.day}</Text>
                      </View>
                      <View style={styles.dayContent}>
                        <Text style={styles.daySession}>{day.session}</Text>
                        {day.zone !== '-' && (
                          <View style={[
                            styles.zoneBadge,
                            { backgroundColor: `${getZoneColor(day.zone)}30` }
                          ]}>
                            <Text style={[styles.zoneText, { color: getZoneColor(day.zone) }]}>
                              {day.zone}
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>
                  ))}
                </ScrollView>
                
                <View style={styles.modalFooter}>
                  <GlassButton
                    title="Asignar a Atleta o Grupo"
                    onPress={() => {
                      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                      setSelectedTemplate(null);
                    }}
                    accentColor={Colors.coach}
                    icon={<Ionicons name="share-outline" size={20} color="#000" />}
                  />
                </View>
              </>
            )}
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
  headerSubtitle: {
    fontSize: Typography.sm,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  listContainer: {
    padding: Spacing.lg,
    paddingBottom: 120,
  },
  templateCard: {
    marginBottom: Spacing.md,
  },
  templateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  templateInfo: {
    flex: 1,
  },
  templateName: {
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
  templateMeta: {
    fontSize: Typography.sm,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  loadBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  loadText: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
  },
  daysPreview: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  dayPreview: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  dayPreviewLabel: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
  },
  dayPreviewDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  moreIndicator: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreText: {
    fontSize: Typography.xs,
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
    maxHeight: '85%',
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.textMuted,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: Spacing.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  modalTitle: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
  },
  modalSubtitle: {
    fontSize: Typography.sm,
    color: Colors.textTertiary,
    marginTop: Spacing.xs,
  },
  modalScroll: {
    paddingHorizontal: Spacing.lg,
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  dayLabel: {
    width: 50,
  },
  dayText: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.coach,
  },
  dayContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  daySession: {
    fontSize: Typography.md,
    color: Colors.textPrimary,
    flex: 1,
  },
  zoneBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  zoneText: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
  },
  modalFooter: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
});

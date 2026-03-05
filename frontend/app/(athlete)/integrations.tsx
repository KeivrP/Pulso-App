import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Linking, Alert, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { GlassCard, GlassButton } from '../../components/ui';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

interface Integration {
  id: string;
  name: string;
  icon: string;
  color: string;
  connected: boolean;
  lastSync?: string;
  description: string;
  features: string[];
}

export default function IntegrationsScreen() {
  const insets = useSafeAreaInsets();
  const [integrations, setIntegrations] = useState<Integration[]>([
    {
      id: 'strava',
      name: 'Strava',
      icon: 'bicycle',
      color: '#FC4C02',
      connected: false,
      description: 'Sincroniza tus actividades de Strava automáticamente.',
      features: ['Importar actividades', 'Exportar entrenamientos', 'Sincronizar PRs'],
    },
    {
      id: 'garmin',
      name: 'Garmin Connect',
      icon: 'watch',
      color: '#00A8E8',
      connected: false,
      description: 'Conecta tu reloj Garmin para datos avanzados.',
      features: ['Métricas avanzadas', 'FC en tiempo real', 'Planes estructurados'],
    },
    {
      id: 'polar',
      name: 'Polar Flow',
      icon: 'pulse',
      color: '#D4213D',
      connected: false,
      description: 'Sincroniza tus entrenamientos desde Polar.',
      features: ['Training Load', 'Recovery Pro', 'Running Index'],
    },
    {
      id: 'suunto',
      name: 'Suunto App',
      icon: 'compass',
      color: '#FF6600',
      connected: false,
      description: 'Conecta tu reloj Suunto para outdoor.',
      features: ['Navegación GPS', 'Heatmaps', 'Rutas compartidas'],
    },
    {
      id: 'coros',
      name: 'COROS',
      icon: 'speedometer',
      color: '#00D4FF',
      connected: false,
      description: 'Sincroniza con tu reloj COROS.',
      features: ['EvoLab metrics', 'Training Hub', 'Workout sync'],
    },
  ]);

  const handleConnect = (integrationId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    const integration = integrations.find(i => i.id === integrationId);
    if (!integration) return;

    if (integration.connected) {
      Alert.alert(
        'Desconectar',
        `¿Deseas desconectar ${integration.name}?`,
        [
          { text: 'Cancelar', style: 'cancel' },
          { 
            text: 'Desconectar', 
            style: 'destructive',
            onPress: () => {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
              setIntegrations(prev => prev.map(i => 
                i.id === integrationId ? { ...i, connected: false, lastSync: undefined } : i
              ));
            }
          },
        ]
      );
    } else {
      // Simulate OAuth flow
      Alert.alert(
        `Conectar ${integration.name}`,
        `Se abrirá ${integration.name} para autorizar la conexión con Pulso.`,
        [
          { text: 'Cancelar', style: 'cancel' },
          { 
            text: 'Continuar', 
            onPress: () => {
              // In a real app, this would open OAuth flow
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              setIntegrations(prev => prev.map(i => 
                i.id === integrationId 
                  ? { ...i, connected: true, lastSync: 'Ahora' } 
                  : i
              ));
            }
          },
        ]
      );
    }
  };

  const handleSync = (integrationId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Simulate sync
    Alert.alert('Sincronizando...', 'Buscando nuevas actividades.');
    setIntegrations(prev => prev.map(i => 
      i.id === integrationId ? { ...i, lastSync: 'Ahora' } : i
    ));
  };

  const connectedCount = integrations.filter(i => i.connected).length;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={wp(7)} color={Colors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>Integraciones</Text>
        <View style={{ width: wp(7) }} />
      </Animated.View>

      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: hp(15) + insets.bottom }]}
      >
        {/* Status Card */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)}>
          <GlassCard style={styles.statusCard} accentColor={connectedCount > 0 ? Colors.success : undefined}>
            <View style={styles.statusContent}>
              <View style={[styles.statusIcon, { backgroundColor: connectedCount > 0 ? 'rgba(0,255,136,0.15)' : 'rgba(255,255,255,0.05)' }]}>
                <Ionicons 
                  name={connectedCount > 0 ? "link" : "unlink"} 
                  size={wp(7)} 
                  color={connectedCount > 0 ? Colors.success : Colors.textMuted} 
                />
              </View>
              <View style={styles.statusInfo}>
                <Text style={styles.statusTitle}>
                  {connectedCount > 0 ? `${connectedCount} servicio${connectedCount > 1 ? 's' : ''} conectado${connectedCount > 1 ? 's' : ''}` : 'Sin conexiones'}
                </Text>
                <Text style={styles.statusSubtitle}>
                  {connectedCount > 0 ? 'Tus datos se sincronizan automáticamente' : 'Conecta tus dispositivos para sincronizar'}
                </Text>
              </View>
            </View>
          </GlassCard>
        </Animated.View>

        {/* Integrations List */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)}>
          <Text style={styles.sectionTitle}>Servicios Disponibles</Text>
          
          {integrations.map((integration, index) => (
            <Animated.View key={integration.id} entering={FadeInDown.delay(250 + index * 50).duration(300)}>
              <GlassCard 
                style={styles.integrationCard}
                accentColor={integration.connected ? integration.color : undefined}
              >
                <View style={styles.integrationHeader}>
                  <View style={[styles.integrationIcon, { backgroundColor: `${integration.color}20` }]}>
                    <Ionicons name={integration.icon as any} size={wp(6)} color={integration.color} />
                  </View>
                  <View style={styles.integrationInfo}>
                    <View style={styles.integrationNameRow}>
                      <Text style={styles.integrationName}>{integration.name}</Text>
                      {integration.connected && (
                        <View style={styles.connectedBadge}>
                          <Ionicons name="checkmark-circle" size={wp(4)} color={Colors.success} />
                          <Text style={styles.connectedText}>Conectado</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.integrationDesc}>{integration.description}</Text>
                    {integration.lastSync && (
                      <Text style={styles.lastSync}>Última sincronización: {integration.lastSync}</Text>
                    )}
                  </View>
                </View>

                {/* Features */}
                <View style={styles.featuresRow}>
                  {integration.features.map((feature, i) => (
                    <View key={i} style={styles.featureChip}>
                      <Ionicons name="checkmark" size={wp(3)} color={Colors.textMuted} />
                      <Text style={styles.featureText}>{feature}</Text>
                    </View>
                  ))}
                </View>

                {/* Actions */}
                <View style={styles.integrationActions}>
                  {integration.connected ? (
                    <>
                      <Pressable style={styles.syncBtn} onPress={() => handleSync(integration.id)}>
                        <Ionicons name="sync" size={wp(4.5)} color={Colors.primary} />
                        <Text style={[styles.actionText, { color: Colors.primary }]}>Sincronizar</Text>
                      </Pressable>
                      <Pressable style={styles.disconnectBtn} onPress={() => handleConnect(integration.id)}>
                        <Ionicons name="unlink" size={wp(4.5)} color={Colors.error} />
                        <Text style={[styles.actionText, { color: Colors.error }]}>Desconectar</Text>
                      </Pressable>
                    </>
                  ) : (
                    <GlassButton
                      title="Conectar"
                      onPress={() => handleConnect(integration.id)}
                      accentColor={integration.color}
                      icon={<Ionicons name="link" size={wp(4.5)} color="#000" />}
                      size="small"
                      style={{ flex: 1 }}
                    />
                  )}
                </View>
              </GlassCard>
            </Animated.View>
          ))}
        </Animated.View>

        {/* Info Card */}
        <Animated.View entering={FadeInDown.delay(500).duration(400)}>
          <GlassCard style={styles.infoCard}>
            <View style={styles.infoHeader}>
              <Ionicons name="information-circle" size={wp(5)} color={Colors.info} />
              <Text style={styles.infoTitle}>¿Cómo funciona?</Text>
            </View>
            <Text style={styles.infoText}>
              Al conectar un servicio, Pulso sincronizará automáticamente tus actividades. Tu entrenador podrá ver tus métricas y ajustar tu plan en tiempo real.
            </Text>
            <View style={styles.infoSteps}>
              <View style={styles.infoStep}>
                <View style={styles.stepNumber}><Text style={styles.stepNumberText}>1</Text></View>
                <Text style={styles.stepText}>Conecta tu cuenta</Text>
              </View>
              <View style={styles.infoStep}>
                <View style={styles.stepNumber}><Text style={styles.stepNumberText}>2</Text></View>
                <Text style={styles.stepText}>Autoriza el acceso</Text>
              </View>
              <View style={styles.infoStep}>
                <View style={styles.stepNumber}><Text style={styles.stepNumberText}>3</Text></View>
                <Text style={styles.stepText}>¡Listo! Sincronización automática</Text>
              </View>
            </View>
          </GlassCard>
        </Animated.View>
      </ScrollView>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
  },

  // Status Card
  statusCard: {
    marginBottom: Spacing.lg,
  },
  statusContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  statusIcon: {
    width: wp(14),
    height: wp(14),
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusInfo: {
    flex: 1,
  },
  statusTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
  statusSubtitle: {
    fontSize: Typography.sm,
    color: Colors.textTertiary,
    marginTop: 2,
  },

  // Section
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },

  // Integration Card
  integrationCard: {
    marginBottom: Spacing.md,
  },
  integrationHeader: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  integrationIcon: {
    width: wp(12),
    height: wp(12),
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  integrationInfo: {
    flex: 1,
  },
  integrationNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  integrationName: {
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
  connectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    backgroundColor: 'rgba(0,255,136,0.1)',
    borderRadius: BorderRadius.full,
  },
  connectedText: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
    color: Colors.success,
  },
  integrationDesc: {
    fontSize: Typography.sm,
    color: Colors.textTertiary,
    marginTop: 4,
    lineHeight: 18,
  },
  lastSync: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
    marginTop: 4,
  },
  featuresRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  featureChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: BorderRadius.full,
  },
  featureText: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
  },
  integrationActions: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  syncBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    backgroundColor: 'rgba(0,255,236,0.08)',
    borderRadius: BorderRadius.md,
  },
  disconnectBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    backgroundColor: 'rgba(255,71,87,0.08)',
    borderRadius: BorderRadius.md,
  },
  actionText: {
    fontSize: Typography.sm,
    fontWeight: Typography.medium,
  },

  // Info Card
  infoCard: {
    marginTop: Spacing.md,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  infoTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.info,
  },
  infoText: {
    fontSize: Typography.sm,
    color: Colors.textTertiary,
    lineHeight: 20,
    marginBottom: Spacing.md,
  },
  infoSteps: {
    gap: Spacing.sm,
  },
  infoStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  stepNumber: {
    width: wp(6),
    height: wp(6),
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(0,255,236,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    color: Colors.primary,
  },
  stepText: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
  },
});

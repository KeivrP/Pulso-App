import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { GlassCard } from '../../components/ui';
import { mockNotifications } from '../../constants/mockData';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

export default function NotificationsScreen() {
  const getNotificationConfig = (type: string) => {
    switch (type) {
      case 'plan':
        return { icon: 'document-text', color: Colors.info, bg: `${Colors.info}20` };
      case 'kudos':
        return { icon: 'trophy', color: Colors.success, bg: `${Colors.success}20` };
      case 'reminder':
        return { icon: 'alarm', color: Colors.warning, bg: `${Colors.warning}20` };
      case 'update':
        return { icon: 'refresh-circle', color: Colors.primary, bg: `${Colors.primary}20` };
      default:
        return { icon: 'ellipse', color: Colors.textMuted, bg: Colors.surface };
    }
  };
  
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={wp(7)} color={Colors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>Notificaciones</Text>
        <View style={styles.badgeContainer}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {mockNotifications.filter(n => !n.read).length}
            </Text>
          </View>
        </View>
      </Animated.View>
      
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {mockNotifications.map((notification, index) => {
          const config = getNotificationConfig(notification.type);
          return (
            <Animated.View 
              key={notification.id}
              entering={FadeInDown.delay(index * 100).duration(400)}
            >
              <GlassCard
                style={[
                  styles.notificationCard,
                  notification.read && styles.notificationCardRead,
                ]}
              >
                <View style={styles.notificationContent}>
                  <View style={[
                    styles.notificationIcon,
                    { backgroundColor: config.bg }
                  ]}>
                    <Ionicons 
                      name={config.icon as any} 
                      size={wp(6)} 
                      color={config.color} 
                    />
                  </View>
                  <View style={styles.notificationInfo}>
                    <View style={styles.notificationHeader}>
                      <Text style={styles.notificationTitle}>{notification.title}</Text>
                      {!notification.read && <View style={styles.unreadDot} />}
                    </View>
                    <Text style={styles.notificationMessage}>
                      {notification.message}
                    </Text>
                    <Text style={styles.notificationTime}>{notification.timestamp}</Text>
                  </View>
                </View>
              </GlassCard>
            </Animated.View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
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
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  backButton: {
    padding: Spacing.xs,
  },
  headerTitle: {
    flex: 1,
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginLeft: Spacing.sm,
  },
  badgeContainer: {
    padding: Spacing.xs,
  },
  badge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    minWidth: 24,
    alignItems: 'center',
  },
  badgeText: {
    fontSize: Typography.sm,
    fontWeight: Typography.bold,
    color: '#000',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: hp(5),
  },
  notificationCard: {
    marginBottom: Spacing.md,
  },
  notificationCardRead: {
    opacity: 0.7,
  },
  notificationContent: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  notificationIcon: {
    width: wp(12),
    height: wp(12),
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationInfo: {
    flex: 1,
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: 2,
  },
  notificationTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
  unreadDot: {
    width: wp(2),
    height: wp(2),
    borderRadius: wp(1),
    backgroundColor: Colors.primary,
  },
  notificationMessage: {
    fontSize: Typography.sm,
    color: Colors.textTertiary,
    lineHeight: 18,
    marginBottom: Spacing.xs,
  },
  notificationTime: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
  },
});

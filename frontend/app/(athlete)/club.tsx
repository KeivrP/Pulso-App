import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Linking, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { GlassCard, GlassButton, Avatar } from '../../components/ui';
import { currentAthlete, coach, club, mockAnnouncements, mockUpcomingRaces } from '../../constants/mockData';
import { useStore } from '../../store/useStore';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

export default function ClubScreen() {
  const { clearRole } = useStore();

  const handleWhatsAppPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL('https://wa.me/');
  };

  const handleChangeRole = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await clearRole();
    router.replace('/');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Club Header */}
        <Animated.View entering={FadeIn.duration(400)}>
          <LinearGradient
            colors={['rgba(0, 255, 236, 0.15)', 'rgba(0, 255, 236, 0.03)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.headerCard}
          >
            <View style={styles.clubLogo}>
              {club.logoUrl ? (
                <Image source={club.logoUrl} style={styles.clubLogoImage} resizeMode="contain" />
              ) : (
                <Text style={styles.clubLogoText}>{club.logo}</Text>
              )}
            </View>
            <Text style={styles.clubName}>{club.name}</Text>
            <Text style={styles.memberInfo}>
              {currentAthlete.name} · {currentAthlete.group}
            </Text>
          </LinearGradient>
        </Animated.View>

        {/* Announcements */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)}>
          <Text style={styles.sectionTitle}>Tablón de Anuncios</Text>
          {mockAnnouncements.map((announcement) => (
            <GlassCard
              key={announcement.id}
              style={styles.announcementCard}
              accentColor={announcement.isPinned ? Colors.primary : undefined}
            >
              {announcement.isPinned && (
                <View style={styles.pinnedBadge}>
                  <Ionicons name="pin" size={wp(3)} color={Colors.primary} />
                  <Text style={styles.pinnedText}>Destacado</Text>
                </View>
              )}
              <Text style={styles.announcementTitle}>{announcement.title}</Text>
              <Text style={styles.announcementContent}>{announcement.content}</Text>
            </GlassCard>
          ))}
        </Animated.View>

        {/* WhatsApp Group */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)}>
          <GlassCard style={styles.whatsappCard} onPress={handleWhatsAppPress}>
            <View style={styles.whatsappContent}>
              <View style={styles.whatsappIcon}>
                <Ionicons name="logo-whatsapp" size={wp(7)} color="#25D366" />
              </View>
              <View style={styles.whatsappInfo}>
                <Text style={styles.whatsappTitle}>Grupo WhatsApp del club</Text>
                <Text style={styles.whatsappSubtitle}>Unirte al grupo principal</Text>
              </View>
              <Ionicons name="chevron-forward" size={wp(5)} color={Colors.textMuted} />
            </View>
          </GlassCard>
        </Animated.View>

        {/* Coach Info */}
        <Animated.View entering={FadeInDown.delay(300).duration(400)}>
          <Text style={styles.sectionTitle}>Mi Entrenador</Text>
          <GlassCard style={styles.coachCard}>
            <View style={styles.coachContent}>
              <Avatar initials={coach.initials} size="large" variant="coach" />
              <View style={styles.coachInfo}>
                <Text style={styles.coachName}>{coach.name}</Text>
                <Text style={styles.coachMeta}>
                  {coach.athleteCount} atletas · {coach.specialty}
                </Text>
              </View>
            </View>
          </GlassCard>
        </Animated.View>

        {/* Upcoming Races for Enrollment */}
        <Animated.View entering={FadeInDown.delay(350).duration(400)}>
          <Text style={styles.sectionTitle}>Próximas Carreras</Text>
          {mockUpcomingRaces.map((race) => (
            <GlassCard key={race.id} style={{ marginBottom: Spacing.md }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: Spacing.md }}>
                <View style={{ width: wp(12), height: wp(12), borderRadius: BorderRadius.md, backgroundColor: 'rgba(255, 255, 255, 0.05)', alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: Typography.lg, fontWeight: Typography.bold, color: Colors.primary }}>{race.distance}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: Typography.md, fontWeight: Typography.semibold, color: Colors.textPrimary }}>{race.name}</Text>
                  <Text style={{ fontSize: Typography.sm, color: Colors.textTertiary, marginTop: 4 }}>{race.date} · {race.location}</Text>
                </View>
              </View>
              <GlassButton
                title="Inscribirme"
                onPress={() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)}
                size="small"
                variant="secondary"
                icon={<Ionicons name="add-circle-outline" size={wp(4.5)} color={Colors.textPrimary} />}
              />
            </GlassCard>
          ))}
        </Animated.View>

        {/* Settings Section */}
        {/* <Animated.View entering={FadeInDown.delay(400).duration(400)}>
          <Text style={styles.sectionTitle}>Configuración</Text>
          <GlassCard style={styles.settingsCard}>
            <Pressable style={styles.settingsItem} onPress={handleChangeRole}>
              <View style={styles.settingsIcon}>
                <Ionicons name="swap-horizontal" size={wp(5)} color={Colors.primary} />
              </View>
              <Text style={styles.settingsText}>Cambiar a Entrenador</Text>
              <Ionicons name="chevron-forward" size={wp(5)} color={Colors.textMuted} />
            </Pressable>
          </GlassCard>
        </Animated.View> */}
      </ScrollView>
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
    paddingBottom: hp(15),
  },
  headerCard: {
    borderRadius: BorderRadius.xxl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  clubLogo: {
    width: wp(20),
    height: wp(20),
    borderRadius: BorderRadius.xl,
    backgroundColor: 'white', // Changed to white to better support the uploaded logo's background
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  clubLogoImage: {
    marginTop: 10,
    width: '150%',
    height: '150%',
  },
  clubLogoText: {
    fontSize: Typography.xxl,
    fontWeight: Typography.bold,
    color: Colors.primary,
  },
  clubName: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  memberInfo: {
    fontSize: Typography.md,
    color: Colors.textTertiary,
  },
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  announcementCard: {
    marginBottom: Spacing.md,
  },
  pinnedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  pinnedText: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
    color: Colors.primary,
  },
  announcementTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  announcementContent: {
    fontSize: Typography.sm,
    color: Colors.textTertiary,
    lineHeight: 20,
  },
  whatsappCard: {
    marginBottom: Spacing.xl,
  },
  whatsappContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  whatsappIcon: {
    width: wp(12),
    height: wp(12),
    borderRadius: BorderRadius.md,
    backgroundColor: 'rgba(37, 211, 102, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  whatsappInfo: {
    flex: 1,
  },
  whatsappTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
  whatsappSubtitle: {
    fontSize: Typography.sm,
    color: Colors.textTertiary,
  },
  coachCard: {
    marginBottom: Spacing.xl,
  },
  coachContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  coachInfo: {
    flex: 1,
  },
  coachName: {
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
  coachMeta: {
    fontSize: Typography.sm,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  settingsCard: {
    padding: 0,
    overflow: 'hidden',
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  settingsIcon: {
    width: wp(9),
    height: wp(9),
    borderRadius: BorderRadius.md,
    backgroundColor: 'rgba(255, 107, 53, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsText: {
    flex: 1,
    fontSize: Typography.md,
    color: Colors.textPrimary,
  },
});

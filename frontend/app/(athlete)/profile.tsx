import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { GlassCard, Avatar, GlassButton } from '../../components/ui';
import { currentAthlete } from '../../constants/mockData';
import { useStore } from '../../store/useStore';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

export default function ProfileScreen() {
    const { clearRole } = useStore();

    const handleLogout = async () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        await clearRole();
        router.replace('/');
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header */}
            <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
                <Pressable onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={wp('7%')} color={Colors.textPrimary} />
                </Pressable>
                <Text style={styles.headerTitle}>Mi Perfil</Text>
                <View style={{ width: wp('7%') }} />
            </Animated.View>

            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Profile Info */}
                <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.mainProfile}>
                    <Avatar initials={currentAthlete.initials} imageUrl={currentAthlete.avatar} size="xlarge" />
                    <Text style={styles.athleteName}>{currentAthlete.name}</Text>
                    <Text style={styles.athleteGroup}>{currentAthlete.group}</Text>
                </Animated.View>

                {/* Dream / Goal */}
                <Animated.View entering={FadeInDown.delay(150).duration(400)}>
                    <LinearGradient
                        colors={['rgba(255, 107, 53, 0.15)', 'rgba(255, 107, 53, 0.05)']}
                        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                        style={[styles.card, { padding: Spacing.lg, borderRadius: BorderRadius.xl, borderWidth: 1, borderColor: 'rgba(255,107,53,0.3)', marginBottom: Spacing.md }]}
                    >
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.xs }}>
                            <Ionicons name="star" size={wp('5%')} color={Colors.primary} />
                            <Text style={{ fontSize: Typography.sm, fontWeight: Typography.bold, color: Colors.primary, textTransform: 'uppercase' }}>Mi Gran Sueño</Text>
                        </View>
                        <Text style={{ fontSize: Typography.xxl, fontWeight: Typography.bold, color: Colors.textPrimary }}>{currentAthlete.goal}</Text>
                    </LinearGradient>
                </Animated.View>

                {/* Goals & Measurements */}
                <Animated.View entering={FadeInDown.delay(200).duration(400)}>
                    <GlassCard style={styles.card}>
                        <View style={styles.sectionHeader}>
                            <Ionicons name="body-outline" size={wp('5%')} color={Colors.primary} />
                            <Text style={styles.sectionTitle}>Medidas y Objetivos</Text>
                        </View>
                        <View style={styles.statsRow}>
                            <View style={styles.statItem}>
                                <Text style={styles.statValue}>{currentAthlete.weight || '--'}</Text>
                                <Text style={styles.statLabel}>Peso (kg)</Text>
                            </View>
                            <View style={styles.statDivider} />
                            <View style={styles.statItem}>
                                <Text style={styles.statValue}>{currentAthlete.height || '--'}</Text>
                                <Text style={styles.statLabel}>Altura (cm)</Text>
                            </View>
                            <View style={styles.statDivider} />
                            <View style={styles.statItem}>
                                <Text style={[styles.statValue, { color: Colors.info }]}>{currentAthlete.vam || '--'}</Text>
                                <Text style={styles.statLabel}>VAM</Text>
                            </View>
                        </View>
                    </GlassCard>
                </Animated.View>

                {/* Paces */}
                <Animated.View entering={FadeInDown.delay(300).duration(400)}>
                    <GlassCard style={styles.card}>
                        <View style={styles.sectionHeader}>
                            <Ionicons name="speedometer-outline" size={wp('5%')} color={Colors.info} />
                            <Text style={styles.sectionTitle}>Ritmos (min/km)</Text>
                        </View>
                        <View style={styles.statsRow}>
                            <View style={styles.statItem}>
                                <Text style={[styles.statValue, { fontSize: wp('6%') }]}>{currentAthlete.currentPace || '--'}</Text>
                                <Text style={styles.statLabel}>Pace Actual</Text>
                            </View>
                            <View style={styles.statDivider} />
                            <View style={styles.statItem}>
                                <Text style={[styles.statValue, { color: Colors.success, fontSize: wp('6%') }]}>{currentAthlete.targetPace || '--'}</Text>
                                <Text style={styles.statLabel}>Pace Soñado</Text>
                            </View>
                        </View>
                    </GlassCard>
                </Animated.View>

                {/* PRs */}
                <Animated.View entering={FadeInDown.delay(400).duration(400)}>
                    <Text style={styles.subHeading}>Personal Records (PR)</Text>
                    <View style={styles.prGrid}>
                        {[
                            { label: '5K', val: currentAthlete.prs?.['5k'] },
                            { label: '10K', val: currentAthlete.prs?.['10k'] },
                            { label: '21K', val: currentAthlete.prs?.['21k'] },
                            { label: '42K', val: currentAthlete.prs?.['42k'] },
                        ].map((pr, index) => (
                            <GlassCard key={index} style={styles.prCard} noPadding>
                                <View style={styles.prInner}>
                                    <Text style={styles.prLabel}>{pr.label}</Text>
                                    <Text style={styles.prValue}>{pr.val || '--'}</Text>
                                </View>
                            </GlassCard>
                        ))}
                    </View>
                </Animated.View>

                {/* Quick Actions */}
                <Animated.View entering={FadeInDown.delay(450).duration(400)}>
                    <Text style={styles.subHeading}>Accesos Rápidos</Text>
                    <View style={styles.quickActions}>
                        <Pressable style={styles.quickActionBtn} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push('/(athlete)/races'); }}>
                            <View style={[styles.quickActionIcon, { backgroundColor: 'rgba(255,204,0,0.15)' }]}>
                                <Ionicons name="trophy-outline" size={wp(5.5)} color={Colors.warning} />
                            </View>
                            <Text style={styles.quickActionText}>Calendario Carreras</Text>
                            <Ionicons name="chevron-forward" size={wp(4)} color={Colors.textMuted} />
                        </Pressable>
                        <Pressable style={styles.quickActionBtn} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push('/(athlete)/integrations'); }}>
                            <View style={[styles.quickActionIcon, { backgroundColor: 'rgba(252,76,2,0.15)' }]}>
                                <Ionicons name="link-outline" size={wp(5.5)} color="#FC4C02" />
                            </View>
                            <Text style={styles.quickActionText}>Strava / Garmin</Text>
                            <Ionicons name="chevron-forward" size={wp(4)} color={Colors.textMuted} />
                        </Pressable>
                    </View>
                </Animated.View>

                {/* Upcoming Enrolled Races */}
                {currentAthlete.enrolledRaces && currentAthlete.enrolledRaces.length > 0 && (
                    <Animated.View entering={FadeInDown.delay(500).duration(400)}>
                        <Text style={styles.subHeading}>Próximas Carreras Inscritas</Text>
                        {currentAthlete.enrolledRaces.map((race) => (
                            <GlassCard key={race.id} style={styles.card}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md }}>
                                    <View style={{ width: wp(11), height: wp(11), borderRadius: wp(5.5), backgroundColor: 'rgba(0, 255, 236, 0.1)', alignItems: 'center', justifyContent: 'center' }}>
                                        <Ionicons name="flag-outline" size={wp('5%')} color={Colors.primary} />
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <Text style={{ fontSize: Typography.md, fontWeight: Typography.semibold, color: Colors.textPrimary }}>{race.name}</Text>
                                        <Text style={{ fontSize: Typography.sm, color: Colors.textTertiary, marginTop: 2 }}>{race.date} · {race.distance}</Text>
                                    </View>
                                </View>
                            </GlassCard>
                        ))}
                    </Animated.View>
                )}

                {/* Logout Button (Bottom) */}
                <Animated.View entering={FadeInDown.delay(550).duration(400)} style={styles.logoutContainer}>
                    <GlassButton
                        title="Cerrar Sesión"
                        onPress={handleLogout}
                        variant="danger"
                        icon={<Ionicons name="log-out-outline" size={wp('5%')} color={Colors.surface} />}
                    />
                </Animated.View>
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
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.md,
    },
    backButton: {
        padding: Spacing.xs,
    },
    headerTitle: {
        fontSize: Typography.lg,
        fontWeight: Typography.semibold,
        color: Colors.textPrimary,
    },
    logoutButton: {
        padding: Spacing.xs,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: Spacing.lg,
        paddingBottom: hp('10%'),
    },
    mainProfile: {
        alignItems: 'center',
        marginBottom: Spacing.xl,
    },
    athleteName: {
        fontSize: Typography.xxl,
        fontWeight: Typography.bold,
        color: Colors.textPrimary,
        marginTop: Spacing.md,
    },
    athleteGroup: {
        fontSize: Typography.md,
        color: Colors.textSecondary,
        marginTop: Spacing.xs,
    },
    card: {
        marginBottom: Spacing.md,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        marginBottom: Spacing.lg,
    },
    sectionTitle: {
        fontSize: Typography.md,
        fontWeight: Typography.semibold,
        color: Colors.textPrimary,
    },
    statsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
    },
    statItem: {
        alignItems: 'center',
        flex: 1,
    },
    statValue: {
        fontSize: Typography.xl,
        fontWeight: Typography.bold,
        color: Colors.textPrimary,
    },
    statLabel: {
        fontSize: Typography.xs,
        color: Colors.textMuted,
        marginTop: Spacing.xs,
    },
    statDivider: {
        width: wp(0.25),
        height: hp('5%'),
        backgroundColor: Colors.border,
    },
    subHeading: {
        fontSize: Typography.lg,
        fontWeight: Typography.semibold,
        color: Colors.textPrimary,
        marginBottom: Spacing.md,
        marginTop: Spacing.md,
    },
    prGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    prCard: {
        width: '48%',
    },
    prInner: {
        padding: Spacing.md,
        alignItems: 'center',
    },
    prLabel: {
        fontSize: Typography.sm,
        color: Colors.textSecondary,
        marginBottom: Spacing.xs,
    },
    prValue: {
        fontSize: Typography.lg,
        fontWeight: Typography.bold,
        color: Colors.primary,
    },
    quickActions: {
        gap: Spacing.sm,
        marginBottom: Spacing.md,
    },
    quickActionBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.03)',
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: Colors.border,
        padding: Spacing.md,
        gap: Spacing.md,
    },
    quickActionIcon: {
        width: wp(10),
        height: wp(10),
        borderRadius: BorderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
    },
    quickActionText: {
        flex: 1,
        fontSize: Typography.md,
        fontWeight: Typography.medium,
        color: Colors.textPrimary,
    },
    logoutContainer: {
        marginTop: Spacing.xxl,
    },
});

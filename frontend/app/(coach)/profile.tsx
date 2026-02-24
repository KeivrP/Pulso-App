import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, KeyboardAvoidingView, Platform, Keyboard, TouchableWithoutFeedback, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { GlassCard, Avatar, GlassButton } from '../../components/ui';
import { coach } from '../../constants/mockData';
import { useStore } from '../../store/useStore';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

export default function CoachProfileScreen() {
    const { clearRole } = useStore();
    const [phrase, setPhrase] = useState(coach.phrase);
    const [isEditingPhrase, setIsEditingPhrase] = useState(false);

    const handleLogout = async () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        await clearRole();
        router.replace('/');
    };

    const handleSavePhrase = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setIsEditingPhrase(false);
        Keyboard.dismiss();
        // In a real app we'd update this in the store or backend
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <View style={styles.flexContainer}>
                        {/* Header */}
                        <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
                            <Pressable onPress={() => router.back()} style={styles.backButton}>
                                <Ionicons name="chevron-back" size={wp('7%')} color={Colors.textPrimary} />
                            </Pressable>
                            <Text style={styles.headerTitle}>Mi Perfil</Text>
                            <View style={{ width: wp('7%') }} /> {/* Spacer to center title */}
                        </Animated.View>

                        <ScrollView
                            style={styles.scrollView}
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={styles.scrollContent}
                        >
                            {/* Profile Info */}
                            <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.mainProfile}>
                                <Image source={coach.avatar} style={styles.coachAvatar} />
                                <Text style={styles.coachName}>{coach.name}</Text>
                                <Text style={styles.coachSpecialty}>{coach.specialty}</Text>
                            </Animated.View>

                            {/* Editable Phrase */}
                            <Animated.View entering={FadeInDown.delay(200).duration(400)}>
                                <GlassCard style={styles.card}>
                                    <View style={styles.sectionHeader}>
                                        <Ionicons name="chatbubble-ellipses-outline" size={wp('5%')} color={Colors.coach} />
                                        <Text style={styles.sectionTitle}>Frase Inserida</Text>
                                    </View>

                                    {isEditingPhrase ? (
                                        <View style={styles.phraseEditContainer}>
                                            <TextInput
                                                style={styles.phraseInput}
                                                value={phrase}
                                                onChangeText={setPhrase}
                                                multiline
                                                autoFocus
                                                placeholder="Escribe tu frase aquí..."
                                                placeholderTextColor={Colors.textMuted}
                                                maxLength={120}
                                            />
                                            <Pressable style={styles.savePhraseButton} onPress={handleSavePhrase}>
                                                <Ionicons name="checkmark-circle" size={wp('7%')} color={Colors.success} />
                                            </Pressable>
                                        </View>
                                    ) : (
                                        <Pressable
                                            style={styles.phraseContainer}
                                            onPress={() => {
                                                Haptics.selectionAsync();
                                                setIsEditingPhrase(true);
                                            }}
                                        >
                                            <Text style={styles.phraseText}>
                                                {phrase ? `"${phrase}"` : "Toca aquí para añadir tu frase especial..."}
                                            </Text>
                                            <Ionicons name="pencil" size={wp('4%')} color={Colors.textMuted} style={styles.editIcon} />
                                        </Pressable>
                                    )}
                                </GlassCard>
                            </Animated.View>

                            {/* Stats & Club */}
                            <Animated.View entering={FadeInDown.delay(300).duration(400)}>
                                <GlassCard style={styles.card}>
                                    <View style={styles.sectionHeader}>
                                        <Ionicons name="bar-chart-outline" size={wp('5%')} color={Colors.success} />
                                        <Text style={styles.sectionTitle}>Estadísticas Reales</Text>
                                    </View>
                                    <View style={styles.statsRow}>
                                        <View style={styles.statItem}>
                                            <Text style={styles.statValue}>{coach.athleteCount}</Text>
                                            <Text style={styles.statLabel}>Atletas Activos</Text>
                                        </View>
                                        <View style={styles.statDivider} />
                                        <View style={styles.statItem}>
                                            <Text style={[styles.statValue, { color: Colors.coach }]} numberOfLines={1}>{coach.club || '--'}</Text>
                                            <Text style={styles.statLabel}>Club Actual</Text>
                                        </View>
                                    </View>
                                </GlassCard>
                            </Animated.View>

                            {/* Logout Button (Bottom) */}
                            <Animated.View entering={FadeInDown.delay(400).duration(400)} style={styles.logoutContainer}>
                                <GlassButton
                                    title="Cerrar Sesión"
                                    onPress={handleLogout}
                                    variant="danger"
                                    icon={<Ionicons name="log-out-outline" size={wp('5%')} color={Colors.surface} />}
                                />
                            </Animated.View>
                        </ScrollView>
                    </View>
                </TouchableWithoutFeedback>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    coachAvatar: {
        width: wp('25%'),
        height: wp('25%'),
        borderRadius: wp('12.5%'),
        marginBottom: Spacing.md,
    },
    keyboardView: {
        flex: 1,
    },
    flexContainer: {
        flex: 1,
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
    coachName: {
        fontSize: Typography.xxl,
        fontWeight: Typography.bold,
        color: Colors.textPrimary,
        marginTop: Spacing.md,
    },
    coachSpecialty: {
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
        width: 1,
        height: hp('5%'),
        backgroundColor: Colors.border,
    },
    phraseContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        padding: Spacing.md,
        borderRadius: BorderRadius.md,
    },
    phraseText: {
        flex: 1,
        fontSize: Typography.md,
        color: Colors.textPrimary,
        fontStyle: 'italic',
        lineHeight: 22,
    },
    editIcon: {
        marginLeft: Spacing.sm,
        marginTop: 2,
    },
    phraseEditContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.2)',
        borderRadius: BorderRadius.md,
        padding: Spacing.sm,
    },
    phraseInput: {
        flex: 1,
        color: Colors.textPrimary,
        fontSize: Typography.md,
        minHeight: 60,
        maxHeight: 120,
        fontStyle: 'italic',
    },
    savePhraseButton: {
        padding: Spacing.xs,
        marginLeft: Spacing.sm,
    },
    logoutContainer: {
        marginTop: Spacing.xxl,
    },
});

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Pressable, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { GlassCard, Avatar, Chip } from '../../components/ui';
import { mockAthletes, Athlete } from '../../constants/mockData';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';

type FilterType = 'all' | 'active' | 'injured' | 'vacation';

export default function AthletesScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  
  const filters: { key: FilterType; label: string; count: number }[] = [
    { key: 'all', label: 'Todos', count: mockAthletes.length },
    { key: 'active', label: 'Activos', count: mockAthletes.filter(a => a.status === 'active').length },
    { key: 'injured', label: 'Lesionados', count: mockAthletes.filter(a => a.status === 'injured').length },
    { key: 'vacation', label: 'Vacaciones', count: mockAthletes.filter(a => a.status === 'vacation').length },
  ];
  
  const filteredAthletes = mockAthletes.filter(athlete => {
    const matchesSearch = athlete.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = activeFilter === 'all' || athlete.status === activeFilter;
    return matchesSearch && matchesFilter;
  });
  
  const handleFilterPress = (filter: FilterType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveFilter(filter);
  };
  
  const handleAthletePress = (athleteId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/(coach)/athlete/${athleteId}`);
  };
  
  const getComplianceColor = (compliance: number) => {
    if (compliance >= 80) return Colors.success;
    if (compliance >= 60) return Colors.warning;
    return Colors.error;
  };
  
  const renderAthlete = ({ item, index }: { item: Athlete; index: number }) => (
    <Animated.View entering={FadeInDown.delay(index * 50).duration(400)}>
      <GlassCard
        style={styles.athleteCard}
        onPress={() => handleAthletePress(item.id)}
      >
        <View style={styles.athleteRow}>
          <Avatar 
            initials={item.initials} 
            size="medium" 
            variant="coach"
            status={item.status}
          />
          <View style={styles.athleteInfo}>
            <Text style={styles.athleteName}>{item.name}</Text>
            <Text style={styles.athleteMeta}>{item.group} · {item.goal}</Text>
          </View>
          <Ionicons name="chevron-forward" size={wp(5)} color={Colors.textMuted} />
        </View>
        
        {/* Compliance Bar */}
        <View style={styles.complianceContainer}>
          <View style={styles.complianceBar}>
            <View 
              style={[
                styles.complianceFill,
                { 
                  width: `${item.compliance}%`,
                  backgroundColor: getComplianceColor(item.compliance),
                }
              ]} 
            />
          </View>
          <Text style={[
            styles.complianceText,
            { color: getComplianceColor(item.compliance) }
          ]}>
            {item.compliance}%
          </Text>
        </View>
      </GlassCard>
    </Animated.View>
  );
  
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
        <Text style={styles.headerTitle}>Mis Atletas</Text>
      </Animated.View>
      
      {/* Search Bar */}
      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.searchContainer}>
        <GlassCard style={styles.searchCard} noPadding>
          <View style={styles.searchInner}>
            <Ionicons name="search" size={wp(5)} color={Colors.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar atleta..."
              placeholderTextColor={Colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={wp(5)} color={Colors.textMuted} />
              </Pressable>
            )}
          </View>
        </GlassCard>
      </Animated.View>
      
      {/* Filters */}
      <Animated.View entering={FadeInDown.delay(200).duration(400)}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContainer}
        >
          {filters.map((filter) => (
            <Chip
              key={filter.key}
              label={`${filter.label} (${filter.count})`}
              selected={activeFilter === filter.key}
              onPress={() => handleFilterPress(filter.key)}
              variant={activeFilter === filter.key ? 'info' : 'default'}
            />
          ))}
        </ScrollView>
      </Animated.View>
      
      {/* Athletes List */}
      <FlatList
        data={filteredAthletes}
        renderItem={renderAthlete}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={wp(12)} color={Colors.textMuted} />
            <Text style={styles.emptyText}>No se encontraron atletas</Text>
          </View>
        }
      />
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
  searchContainer: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  searchCard: {
    borderRadius: BorderRadius.lg,
  },
  searchInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: Typography.md,
    color: Colors.textPrimary,
  },
  filtersContainer: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    gap: Spacing.sm,
  },
  listContainer: {
    padding: Spacing.lg,
    paddingBottom: hp(15),
  },
  athleteCard: {
    marginBottom: Spacing.md,
  },
  athleteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  athleteInfo: {
    flex: 1,
  },
  athleteName: {
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    color: Colors.textPrimary,
  },
  athleteMeta: {
    fontSize: Typography.sm,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  complianceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  complianceBar: {
    flex: 1,
    height: wp(1),
    backgroundColor: Colors.border,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  complianceFill: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
  complianceText: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    width: wp(10),
    textAlign: 'right',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxl,
  },
  emptyText: {
    fontSize: Typography.md,
    color: Colors.textMuted,
    marginTop: Spacing.md,
  },
});

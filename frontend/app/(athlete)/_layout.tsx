import React from 'react';
import { Tabs } from 'expo-router';
import { View, StyleSheet, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, BorderRadius, Typography } from '../../constants/theme';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { RFValue } from 'react-native-responsive-fontsize';

export default function AthleteLayout() {
  const insets = useSafeAreaInsets();
  
  // Calculate safe tab bar height for Android devices with gesture navigation
  const tabBarHeight = Platform.select({
    ios: 88,
    android: Math.max(68, 58 + insets.bottom),
  });
  
  const tabBarPaddingBottom = Platform.select({
    ios: Math.max(30, insets.bottom),
    android: Math.max(10, insets.bottom + 4),
  });

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: [styles.tabBar, { height: tabBarHeight, paddingBottom: tabBarPaddingBottom }],
        tabBarBackground: () => (
          <View style={styles.tabBarBackground}>
            {Platform.OS === 'ios' ? (
              <BlurView intensity={100} style={StyleSheet.absoluteFill} tint="dark" />
            ) : (
              <View style={[StyleSheet.absoluteFill, styles.androidTabBarBg]} />
            )}
          </View>
        ),
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarItemStyle: styles.tabBarItem,
        tabBarShowLabel: true,
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Hoy',
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconWrapper, focused && styles.iconWrapperActive]}>
              <Ionicons name={focused ? 'home' : 'home-outline'} size={wp(5)} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="plan"
        options={{
          title: 'Plan',
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconWrapper, focused && styles.iconWrapperActive]}>
              <Ionicons name={focused ? 'calendar' : 'calendar-outline'} size={wp(5)} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'Historial',
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconWrapper, focused && styles.iconWrapperActive]}>
              <Ionicons name={focused ? 'stats-chart' : 'stats-chart-outline'} size={wp(5)} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="club"
        options={{
          title: 'Club',
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconWrapper, focused && styles.iconWrapperActive]}>
              <Ionicons name={focused ? 'people' : 'people-outline'} size={wp(5)} color={color} />
            </View>
          ),
        }}
      />
      {/* Hidden screens - accessible via navigation */}
      <Tabs.Screen name="notifications" options={{ href: null }} />
      <Tabs.Screen name="profile" options={{ href: null }} />
      <Tabs.Screen name="races" options={{ href: null }} />
      <Tabs.Screen name="integrations" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    elevation: 0,
    paddingTop: 8,
  },
  tabBarBackground: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    borderTopWidth: 0.5,
    borderTopColor: Colors.tabBarBorder,
  },
  androidTabBarBg: {
    backgroundColor: Colors.tabBarBg,
  },
  tabBarLabel: {
    fontSize: RFValue(9),
    fontWeight: '500',
    marginTop: 2,
  },
  tabBarItem: {
    paddingTop: 4,
    minHeight: 44, // Minimum touch target for Android
  },
  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    width: wp(10),
    height: wp(6.5),
    borderRadius: wp(3.25),
  },
  iconWrapperActive: {
    backgroundColor: Colors.primaryLight,
  },
});

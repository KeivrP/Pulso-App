import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Athlete, Session, Alert, Notification, Template } from '../constants/mockData';

export type UserRole = 'coach' | 'athlete' | null;

interface AppState {
  // Role
  role: UserRole;
  setRole: (role: UserRole) => Promise<void>;
  loadRole: () => Promise<void>;
  clearRole: () => Promise<void>;
  
  // Coach state
  selectedAthleteId: string | null;
  setSelectedAthleteId: (id: string | null) => void;
  currentWeek: number;
  setCurrentWeek: (week: number) => void;
  
  // Athlete state
  todaySession: Session | null;
  setTodaySession: (session: Session | null) => void;
  
  // Shared
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

export const useStore = create<AppState>((set) => ({
  // Role
  role: null,
  setRole: async (role) => {
    await AsyncStorage.setItem('userRole', role || '');
    set({ role });
  },
  loadRole: async () => {
    const storedRole = await AsyncStorage.getItem('userRole');
    if (storedRole === 'coach' || storedRole === 'athlete') {
      set({ role: storedRole });
    }
  },
  clearRole: async () => {
    await AsyncStorage.removeItem('userRole');
    set({ role: null });
  },
  
  // Coach state
  selectedAthleteId: null,
  setSelectedAthleteId: (id) => set({ selectedAthleteId: id }),
  currentWeek: 8,
  setCurrentWeek: (week) => set({ currentWeek: week }),
  
  // Athlete state
  todaySession: null,
  setTodaySession: (session) => set({ todaySession: session }),
  
  // Shared
  isLoading: false,
  setIsLoading: (loading) => set({ isLoading: loading }),
}));

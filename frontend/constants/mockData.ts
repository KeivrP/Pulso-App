// Mock Data for TrainCoach App

export interface Athlete {
  id: string;
  name: string;
  initials: string;
  group: string;
  goal: string;
  status: 'active' | 'injured' | 'vacation';
  vam: number;
  fcMax: number;
  compliance: number;
  avatar?: string;
  weight?: number; // kg
  height?: number; // cm
  currentPace?: string; // min/km
  targetPace?: string; // min/km
  prs?: {
    '5k'?: string;
    '10k'?: string;
    '21k'?: string;
    '42k'?: string;
  };
  enrolledRaces?: {
    id: string;
    name: string;
    date: string;
    distance: string;
  }[];
}

export interface Split {
  km: number;
  pace: string;
  hr: number;
  elevation?: number;
}

export interface Session {
  id: string;
  title: string;
  type: 'rodaje' | 'series' | 'fondo' | 'umbral' | 'descanso';
  description: string;
  duration: string;
  distance: string;
  intensity: 'low' | 'medium' | 'high';
  zone: 'Z1' | 'Z2' | 'Z3' | 'Z4' | 'Z5';
  completed?: boolean;
  rpe?: number;
  actualTime?: string;
  actualDistance?: string;
  note?: string;
  date: string;
  // Garmin/Strava-style fields
  avgPace?: string;
  splits?: Split[];
  avgHR?: number;
  maxHR?: number;
  cadence?: number;
  calories?: number;
  elevationGain?: number;
}

export interface DayCompliance {
  day: string;
  status: 'completed' | 'missed' | 'partial' | 'rest' | 'pending';
}

export interface Alert {
  id: string;
  type: 'warning' | 'danger' | 'success' | 'info';
  athleteName: string;
  athleteId: string;
  title: string;
  message: string;
  timestamp: string;
  action?: string;
}

export interface Notification {
  id: string;
  type: 'plan' | 'kudos' | 'reminder' | 'update';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface Template {
  id: string;
  name: string;
  sessions: number;
  load: 'low' | 'medium' | 'high';
  week: string;
  days: {
    day: string;
    session: string;
    zone: string;
  }[];
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  isPinned: boolean;
  date: string;
}

// Athletes mock data
export const mockAthletes: Athlete[] = [
  {
    id: '1', name: 'María García', initials: 'MG', group: 'Intermedios', goal: 'Maratón 2026', status: 'active', vam: 16.5, fcMax: 185, compliance: 83, avatar: 'https://i.pravatar.cc/150?u=maria',
    weight: 62, height: 168, currentPace: '5:45', targetPace: '5:15',
    prs: { '5k': '24:30', '10k': '52:15', '21k': '1:58:40', '42k': '4:15:20' },
    enrolledRaces: [
      { id: '1', name: 'Media Maratón de la Ciudad', date: '2026-04-15', distance: '21K' },
      { id: '2', name: '10K Nocturno', date: '2026-05-10', distance: '10K' }
    ]
  },
  {
    id: '2', name: 'Lucas Romero', initials: 'LR', group: 'Avanzados', goal: '10K', status: 'active', vam: 18.2, fcMax: 192, compliance: 67, avatar: 'https://i.pravatar.cc/150?u=lucas',
    weight: 75, height: 182, currentPace: '4:30', targetPace: '4:10',
    prs: { '5k': '19:45', '10k': '42:10', '21k': '1:32:15' }
  },
  {
    id: '3', name: 'Elena Vidal', initials: 'EV', group: 'Élite', goal: 'Maratón', status: 'active', vam: 19.1, fcMax: 178, compliance: 95, avatar: 'https://i.pravatar.cc/150?u=elena',
    weight: 54, height: 160, currentPace: '4:15', targetPace: '3:55',
    prs: { '5k': '18:20', '10k': '38:45', '21k': '1:25:30', '42k': '2:58:10' }
  },
  { id: '4', name: 'Pedro Sanz', initials: 'PS', group: 'Intermedios', goal: 'Rodillo', status: 'injured', vam: 15.8, fcMax: 180, compliance: 45 },
  { id: '5', name: 'Sofía Molina', initials: 'SM', group: 'Iniciación', goal: '5K', status: 'active', vam: 14.2, fcMax: 175, compliance: 92 },
  { id: '6', name: 'Jorge Méndez', initials: 'JM', group: 'Avanzados', goal: 'Media Maratón', status: 'vacation', vam: 17.3, fcMax: 188, compliance: 78 },
];

// Weekly compliance data
export const mockWeeklyCompliance: Record<string, DayCompliance[]> = {
  '1': [
    { day: 'L', status: 'completed' },
    { day: 'M', status: 'completed' },
    { day: 'X', status: 'rest' },
    { day: 'J', status: 'completed' },
    { day: 'V', status: 'partial' },
    { day: 'S', status: 'pending' },
    { day: 'D', status: 'pending' },
  ],
  '2': [
    { day: 'L', status: 'completed' },
    { day: 'M', status: 'missed' },
    { day: 'X', status: 'missed' },
    { day: 'J', status: 'completed' },
    { day: 'V', status: 'completed' },
    { day: 'S', status: 'pending' },
    { day: 'D', status: 'pending' },
  ],
  '3': [
    { day: 'L', status: 'partial' },
    { day: 'M', status: 'completed' },
    { day: 'X', status: 'completed' },
    { day: 'J', status: 'completed' },
    { day: 'V', status: 'completed' },
    { day: 'S', status: 'pending' },
    { day: 'D', status: 'pending' },
  ],
  '4': [
    { day: 'L', status: 'missed' },
    { day: 'M', status: 'missed' },
    { day: 'X', status: 'partial' },
    { day: 'J', status: 'completed' },
    { day: 'V', status: 'completed' },
    { day: 'S', status: 'pending' },
    { day: 'D', status: 'pending' },
  ],
  '5': [
    { day: 'L', status: 'completed' },
    { day: 'M', status: 'completed' },
    { day: 'X', status: 'completed' },
    { day: 'J', status: 'rest' },
    { day: 'V', status: 'completed' },
    { day: 'S', status: 'pending' },
    { day: 'D', status: 'pending' },
  ],
  '6': [
    { day: 'L', status: 'completed' },
    { day: 'M', status: 'partial' },
    { day: 'X', status: 'completed' },
    { day: 'J', status: 'completed' },
    { day: 'V', status: 'rest' },
    { day: 'S', status: 'pending' },
    { day: 'D', status: 'pending' },
  ],
};

// Helper to get dates for current week
const getWeekDates = () => {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));

  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    return date.toISOString().split('T')[0];
  });
};

const weekDates = getWeekDates();
const today = new Date();
const todayIndex = today.getDay() === 0 ? 6 : today.getDay() - 1;

// For demo, mark first 4 sessions as completed
const isCompleted = (dayIndex: number) => dayIndex < 4 || todayIndex > dayIndex;

// Sessions for the current week
export const mockSessions: Session[] = [
  {
    id: '1',
    title: 'Rodaje Suave 8km',
    type: 'rodaje',
    description: 'Rodaje suave en Z2. Mantener ritmo conversacional.',
    duration: '~45min',
    distance: '8km',
    intensity: 'low',
    zone: 'Z2',
    completed: true,
    rpe: 5,
    actualTime: '42:15',
    actualDistance: '8km',
    date: weekDates[0],
    avgPace: '5:17',
    avgHR: 142,
    maxHR: 156,
    cadence: 172,
    calories: 480,
    elevationGain: 45,
    splits: [
      { km: 1, pace: '5:32', hr: 135, elevation: 8 },
      { km: 2, pace: '5:24', hr: 140, elevation: 5 },
      { km: 3, pace: '5:18', hr: 143, elevation: -3 },
      { km: 4, pace: '5:15', hr: 144, elevation: 12 },
      { km: 5, pace: '5:10', hr: 146, elevation: -6 },
      { km: 6, pace: '5:12', hr: 145, elevation: 10 },
      { km: 7, pace: '5:08', hr: 148, elevation: 15 },
      { km: 8, pace: '5:05', hr: 150, elevation: 4 },
    ],
  },
  {
    id: '2',
    title: 'Umbrales 2×20min',
    type: 'umbral',
    description: 'Dos bloques de 20 minutos en umbral. Recuperación 5 minutos entre bloques.',
    duration: '~55min',
    distance: '11km',
    intensity: 'high',
    zone: 'Z4',
    completed: true,
    rpe: 8,
    actualTime: '55:10',
    actualDistance: '11km',
    date: weekDates[1],
    avgPace: '5:01',
    avgHR: 168,
    maxHR: 182,
    cadence: 178,
    calories: 720,
    elevationGain: 62,
    splits: [
      { km: 1, pace: '5:40', hr: 145, elevation: 4 },
      { km: 2, pace: '5:15', hr: 155, elevation: 8 },
      { km: 3, pace: '4:48', hr: 170, elevation: -2 },
      { km: 4, pace: '4:45', hr: 174, elevation: 6 },
      { km: 5, pace: '4:42', hr: 176, elevation: 10 },
      { km: 6, pace: '5:30', hr: 150, elevation: -5 },
      { km: 7, pace: '4:50', hr: 172, elevation: 8 },
      { km: 8, pace: '4:44', hr: 178, elevation: 12 },
      { km: 9, pace: '4:40', hr: 180, elevation: 5 },
      { km: 10, pace: '4:38', hr: 182, elevation: 10 },
      { km: 11, pace: '5:18', hr: 155, elevation: 6 },
    ],
  },
  {
    id: '3',
    title: 'Descanso Activo',
    type: 'descanso',
    description: 'Día de descanso activo. Caminar 30 min o yoga suave.',
    duration: '~30min',
    distance: '-',
    intensity: 'low',
    zone: 'Z1',
    completed: true,
    date: weekDates[2],
  },
  {
    id: '4',
    title: 'Fondo 12km Progresivo',
    type: 'fondo',
    description: 'Fondo progresivo. Empezar en Z2 y terminar en Z3.',
    duration: '~60min',
    distance: '12km',
    intensity: 'medium',
    zone: 'Z3',
    completed: true,
    rpe: 6,
    actualTime: '58:22',
    actualDistance: '12.1km',
    note: 'Piernas pesadas al inicio, mejoré al km 5',
    date: weekDates[3],
    avgPace: '4:52',
    avgHR: 155,
    maxHR: 172,
    cadence: 176,
    calories: 820,
    elevationGain: 95,
    splits: [
      { km: 1, pace: '5:20', hr: 138, elevation: 12 },
      { km: 2, pace: '5:12', hr: 142, elevation: 8 },
      { km: 3, pace: '5:05', hr: 148, elevation: -4 },
      { km: 4, pace: '4:58', hr: 152, elevation: 10 },
      { km: 5, pace: '4:52', hr: 155, elevation: 6 },
      { km: 6, pace: '4:48', hr: 158, elevation: 15 },
      { km: 7, pace: '4:45', hr: 160, elevation: -8 },
      { km: 8, pace: '4:42', hr: 162, elevation: 12 },
      { km: 9, pace: '4:38', hr: 165, elevation: 18 },
      { km: 10, pace: '4:35', hr: 168, elevation: 10 },
      { km: 11, pace: '4:30', hr: 170, elevation: 8 },
      { km: 12, pace: '4:25', hr: 172, elevation: 8 },
    ],
  },
  {
    id: '5',
    title: 'Series 400m × 8',
    type: 'series',
    description: '8 repeticiones al 90% VAM. Recuperación 90 segundos. Calentamiento 2km suave.',
    duration: '~50min',
    distance: '~8km',
    intensity: 'high',
    zone: 'Z5',
    completed: false, // Current session to complete
    date: weekDates[4], // Friday
  },
  {
    id: '6',
    title: 'Long Run 22km',
    type: 'fondo',
    description: 'Tirada larga en Z2. Mantener ritmo constante.',
    duration: '~2h',
    distance: '22km',
    intensity: 'medium',
    zone: 'Z2',
    completed: false,
    date: weekDates[5], // Saturday
  },
  {
    id: '7',
    title: 'Descanso Total',
    type: 'descanso',
    description: 'Día de descanso completo. Recuperación y estiramientos.',
    duration: '-',
    distance: '-',
    intensity: 'low',
    zone: 'Z1',
    completed: false,
    date: weekDates[6], // Sunday
  },
];

// Alerts for coach
export const mockAlerts: Alert[] = [
  {
    id: '1',
    type: 'danger',
    athleteName: 'Lucas Romero',
    athleteId: '2',
    title: '2 días sin registrar',
    message: 'No ha completado Martes ni Miércoles. Plan de carga alta en riesgo.',
    timestamp: 'Hace 2 horas',
    action: 'Ver perfil · Enviar mensaje',
  },
  {
    id: '2',
    type: 'warning',
    athleteName: 'Elena Vidal',
    athleteId: '3',
    title: 'Nota de lesión',
    message: 'Gemelo derecho molestia al final. RPE 8, 14km en 58min',
    timestamp: 'Hace 4 horas',
    action: 'Revisar carga · Ajustar mañana',
  },
  {
    id: '3',
    type: 'success',
    athleteName: 'Sofía Molina',
    athleteId: '5',
    title: '¡Personal Best!',
    message: '5K en 24:32. Mejor marca en 3 meses. RPE 9.',
    timestamp: 'Hace 1 día',
    action: 'Enviar kudos',
  },
  {
    id: '4',
    type: 'info',
    athleteName: '3 atletas',
    athleteId: '',
    title: 'Sin plan semana del 23',
    message: 'María, Pedro y Jorge necesitan plan esta semana.',
    timestamp: 'Hace 2 días',
    action: 'Ir a Planificador',
  },
];

// Notifications for athlete
export const mockNotifications: Notification[] = [
  {
    id: '1',
    type: 'plan',
    title: 'Carlos asignó tu plan',
    message: 'Semana Pico 10K del 23 al 29 Feb. 6 sesiones programadas.',
    timestamp: 'Hace 2 horas',
    read: false,
  },
  {
    id: '2',
    type: 'kudos',
    title: '¡Bravo, María!',
    message: 'Carlos comentó: "Excelente semana, buen progreso en las series"',
    timestamp: 'Hace 1 día',
    read: false,
  },
  {
    id: '3',
    type: 'reminder',
    title: 'No olvides registrar mañana',
    message: 'Long Run 22km el sábado 21. Muy importante para la semana.',
    timestamp: 'Hace 2 días',
    read: true,
  },
  {
    id: '4',
    type: 'update',
    title: 'Plan ajustado',
    message: 'Carlos redujo el Miércoles a descanso activo. Carga ajustada por fatiga.',
    timestamp: 'Hace 3 días',
    read: true,
  },
];

// Templates
export const mockTemplates: Template[] = [
  {
    id: '1',
    name: 'Semana Pico 10K',
    sessions: 7,
    load: 'high',
    week: 'Semana 4/8',
    days: [
      { day: 'LUN', session: 'Rodaje Suave 8km', zone: 'Z2' },
      { day: 'MAR', session: 'Series 400m × 10', zone: 'Z5' },
      { day: 'MIÉ', session: 'Descanso activo', zone: 'Z1' },
      { day: 'JUE', session: 'Fondo progresivo 12km', zone: 'Z3' },
      { day: 'VIE', session: 'Umbrales 2×20min', zone: 'Z4' },
      { day: 'SÁB', session: 'Long Run 22km', zone: 'Z2' },
      { day: 'DOM', session: 'Descanso total', zone: '-' },
    ],
  },
  {
    id: '2',
    name: 'Semana Base',
    sessions: 5,
    load: 'medium',
    week: 'Base 2/4',
    days: [
      { day: 'LUN', session: 'Rodaje 10km', zone: 'Z2' },
      { day: 'MAR', session: 'Fartlek 8km', zone: 'Z3' },
      { day: 'MIÉ', session: 'Descanso', zone: '-' },
      { day: 'JUE', session: 'Rodaje 8km', zone: 'Z2' },
      { day: 'VIE', session: 'Series cortas', zone: 'Z4' },
      { day: 'SÁB', session: 'Long Run 15km', zone: 'Z2' },
      { day: 'DOM', session: 'Descanso', zone: '-' },
    ],
  },
  {
    id: '3',
    name: 'Recuperación',
    sessions: 4,
    load: 'low',
    week: 'Descarga',
    days: [
      { day: 'LUN', session: 'Rodaje 6km', zone: 'Z1' },
      { day: 'MAR', session: 'Descanso', zone: '-' },
      { day: 'MIÉ', session: 'Rodaje 6km', zone: 'Z1' },
      { day: 'JUE', session: 'Descanso', zone: '-' },
      { day: 'VIE', session: 'Rodaje 8km', zone: 'Z2' },
      { day: 'SÁB', session: 'Rodaje 10km', zone: 'Z2' },
      { day: 'DOM', session: 'Descanso', zone: '-' },
    ],
  },
];

// Announcements
export const mockAnnouncements: Announcement[] = [
  {
    id: '1',
    title: 'Esta semana',
    content: 'Sábado 21 — Salida grupal Parque Norte, Entrada A. 8:00h. 22km zona 2.',
    isPinned: true,
    date: '2026-02-18',
  },
  {
    id: '2',
    title: 'Trail especial',
    content: 'Domingo 23 — Montserrat. Inscripción antes del viernes. Llevar avituallamiento propio y calzado de trail.',
    isPinned: false,
    date: '2026-02-17',
  },
];

// Current athlete data (for athlete app)
export const currentAthlete = mockAthletes[0];

// Coach data
export const coach = {
  id: 'coach1',
  name: 'Freddy Hernandez',
  initials: 'FH',
  athleteCount: 65,
  specialty: 'Maratón & 10K',
  avatar: require('../assets/images/freddy.jpeg'),
  phrase: 'La disciplina vence al talento cuando el talento no se disciplina.',
  club: 'Cacique Runners',
};

// Club data
export const club = {
  id: 'club1',
  name: 'Cacique Runners',
  logo: 'CR',
  logoUrl: require('../assets/images/logo-cacique.png'),
};

// Upcoming Races
export const mockUpcomingRaces = [
  { id: '1', name: 'Media Maratón de la Ciudad', date: '2026-04-15', location: 'Centro Histórico', distance: '21K', price: '$45' },
  { id: '2', name: '10K Nocturno', date: '2026-05-10', location: 'Parque del Este', distance: '10K', price: '$25' },
  { id: '3', name: 'Trail de la Montaña', date: '2026-06-20', location: 'Cerro Ávila', distance: '15K', price: '$35' },
];

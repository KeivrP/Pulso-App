// Races Calendar Data for Pulso App

export interface Race {
  id: string;
  name: string;
  date: string;
  location: string;
  country: string;
  type: 'national' | 'international';
  distances: string[];
  price: string;
  description: string;
  registrationDeadline: string;
  imageUrl?: string;
  enrolled?: boolean;
  planRequested?: boolean;
}

// National Races (Venezuela/LatAm focus)
export const nationalRaces: Race[] = [
  {
    id: 'nat-1',
    name: 'Maratón CAF Caracas',
    date: '2026-02-15',
    location: 'Caracas',
    country: 'Venezuela',
    type: 'national',
    distances: ['10K', '21K', '42K'],
    price: '$35 - $65',
    description: 'La carrera más emblemática de Venezuela. Recorre las principales avenidas de Caracas.',
    registrationDeadline: '2026-02-01',
  },
  {
    id: 'nat-2',
    name: 'Media Maratón de Valencia',
    date: '2026-03-08',
    location: 'Valencia',
    country: 'Venezuela',
    type: 'national',
    distances: ['5K', '21K'],
    price: '$25 - $45',
    description: 'Corre por la ciudad jardín de Venezuela con un recorrido plano y rápido.',
    registrationDeadline: '2026-02-22',
  },
  {
    id: 'nat-3',
    name: '10K Nocturno Maracaibo',
    date: '2026-04-12',
    location: 'Maracaibo',
    country: 'Venezuela',
    type: 'national',
    distances: ['5K', '10K'],
    price: '$20 - $30',
    description: 'Una experiencia única corriendo bajo las estrellas por el malecón de Maracaibo.',
    registrationDeadline: '2026-03-28',
  },
  {
    id: 'nat-4',
    name: 'Trail Ávila Mágico',
    date: '2026-05-03',
    location: 'Caracas - El Ávila',
    country: 'Venezuela',
    type: 'national',
    distances: ['15K', '25K'],
    price: '$40 - $60',
    description: 'Desafía las montañas del Parque Nacional El Ávila en esta aventura trail.',
    registrationDeadline: '2026-04-15',
  },
  {
    id: 'nat-5',
    name: 'Carrera de la Mujer',
    date: '2026-03-22',
    location: 'Caracas',
    country: 'Venezuela',
    type: 'national',
    distances: ['5K', '10K'],
    price: '$15 - $25',
    description: 'Celebra el día de la mujer corriendo por una causa benéfica.',
    registrationDeadline: '2026-03-08',
  },
];

// International Races
export const internationalRaces: Race[] = [
  {
    id: 'int-1',
    name: 'Maratón de Boston',
    date: '2026-04-20',
    location: 'Boston, MA',
    country: 'Estados Unidos',
    type: 'international',
    distances: ['42K'],
    price: '$250',
    description: 'El maratón más antiguo del mundo. Requiere marca clasificatoria.',
    registrationDeadline: '2025-11-15',
  },
  {
    id: 'int-2',
    name: 'Maratón de Berlín',
    date: '2026-09-27',
    location: 'Berlín',
    country: 'Alemania',
    type: 'international',
    distances: ['42K'],
    price: '€150',
    description: 'El maratón más rápido del mundo. Circuito plano ideal para PRs.',
    registrationDeadline: '2026-04-01',
  },
  {
    id: 'int-3',
    name: 'Maratón de Chicago',
    date: '2026-10-11',
    location: 'Chicago, IL',
    country: 'Estados Unidos',
    type: 'international',
    distances: ['42K'],
    price: '$230',
    description: 'Recorre el corazón de Chicago con miles de espectadores animando.',
    registrationDeadline: '2026-03-15',
  },
  {
    id: 'int-4',
    name: 'Maratón de Nueva York',
    date: '2026-11-01',
    location: 'New York, NY',
    country: 'Estados Unidos',
    type: 'international',
    distances: ['42K'],
    price: '$350',
    description: 'El maratón más grande del mundo. 5 boroughs, millones de espectadores.',
    registrationDeadline: '2026-02-01',
  },
  {
    id: 'int-5',
    name: 'Media Maratón de Bogotá',
    date: '2026-07-26',
    location: 'Bogotá',
    country: 'Colombia',
    type: 'international',
    distances: ['21K'],
    price: '$50',
    description: 'La media maratón más grande de Sudamérica a 2,600m de altitud.',
    registrationDeadline: '2026-06-30',
  },
  {
    id: 'int-6',
    name: 'Maratón de Buenos Aires',
    date: '2026-10-18',
    location: 'Buenos Aires',
    country: 'Argentina',
    type: 'international',
    distances: ['21K', '42K'],
    price: '$80 - $120',
    description: 'Corre por la París de Sudamérica. Circuito rápido y festivo.',
    registrationDeadline: '2026-09-01',
  },
  {
    id: 'int-7',
    name: 'Maratón de Medellín',
    date: '2026-09-06',
    location: 'Medellín',
    country: 'Colombia',
    type: 'international',
    distances: ['10K', '21K', '42K'],
    price: '$40 - $90',
    description: 'La ciudad de la eterna primavera te espera con clima perfecto.',
    registrationDeadline: '2026-08-15',
  },
  {
    id: 'int-8',
    name: 'Maratón de Santiago',
    date: '2026-04-05',
    location: 'Santiago',
    country: 'Chile',
    type: 'international',
    distances: ['10K', '21K', '42K'],
    price: '$60 - $100',
    description: 'Corre con vista a los Andes en la capital chilena.',
    registrationDeadline: '2026-03-01',
  },
];

export const allRaces = [...nationalRaces, ...internationalRaces].sort(
  (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
);

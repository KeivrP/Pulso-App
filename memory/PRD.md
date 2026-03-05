# Pulso-App PRD

## Overview
Pulso-App es una aplicación móvil de gestión deportiva para atletas y entrenadores, desarrollada con React Native/Expo.

## Problem Statement
Completar las funcionalidades pendientes de Pulso-App:
1. Corregir bugs de responsividad en Android
2. Arreglar scroll en modales
3. Agregar autenticación con Google/Apple
4. Agregar sección de integraciones con Strava/Garmin
5. Agregar calendario de carreras con inscripción y solicitud de plan

## User Personas

### Atleta
- Corredor que sigue un plan de entrenamiento
- Necesita registrar sesiones, ver historial, inscribirse a carreras
- Conectar dispositivos de tracking (Strava, Garmin)

### Entrenador (Coach)
- Crea y asigna planes de entrenamiento
- Monitorea cumplimiento de atletas
- Responde a solicitudes de planes para carreras

## Core Requirements (Static)
- Autenticación de usuarios
- Gestión de roles (Atleta/Coach)
- Plan de entrenamiento semanal
- Registro de sesiones con RPE
- GPS tracking durante sesiones
- Chat coach-atleta
- Heatmap de cumplimiento
- Notificaciones

## What's Been Implemented

### March 5, 2026
1. **Nueva Autenticación** (`/app/frontend/app/index.tsx`)
   - Pantalla de landing con Google/Apple/Demo login
   - Flujo de autenticación simulado (demo)
   - Selección de rol después de auth

2. **Calendario de Carreras** (`/app/frontend/app/(athlete)/races.tsx`)
   - Lista de carreras nacionales e internacionales
   - Mini calendario con marcadores de carreras
   - Filtros por tipo (todas/nacional/internacional)
   - Inscripción a carreras
   - Solicitud de plan de entrenamiento para carrera
   - Datos en `/app/frontend/constants/racesData.ts`

3. **Integraciones Strava/Garmin** (`/app/frontend/app/(athlete)/integrations.tsx`)
   - Lista de servicios (Strava, Garmin, Polar, Suunto, COROS)
   - Conectar/Desconectar servicios (simulado)
   - Estado de sincronización
   - Información de características por servicio

4. **Mejoras de Responsividad**
   - Tab bars ajustados para Android con insets dinámicos
   - Iconos de tabs más pequeños para mejor fit
   - MinHeight en items de tab para touch targets

5. **Corrección de Modales**
   - Modales usando hp() en lugar de porcentajes string
   - ScrollView agregado a pantalla de login
   - Mejor soporte para scroll en modales largos

6. **Accesos Rápidos en Perfil**
   - Botones para ir a Carreras e Integraciones desde perfil del atleta

## Technical Stack
- Frontend: React Native / Expo SDK 54
- Navigation: Expo Router
- State: Zustand
- Styling: React Native StyleSheet + expo-linear-gradient
- Animation: react-native-reanimated

## Prioritized Backlog

### P0 (Critical)
- ✅ Autenticación demo
- ✅ Calendario de carreras
- ✅ Integraciones Strava/Garmin

### P1 (High)
- Persistencia con MongoDB
- Autenticación real con Google OAuth
- Push notifications

### P2 (Medium)
- Integración real con Strava API
- Integración real con Garmin Connect
- Sincronización de actividades

### P3 (Low)
- Modo offline
- Exportar datos a CSV
- Compartir logros en redes sociales

## Next Tasks
1. Implementar persistencia de datos con backend MongoDB
2. Autenticación real con Google OAuth
3. Push notifications con Expo
4. Integración real con API de Strava

## Test Results
- Frontend: 95% pass rate (14/15 features working)
- Solo issue menor: timing en navegación automatizada

# Pulso CI/CD Pipeline

## Configuración

### 1. Secretos de GitHub Required

En tu repositorio de GitHub, ve a **Settings > Secrets and variables > Actions** y agrega:

| Secreto | Descripción |
|---------|-------------|
| `EXPO_TOKEN` | Token de acceso de Expo (obtener en expo.dev > Account Settings > Access Tokens) |

### 2. Flujo del Pipeline

```
┌─────────────────┐
│   Push/PR       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 🔍 Lint & TSC   │ ◄── Verifica TypeScript y ESLint
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ 🌐 Build Web    │ ◄── Prueba que compile para web
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
┌───────┐ ┌───────┐
│ main  │ │develop│
└───┬───┘ └───┬───┘
    │         │
    ▼         ▼
┌───────────┐ ┌───────────┐
│🚀 EAS     │ │🧪 EAS     │
│Production │ │Preview    │
└───────────┘ └───────────┘
```

### 3. Branches

| Branch | Acción | Canal EAS |
|--------|--------|-----------|
| `main` | EAS Update automático | `production` |
| `develop` | EAS Update automático | `preview` |
| PR a `main` | Solo lint + build test | - |

### 4. Comandos Locales

```bash
# Verificar TypeScript
cd frontend && npx tsc --noEmit

# Lint
cd frontend && npx expo lint

# Build web local
cd frontend && npx expo export --platform web

# EAS Update manual
cd frontend && eas update --branch production --message "Manual update"
```

### 5. Obtener EXPO_TOKEN

1. Ve a [expo.dev](https://expo.dev)
2. Inicia sesión
3. Ve a **Account Settings** > **Access Tokens**
4. Crea un nuevo token con permisos de `write`
5. Copia el token y agrégalo como secreto en GitHub

### 6. Primer Setup

```bash
# Login a EAS (una vez)
npx eas login

# Configurar proyecto (una vez)
cd frontend && npx eas build:configure
```

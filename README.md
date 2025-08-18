# 🤖 WhatsApp Bot - Panel de Control

Un bot de WhatsApp simple y eficiente con panel de control moderno para gestionar respuestas automáticas, **integración automática con Vite** y **transcripción de audio con Whisper de OpenAI**.

## ✨ Características

- **Bot de WhatsApp** usando whatsapp-web.js optimizado
- **Panel de Control** con React + Vite + Tailwind CSS
- **Editor de Mensajes** para personalizar respuestas automáticas
- **Dashboard** con estadísticas en tiempo real
- **Gestión de Sesiones** sin reiniciar el servidor
- **API REST** completa para control del bot
- **🚀 Integración Automática con Vite** - Se inicia automáticamente después de conectar WhatsApp
- **🎤 Whisper de OpenAI** - Transcribe mensajes de voz a texto automáticamente

## 🚀 Instalación

### 1. Clonar el repositorio
```bash
git clone <tu-repositorio>
cd whatsapp-bot-panel
```

### 2. Instalar dependencias
```bash
# Dependencias del backend
npm install

# Dependencias del frontend
npm run install:frontend
```

### 3. Configurar OpenAI
```bash
# Copiar archivo de ejemplo
copy env.example .env

# Editar .env con tu API key de OpenAI
OPENAI_API_KEY=tu-api-key-aqui
OPENAI_ORG_ID=tu-org-id-aqui  # Opcional
```

### 4. Ejecutar el proyecto
```bash
# Solo backend (puerto 3000)
npm run dev

# Vite se iniciará automáticamente después de conectar WhatsApp
# No necesitas ejecutar el frontend por separado
```

## 📱 Uso

### Flujo Automático
1. **Ejecutar servidor**: `npm run dev`
2. **Escanear QR** con WhatsApp
3. **Vite se inicia automáticamente** en puerto 5173
4. **Frontend disponible** en http://localhost:5173
5. **Whisper activo** para transcripción de mensajes de voz

### Acceso al Panel
- **Backend**: http://localhost:3000
- **Frontend (Vite)**: http://localhost:5173 (se abre automáticamente)
- **Panel de Control**: http://localhost:3000/admin

### Funcionalidades Principales

#### Dashboard
- 📊 Estadísticas en tiempo real
- 🔄 Estado del bot
- 📈 Contador de mensajes
- ⏱️ Tiempo de actividad
- **⚡ Estado de Vite** (ejecutándose/detenido)
- **🎤 Estadísticas de Whisper** (transcripciones, éxito/fallo, duración)

#### Estado del Bot
- 📱 Código QR en tiempo real
- 🔌 Controles de conexión/desconexión
- 🧹 Limpieza de sesiones
- 🔄 Reinicio del bot
- **⚡ Control de Vite** (iniciar/detener)

#### Editor de Mensajes
- ✏️ Crear/editar respuestas automáticas
- 🏷️ Palabras clave múltiples
- ⏱️ Delays personalizables
- 🎯 Activación/desactivación de mensajes

#### Control de Vite
- 🚀 **Inicio automático** después de conectar WhatsApp
- 🛑 **Detención automática** al desconectar WhatsApp
- ⚡ **Control manual** desde el dashboard
- 🔗 **Enlaces directos** al frontend

#### Whisper - Transcripción de Audio
- 🎤 **Procesamiento automático** de mensajes de voz
- 🌍 **Detección automática** de idioma
- 📝 **Conversión a texto** en tiempo real
- 📊 **Estadísticas detalladas** de transcripciones
- 🔧 **API manual** para transcripción de archivos

## 🔧 API Endpoints

### Estado del Bot
```http
GET /api/status          # Estado actual del bot + Vite + Whisper
GET /api/stats           # Estadísticas del bot + Vite + Whisper
GET /api/qr              # Obtener código QR
```

### Control del Bot
```http
POST /api/generate-qr    # Regenerar código QR
POST /api/disconnect     # Desconectar bot (detiene Vite)
POST /api/clean-sessions # Limpiar sesiones
POST /api/restart-bot    # Reiniciar bot
```

### Control de Vite
```http
GET /api/vite/status     # Estado de Vite
POST /api/vite/start     # Iniciar Vite manualmente
POST /api/vite/stop      # Detener Vite manualmente
```

### Whisper - Transcripción de Audio
```http
GET /api/whisper/stats           # Estadísticas de transcripciones
POST /api/whisper/transcribe     # Transcribir audio manualmente
```

## 🎤 Funcionalidades de Whisper

### Procesamiento Automático
- **Mensajes de voz** se transcriben automáticamente
- **Respuesta inteligente** con el texto transcrito
- **Información del audio** (idioma, duración, modelo)
- **Estadísticas en tiempo real** de transcripciones

### Características Técnicas
- **Modelo**: Whisper-1 de OpenAI
- **Idiomas**: Detección automática + español por defecto
- **Formato**: Audio OGG (compatible con WhatsApp)
- **Límite**: Archivos hasta 16MB
- **Respuesta**: Texto plano o JSON detallado

### Ejemplo de Uso
1. **Usuario envía** mensaje de voz por WhatsApp
2. **Bot detecta** automáticamente el mensaje de voz
3. **Whisper transcribe** el audio a texto
4. **Bot responde** con el texto transcrito + información
5. **Estadísticas se actualizan** en tiempo real

## 🏗️ Arquitectura

```
┌─────────────────┐    ┌─────────────────┐
│   Backend       │    │   Frontend      │
│  (Puerto 3000)  │    │  (Puerto 5173)  │
│                 │    │                 │
│  - WhatsApp Bot │    │  - Dashboard    │
│  - API REST     │    │  - Bot Status   │
│  - QR Gen       │    │  - Messages     │
│  - Vite Control │    │                 │
│  - Whisper AI   │    │                 │
└─────────────────┘    └─────────────────┘
         │                       │
         └───────────┬───────────┘
                     │
              ┌─────────────┐
              │    API      │
              │  Calls      │
              └─────────────┘
                     │
              ┌─────────────┐
              │  Vite       │
              │  Auto-start │
              └─────────────┘
                     │
              ┌─────────────┐
              │  Whisper    │
              │  OpenAI     │
              └─────────────┘
```

## 🚀 Scripts Disponibles

| Comando | Descripción |
|---------|-------------|
| `npm start` | Servidor de producción |
| `npm run dev` | Servidor de desarrollo |
| `npm run dev:clean` | Servidor con limpieza de sesiones |
| `npm run dev:frontend` | Frontend manual (no necesario) |
| `npm run build:frontend` | Construir frontend |

## 🔒 Gestión de Sesiones y Vite

### Inicio Automático
```bash
# 1. Ejecutar servidor
npm run dev

# 2. Escanear QR con WhatsApp
# 3. Vite se inicia automáticamente
# 4. Frontend disponible en http://localhost:5173
# 5. Whisper activo para transcripción
```

### Control Manual
```bash
# Desde el dashboard:
# - Botón "Iniciar Vite" para iniciar manualmente
# - Botón "Detener Vite" para detener manualmente
# - Botón "Abrir Frontend" para acceder directamente
# - Estadísticas de Whisper en tiempo real
```

### Limpieza Automática
```bash
# Limpiar sesiones manualmente
npm run dev:clean

# Desde el dashboard
# Usar botón "🧹 Limpiar Sesiones"
```

## 🎯 Casos de Uso

### Desarrollo Automático
```bash
# 1. Ejecutar servidor
npm run dev

# 2. Conectar WhatsApp
# 3. Vite se inicia automáticamente
# 4. Desarrollo con hot reload en puerto 5173
# 5. Whisper procesa mensajes de voz automáticamente
```

### Desarrollo Manual
```bash
# Si necesitas control manual de Vite
npm run dev:frontend  # Terminal 1
npm run dev           # Terminal 2
```

### Producción
```bash
# Construir frontend
npm run build:frontend

# Ejecutar servidor
npm start
```

### Transcripción de Audio
```bash
# API manual para transcripción
curl -X POST http://localhost:3000/api/whisper/transcribe \
  -F "audio=@archivo.ogg"

# Ver estadísticas
curl http://localhost:3000/api/whisper/stats
```

## 🔍 Verificación del Servidor

### Endpoints Probados
- ✅ `GET /` - Página principal (200 OK)
- ✅ `GET /api/status` - Estado del bot + Vite + Whisper (200 OK)
- ✅ `GET /api/stats` - Estadísticas + Vite + Whisper (200 OK)
- ✅ `GET /admin` - Panel de control (200 OK)
- ✅ `GET /api/vite/status` - Estado de Vite (200 OK)
- ✅ `GET /api/whisper/stats` - Estadísticas de Whisper (200 OK)

### Respuestas de la API
```json
{
  "success": true,
  "stats": {
    "messages": 0,
    "conversations": 0,
    "uptime": 778,
    "botStatus": "connected",
    "viteStatus": "running",
    "whisper": {
      "totalTranscriptions": 5,
      "successfulTranscriptions": 4,
      "failedTranscriptions": 1,
      "totalAudioDuration": 45,
      "lastTranscription": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

## 🎯 Resultado Final

El proyecto ahora es:
- **Más limpio**: Sin archivos duplicados o innecesarios
- **Más eficiente**: Menos dependencias, mejor rendimiento
- **Más mantenible**: Código consolidado en un solo servidor
- **Más funcional**: Todas las funcionalidades principales funcionando
- **Más profesional**: Estructura clara y documentada
- **🚀 Automático**: Vite se inicia automáticamente después de conectar WhatsApp
- **🎤 Inteligente**: Whisper transcribe mensajes de voz automáticamente

## 📝 Próximos Pasos Recomendados

1. **Configurar variables de entorno** para producción
2. **Implementar autenticación** real en el frontend
3. **Agregar tests** unitarios y de integración
4. **Configurar CI/CD** para despliegue automático
5. **Documentar API** con Swagger/OpenAPI
6. **Implementar logging** estructurado
7. **Agregar monitoreo** y métricas
8. **Configurar proxy reverso** para un solo puerto
9. **Implementar cache** para transcripciones frecuentes
10. **Agregar soporte** para más idiomas específicos

---

**¡Proyecto con integración automática de Vite y Whisper completado! 🎉🎤**

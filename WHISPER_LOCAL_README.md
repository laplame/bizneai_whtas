# 🎤 Whisper Local - Servidor de Transcripción de Audio

## Descripción

Este sistema implementa un servidor local de transcripción de audio usando **FFmpeg** para conversión de formatos y **Whisper local** para la transcripción. Genera salida JSON estructurada con metadatos completos del audio.

## 🚀 Características

- **Transcripción Local**: Procesa audio sin enviar a APIs externas
- **Conversión Automática**: FFmpeg convierte cualquier formato a WAV compatible
- **Metadatos Completos**: Extrae duración, bitrate, formato, etc.
- **Salida JSON**: Estructura organizada y fácil de procesar
- **Procesamiento por Lotes**: Maneja múltiples archivos simultáneamente
- **Fallback a OpenAI**: Si Whisper local falla, usa OpenAI como respaldo
- **Limpieza Automática**: Elimina archivos temporales automáticamente

## 📁 Estructura del Proyecto

```
├── config/
│   ├── openai.js          # Configuración de OpenAI (fallback)
│   └── whisper-local.js   # Configuración de Whisper local
├── whisper-server.js      # Servidor dedicado de Whisper
├── server.js             # Servidor principal del bot
├── temp/                 # Directorio temporal para archivos
└── package.json          # Dependencias y scripts
```

## 🛠️ Instalación

### 1. Instalar Dependencias

```bash
npm install
```

### 2. Configurar Variables de Entorno

```bash
# Copiar archivo de ejemplo
cp env.example .env

# Editar .env con tus configuraciones
WHISPER_PORT=3001
WHISPER_MODEL=base
WHISPER_LANGUAGE=auto
```

### 3. Verificar FFmpeg

El sistema instala automáticamente FFmpeg, pero puedes verificar:

```bash
# Verificar que FFmpeg esté disponible
ffmpeg -version
```

## 🚀 Uso

### Iniciar Solo el Servidor de Whisper

```bash
npm run whisper
```

### Iniciar Solo el Bot de WhatsApp

```bash
npm run start
```

### Iniciar Ambos Servicios

```bash
npm run start:all
```

### Modo Desarrollo

```bash
npm run dev:all
```

## 📡 Endpoints de la API

### Servidor de Whisper (Puerto 3001)

#### `GET /`
Estado del servidor y endpoints disponibles

#### `POST /transcribe`
Transcribir un archivo de audio individual

```bash
curl -X POST http://localhost:3001/transcribe \
  -F "audio=@archivo.mp3"
```

#### `POST /batch`
Transcribir múltiples archivos de audio

```bash
curl -X POST http://localhost:3001/batch \
  -F "audio=@archivo1.mp3" \
  -F "audio=@archivo2.wav"
```

#### `GET /status`
Estado del servidor y uso de memoria

#### `GET /config`
Configuración actual y características soportadas

#### `POST /cleanup`
Limpiar archivos temporales manualmente

### Servidor Principal (Puerto 3000)

#### `POST /api/whisper/transcribe`
Transcribir audio con fallback automático

## 📊 Formato de Salida JSON

### Transcripción Exitosa

```json
{
  "success": true,
  "data": {
    "transcription": {
      "text": "Hola, este es un mensaje de prueba",
      "language": "es",
      "confidence": "0.85",
      "model": "whisper-base-local",
      "processingTime": "2.3"
    },
    "audio": {
      "filename": "mensaje.ogg",
      "format": "ogg",
      "duration": "5.2",
      "size": "1024000",
      "bitrate": "128000",
      "sampleRate": 16000,
      "channels": 1
    },
    "processing": {
      "timestamp": "2024-01-15T10:30:00.000Z",
      "method": "local-whisper",
      "status": "success",
      "error": null
    }
  },
  "processingTime": 2300
}
```

### Error en Transcripción

```json
{
  "success": false,
  "error": "Error convirtiendo audio",
  "processingTime": 1500
}
```

## ⚙️ Configuración

### Modelos de Whisper Disponibles

- `tiny`: Más rápido, menos preciso
- `base`: Balance entre velocidad y precisión
- `small`: Mejor precisión, más lento
- `medium`: Alta precisión, lento
- `large`: Máxima precisión, muy lento

### Formatos de Audio Soportados

- **Entrada**: MP3, WAV, OGG, M4A, FLAC, etc.
- **Salida**: WAV 16kHz, 1 canal (compatible con Whisper)

### Configuración de FFmpeg

```javascript
const WHISPER_CONFIG = {
    model: 'base',
    language: 'auto',
    outputFormat: 'json',
    audioFormat: 'wav',
    sampleRate: 16000,
    channels: 1
};
```

## 🔄 Flujo de Procesamiento

```
1. Audio Input (cualquier formato)
   ↓
2. FFmpeg Conversion (→ WAV 16kHz)
   ↓
3. Metadata Extraction
   ↓
4. Whisper Local Processing
   ↓
5. JSON Output Generation
   ↓
6. Cleanup Temporary Files
```

## 🚨 Fallback a OpenAI

Si Whisper local falla, el sistema automáticamente:

1. Detecta el error
2. Cambia a OpenAI Whisper
3. Procesa el audio
4. Marca el método como "openai" en la salida

## 🧹 Limpieza Automática

- **Archivos temporales**: Se eliminan después de 1 hora
- **Limpieza manual**: Endpoint `/cleanup`
- **Limpieza automática**: Cada hora
- **Cierre limpio**: Al detener el servidor

## 📈 Monitoreo y Estadísticas

### Estadísticas del Bot

```json
{
  "whisper": {
    "totalTranscriptions": 150,
    "successfulTranscriptions": 145,
    "failedTranscriptions": 5,
    "totalAudioDuration": 1200,
    "lastTranscription": "2024-01-15T10:30:00.000Z"
  }
}
```

### Estado del Servidor

```json
{
  "status": "running",
  "uptime": 3600,
  "memory": {
    "rss": 52428800,
    "heapTotal": 20971520,
    "heapUsed": 10485760
  }
}
```

## 🐛 Solución de Problemas

### Error: "FFmpeg no encontrado"

```bash
# Reinstalar dependencias
npm install @ffmpeg-installer/ffmpeg

# Verificar instalación
node -e "console.log(require('@ffmpeg-installer/ffmpeg').path)"
```

### Error: "Directorio temporal no accesible"

```bash
# Crear directorio manualmente
mkdir temp
chmod 755 temp
```

### Error: "Memoria insuficiente"

- Reducir `maxFileSize` en multer
- Usar modelo más pequeño de Whisper
- Limpiar archivos temporales más frecuentemente

## 🔮 Próximos Pasos

### Implementación Real de Whisper.cpp

1. **Descargar whisper.cpp**:
   ```bash
   git clone https://github.com/ggerganov/whisper.cpp.git
   cd whisper.cpp
   make
   ```

2. **Integrar con Node.js**:
   ```javascript
   const { spawn } = require('child_process');
   const whisperProcess = spawn('./whisper', ['-m', 'models/ggml-base.bin', '-f', audioFile]);
   ```

3. **Reemplazar función simulada**:
   ```javascript
   // En config/whisper-local.js
   async function transcribeWithRealWhisper(audioBuffer, metadata) {
       // Implementar llamada real a whisper.cpp
   }
   ```

### Optimizaciones

- **Caché de modelos**: Precargar modelos de Whisper
- **Procesamiento paralelo**: Múltiples instancias de Whisper
- **Compresión de audio**: Reducir tamaño antes del procesamiento
- **Streaming**: Procesar audio en tiempo real

## 📚 Recursos Adicionales

- [Whisper.cpp GitHub](https://github.com/ggerganov/whisper.cpp)
- [FFmpeg Documentation](https://ffmpeg.org/documentation.html)
- [Node.js Child Process](https://nodejs.org/api/child_process.html)
- [Multer File Upload](https://github.com/expressjs/multer)

## 🤝 Contribuciones

¡Las contribuciones son bienvenidas! Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature
3. Commit tus cambios
4. Push a la rama
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la licencia ISC.

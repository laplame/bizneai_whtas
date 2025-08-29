# 🧠 Analizador de Mensajes con IA - Documentación Completa

## 📋 Descripción General

El **Analizador de Mensajes con IA** es un sistema completo que permite analizar mensajes de WhatsApp (texto, audio, imágenes) usando ChatGPT, Whisper y generar embeddings vectoriales para análisis posterior.

## ✨ Características Principales

### 🎯 **Tipos de Mensajes Soportados**
- **🎤 Audio/Voz**: Transcripción automática con Whisper
- **🖼️ Imágenes**: Análisis visual con GPT-4 Vision
- **📝 Texto**: Análisis semántico con ChatGPT
- **📄 Documentos**: Soporte básico para PDFs

### 🤖 **Servicios de IA Integrados**
- **OpenAI Whisper**: Transcripción de audio a texto
- **GPT-4 Vision**: Análisis y descripción de imágenes
- **GPT-3.5 Turbo**: Análisis semántico de contenido
- **Text Embeddings**: Generación de vectores para análisis

### 📊 **Funcionalidades de Análisis**
- **Clasificación de intención** del usuario
- **Análisis de sentimiento** (positivo/negativo/neutral)
- **Detección de urgencia** (baja/media/alta)
- **Identificación de temas** y entidades
- **Análisis de emociones** y contexto
- **Generación de embeddings** vectoriales

## 🏗️ Arquitectura del Sistema

### **Frontend (React + Tailwind CSS)**
```
📁 frontend/src/
├── components/
│   ├── MessageAnalyzer.jsx      # Componente principal
│   └── EmbeddingStats.jsx       # Estadísticas del servicio
├── pages/
│   └── MessageAnalyzerPage.jsx  # Página del analizador
└── App.jsx                      # Enrutamiento
```

### **Backend (Node.js + Express)**
```
📁 routes/
└── message-analyzer.js          # APIs de análisis

📁 server.js                     # Servidor principal
```

## 🚀 Instalación y Configuración

### **1. Variables de Entorno Requeridas**
```bash
# OpenAI API Keys
OPENAI_API_KEY=tu-api-key-de-openai
WHISPER_API_KEY=tu-api-key-de-whisper  # Opcional, usa OPENAI_API_KEY
OPENAI_ORG_ID=tu-org-id                # Opcional

# Configuración del Servidor
PORT=3000
NODE_ENV=development
```

### **2. Dependencias Requeridas**
```bash
npm install openai multer express
```

### **3. Verificar Instalación**
```bash
# Verificar que el servidor esté corriendo
curl http://localhost:3000/api/analyze/status

# Respuesta esperada:
{
  "success": true,
  "status": "active",
  "services": {
    "openai": true,
    "whisper": true,
    "vision": true,
    "embeddings": true
  }
}
```

## 📡 APIs Disponibles

### **POST /api/analyze/message**
**Descripción**: Analiza un mensaje y genera embedding

**Parámetros**:
- `file`: Archivo a analizar (audio, imagen, texto)
- `type`: Tipo de mensaje (`voice`, `image`, `text`)

**Respuesta**:
```json
{
  "success": true,
  "fileInfo": {
    "name": "mensaje.ogg",
    "type": "voice",
    "size": 1024000,
    "mimeType": "audio/ogg"
  },
  "transcription": {
    "text": "Hola, quiero consultar sobre productos",
    "language": "es",
    "duration": 3.2
  },
  "analysis": {
    "content": "Hola, quiero consultar sobre productos",
    "intent": "consulta_productos",
    "sentiment": "neutral",
    "urgency": "baja",
    "confidence": 85,
    "topics": ["productos", "consulta"],
    "entities": ["productos"],
    "language": "es",
    "emotion": "neutral",
    "action_required": "proporcionar_informacion_productos"
  },
  "embedding": {
    "vector": [0.123, -0.456, ...],
    "model": "text-embedding-ada-002",
    "dimensions": 1536,
    "usage": {...},
    "timestamp": "2025-01-18T10:30:00.000Z",
    "content_hash": "abc123def456"
  }
}
```

### **GET /api/analyze/status**
**Descripción**: Estado del servicio de análisis

**Respuesta**:
```json
{
  "success": true,
  "status": "active",
  "services": {
    "openai": true,
    "whisper": true,
    "vision": true,
    "embeddings": true
  },
  "supportedTypes": ["audio", "image", "text", "pdf"],
  "maxFileSize": "25MB"
}
```

### **GET /api/analyze/models**
**Descripción**: Modelos de IA disponibles

**Respuesta**:
```json
{
  "success": true,
  "models": {
    "transcription": "whisper-1",
    "vision": "gpt-4-vision-preview",
    "analysis": "gpt-3.5-turbo",
    "embeddings": "text-embedding-ada-002"
  }
}
```

## 💻 Uso del Frontend

### **1. Acceso a la Interfaz**
```
URL: http://localhost:5173/analyzer
```

### **2. Flujo de Uso**
1. **Seleccionar tipo** de mensaje (texto, audio, imagen)
2. **Subir archivo** arrastrando o haciendo clic
3. **Ver preview** del archivo seleccionado
4. **Hacer clic en "Analizar"** para procesar
5. **Revisar resultados** del análisis de ChatGPT
6. **Visualizar embedding** con gráficos y estadísticas
7. **Copiar o descargar** el embedding generado

### **3. Características de la Interfaz**
- **Selector visual** de tipos de mensaje
- **Preview automático** de archivos
- **Indicadores de carga** durante el procesamiento
- **Visualización gráfica** de embeddings
- **Estadísticas detalladas** del vector
- **Acciones de exportación** (copiar, descargar)

## 🔧 Configuración Avanzada

### **Límites de Archivo**
```javascript
// En routes/message-analyzer.js
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 25 * 1024 * 1024, // 25MB máximo
    }
});
```

### **Modelos de IA Personalizables**
```javascript
// Cambiar modelos en las APIs
const analysisResponse = await openai.chat.completions.create({
    model: 'gpt-4', // Cambiar a GPT-4 si está disponible
    // ... resto de configuración
});
```

### **Prompts Personalizables**
```javascript
// Modificar prompts de análisis en routes/message-analyzer.js
const analysisPrompt = `Tu prompt personalizado aquí...`;
```

## 📊 Visualización de Embeddings

### **Gráfico de Barras**
- **Eje X**: Primeras 20 dimensiones del vector
- **Eje Y**: Valor de cada dimensión (0-1)
- **Colores**: Gradiente púrpura-azul
- **Tooltip**: Valor exacto de cada dimensión

### **Estadísticas del Vector**
- **Dimensión**: Número total de dimensiones
- **Valor máximo**: Valor más alto del vector
- **Valor mínimo**: Valor más bajo del vector
- **Promedio**: Media aritmética de todos los valores
- **Modelo**: Modelo usado para generar el embedding

### **Acciones Disponibles**
- **Copiar**: Copia el embedding al portapapeles
- **Descargar**: Descarga el embedding como archivo JSON

## 🚨 Solución de Problemas

### **Error: "No se proporcionó archivo"**
- Verificar que se haya seleccionado un archivo
- Comprobar que el archivo no exceda 25MB
- Verificar que el tipo de archivo sea soportado

### **Error: "Error transcribiendo audio"**
- Verificar que `OPENAI_API_KEY` esté configurado
- Comprobar que el archivo de audio sea válido
- Verificar conectividad a internet

### **Error: "Error analizando imagen"**
- Verificar que `OPENAI_API_KEY` esté configurado
- Comprobar que la imagen sea válida
- Verificar que GPT-4 Vision esté disponible

### **Error: "Error generando embedding"**
- Verificar que `OPENAI_API_KEY` esté configurado
- Comprobar que el modelo de embeddings esté disponible
- Verificar que el contenido no esté vacío

## 🔒 Seguridad y Privacidad

### **Manejo de Archivos**
- Los archivos se procesan en memoria temporal
- No se almacenan permanentemente en el servidor
- Se eliminan automáticamente después del procesamiento

### **API Keys**
- Las API keys se almacenan en variables de entorno
- No se exponen en el código del frontend
- Se recomienda usar límites de uso en OpenAI

### **Límites de Tamaño**
- **Audio**: Máximo 25MB
- **Imágenes**: Máximo 25MB
- **Documentos**: Máximo 25MB

## 📈 Monitoreo y Métricas

### **Logs del Servidor**
```bash
# Ver logs en tiempo real
tail -f server.log

# Buscar análisis específicos
grep "Analizando mensaje" server.log
grep "Embedding generado" server.log
```

### **Métricas de Rendimiento**
- **Tiempo de transcripción**: Audio → Texto
- **Tiempo de análisis**: Contenido → Análisis
- **Tiempo de embedding**: Texto → Vector
- **Tasa de éxito**: Porcentaje de análisis exitosos

## 🔮 Futuras Mejoras

### **Funcionalidades Planificadas**
- **Batch processing**: Análisis de múltiples archivos
- **Custom models**: Integración con modelos locales
- **Real-time streaming**: Análisis en tiempo real
- **Advanced analytics**: Métricas de similitud entre embeddings
- **Export formats**: CSV, Excel, JSON-LD
- **API rate limiting**: Control de uso de APIs

### **Integraciones Futuras**
- **Vector databases**: Pinecone, Weaviate, Qdrant
- **ML frameworks**: TensorFlow.js, ONNX
- **Cloud storage**: AWS S3, Google Cloud Storage
- **Monitoring**: Prometheus, Grafana

## 📞 Soporte y Contacto

### **Documentación Adicional**
- [README principal](../README.md)
- [Configuración de OpenAI](../config/openai.js)
- [Sistema de Whisper](../WHISPER_LOCAL_README.md)

### **Reportar Problemas**
- Crear issue en el repositorio
- Incluir logs del servidor
- Especificar tipo de archivo y error
- Proporcionar información del sistema

---

**🎉 ¡El Analizador de Mensajes con IA está listo para usar!**

Con este sistema podrás:
- ✅ Analizar mensajes de WhatsApp automáticamente
- ✅ Generar embeddings para análisis semántico
- ✅ Integrar IA en tu flujo de trabajo
- ✅ Visualizar y exportar resultados
- ✅ Escalar según tus necesidades

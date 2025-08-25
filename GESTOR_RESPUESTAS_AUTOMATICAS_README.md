# 🤖 Gestor de Respuestas Automáticas - WhatsApp Bot

## **📋 Descripción General**

El **Gestor de Respuestas Automáticas** es un sistema completo que permite configurar, gestionar y personalizar las respuestas automáticas de tu bot de WhatsApp. Con una interfaz intuitiva y APIs robustas, puedes crear respuestas inteligentes que se activen según diferentes criterios.

## **🚀 Características Principales**

### **✅ Gestión Completa de Respuestas**
- **Crear** nuevas respuestas automáticas
- **Editar** respuestas existentes
- **Eliminar** respuestas no deseadas
- **Duplicar** respuestas para crear variaciones
- **Activar/Desactivar** respuestas individualmente

### **🎯 Sistema de Activación Inteligente**
- **Palabras Clave**: Respuestas basadas en texto específico
- **Patrones**: Respuestas para tipos de mensaje (voz, imagen, etc.)
- **Siempre**: Respuestas que se envían en cada interacción
- **Prioridades**: Sistema de prioridades para respuestas múltiples

### **⏰ Configuración Avanzada**
- **Delay personalizable**: Tiempo de espera antes de enviar
- **Categorías**: Organización por tipos (bienvenida, información, voz, etc.)
- **Condiciones**: Restricciones por hora del día, día de la semana, tipo de usuario

### **📊 Estadísticas y Monitoreo**
- **Dashboard completo** con métricas en tiempo real
- **Filtros avanzados** por categoría y estado
- **Búsqueda inteligente** en todas las respuestas
- **Exportación** de configuración en formato JSON

## **🔧 Arquitectura del Sistema**

### **Frontend (React + Vite)**
```
frontend/src/
├── components/
│   └── AutoResponseManager.jsx    # Componente principal
├── pages/
│   └── AutoResponsePage.jsx       # Página contenedora
└── App.jsx                        # Ruta /auto-responses
```

### **Backend (Node.js + Express)**
```
routes/
└── auto-responses.js              # APIs REST completas

data/
└── auto-responses.json            # Almacenamiento persistente
```

### **APIs REST**
```
GET    /api/auto-responses         # Listar todas las respuestas
GET    /api/auto-responses/:id     # Obtener respuesta específica
POST   /api/auto-responses         # Crear nueva respuesta
PUT    /api/auto-responses/:id     # Actualizar respuesta
DELETE /api/auto-responses/:id     # Eliminar respuesta
GET    /api/auto-responses/stats/overview  # Estadísticas
POST   /api/auto-responses/:id/test        # Probar respuesta
POST   /api/auto-responses/:id/duplicate   # Duplicar respuesta
GET    /api/auto-responses/export/json     # Exportar configuración
```

## **🎨 Interfaz de Usuario**

### **Dashboard Principal**
- **Estadísticas en tiempo real**: Total de respuestas, activas, categorías
- **Filtros inteligentes**: Por categoría, estado, palabras clave
- **Búsqueda avanzada**: En nombre, descripción y texto
- **Acciones rápidas**: Crear, editar, eliminar desde la lista

### **Formulario de Edición**
- **Campos básicos**: Nombre, descripción, texto de respuesta
- **Configuración avanzada**: Categoría, tipo, palabras clave, delay
- **Sistema de prioridades**: Baja, media, alta
- **Condiciones personalizables**: Hora, día, tipo de usuario

### **Lista de Respuestas**
- **Vista tabular**: Organizada por columnas lógicas
- **Indicadores visuales**: Estado activo/inactivo, categorías con colores
- **Acciones contextuales**: Botones de editar y eliminar por fila
- **Información detallada**: Preview del texto de respuesta

## **📱 Tipos de Respuestas Disponibles**

### **1. Mensaje de Bienvenida**
- **Categoría**: `welcome`
- **Activación**: Palabras clave (hola, hello, hi, buenos días)
- **Uso**: Primera interacción del usuario
- **Ejemplo**: "¡Hola! 👋 Soy tu asistente virtual..."

### **2. Solicitud de Información**
- **Categoría**: `information`
- **Activación**: Palabras clave (información, info, ayuda, consulta)
- **Uso**: Cuando el usuario pide información
- **Ejemplo**: "¡Con gusto te ayudo! 📚 ¿Qué información..."

### **3. Mensaje de Voz**
- **Categoría**: `voice`
- **Activación**: Patrón de mensaje de voz
- **Uso**: Al recibir mensajes de audio
- **Ejemplo**: "🎤 He recibido tu mensaje de voz..."

### **4. Mensaje de Despedida**
- **Categoría**: `courtesy`
- **Activación**: Palabras clave (adiós, hasta luego, goodbye)
- **Uso**: Cuando el usuario se despide
- **Ejemplo**: "¡Hasta luego! 👋 Ha sido un placer..."

### **5. Mensaje de Agradecimiento**
- **Categoría**: `courtesy`
- **Activación**: Palabras clave (gracias, thank you, perfecto)
- **Uso**: Cuando el usuario agradece
- **Ejemplo**: "¡De nada! 😊 Es un placer poder ayudarte..."

### **6. Mensaje de Procesamiento**
- **Categoría**: `status`
- **Activación**: Siempre
- **Uso**: Mientras se procesa una consulta
- **Ejemplo**: "⏳ Estoy procesando tu consulta..."

## **⚙️ Configuración del Sistema**

### **Variables de Entorno**
```bash
# Puerto del servidor backend
PORT=3000

# Puerto del frontend Vite
VITE_PORT=5173

# Configuración de MongoDB (opcional)
MONGODB_ATLAS=your_mongodb_connection_string
```

### **Dependencias Requeridas**
```json
{
  "dependencies": {
    "express": "^4.18.0",
    "cors": "^2.8.5",
    "multer": "^1.4.5"
  }
}
```

## **🚀 Cómo Usar el Sistema**

### **1. Acceder al Gestor**
```bash
# Navegar a la página del gestor
http://localhost:5173/auto-responses
```

### **2. Crear Nueva Respuesta**
1. **Hacer clic** en "Nueva Respuesta"
2. **Completar** los campos requeridos:
   - Nombre de la respuesta
   - Descripción
   - Texto de la respuesta
   - Categoría
   - Palabras clave (separadas por comas)
   - Delay en milisegundos
3. **Guardar** la respuesta

### **3. Editar Respuesta Existente**
1. **Hacer clic** en el botón de editar (✏️)
2. **Modificar** los campos deseados
3. **Guardar** los cambios

### **4. Activar/Desactivar Respuesta**
1. **Usar el toggle** en la columna de estado
2. **La respuesta** se activa/desactiva inmediatamente

### **5. Eliminar Respuesta**
1. **Hacer clic** en el botón de eliminar (🗑️)
2. **Confirmar** la eliminación
3. **La respuesta** se elimina permanentemente

## **🔍 Funcionalidades Avanzadas**

### **Sistema de Prioridades**
- **Prioridad 1 (Baja)**: Respuestas básicas (bienvenida, despedida)
- **Prioridad 2 (Media)**: Respuestas informativas (agradecimiento, consultas)
- **Prioridad 3 (Alta)**: Respuestas críticas (errores, procesamiento)

### **Condiciones Personalizables**
```javascript
conditions: {
  timeOfDay: 'any',        // 'morning', 'afternoon', 'evening', 'night', 'any'
  dayOfWeek: 'any',        // 'monday', 'tuesday', etc., 'any'
  userType: 'any'          // 'new', 'returning', 'vip', 'any'
}
```

### **Sistema de Palabras Clave**
- **Separación por comas**: `hola,hello,hi,buenos días`
- **Búsqueda insensible**: No distingue mayúsculas/minúsculas
- **Múltiples idiomas**: Soporte para español e inglés

## **📊 Monitoreo y Estadísticas**

### **Métricas en Tiempo Real**
- **Total de respuestas**: Conteo general del sistema
- **Respuestas activas**: Cantidad de respuestas habilitadas
- **Categorías disponibles**: Lista de categorías en uso
- **Distribución por tipo**: Respuestas por categoría y tipo

### **Filtros y Búsqueda**
- **Por categoría**: Filtrar por tipo de respuesta
- **Por estado**: Solo activas, solo inactivas, todas
- **Por texto**: Búsqueda en nombre, descripción y contenido
- **Por palabras clave**: Encontrar respuestas por términos específicos

## **🔄 Integración con WhatsApp Bot**

### **Activación Automática**
El sistema se integra automáticamente con el bot de WhatsApp:

1. **Recepción de mensaje**: El bot recibe un mensaje del usuario
2. **Análisis de contenido**: Se analiza el texto o tipo de mensaje
3. **Búsqueda de respuestas**: Se buscan respuestas que coincidan
4. **Selección por prioridad**: Se selecciona la respuesta de mayor prioridad
5. **Aplicación de delay**: Se espera el tiempo configurado
6. **Envío automático**: Se envía la respuesta al usuario

### **Tipos de Activación**
- **Keyword**: Basado en palabras específicas en el mensaje
- **Pattern**: Basado en el tipo de mensaje (voz, imagen, texto)
- **Always**: Se envía en cada interacción

## **🧪 Pruebas y Validación**

### **Script de Pruebas Automatizadas**
```bash
# Ejecutar todas las pruebas
node test-auto-responses.js
```

### **Pruebas Incluidas**
1. **GET** - Obtener todas las respuestas
2. **POST** - Crear nueva respuesta
3. **GET** - Obtener respuesta específica
4. **PUT** - Actualizar respuesta existente
5. **POST** - Probar respuesta (simulación)
6. **POST** - Duplicar respuesta
7. **GET** - Exportar configuración
8. **DELETE** - Eliminar respuestas de prueba

### **Validación de Datos**
- **Campos requeridos**: Nombre y texto son obligatorios
- **Nombres únicos**: No se permiten nombres duplicados
- **Formato de palabras clave**: Separadas por comas
- **Valores numéricos**: Delay debe ser un número positivo

## **📁 Estructura de Archivos**

### **Archivos del Sistema**
```
bizneai_whtas/
├── frontend/src/
│   ├── components/
│   │   └── AutoResponseManager.jsx
│   ├── pages/
│   │   └── AutoResponsePage.jsx
│   └── App.jsx
├── routes/
│   └── auto-responses.js
├── data/
│   └── auto-responses.json
├── test-auto-responses.js
└── GESTOR_RESPUESTAS_AUTOMATICAS_README.md
```

### **Archivos de Datos**
- **`auto-responses.json`**: Almacenamiento persistente de respuestas
- **Estructura JSON**: Formato estándar con metadatos completos
- **Backup automático**: Se crea automáticamente si no existe

## **🚨 Solución de Problemas**

### **Problemas Comunes**

#### **1. API no responde**
```bash
# Verificar que el servidor esté ejecutándose
curl http://localhost:3000/api/auto-responses

# Reiniciar el servidor si es necesario
pkill -f "node server.js"
npm run dev
```

#### **2. Frontend no carga**
```bash
# Verificar que Vite esté ejecutándose
curl http://localhost:5173

# Iniciar Vite si es necesario
cd frontend && npm run dev
```

#### **3. Error de persistencia**
```bash
# Verificar permisos del directorio data/
ls -la data/

# Crear directorio si no existe
mkdir -p data/
```

### **Logs del Sistema**
- **Backend**: Los logs aparecen en la consola del servidor
- **Frontend**: Los errores aparecen en la consola del navegador
- **APIs**: Respuestas de error incluyen detalles del problema

## **🔮 Funcionalidades Futuras**

### **Pruebas Planificadas**
- **Respuestas condicionales**: Basadas en contexto del chat
- **Integración con IA**: Respuestas generadas automáticamente
- **Sistema de plantillas**: Respuestas reutilizables
- **Analytics avanzado**: Métricas de efectividad de respuestas

### **Mejoras Técnicas**
- **Base de datos**: Migración a MongoDB para mayor escalabilidad
- **Cache inteligente**: Sistema de caché para respuestas frecuentes
- **Webhooks**: Notificaciones en tiempo real
- **API pública**: Acceso externo para integraciones

## **📞 Soporte y Contacto**

### **Recursos de Ayuda**
- **Documentación**: Este README completo
- **Scripts de prueba**: `test-auto-responses.js`
- **Ejemplos**: `data/auto-responses.json`
- **Logs del sistema**: Consola del servidor y navegador

### **Comandos Útiles**
```bash
# Verificar estado del servidor
ps aux | grep "node server.js"

# Verificar estado de Vite
ps aux | grep "vite"

# Probar APIs
curl http://localhost:3000/api/auto-responses

# Limpiar sesiones de Chrome
rm -rf .wwebjs_auth .wwebjs_cache
```

---

## **🎉 ¡Sistema Listo para Usar!**

El **Gestor de Respuestas Automáticas** está completamente implementado y funcional. Puedes acceder a él en:

**🌐 URL**: `http://localhost:5173/auto-responses`

**✅ Estado**: Todas las APIs funcionando correctamente
**✅ Frontend**: Interfaz completa y responsiva
**✅ Backend**: Sistema robusto y escalable
**✅ Datos**: 6 respuestas automáticas predefinidas

¡Disfruta configurando tu bot de WhatsApp con respuestas inteligentes y personalizadas! 🚀

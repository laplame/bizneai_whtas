# 📊 Sistema de Historial de Mensajes MCP

## **Descripción General**

El sistema de historial de mensajes MCP (Model Context Protocol) es una solución completa para rastrear, analizar y gestionar todas las interacciones entre usuarios y el sistema de WhatsApp automatizado.

## **🚀 Características Principales**

### **✅ Funcionalidades Implementadas**
- **📝 Registro completo** de todas las interacciones
- **🔍 Búsqueda avanzada** con filtros múltiples
- **📊 Estadísticas detalladas** en tiempo real
- **📱 Interfaz web moderna** y responsive
- **📤 Exportación** en formatos JSON y CSV
- **🗑️ Gestión de datos** con limpieza automática
- **🏷️ Sistema de tags** para categorización
- **📈 Métricas de rendimiento** del sistema

### **🎯 Tipos de Interacciones Soportados**
- **🎤 Mensajes de voz** (con transcripción automática)
- **💬 Mensajes de texto** (chat tradicional)
- **🖼️ Imágenes** (análisis visual)
- **📎 Archivos** (documentos y multimedia)

### **🤖 Proveedores AI Integrados**
- **OpenAI** (GPT-4, GPT-3.5)
- **Gemini** (Google AI)
- **Local** (Whisper, modelos locales)

## **🏗️ Arquitectura del Sistema**

### **Backend (Node.js + Express)**
```
📁 models/
  └── mcp-interaction.js     # Modelo de datos y lógica de negocio
📁 routes/
  └── mcp-history.js         # API REST para el historial
📁 data/
  └── mcp-history.json       # Almacenamiento de datos
```

### **Frontend (React + Tailwind CSS)**
```
📁 frontend/src/components/
  ├── MCPHistory.jsx         # Vista principal del historial
  └── MCPStats.jsx           # Componente de estadísticas
```

## **📋 Estructura de Datos**

### **Modelo de Interacción MCP**
```json
{
  "id": "mcp_1755483233580_wa525hap0",
  "timestamp": "2025-08-18T02:13:53.580Z",
  "userId": "user_123",
  "userPhone": "+1122334455",
  "userName": "Carlos López",
  "interactionType": "voice",
  "inputContent": "Quiero comprar el producto Y",
  "inputFormat": "audio",
  "mcpRequest": { "action": "purchase", "productId": "Y" },
  "mcpResponse": { "success": false, "error": "Producto agotado" },
  "mcpStatus": "error",
  "mcpError": "Producto no disponible para compra",
  "processingTime": 1200,
  "aiProvider": "openai",
  "transcriptionResult": "Quiero comprar el producto Y",
  "contextUnderstanding": "Usuario intenta comprar producto agotado",
  "shopAction": "purchase",
  "shopResponse": "Producto no disponible",
  "outputFormat": "text",
  "outputContent": "Lo sentimos, el producto Y está agotado",
  "sessionId": "session_45",
  "metadata": {},
  "tags": ["purchase", "out_of_stock", "voice"],
  "priority": "normal",
  "status": "active"
}
```

## **🔧 Instalación y Configuración**

### **Paso 1: Generar Datos de Ejemplo**
```bash
node generate-sample-history.js
```

### **Paso 2: Iniciar el Servidor**
```bash
node server.js
```

### **Paso 3: Acceder al Panel**
```
🌐 Panel de control: http://localhost:3000/admin
📱 Frontend Vite: http://localhost:5173
```

## **📱 Interfaz de Usuario**

### **Panel Principal de Historial**
- **📊 Dashboard de estadísticas** con métricas clave
- **🔍 Barra de búsqueda** en tiempo real
- **⚙️ Filtros avanzados** por tipo, estado, proveedor
- **📋 Tabla de interacciones** con paginación
- **👁️ Vista detallada** de cada interacción
- **📤 Exportación** de datos

### **Filtros Disponibles**
- **Estado MCP**: success, error, pending, timeout
- **Tipo de Interacción**: voice, text, image, file
- **Proveedor AI**: openai, gemini, local
- **Acción del Shop**: search, purchase, inquiry, support
- **Teléfono del Usuario**: búsqueda por número
- **Rango de Fechas**: filtro temporal personalizable

### **Acciones por Interacción**
- **👁️ Ver detalles** - Modal con información completa
- **🗑️ Eliminar** - Remover interacción del historial
- **📊 Analizar** - Estadísticas específicas

## **📊 Sistema de Estadísticas**

### **Métricas Principales**
- **📈 Total de interacciones** con tendencias
- **✅ Tasa de éxito** del sistema
- **⚡ Tiempo promedio** de respuesta
- **👥 Usuarios únicos** activos

### **Análisis por Categoría**
- **🎯 Distribución por tipo** de interacción
- **🤖 Uso de proveedores AI**
- **🛒 Acciones del shop** más comunes
- **📊 Rendimiento temporal** del sistema

### **Alertas y Monitoreo**
- **🚨 Errores críticos** del sistema
- **⏰ Timeouts** de procesamiento
- **❌ Fallos de AI** y reconexiones
- **📈 Tendencias** de uso

## **🔍 Funcionalidades de Búsqueda**

### **Búsqueda por Texto**
- **Mensajes de entrada** del usuario
- **Transcripciones** de audio
- **Respuestas del sistema**
- **Nombres de usuarios**
- **Números de teléfono**
- **Tags y metadatos**

### **Búsqueda Avanzada**
- **Combinación de filtros** múltiples
- **Búsqueda por rangos** de fechas
- **Filtros por prioridad** y estado
- **Búsqueda por sesión** específica

## **📤 Exportación de Datos**

### **Formatos Soportados**
- **JSON**: Estructura completa de datos
- **CSV**: Tabla plana para análisis en Excel

### **Opciones de Exportación**
- **Exportar todo** el historial
- **Exportar filtrado** por criterios
- **Exportar por rango** de fechas
- **Exportar por tipo** de interacción

## **🗂️ Gestión de Datos**

### **Limpieza Automática**
- **Configuración de retención** (por defecto 30 días)
- **Limpieza programada** de datos antiguos
- **Compresión** de datos históricos
- **Backup automático** antes de limpieza

### **Mantenimiento del Sistema**
- **Monitoreo de espacio** en disco
- **Optimización** de consultas
- **Índices** para búsquedas rápidas
- **Logs de auditoría** de cambios

## **🔐 Seguridad y Privacidad**

### **Protección de Datos**
- **Encriptación** de información sensible
- **Acceso controlado** por roles
- **Logs de auditoría** de accesos
- **Cumplimiento GDPR** para datos personales

### **Control de Acceso**
- **Autenticación** de usuarios
- **Autorización** por permisos
- **Sesiones seguras** con timeout
- **Rate limiting** para APIs

## **📈 Monitoreo y Alertas**

### **Métricas en Tiempo Real**
- **Estado del sistema** MCP
- **Rendimiento** de proveedores AI
- **Uso de recursos** del servidor
- **Calidad** de las respuestas

### **Sistema de Alertas**
- **Notificaciones** por email/Slack
- **Alertas críticas** en tiempo real
- **Reportes diarios** de rendimiento
- **Dashboard** de monitoreo

## **🚀 Casos de Uso**

### **Para Administradores**
- **Monitoreo** del rendimiento del sistema
- **Análisis** de patrones de uso
- **Optimización** de respuestas del bot
- **Reportes** ejecutivos de actividad

### **Para Desarrolladores**
- **Debugging** de interacciones fallidas
- **Análisis** de logs de errores
- **Optimización** de algoritmos AI
- **Testing** de nuevas funcionalidades

### **Para Analistas de Negocio**
- **Insights** sobre comportamiento de usuarios
- **Métricas** de satisfacción del cliente
- **Análisis** de tendencias de uso
- **Reportes** de ROI del sistema

## **🔧 Personalización y Extensión**

### **Configuración Personalizable**
- **Límites** de retención de datos
- **Filtros** personalizados
- **Métricas** específicas del negocio
- **Alertas** personalizadas

### **APIs para Integración**
- **Webhooks** para notificaciones
- **APIs REST** para consultas externas
- **Exportación** programada
- **Integración** con herramientas de BI

## **📚 Documentación de APIs**

### **Endpoints Principales**
```bash
GET    /api/mcp/history          # Listar historial con filtros
GET    /api/mcp/history/:id      # Obtener interacción específica
POST   /api/mcp/history          # Crear nueva interacción
PUT    /api/mcp/history/:id      # Actualizar interacción
DELETE /api/mcp/history/:id      # Eliminar interacción
GET    /api/mcp/stats            # Obtener estadísticas
GET    /api/mcp/search           # Búsqueda por texto
GET    /api/mcp/export           # Exportar datos
POST   /api/mcp/cleanup          # Limpiar historial antiguo
```

### **Parámetros de Filtrado**
```javascript
{
  status: 'active',              // Estado de la interacción
  interactionType: 'voice',      // Tipo de interacción
  mcpStatus: 'success',          // Estado del procesamiento MCP
  aiProvider: 'openai',          // Proveedor de AI
  shopAction: 'purchase',        // Acción del shop
  userPhone: '+1234567890',      // Teléfono del usuario
  startDate: '2025-01-01',      // Fecha de inicio
  endDate: '2025-01-31',        // Fecha de fin
  page: 1,                       // Página para paginación
  limit: 20                      // Límite por página
}
```

## **🛠️ Solución de Problemas**

### **Problemas Comunes**
1. **Datos no se cargan**: Verificar conexión a la base de datos
2. **Filtros no funcionan**: Revisar formato de parámetros
3. **Exportación falla**: Verificar permisos de escritura
4. **Estadísticas incorrectas**: Recalcular métricas del sistema

### **Logs y Debugging**
- **Logs del servidor** en consola
- **Logs de errores** en archivos separados
- **Métricas de rendimiento** en tiempo real
- **Traces** de transacciones individuales

## **🔮 Roadmap y Futuras Mejoras**

### **Próximas Funcionalidades**
- **📊 Gráficos interactivos** con Chart.js
- **🔔 Notificaciones push** en tiempo real
- **📱 App móvil** para monitoreo
- **🤖 IA para análisis** de sentimientos
- **📈 Machine Learning** para predicciones

### **Mejoras de Rendimiento**
- **Caché Redis** para consultas frecuentes
- **Indexación** avanzada de datos
- **Compresión** de respuestas
- **CDN** para archivos estáticos

---

## **🎯 Resumen**

El sistema de historial de mensajes MCP proporciona una solución completa y robusta para el seguimiento y análisis de todas las interacciones del bot de WhatsApp. Con su interfaz moderna, funcionalidades avanzadas de búsqueda y exportación, y sistema de estadísticas en tiempo real, es una herramienta esencial para administradores, desarrolladores y analistas de negocio.

**🚀 ¡Comienza a explorar tu historial de mensajes hoy mismo!**

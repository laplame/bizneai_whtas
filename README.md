# 🤖 WhatsApp Bot - Panel de Control Integrado

Un bot de WhatsApp completo con panel de control moderno, editor de mensajes personalizables y gestión de sesiones integrada.

## 🚀 Características Principales

### **Bot de WhatsApp**
- ✅ **whatsapp-web.js optimizado** para máxima estabilidad
- ✅ **Autenticación local** con gestión de sesiones
- ✅ **QR automático** con regeneración desde el dashboard
- ✅ **Respuestas automáticas** personalizables
- ✅ **Monitoreo en tiempo real** del estado

### **Panel de Control**
- 🎨 **Frontend moderno** con React + Vite + Tailwind CSS
- 📱 **Dashboard completo** con estadísticas en tiempo real
- ✏️ **Editor de mensajes** para personalizar respuestas
- 🔧 **Gestión de sesiones** sin reiniciar el servidor
- 📊 **Estadísticas detalladas** del bot

## 🛠️ Instalación

### **1. Clonar el repositorio**
```bash
git clone <tu-repositorio>
cd base-wweb-json
```

### **2. Instalar dependencias**
```bash
# Dependencias del proyecto principal
npm install

# Dependencias del frontend
cd frontend
npm install
cd ..
```

### **3. Configurar variables de entorno**
```bash
# Crear archivo .env si es necesario
cp .env.example .env
```

## 🚀 Uso

### **Modo Desarrollador Separado**
```bash
# Terminal 1: Bot de WhatsApp
npm run dev:bot

# Terminal 2: Frontend React
npm run dev:frontend

# O ambos simultáneamente
npm run dev:both
```

### **Modo Integrado (Recomendado)**
```bash
# Construir frontend y ejecutar servidor integrado
npm run dev:integrated
```

### **Scripts Disponibles**

| Comando | Descripción |
|---------|-------------|
| `npm run dev:bot` | Solo bot de WhatsApp (puerto 3000) |
| `npm run dev:frontend` | Solo frontend React (puerto 5173) |
| `npm run dev:both` | Ambos servicios simultáneamente |
| `npm run dev:integrated` | Servidor integrado (puerto 5173) |
| `npm run build:frontend` | Construir frontend para producción |
| `npm start` | Servidor de producción |

## 📱 Funcionalidades del Dashboard

### **Dashboard Principal**
- 📊 Estadísticas en tiempo real
- 🔄 Estado del bot
- 📈 Contador de mensajes y conversaciones
- ⏱️ Tiempo de actividad

### **Editor de Mensajes**
- ✏️ Crear/editar respuestas automáticas
- 🏷️ Palabras clave múltiples
- ⏱️ Delays personalizables
- 📁 Exportar/importar configuraciones
- 🎯 Tipos de mensaje (texto, media, plantilla)

### **Estado del Bot**
- 📱 Código QR en tiempo real
- 🔌 Controles de conexión/desconexión
- 🧹 Limpieza de sesiones
- 🔄 Reinicio del bot
- 📊 Información del sistema

### **Configuración**
- ⚙️ Ajustes del bot
- 🔔 Notificaciones
- 📝 Niveles de log
- 💾 Respaldos automáticos

## 🔧 API Endpoints

### **Estado del Bot**
```http
GET /api/status          # Estado actual del bot
GET /api/stats           # Estadísticas del bot
```

### **Control del Bot**
```http
POST /api/generate-qr    # Regenerar código QR
POST /api/disconnect     # Desconectar bot
POST /api/clean-sessions # Limpiar sesiones
POST /api/restart-bot    # Reiniciar bot
```

## 🏗️ Arquitectura

### **Servidor Separado (Modo Desarrollador)**
```
┌─────────────────┐    ┌─────────────────┐
│   Bot Server    │    │  Frontend Dev   │
│  (Puerto 3000)  │    │  (Puerto 5173)  │
└─────────────────┘    └─────────────────┘
         │                       │
         └───────────┬───────────┘
                     │
              ┌─────────────┐
              │    API      │
              │  Proxy      │
              └─────────────┘
```

### **Servidor Integrado (Modo Producción)**
```
┌─────────────────────────────────┐
│      Servidor Integrado        │
│        (Puerto 5173)           │
│                                 │
│  ┌─────────────┐ ┌───────────┐ │
│  │   Bot API   │ │ Frontend  │ │
│  │             │ │  Build    │ │
│  └─────────────┘ └───────────┘ │
└─────────────────────────────────┘
```

## 🔒 Gestión de Sesiones

### **Limpieza Automática**
- 🧹 **Desde el dashboard** sin reiniciar servidor
- 🔄 **Reinicio completo** del bot
- 📱 **Regeneración de QR** automática
- 💾 **Persistencia de configuraciones**

### **Comandos de Limpieza**
```bash
# Limpiar sesiones manualmente
npm run dev:bot -- --clean-sessions

# Desde el dashboard
# Usar botón "🧹 Limpiar Sesiones"
```

## 🎯 Casos de Uso

### **Desarrollo**
```bash
# Desarrollo rápido con hot reload
npm run dev:both
```

### **Testing**
```bash
# Probar funcionalidades del bot
npm run dev:bot
```

### **Producción**
```bash
# Construir y ejecutar servidor integrado
npm run build:frontend
npm run start:integrated
```

## 🐛 Troubleshooting

### **Problemas Comunes**

1. **Error de dependencias**
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

2. **Error de sesiones**
   ```bash
   # Usar botón "🧹 Limpiar Sesiones" desde el dashboard
   # O ejecutar con --clean-sessions
   npm run dev:bot -- --clean-sessions
   ```

3. **Puerto ocupado**
   ```bash
   # Cambiar puerto en server.js o vite.config.js
   ```

### **Logs del Sistema**
- 📝 **Consola del servidor** para errores del bot
- 🔍 **DevTools del navegador** para errores del frontend
- 📊 **Dashboard** para estado en tiempo real

## 🤝 Contribución

1. 🍴 Fork el proyecto
2. 🌿 Crear rama feature (`git checkout -b feature/AmazingFeature`)
3. 💾 Commit cambios (`git commit -m 'Add AmazingFeature'`)
4. 📤 Push a la rama (`git push origin feature/AmazingFeature`)
5. 🔀 Abrir Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia ISC. Ver `LICENSE` para más detalles.

## 🙏 Agradecimientos

- **whatsapp-web.js** - Cliente de WhatsApp Web
- **React + Vite** - Framework y bundler
- **Tailwind CSS** - Framework de CSS
- **Express.js** - Servidor web

---

**¡Disfruta tu bot de WhatsApp personalizado! 🚀**

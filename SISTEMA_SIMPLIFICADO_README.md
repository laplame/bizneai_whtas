# Sistema Simplificado - Bot WhatsApp

## 🎯 Configuración Actual

El sistema ahora tiene **una sola entrada principal** en el servidor Node.js, simplificando la arquitectura:

### 🌐 **Servidor Principal (Puerto 3000)**
- **URL**: `http://localhost:3000/`
- **Función**: Panel de administración completo (React)
- **Contenido**: Dashboard, editor de mensajes, historial, chats activos, respuestas automáticas

### ⚡ **Servidor de Desarrollo (Puerto 5173)**
- **URL**: `http://localhost:5173/`
- **Función**: Desarrollo y testing de la aplicación React
- **Contenido**: Mismo que el servidor principal, pero con hot-reload

## 🚀 Cómo Funciona

### 1. **Servidor Node.js (Puerto 3000)**
```bash
npm start
# o
npm run dev
```

- Sirve la aplicación React compilada desde `/public`
- Maneja todas las APIs del bot de WhatsApp
- Gestiona conexiones a MongoDB
- Procesa transcripciones de audio con Whisper

### 2. **Servidor Vite (Puerto 5173)**
```bash
npm run dev:frontend
```

- Servidor de desarrollo para React
- Hot-reload automático
- Ideal para desarrollo y testing

## 🔧 Comandos Útiles

### **Construir y Copiar Frontend**
```bash
# Construir solo
npm run build:frontend

# Construir y copiar automáticamente
npm run build:frontend:copy
```

### **Ejecutar Todo**
```bash
# Servidor principal + Whisper
npm run start:all

# Desarrollo completo
npm run dev:all
```

## 📁 Estructura de Archivos

```
bizneai_whtas/
├── server.js                 # Servidor principal (puerto 3000)
├── public/                   # Aplicación React compilada
│   ├── index.html           # HTML principal
│   └── assets/              # CSS y JS compilados
├── frontend/                 # Código fuente React
│   ├── src/                 # Componentes y páginas
│   ├── dist/                # Build de producción
│   └── package.json         # Dependencias React
└── build-frontend.js         # Script de build automático
```

## 🔄 Flujo de Trabajo

### **Para Desarrollo:**
1. `npm run dev:frontend` - Inicia Vite en puerto 5173
2. Edita archivos en `/frontend/src/`
3. Los cambios se reflejan automáticamente

### **Para Producción:**
1. `npm run build:frontend:copy` - Construye y copia
2. `npm start` - Inicia servidor en puerto 3000
3. La aplicación está disponible en `http://localhost:3000`

## ✨ Ventajas del Sistema Simplificado

- **Una sola entrada**: No más confusión entre `/` y `/admin`
- **Mantenimiento fácil**: Solo un servidor principal que mantener
- **Desarrollo independiente**: Vite funciona por separado para desarrollo
- **Build automático**: Script que construye y copia automáticamente
- **Arquitectura clara**: Separación clara entre backend y frontend

## 🚨 Notas Importantes

- **Siempre ejecuta `npm run build:frontend:copy`** después de cambios en el frontend
- **El servidor principal sirve archivos estáticos** desde `/public`
- **Vite es solo para desarrollo**, no para producción
- **Mantén sincronizados** los directorios `/frontend/dist` y `/public`

## 🔍 Solución de Problemas

### **La aplicación no se actualiza:**
```bash
npm run build:frontend:copy
```

### **Error de dependencias:**
```bash
npm run install:frontend
npm run build:frontend:copy
```

### **Puerto ocupado:**
```bash
# Verificar procesos
lsof -i :3000
lsof -i :5173

# Matar procesos si es necesario
kill -9 <PID>
```

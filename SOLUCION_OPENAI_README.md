# 🔑 Solución al Error de Autenticación de OpenAI

## **❌ Problema Detectado**

El error que estás viendo indica que la API key de OpenAI no se está leyendo correctamente:

```
❌ Error transcribiendo audio: AuthenticationError: 401 Incorrect API key provided: your-api*****here
```

## **🔍 Causas del Problema**

### **1. API Key No Configurada**
- El archivo `.env` no existe
- La variable `OPENAI_API_KEY` no está definida
- La API key tiene un valor placeholder

### **2. API Key Inválida**
- La API key ha expirado
- La API key fue revocada
- La API key no tiene el formato correcto

### **3. Problemas de Configuración**
- El archivo `.env` no se está cargando
- Conflictos con otras configuraciones
- Problemas de permisos de archivos

## **🚀 Soluciones Disponibles**

### **Opción 1: Diagnóstico Automático (Recomendado)**
```bash
node diagnose-openai-config.js
```

### **Opción 2: Corrección Automática**
```bash
node fix-openai-config.js
```

### **Opción 3: Prueba de Conexión**
```bash
node test-openai-connection.js
```

## **🔧 Solución Paso a Paso**

### **Paso 1: Ejecutar Diagnóstico**
```bash
node diagnose-openai-config.js
```

Este script te mostrará:
- ✅ Estado de archivos de configuración
- ✅ Variables de entorno
- ✅ Dependencias instaladas
- ✅ Configuración de OpenAI
- ✅ Permisos de archivos
- 📋 Problemas encontrados
- 💡 Recomendaciones

### **Paso 2: Corregir Configuración**
```bash
node fix-openai-config.js
```

Este script:
- 🔍 Verifica tu configuración actual
- 📁 Crea backup del archivo `.env`
- 🔑 Te solicita tu API key real
- ✅ Valida el formato de la API key
- 📝 Actualiza el archivo `.env`
- 🔒 Mantiene tu API key segura

### **Paso 3: Probar Conexión**
```bash
node test-openai-connection.js
```

Este script:
- 🔑 Verifica que la API key esté configurada
- 🌐 Prueba la conexión con OpenAI
- 📊 Muestra información detallada
- ❌ Analiza errores específicos
- 💡 Proporciona soluciones

## **📁 Estructura del Archivo .env**

### **Configuración Mínima Requerida**
```bash
# Configuración de OpenAI
OPENAI_API_KEY=sk-tu-api-key-real-aqui
OPENAI_MODEL=gpt-4
```

### **Configuración Completa Recomendada**
```bash
# Configuración de OpenAI
OPENAI_API_KEY=sk-tu-api-key-real-aqui
OPENAI_ORGANIZATION=tu-organization-id-aqui
OPENAI_MODEL=gpt-4
OPENAI_MAX_TOKENS=150
OPENAI_TEMPERATURE=0.7
OPENAI_TIMEOUT=30000

# Configuración del servidor
PORT=3000
NODE_ENV=development

# Configuración de WhatsApp
WHATSAPP_SESSION_PATH=./sessions
WHATSAPP_QR_TIMEOUT=60000

# Configuración de Whisper
WHISPER_MODEL=base
WHISPER_LOCAL_URL=http://localhost:9000
```

## **🔑 Cómo Obtener tu API Key de OpenAI**

### **1. Acceder a la Plataforma**
- Ve a: https://platform.openai.com/api-keys
- Inicia sesión en tu cuenta

### **2. Crear Nueva API Key**
- Haz clic en "Create new secret key"
- Dale un nombre descriptivo (ej: "WhatsApp Bot")
- Selecciona los permisos necesarios

### **3. Copiar y Guardar**
- Copia la API key generada
- **IMPORTANTE**: La API key empieza con `sk-`
- Guárdala en un lugar seguro
- **NUNCA** la compartas ni la subas a GitHub

## **⚠️ Errores Comunes y Soluciones**

### **Error: "Incorrect API key provided"**
**Causa**: API key inválida o mal configurada
**Solución**: 
1. Verifica que la API key sea correcta
2. Confirma que empiece con `sk-`
3. Revisa que no tenga espacios extra

### **Error: "Insufficient quota"**
**Causa**: No tienes créditos en tu cuenta
**Solución**:
1. Ve a: https://platform.openai.com/account/billing
2. Agrega créditos a tu cuenta
3. Verifica el límite de uso

### **Error: "Rate limit exceeded"**
**Causa**: Has excedido el límite de llamadas
**Solución**:
1. Espera un momento antes de intentar nuevamente
2. Verifica tu plan de uso
3. Considera actualizar tu plan

### **Error: "ENOTFOUND" o "ECONNREFUSED"**
**Causa**: Problemas de conectividad
**Solución**:
1. Verifica tu conexión a internet
2. Revisa firewall o proxy
3. Intenta desde otra red

## **🔄 Pasos Después de la Corrección**

### **1. Reiniciar el Servidor**
```bash
# Detener servidor (Ctrl+C)
# Luego iniciar nuevamente
node server.js
```

### **2. Verificar Funcionamiento**
```bash
# Probar conexión
node test-openai-connection.js

# Debería mostrar: "Conexión exitosa con OpenAI!"
```

### **3. Probar el Bot**
- Envía un mensaje de voz al bot
- Verifica que se transcriba correctamente
- Confirma que reciba respuesta de OpenAI

## **🔒 Seguridad de la API Key**

### **✅ Lo que SÍ debes hacer**
- Guardar la API key en el archivo `.env`
- Usar la API key solo en tu servidor local
- Hacer backup del archivo `.env`
- Rotar la API key periódicamente

### **❌ Lo que NO debes hacer**
- Subir la API key a GitHub
- Compartir la API key con otros
- Hardcodear la API key en el código
- Usar la API key en el frontend

### **📁 Archivos Seguros**
```
✅ .env                    # Contiene tu API key (NO subir a GitHub)
✅ .env.backup.*          # Backup de configuración
❌ .env.example           # Archivo de ejemplo (SÍ subir a GitHub)
❌ config/openai.js       # Configuración (NO debe contener API key real)
```

## **🧪 Comandos de Prueba**

### **Verificar Variables de Entorno**
```bash
node -e "require('dotenv').config(); console.log('API Key:', process.env.OPENAI_API_KEY ? 'Configurada' : 'NO configurada')"
```

### **Verificar Archivo .env**
```bash
# En Windows
type .env

# En Linux/Mac
cat .env
```

### **Verificar Dependencias**
```bash
npm list openai
npm list dotenv
```

## **📞 Soporte Adicional**

### **Si el problema persiste**
1. Ejecuta el diagnóstico completo
2. Revisa los logs del servidor
3. Verifica la conectividad de red
4. Confirma que tu cuenta de OpenAI esté activa

### **Recursos Útiles**
- [Documentación de OpenAI](https://platform.openai.com/docs)
- [API Keys de OpenAI](https://platform.openai.com/api-keys)
- [Facturación de OpenAI](https://platform.openai.com/account/billing)
- [Estado de la API](https://status.openai.com/)

## **🎯 Resumen de Solución**

1. **🔍 Diagnóstico**: `node diagnose-openai-config.js`
2. **🔧 Corrección**: `node fix-openai-config.js`
3. **🧪 Prueba**: `node test-openai-connection.js`
4. **🔄 Reinicio**: Reinicia el servidor
5. **✅ Verificación**: Prueba el bot de WhatsApp

---

## **🚀 ¡Tu Bot de WhatsApp Estará Funcionando en Minutos!**

Con estos scripts de diagnóstico y corrección, podrás resolver el problema de autenticación de OpenAI de forma rápida y segura. Tu bot podrá transcribir mensajes de voz y responder usando la inteligencia artificial de OpenAI.

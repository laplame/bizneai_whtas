# 🚀 Sistema de Enrutamiento Inteligente - WhatsApp Bot

## 📋 Descripción General

El **Sistema de Enrutamiento Inteligente** es el núcleo del bot de WhatsApp que determina automáticamente cómo procesar cada mensaje entrante. Utiliza análisis de IA para categorizar mensajes y enrutarlos al sistema apropiado.

## 🎯 **Lógica de Enrutamiento**

### **Flujo de Decisión**
```
Mensaje Entrante → Análisis de IA → Categorización → Enrutamiento → Respuesta
```

### **Criterios de Categorización**

#### **🏪 Mensajes de Negocio Específico (MCP Server)**
- **Palabras clave**: comprar, precio, stock, pedido, entrega, devolución
- **Intenciones**: purchase, price_inquiry, stock_check, order_status
- **Acciones**: Crear pedidos, consultar precios, verificar stock
- **Sistema**: Servidor MCP + API del Shop

#### **💬 Mensajes Conversacionales (ChatGPT)**
- **Palabras clave**: hola, saludos, gracias, información general
- **Intenciones**: greeting, general_inquiry, support, complaint
- **Acciones**: Respuestas conversacionales, soporte general
- **Sistema**: ChatGPT + Análisis semántico

## 🔧 **Implementación Técnica**

### **1. Función Principal de Enrutamiento**
```javascript
async function routeMessageByType(analysis, messageContent, userPhone) {
    const messageCategory = categorizeMessage(analysis, messageContent);
    
    if (messageCategory === 'business_specific') {
        return await handleBusinessSpecificMessage(analysis, messageContent, userPhone);
    } else {
        return {
            type: 'chatgpt',
            response: generateConversationalResponse(analysis),
            shouldUseMCP: false
        };
    }
}
```

### **2. Categorización Inteligente**
```javascript
function categorizeMessage(analysis, messageContent) {
    const businessKeywords = [
        'comprar', 'compra', 'producto', 'precio', 'costo', 'factura',
        'pedido', 'orden', 'entrega', 'envío', 'stock', 'disponible'
    ];
    
    const conversationalKeywords = [
        'hola', 'saludos', 'gracias', 'información', 'ayuda', 'general'
    ];
    
    // Priorizar mensajes de negocio específico
    if (hasBusinessKeywords) {
        return 'business_specific';
    } else if (hasConversationalKeywords) {
        return 'conversational';
    } else {
        return 'conversational'; // Por defecto
    }
}
```

### **3. Manejo de Mensajes de Negocio**
```javascript
async function handleBusinessSpecificMessage(analysis, messageContent, userPhone) {
    const businessAction = determineBusinessAction(analysis, messageContent);
    
    const mcpRequest = {
        action: businessAction.type,
        userPhone: userPhone,
        messageContent: messageContent,
        analysis: analysis,
        timestamp: new Date().toISOString()
    };
    
    const mcpResponse = await sendToMCPServer(mcpRequest);
    
    if (mcpResponse.success) {
        return {
            type: 'mcp',
            response: mcpResponse.response,
            mcpData: mcpResponse.data,
            shouldUseMCP: true,
            businessAction: businessAction
        };
    } else {
        // Fallback a ChatGPT
        return {
            type: 'chatgpt_fallback',
            response: generateBusinessFallbackResponse(analysis, businessAction),
            shouldUseMCP: false
        };
    }
}
```

## 📊 **Tipos de Acciones de Negocio**

### **🛒 Compras (Purchase)**
- **Prioridad**: Alta
- **Requiere confirmación**: Sí
- **Acción MCP**: Iniciar proceso de compra
- **Respuesta**: "Perfecto, te ayudo con tu compra. ¿Qué producto te gustaría comprar?"

### **💰 Consultas de Precio (Price Inquiry)**
- **Prioridad**: Media
- **Requiere confirmación**: No
- **Acción MCP**: Consultar base de datos de precios
- **Respuesta**: "Te ayudo con información de precios. ¿Qué producto te interesa?"

### **📦 Verificación de Stock (Stock Check)**
- **Prioridad**: Media
- **Requiere confirmación**: No
- **Acción MCP**: Consultar inventario
- **Respuesta**: "Verifico la disponibilidad. ¿Cuál es el nombre del producto?"

### **📋 Estado de Pedidos (Order Status)**
- **Prioridad**: Alta
- **Requiere confirmación**: No
- **Acción MCP**: Consultar base de datos de pedidos
- **Respuesta**: "Te ayudo con el estado de tu pedido. ¿Tienes el número de orden?"

### **🚚 Información de Entrega (Delivery Info)**
- **Prioridad**: Media
- **Requiere confirmación**: No
- **Acción MCP**: Consultar información de envíos
- **Respuesta**: "Te proporciono información sobre entregas. ¿Es para un pedido existente?"

### **🔄 Devoluciones y Cambios (Return/Exchange)**
- **Prioridad**: Alta
- **Requiere confirmación**: Sí
- **Acción MCP**: Iniciar proceso de devolución
- **Respuesta**: "Te ayudo con devoluciones. ¿Qué producto quieres devolver?"

## 🤖 **Respuestas del Sistema**

### **Mensajes de Negocio (MCP)**
```
🏪 **Respuesta del Sistema de Negocio:**

📝 **Tu mensaje:** Quiero comprar el producto X

🧠 **Intención detectada:** compra_producto
🎯 **Acción:** purchase
⚡ **Prioridad:** high

💡 **Respuesta del Sistema:** Perfecto, te ayudo con tu compra. ¿Qué producto te gustaría comprar?
```

### **Mensajes Conversacionales (ChatGPT)**
```
🤖 **Análisis de IA:**

📝 **Tu mensaje:** Hola, ¿cómo estás?

🧠 **Intención detectada:** saludo
😊 **Sentimiento:** positivo
⚡ **Urgencia:** baja
🎯 **Temas:** saludo, bienestar

💡 **Respuesta inteligente:** ¡Hola! Estoy muy bien, gracias por preguntar. ¿En qué puedo ayudarte hoy?
```

## 🔄 **Flujo de Procesamiento**

### **1. Recepción del Mensaje**
```
Usuario envía: "Quiero comprar el producto Y"
↓
Bot recibe mensaje
↓
Análisis automático con ChatGPT
```

### **2. Análisis y Categorización**
```
ChatGPT analiza: "compra_producto"
↓
Sistema categoriza: "business_specific"
↓
Determina acción: "purchase"
```

### **3. Enrutamiento al MCP**
```
Enviar a MCP Server:
{
    action: "purchase",
    userPhone: "+1234567890",
    messageContent: "Quiero comprar el producto Y",
    analysis: {...},
    timestamp: "2025-01-18T10:30:00.000Z"
}
```

### **4. Respuesta del MCP**
```
MCP Server responde:
{
    success: true,
    response: "Perfecto, te ayudo con tu compra...",
    data: {
        action: "purchase",
        status: "initiated",
        requiresProductSelection: true
    }
}
```

### **5. Respuesta Final al Usuario**
```
Bot envía respuesta inteligente con:
- Análisis de IA
- Respuesta del sistema MCP
- Información de la acción
- Próximos pasos
```

## 🛡️ **Sistema de Fallback**

### **MCP Fallback a ChatGPT**
Si el servidor MCP falla o no responde:
1. **Log del error** en consola
2. **Respuesta de fallback** usando ChatGPT
3. **Notificación** al usuario sobre el problema
4. **Continuidad del servicio** sin interrupciones

### **ChatGPT Fallback**
Si el análisis de IA falla:
1. **Respuesta estándar** del bot
2. **Log del error** para debugging
3. **Funcionalidad básica** mantenida
4. **Reintento automático** en el siguiente mensaje

## 📈 **Monitoreo y Métricas**

### **Logs del Sistema**
```bash
# Mensajes de negocio
🏪 Mensaje de negocio específico detectado, consultando MCP server...
🏪 Acción de negocio detectada: purchase
📡 Enviando solicitud al servidor MCP: purchase
✅ Respuesta del MCP server: {...}

# Mensajes conversacionales
💬 Mensaje conversacional detectado, usando respuesta de ChatGPT...
✅ Mensaje analizado con IA: saludo

# Errores y fallbacks
⚠️ MCP falló, usando ChatGPT como respaldo
❌ Error comunicándose con MCP server: timeout
```

### **Métricas Disponibles**
- **Tasa de enrutamiento**: % de mensajes enrutados correctamente
- **Tiempo de respuesta MCP**: Latencia del servidor MCP
- **Tasa de fallback**: % de veces que se usa ChatGPT como respaldo
- **Acciones más comunes**: Distribución de tipos de acciones de negocio

## 🔧 **Configuración y Personalización**

### **Palabras Clave Personalizables**
```javascript
const businessKeywords = [
    // Agregar palabras específicas de tu negocio
    'tu_palabra_clave_1',
    'tu_palabra_clave_2'
];

const conversationalKeywords = [
    // Agregar palabras conversacionales específicas
    'tu_saludo_especifico',
    'tu_agradecimiento_especifico'
];
```

### **Acciones de Negocio Personalizables**
```javascript
function determineBusinessAction(analysis, messageContent) {
    // Agregar lógica específica de tu negocio
    if (content.includes('tu_accion_especifica')) {
        return {
            type: 'tu_accion_personalizada',
            priority: 'high',
            requiresConfirmation: true
        };
    }
    // ... resto de la lógica
}
```

### **Respuestas Personalizables**
```javascript
const mcpResponses = {
    'tu_accion_personalizada': {
        success: true,
        response: 'Tu respuesta personalizada aquí',
        data: {
            action: 'tu_accion_personalizada',
            status: 'processing'
        }
    }
};
```

## 🚀 **Próximas Mejoras**

### **Funcionalidades Planificadas**
- **Machine Learning**: Mejora automática de categorización
- **A/B Testing**: Pruebas de diferentes respuestas
- **Analytics Avanzados**: Métricas de satisfacción del usuario
- **Integración Multi-idioma**: Soporte para múltiples idiomas
- **Personalización por Usuario**: Respuestas adaptadas al historial

### **Integraciones Futuras**
- **CRM Systems**: Integración con sistemas de gestión de clientes
- **ERP Systems**: Conexión con sistemas de planificación empresarial
- **Payment Gateways**: Procesamiento de pagos directo
- **Inventory Systems**: Sincronización en tiempo real de inventario
- **Shipping APIs**: Integración con servicios de envío

## 📞 **Soporte y Mantenimiento**

### **Debugging del Sistema**
```bash
# Ver logs en tiempo real
tail -f server.log | grep "MCP\|enrutamiento\|negocio"

# Verificar estado del MCP server
curl http://localhost:3001/status

# Probar enrutamiento manual
curl -X POST http://localhost:3000/api/analyze/message \
  -F "file=@test_message.txt" \
  -F "type=text"
```

### **Monitoreo de Salud**
- **Estado del servidor MCP**: Verificar conectividad
- **Latencia de respuestas**: Monitorear tiempos de respuesta
- **Tasa de éxito**: Porcentaje de mensajes procesados correctamente
- **Uso de recursos**: CPU, memoria, API calls

---

**🎯 ¡El Sistema de Enrutamiento Inteligente está completamente implementado!**

Ahora tu bot de WhatsApp:
- ✅ **Analiza automáticamente** cada mensaje entrante
- ✅ **Enruta inteligentemente** entre ChatGPT y MCP server
- ✅ **Procesa mensajes de negocio** con el sistema MCP
- ✅ **Mantiene conversaciones** con ChatGPT para temas generales
- ✅ **Proporciona fallbacks** robustos en caso de errores
- ✅ **Genera embeddings** para análisis posterior
- ✅ **Integra completamente** con tu sistema existente

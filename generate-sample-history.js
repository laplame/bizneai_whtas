#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🎯 Generando historial de ejemplo para MCP...');
console.log('');

// Función para generar ID único
function generateId() {
    return `mcp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Función para generar fecha aleatoria en los últimos 30 días
function randomDate() {
    const now = new Date();
    const daysAgo = Math.floor(Math.random() * 30);
    const hoursAgo = Math.floor(Math.random() * 24);
    const minutesAgo = Math.floor(Math.random() * 60);
    
    const date = new Date(now);
    date.setDate(date.getDate() - daysAgo);
    date.setHours(date.getHours() - hoursAgo);
    date.setMinutes(date.getMinutes() - minutesAgo);
    
    return date.toISOString();
}

// Función para generar tiempo de procesamiento realista
function randomProcessingTime() {
    const baseTime = Math.random() * 2000; // 0-2 segundos base
    const variance = Math.random() * 1000; // 0-1 segundo de variación
    return Math.round(baseTime + variance);
}

// Función para generar nombre de usuario realista
function randomUserName() {
    const names = [
        'María González', 'Carlos Rodríguez', 'Ana Martínez', 'Luis López',
        'Carmen Pérez', 'Javier García', 'Isabel Sánchez', 'Miguel Torres',
        'Elena Ruiz', 'Roberto Jiménez', 'Sofia Herrera', 'Diego Castro',
        'Valentina Morales', 'Sebastián Silva', 'Camila Vargas', 'Andrés Rojas',
        'Natalia Mendoza', 'Felipe Herrera', 'Daniela Castro', 'Alejandro Paredes'
    ];
    return names[Math.floor(Math.random() * names.length)];
}

// Función para generar número de teléfono realista
function randomPhone() {
    const prefixes = ['+52', '+1', '+57', '+54', '+56'];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const number = Math.floor(Math.random() * 900000000) + 100000000;
    return `${prefix}${number}`;
}

// Función para generar contenido de mensaje realista
function randomMessage(type) {
    const messages = {
        voice: [
            'Hola, quiero consultar sobre productos',
            'Necesito ayuda con mi pedido',
            '¿Cuál es el precio del producto X?',
            'Quiero hacer una compra',
            'Tengo un problema con mi cuenta',
            '¿Pueden ayudarme con el envío?',
            'Busco información sobre garantías',
            'Quiero cancelar mi suscripción'
        ],
        text: [
            'Hola, ¿tienen el producto en stock?',
            '¿Cuál es el tiempo de entrega?',
            'Necesito factura de mi compra',
            '¿Pueden cambiar mi dirección de envío?',
            'Quiero reportar un problema',
            '¿Tienen descuentos disponibles?',
            'Busco productos similares',
            '¿Cómo funciona la garantía?'
        ],
        image: [
            'Foto del producto que quiero',
            'Imagen del problema que tengo',
            'Captura de pantalla del error',
            'Foto de la factura',
            'Imagen del producto defectuoso'
        ]
    };
    
    const typeMessages = messages[type] || messages.text;
    return typeMessages[Math.floor(Math.random() * typeMessages.length)];
}

// Función para generar respuesta del sistema
function randomSystemResponse(action, success) {
    if (!success) {
        const errorResponses = {
            'search': 'Lo sentimos, no pudimos procesar tu búsqueda. Intenta de nuevo.',
            'purchase': 'No se pudo procesar tu compra. Verifica tu información.',
            'inquiry': 'No pudimos obtener la información solicitada.',
            'support': 'No pudimos procesar tu solicitud de soporte.'
        };
        return errorResponses[action] || 'Ocurrió un error inesperado.';
    }
    
    const successResponses = {
        'search': 'Aquí tienes los resultados de tu búsqueda...',
        'purchase': 'Tu compra ha sido procesada exitosamente.',
        'inquiry': 'Aquí tienes la información que solicitaste.',
        'support': 'Tu solicitud de soporte ha sido registrada.'
    };
    return successResponses[action] || 'Operación completada exitosamente.';
}

// Función para generar tags relevantes
function generateTags(type, action, success) {
    const tags = [];
    
    // Tags por tipo
    if (type === 'voice') tags.push('voice', 'audio');
    if (type === 'text') tags.push('text', 'chat');
    if (type === 'image') tags.push('image', 'media');
    
    // Tags por acción
    tags.push(action);
    
    // Tags por resultado
    if (success) {
        tags.push('success', 'completed');
    } else {
        tags.push('error', 'failed');
    }
    
    // Tags adicionales aleatorios
    const additionalTags = ['urgent', 'priority', 'customer', 'support', 'sales'];
    if (Math.random() > 0.7) {
        tags.push(additionalTags[Math.floor(Math.random() * additionalTags.length)]);
    }
    
    return tags;
}

// Generar historial de ejemplo
function generateSampleHistory() {
    const history = [];
    const totalInteractions = 150; // Generar 150 interacciones de ejemplo
    
    for (let i = 0; i < totalInteractions; i++) {
        const interactionType = ['voice', 'text', 'image'][Math.floor(Math.random() * 3)];
        const shopAction = ['search', 'purchase', 'inquiry', 'support'][Math.floor(Math.random() * 4)];
        const aiProvider = ['openai', 'gemini', 'local'][Math.floor(Math.random() * 3)];
        const success = Math.random() > 0.15; // 85% de éxito
        const mcpStatus = success ? 'success' : ['error', 'timeout'][Math.floor(Math.random() * 2)];
        
        const interaction = {
            id: generateId(),
            timestamp: randomDate(),
            userId: `user_${Math.floor(Math.random() * 1000)}`,
            userPhone: randomPhone(),
            userName: randomUserName(),
            interactionType: interactionType,
            inputContent: randomMessage(interactionType),
            inputFormat: interactionType === 'voice' ? 'audio' : interactionType,
            mcpRequest: {
                action: shopAction,
                timestamp: new Date().toISOString(),
                userId: `user_${Math.floor(Math.random() * 1000)}`
            },
            mcpResponse: {
                success: success,
                action: shopAction,
                timestamp: new Date().toISOString()
            },
            mcpStatus: mcpStatus,
            mcpError: success ? null : 'Error en el procesamiento de la solicitud',
            processingTime: randomProcessingTime(),
            aiProvider: aiProvider,
            transcriptionResult: interactionType === 'voice' ? randomMessage('text') : null,
            contextUnderstanding: `Usuario solicita ${shopAction} a través de ${interactionType}`,
            shopAction: shopAction,
            shopResponse: randomSystemResponse(shopAction, success),
            outputFormat: 'text',
            outputContent: randomSystemResponse(shopAction, success),
            sessionId: `session_${Math.floor(Math.random() * 100)}`,
            metadata: {
                userAgent: 'WhatsApp Web',
                platform: 'web',
                version: '2.2402.5'
            },
            tags: generateTags(interactionType, shopAction, success),
            priority: Math.random() > 0.8 ? 'high' : 'normal',
            status: 'active'
        };
        
        history.push(interaction);
    }
    
    // Ordenar por timestamp (más reciente primero)
    history.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    return history;
}

// Generar y guardar el historial
try {
    const sampleHistory = generateSampleHistory();
    const historyFile = path.join(__dirname, 'data', 'mcp-history.json');
    
    // Crear directorio si no existe
    const dataDir = path.dirname(historyFile);
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }
    
    // Guardar archivo
    fs.writeFileSync(historyFile, JSON.stringify(sampleHistory, null, 2), 'utf8');
    
    console.log('✅ Historial de ejemplo generado exitosamente!');
    console.log('');
    console.log('📊 Estadísticas del historial generado:');
    console.log(`   📝 Total de interacciones: ${sampleHistory.length}`);
    
    // Contar por tipo
    const byType = {};
    const byStatus = {};
    const byAction = {};
    const byProvider = {};
    
    sampleHistory.forEach(item => {
        byType[item.interactionType] = (byType[item.interactionType] || 0) + 1;
        byStatus[item.mcpStatus] = (byStatus[item.mcpStatus] || 0) + 1;
        byAction[item.shopAction] = (byAction[item.shopAction] || 0) + 1;
        byProvider[item.aiProvider] = (byProvider[item.aiProvider] || 0) + 1;
    });
    
    console.log('');
    console.log('🎯 Distribución por tipo:');
    Object.entries(byType).forEach(([type, count]) => {
        console.log(`   ${type}: ${count} (${((count/sampleHistory.length)*100).toFixed(1)}%)`);
    });
    
    console.log('');
    console.log('📈 Distribución por estado:');
    Object.entries(byStatus).forEach(([status, count]) => {
        console.log(`   ${status}: ${count} (${((count/sampleHistory.length)*100).toFixed(1)}%)`);
    });
    
    console.log('');
    console.log('🛒 Distribución por acción:');
    Object.entries(byAction).forEach(([action, count]) => {
        console.log(`   ${action}: ${count} (${((count/sampleHistory.length)*100).toFixed(1)}%)`);
    });
    
    console.log('');
    console.log('🤖 Distribución por proveedor AI:');
    Object.entries(byProvider).forEach(([provider, count]) => {
        console.log(`   ${provider}: ${count} (${((count/sampleHistory.length)*100).toFixed(1)}%)`);
    });
    
    console.log('');
    console.log('💾 Archivo guardado en: data/mcp-history.json');
    console.log('');
    console.log('🚀 Ahora puedes:');
    console.log('   1. Ejecutar el servidor: node server.js');
    console.log('   2. Ver el historial en: http://localhost:3000/admin');
    console.log('   3. Explorar las estadísticas en el panel');
    console.log('');
    console.log('🎉 ¡Historial de ejemplo listo para usar!');
    
} catch (error) {
    console.error('❌ Error generando historial de ejemplo:', error.message);
    process.exit(1);
}

#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🤖 Probando integración con OpenAI...');
console.log('');

// Función para generar ID único
function generateId() {
    return `mcp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Función para generar fecha aleatoria en los últimos 7 días
function randomDate() {
    const now = new Date();
    const daysAgo = Math.floor(Math.random() * 7);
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
    const baseTime = Math.random() * 1500; // 0-1.5 segundos base
    const variance = Math.random() * 500; // 0-0.5 segundo de variación
    return Math.round(baseTime + variance);
}

// Función para generar nombre de usuario realista
function randomUserName() {
    const names = [
        'María González', 'Carlos Rodríguez', 'Ana Martínez', 'Luis López',
        'Carmen Pérez', 'Javier García', 'Isabel Sánchez', 'Miguel Torres',
        'Elena Ruiz', 'Roberto Jiménez', 'Sofia Herrera', 'Diego Castro',
        'Valentina Morales', 'Sebastián Silva', 'Camila Vargas', 'Andrés Rojas'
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

// Función para generar mensaje realista según el tipo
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
            'Quiero cancelar mi suscripción',
            '¿Tienen descuentos disponibles?',
            'Necesito factura de mi compra'
        ],
        text: [
            'Hola, ¿tienen el producto en stock?',
            '¿Cuál es el tiempo de entrega?',
            'Necesito factura de mi compra',
            '¿Pueden cambiar mi dirección de envío?',
            'Quiero reportar un problema',
            '¿Tienen descuentos disponibles?',
            'Busco productos similares',
            '¿Cómo funciona la garantía?',
            '¿Pueden ayudarme con el envío?',
            'Quiero cancelar mi suscripción'
        ],
        image: [
            'Foto del producto que quiero',
            'Imagen del problema que tengo',
            'Captura de pantalla del error',
            'Foto de la factura',
            'Imagen del producto defectuoso',
            'Foto del producto que me interesa',
            'Captura del chat de soporte',
            'Imagen del cupón de descuento'
        ]
    };
    
    const typeMessages = messages[type] || messages.text;
    return typeMessages[Math.floor(Math.random() * typeMessages.length)];
}

// Función para generar respuesta del sistema usando OpenAI
function generateOpenAIResponse(message, type) {
    // Simular respuestas de OpenAI basadas en el tipo de mensaje
    const responses = {
        voice: {
            'Hola, quiero consultar sobre productos': '¡Hola! Con gusto te ayudo con información sobre nuestros productos. ¿Qué tipo de producto te interesa?',
            'Necesito ayuda con mi pedido': 'Por supuesto, estoy aquí para ayudarte con tu pedido. ¿Podrías proporcionarme el número de orden?',
            '¿Cuál es el precio del producto X?': 'El producto X tiene un precio de $150 USD. ¿Te gustaría que te muestre más detalles?',
            'Quiero hacer una compra': '¡Excelente! Te ayudo con tu compra. ¿Ya tienes seleccionados los productos?',
            'Tengo un problema con mi cuenta': 'Lamento escuchar que tienes un problema. Te ayudo a resolverlo. ¿Podrías describir el problema?'
        },
        text: {
            'Hola, ¿tienen el producto en stock?': '¡Hola! Déjame verificar el stock del producto. ¿Podrías confirmar el nombre exacto del producto?',
            '¿Cuál es el tiempo de entrega?': 'Nuestro tiempo de entrega estándar es de 3-5 días hábiles. ¿Te gustaría información sobre envío express?',
            'Necesito factura de mi compra': 'Por supuesto, puedo ayudarte con tu factura. ¿Podrías proporcionarme el número de orden?',
            '¿Pueden cambiar mi dirección de envío?': 'Sí, podemos cambiar tu dirección de envío. ¿Podrías confirmar la nueva dirección?',
            'Quiero reportar un problema': 'Lamento escuchar que tienes un problema. Te ayudo a reportarlo. ¿Podrías describir el problema en detalle?'
        },
        image: {
            'Foto del producto que quiero': 'Perfecto, veo la imagen del producto. Déjame buscar información detallada para ti.',
            'Imagen del problema que tengo': 'Entiendo el problema que muestras en la imagen. Te ayudo a resolverlo paso a paso.',
            'Captura de pantalla del error': 'Veo el error en la captura. Déjame ayudarte a solucionarlo.',
            'Foto de la factura': 'Perfecto, veo tu factura. ¿En qué puedo ayudarte con ella?',
            'Imagen del producto defectuoso': 'Lamento ver que el producto tiene un defecto. Te ayudo a procesar el cambio o reembolso.'
        }
    };
    
    const typeResponses = responses[type] || responses.text;
    return typeResponses[message] || 'Gracias por tu mensaje. ¿En qué puedo ayudarte hoy?';
}

// Función para generar tags relevantes
function generateTags(type, message) {
    const tags = [];
    
    // Tags por tipo
    if (type === 'voice') tags.push('voice', 'audio', 'speech');
    if (type === 'text') tags.push('text', 'chat', 'message');
    if (type === 'image') tags.push('image', 'media', 'visual');
    
    // Tags por contenido del mensaje
    if (message.includes('producto')) tags.push('product', 'inquiry');
    if (message.includes('precio')) tags.push('price', 'cost');
    if (message.includes('compra')) tags.push('purchase', 'buy');
    if (message.includes('ayuda')) tags.push('help', 'support');
    if (message.includes('problema')) tags.push('issue', 'problem');
    if (message.includes('factura')) tags.push('invoice', 'billing');
    if (message.includes('envío')) tags.push('shipping', 'delivery');
    
    // Tags adicionales
    tags.push('customer', 'whatsapp', 'ai');
    
    return tags;
}

// Generar historial de ejemplo con OpenAI
function generateOpenAIHistory() {
    const history = [];
    const totalInteractions = 50; // Generar 50 interacciones de ejemplo
    
    for (let i = 0; i < totalInteractions; i++) {
        const interactionType = ['voice', 'text', 'image'][Math.floor(Math.random() * 3)];
        const inputMessage = randomMessage(interactionType);
        const success = Math.random() > 0.1; // 90% de éxito
        const mcpStatus = success ? 'success' : 'error';
        
        const interaction = {
            id: generateId(),
            timestamp: randomDate(),
            userId: `user_${Math.floor(Math.random() * 1000)}`,
            userPhone: randomPhone(),
            userName: randomUserName(),
            interactionType: interactionType,
            inputContent: inputMessage,
            inputFormat: interactionType === 'voice' ? 'audio' : interactionType,
            mcpRequest: {
                action: 'process_message',
                message: inputMessage,
                type: interactionType,
                timestamp: new Date().toISOString()
            },
            mcpResponse: {
                success: success,
                response: generateOpenAIResponse(inputMessage, interactionType),
                timestamp: new Date().toISOString()
            },
            mcpStatus: mcpStatus,
            mcpError: success ? null : 'Error en el procesamiento del mensaje',
            processingTime: randomProcessingTime(),
            aiProvider: 'openai',
            transcriptionResult: interactionType === 'voice' ? inputMessage : null,
            contextUnderstanding: `Usuario envía mensaje de ${interactionType} solicitando ayuda`,
            shopAction: 'support',
            shopResponse: generateOpenAIResponse(inputMessage, interactionType),
            outputFormat: 'text',
            outputContent: generateOpenAIResponse(inputMessage, interactionType),
            sessionId: `session_${Math.floor(Math.random() * 50)}`,
            metadata: {
                userAgent: 'WhatsApp Web',
                platform: 'web',
                version: '2.2402.5',
                openaiModel: 'gpt-4',
                openaiTokens: Math.floor(Math.random() * 100) + 50
            },
            tags: generateTags(interactionType, inputMessage),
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
    const openaiHistory = generateOpenAIHistory();
    const historyFile = path.join(__dirname, 'data', 'mcp-history.json');
    
    // Crear directorio si no existe
    const dataDir = path.dirname(historyFile);
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }
    
    // Guardar archivo
    fs.writeFileSync(historyFile, JSON.stringify(openaiHistory, null, 2), 'utf8');
    
    console.log('✅ Historial de OpenAI generado exitosamente!');
    console.log('');
    console.log('📊 Estadísticas del historial generado:');
    console.log(`   📝 Total de interacciones: ${openaiHistory.length}`);
    
    // Contar por tipo
    const byType = {};
    const byStatus = {};
    
    openaiHistory.forEach(item => {
        byType[item.interactionType] = (byType[item.interactionType] || 0) + 1;
        byStatus[item.mcpStatus] = (byStatus[item.mcpStatus] || 0) + 1;
    });
    
    console.log('');
    console.log('🎯 Distribución por tipo:');
    Object.entries(byType).forEach(([type, count]) => {
        console.log(`   ${type}: ${count} (${((count/openaiHistory.length)*100).toFixed(1)}%)`);
    });
    
    console.log('');
    console.log('📈 Distribución por estado:');
    Object.entries(byStatus).forEach(([status, count]) => {
        console.log(`   ${status}: ${count} (${((count/openaiHistory.length)*100).toFixed(1)}%)`);
    });
    
    console.log('');
    console.log('🤖 Características de OpenAI:');
    console.log('   ✅ Respuestas contextuales basadas en el tipo de mensaje');
    console.log('   ✅ Simulación de procesamiento de audio, texto e imágenes');
    console.log('   ✅ Metadatos de OpenAI (modelo, tokens, etc.)');
    console.log('   ✅ Tags inteligentes basados en el contenido');
    console.log('   ✅ Respuestas personalizadas según el mensaje del usuario');
    
    console.log('');
    console.log('💾 Archivo guardado en: data/mcp-history.json');
    console.log('');
    console.log('🚀 Ahora puedes:');
    console.log('   1. Ejecutar el servidor: node server.js');
    console.log('   2. Ver el historial en: http://localhost:5173/history');
    console.log('   3. Probar la integración con OpenAI');
    console.log('');
    console.log('🎉 ¡Historial de OpenAI listo para usar!');
    
} catch (error) {
    console.error('❌ Error generando historial de OpenAI:', error.message);
    process.exit(1);
}

// Cargar variables de entorno
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const multer = require('multer');

// Importar whatsapp-web.js optimizado
const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode');

// Importar configuración de OpenAI
const { transcribeAudio, transcribeAudioAutoLanguage, getUsageStats, convertAudioContextToJSON, analyzeAudioSentiment } = require('./config/openai');

// Importar configuración de Whisper Local
const { transcribeWithLocalWhisper, generateTranscriptionJSON } = require('./config/whisper-local');

// Importar configuración de MongoDB
const { connectToMongoDB, disconnectFromMongoDB, getConnectionStatus, mongoose } = require('./config/mongodb');

// Importar modelo de historial
const History = require('./models/history');

// Importar servicio de BizneAI
const bizneaiService = require('./config/bizneai-api');

// Importar rutas
const messagesRoutes = require('./routes/messages');
const historyRoutes = require('./routes/history');
const autoResponsesRoutes = require('./routes/auto-responses');
const mcpHistoryRoutes = require('./routes/mcp-history');
const messageAnalyzerRoutes = require('./routes/message-analyzer');

const app = express();
const PORT = process.env.PORT || 3000;
const VITE_PORT = 5173;

// Configuración de multer para manejar archivos
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 16 * 1024 * 1024, // 16MB máximo
    },
    fileFilter: (req, file, cb) => {
        // Solo permitir archivos de audio
        if (file.mimetype.startsWith('audio/')) {
            cb(null, true);
        } else {
            cb(new Error('Solo se permiten archivos de audio'), false);
        }
    }
});

// Middleware
app.use(cors());
app.use(express.json());

// Ruta principal - Panel de administración completo
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Servir archivos estáticos DESPUÉS de las rutas principales
app.use(express.static(path.join(__dirname, 'public')));

// Configurar React Router - todas las rutas de la aplicación React
app.get('/messages', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/bot', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/history', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/analyzer', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/chats', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/auto-responses', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Rutas de API
app.use('/api/messages', messagesRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/auto-responses', autoResponsesRoutes);
app.use('/api/analyze', messageAnalyzerRoutes);
app.use('/api/mcp', mcpHistoryRoutes);

// Variables globales para el bot
let botInstance = null;
let qrCode = null;
let botStatus = 'offline';
let lastConnection = null;
let qrGenerated = false;
let messageCount = 0;
let conversationCount = 0;
let startTime = Date.now();
let viteProcess = null;
let viteStarted = false;

// Sistema de caché temporal para mensajes cuando MongoDB no esté disponible
let messageCache = [];
const MAX_CACHE_SIZE = 1000; // Máximo 1000 mensajes en caché

// Función para limpiar caché antiguo
function cleanMessageCache() {
    if (messageCache.length > MAX_CACHE_SIZE) {
        messageCache = messageCache.slice(-MAX_CACHE_SIZE);
        console.log('🧹 Caché de mensajes limpiado');
    }
}

// Función para guardar mensaje en caché temporal
function saveMessageToCache(messageData) {
    messageCache.push({
        ...messageData,
        cachedAt: new Date(),
        cacheId: Date.now() + Math.random()
    });
    cleanMessageCache();
    console.log('💾 Mensaje guardado en caché temporal');
}

// Función para sincronizar caché con MongoDB cuando esté disponible
async function syncCacheWithMongoDB() {
    if (mongoose.connection.readyState === 1 && messageCache.length > 0) {
        try {
            console.log(`🔄 Sincronizando ${messageCache.length} mensajes del caché...`);
            
            for (const cachedMessage of messageCache) {
                try {
                    const historyEntry = new History(cachedMessage);
                    await historyEntry.save();
                } catch (error) {
                    console.error('⚠️ Error sincronizando mensaje del caché:', error.message);
                }
            }
            
            console.log('✅ Caché sincronizado con MongoDB');
            messageCache = []; // Limpiar caché después de sincronizar
            
        } catch (error) {
            console.error('❌ Error sincronizando caché:', error.message);
        }
    }
}

// Estadísticas de Whisper
let whisperStats = {
    totalTranscriptions: 0,
    successfulTranscriptions: 0,
    failedTranscriptions: 0,
    totalAudioDuration: 0,
    lastTranscription: null
};

// Función para limpiar el estado del QR
function clearQRState() {
    qrCode = null;
    qrGenerated = false;
    botStatus = 'offline';
    console.log('🧹 Estado del QR limpiado');
}

// Función para generar QR como imagen base64
async function generateQRImage(qrString) {
    try {
        const qrDataUrl = await qrcode.toDataURL(qrString, {
            width: 300,
            margin: 2,
            color: { dark: '#000000', light: '#FFFFFF' }
        });
        return qrDataUrl;
    } catch (error) {
        console.error('Error generando QR como imagen:', error);
        return null;
    }
}

// Función para destruir el bot de forma segura
async function safeDestroyBot() {
    if (botInstance && typeof botInstance.destroy === 'function') {
        try {
            await botInstance.destroy();
            console.log('✅ Bot destruido correctamente');
        } catch (error) {
            console.log('⚠️ Error al destruir bot (no crítico):', error.message);
        } finally {
            botInstance = null;
            botStatus = 'offline';
            qrCode = null;
            qrGenerated = false;
        }
    } else {
        console.log('ℹ️ No hay instancia del bot para destruir');
        botInstance = null;
        botStatus = 'offline';
        qrCode = null;
        qrGenerated = false;
    }
}

// Función para analizar mensaje con IA
async function analyzeMessageWithAI(file, type) {
    try {
        const OpenAI = require('openai');
        const openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY || process.env.WHISPER_API_KEY,
            organization: process.env.OPENAI_ORG_ID
        });

        // Leer contenido del archivo
        const content = await file.text();
        
        // Analizar contenido con ChatGPT
        const analysisPrompt = `Analiza el siguiente mensaje y proporciona un análisis estructurado en formato JSON:

Mensaje: "${content}"

Genera un JSON con esta estructura exacta:
{
    "content": "contenido del mensaje",
    "intent": "intención principal del usuario",
    "sentiment": "positivo/negativo/neutral",
    "urgency": "baja/media/alta",
    "confidence": 85,
    "topics": ["tema1", "tema2"],
    "entities": ["entidad1", "entidad2"],
    "language": "idioma detectado",
    "emotion": "emoción principal",
    "action_required": "acción requerida si aplica"
}

Responde SOLO con el JSON válido, sin texto adicional.`;

        const analysisResponse = await openai.chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [
                {
                    role: 'system',
                    content: 'Eres un analizador experto de mensajes. Responde SOLO con JSON válido.'
                },
                {
                    role: 'user',
                    content: analysisPrompt
                }
            ],
            temperature: 0.3,
            max_tokens: 500
        });

        const jsonResponse = analysisResponse.choices[0].message.content;
        const analysis = JSON.parse(jsonResponse);

        // Generar embedding
        const embeddingResponse = await openai.embeddings.create({
            model: 'text-embedding-ada-002',
            input: content,
            encoding_format: 'float'
        });

        const embedding = {
            vector: embeddingResponse.data[0].embedding,
            model: 'text-embedding-ada-002',
            dimensions: embeddingResponse.data[0].embedding.length,
            usage: embeddingResponse.usage,
            timestamp: new Date().toISOString(),
            content_hash: Buffer.from(content).toString('base64').substring(0, 16)
        };

        return {
            success: true,
            analysis: analysis,
            embedding: embedding
        };

    } catch (error) {
        console.error('❌ Error en análisis de IA:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

// Función para determinar el tipo de mensaje y enrutar apropiadamente
async function routeMessageByType(analysis, messageContent, userPhone) {
    try {
        // Categorizar el mensaje
        const messageCategory = categorizeMessage(analysis, messageContent);
        
        if (messageCategory === 'business_specific') {
            // Mensaje específico del negocio - usar MCP server
            console.log('🏪 Mensaje de negocio específico detectado, consultando MCP server...');
            return await handleBusinessSpecificMessage(analysis, messageContent, userPhone);
        } else {
            // Mensaje conversacional o de negocios generales - usar ChatGPT
            console.log('💬 Mensaje conversacional detectado, usando respuesta de ChatGPT...');
            return {
                type: 'chatgpt',
                response: generateConversationalResponse(analysis),
                shouldUseMCP: false
            };
        }
    } catch (error) {
        console.error('❌ Error enrutando mensaje:', error);
        return {
            type: 'fallback',
            response: 'Gracias por tu mensaje. ¿En qué puedo ayudarte?',
            shouldUseMCP: false
        };
    }
}

// Función para categorizar mensajes
function categorizeMessage(analysis, messageContent) {
    const businessKeywords = [
        'comprar', 'compra', 'producto', 'productos', 'precio', 'costo', 'factura',
        'pedido', 'orden', 'entrega', 'envío', 'stock', 'disponible', 'agotado',
        'catalogo', 'catálogo', 'oferta', 'descuento', 'promoción', 'cupón',
        'devolución', 'cambio', 'garantía', 'soporte', 'ayuda', 'problema',
        'queja', 'reclamo', 'sugerencia', 'opinión', 'calificación'
    ];
    
    const conversationalKeywords = [
        'hola', 'saludos', 'buenos días', 'buenas tardes', 'buenas noches',
        'gracias', 'por favor', 'adiós', 'hasta luego', 'cómo estás',
        'información', 'ayuda', 'general', 'consulta', 'pregunta'
    ];
    
    // Verificar si es específico del negocio
    const hasBusinessKeywords = businessKeywords.some(keyword => 
        messageContent.toLowerCase().includes(keyword) ||
        analysis.intent.toLowerCase().includes(keyword) ||
        analysis.topics?.some(topic => topic.toLowerCase().includes(keyword))
    );
    
    // Verificar si es conversacional
    const hasConversationalKeywords = conversationalKeywords.some(keyword => 
        messageContent.toLowerCase().includes(keyword) ||
        analysis.intent.toLowerCase().includes(keyword)
    );
    
    // Priorizar mensajes de negocio específico
    if (hasBusinessKeywords) {
        return 'business_specific';
    } else if (hasConversationalKeywords) {
        return 'conversational';
    } else {
        // Por defecto, tratar como conversacional
        return 'conversational';
    }
}

// Función para manejar mensajes específicos del negocio
async function handleBusinessSpecificMessage(analysis, messageContent, userPhone) {
    try {
        // Determinar la acción específica del negocio
        const businessAction = determineBusinessAction(analysis, messageContent);
        
        console.log(`🏪 Acción de negocio detectada: ${businessAction.type}`);
        
        // Crear solicitud MCP
        const mcpRequest = {
            action: businessAction.type,
            userPhone: userPhone,
            messageContent: messageContent,
            analysis: analysis,
            timestamp: new Date().toISOString()
        };
        
        // Enviar al servidor MCP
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
            // Fallback a ChatGPT si MCP falla
            console.log('⚠️ MCP falló, usando ChatGPT como respaldo');
            return {
                type: 'chatgpt_fallback',
                response: generateBusinessFallbackResponse(analysis, businessAction),
                shouldUseMCP: false,
                businessAction: businessAction
            };
        }
        
    } catch (error) {
        console.error('❌ Error manejando mensaje de negocio:', error);
        return {
            type: 'error',
            response: 'Lo siento, estoy teniendo problemas para procesar tu solicitud. ¿Podrías intentar de nuevo?',
            shouldUseMCP: false
        };
    }
}

// Función para determinar la acción específica del negocio
function determineBusinessAction(analysis, messageContent) {
    const content = messageContent.toLowerCase();
    const intent = analysis.intent.toLowerCase();
    
    // Detectar intenciones específicas
    if (content.includes('comprar') || content.includes('compra') || intent.includes('compra')) {
        return {
            type: 'purchase',
            priority: 'high',
            requiresConfirmation: true
        };
    }
    
    if (content.includes('precio') || content.includes('costo') || intent.includes('precio')) {
        return {
            type: 'price_inquiry',
            priority: 'medium',
            requiresConfirmation: false
        };
    }
    
    if (content.includes('stock') || content.includes('disponible') || content.includes('agotado')) {
        return {
            type: 'stock_check',
            priority: 'medium',
            requiresConfirmation: false
        };
    }
    
    if (content.includes('pedido') || content.includes('orden') || intent.includes('pedido')) {
        return {
            type: 'order_status',
            priority: 'high',
            requiresConfirmation: false
        };
    }
    
    if (content.includes('entrega') || content.includes('envío') || intent.includes('entrega')) {
        return {
            type: 'delivery_info',
            priority: 'medium',
            requiresConfirmation: false
        };
    }
    
    if (content.includes('devolución') || content.includes('cambio') || intent.includes('devolucion')) {
        return {
            type: 'return_exchange',
            priority: 'high',
            requiresConfirmation: true
        };
    }
    
    // Por defecto, consulta general
    return {
        type: 'general_inquiry',
        priority: 'low',
        requiresConfirmation: false
    };
}

// Función para enviar al servidor MCP
async function sendToMCPServer(mcpRequest) {
    try {
        // Por ahora, simulamos la respuesta del MCP server
        // Aquí deberías hacer la llamada real a tu API MCP
        console.log('📡 Enviando solicitud al servidor MCP:', mcpRequest.action);
        
        // Simular delay de procesamiento
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Simular respuestas del MCP basadas en la acción
        const mcpResponses = {
            'purchase': {
                success: true,
                response: 'Perfecto, te ayudo con tu compra. ¿Qué producto te gustaría comprar?',
                data: {
                    action: 'purchase',
                    status: 'initiated',
                    requiresProductSelection: true
                }
            },
            'price_inquiry': {
                success: true,
                response: 'Te ayudo con información de precios. ¿Qué producto te interesa?',
                data: {
                    action: 'price_inquiry',
                    status: 'processing'
                }
            },
            'stock_check': {
                success: true,
                response: 'Verifico la disponibilidad del producto. ¿Cuál es el nombre o código del producto?',
                data: {
                    action: 'stock_check',
                    status: 'checking'
                }
            },
            'order_status': {
                success: true,
                response: 'Te ayudo a verificar el estado de tu pedido. ¿Tienes el número de orden?',
                data: {
                    action: 'order_status',
                    status: 'checking'
                }
            },
            'delivery_info': {
                success: true,
                response: 'Te proporciono información sobre entregas. ¿Es para un pedido existente o quieres información general?',
                data: {
                    action: 'delivery_info',
                    status: 'processing'
                }
            },
            'return_exchange': {
                success: true,
                response: 'Te ayudo con devoluciones y cambios. ¿Qué producto quieres devolver o cambiar?',
                data: {
                    action: 'return_exchange',
                    status: 'initiated'
                }
            },
            'general_inquiry': {
                success: true,
                response: 'Con gusto te ayudo con tu consulta. ¿En qué puedo asistirte específicamente?',
                data: {
                    action: 'general_inquiry',
                    status: 'processing'
                }
            }
        };
        
        const response = mcpResponses[mcpRequest.action] || mcpResponses['general_inquiry'];
        
        console.log('✅ Respuesta del MCP server:', response);
        return response;
        
    } catch (error) {
        console.error('❌ Error comunicándose con MCP server:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

// Función para generar respuestas conversacionales
function generateConversationalResponse(analysis) {
    const responses = {
        'consulta_productos': 'Te ayudo con información sobre nuestros productos. ¿Qué tipo de producto te interesa?',
        'soporte_tecnico': 'Entiendo que necesitas soporte técnico. ¿Puedes describir el problema específico?',
        'informacion_general': 'Con gusto te proporciono la información que necesitas. ¿Qué te gustaría saber?',
        'compra': 'Perfecto, te ayudo con el proceso de compra. ¿Ya tienes seleccionado el producto?',
        'queja': 'Lamento que hayas tenido una mala experiencia. Te ayudo a resolverlo.',
        'felicitacion': '¡Muchas gracias por tus palabras! Me alegra que estés satisfecho.',
        'default': 'Gracias por tu mensaje. ¿En qué más puedo ayudarte?'
    };

    // Buscar respuesta específica o usar default
    for (const [intent, response] of Object.entries(responses)) {
        if (analysis.intent.toLowerCase().includes(intent)) {
            return response;
        }
    }

    return responses.default;
}

// Función para generar respuestas de fallback para negocio
function generateBusinessFallbackResponse(analysis, businessAction) {
    const fallbackResponses = {
        'purchase': 'Te ayudo con tu compra. ¿Qué producto te gustaría comprar?',
        'price_inquiry': 'Te ayudo con información de precios. ¿Qué producto te interesa?',
        'stock_check': 'Verifico la disponibilidad. ¿Cuál es el nombre del producto?',
        'order_status': 'Te ayudo con el estado de tu pedido. ¿Tienes el número de orden?',
        'delivery_info': 'Te proporciono información sobre entregas. ¿Es para un pedido existente?',
        'return_exchange': 'Te ayudo con devoluciones. ¿Qué producto quieres devolver?',
        'general_inquiry': 'Con gusto te ayudo. ¿En qué puedo asistirte específicamente?'
    };
    
    return fallbackResponses[businessAction.type] || fallbackResponses['general_inquiry'];
}

// Función para limpiar sesiones anteriores
function cleanSessions() {
    try {
        const sessionDir = path.join(__dirname, '.wwebjs_auth');
        if (fs.existsSync(sessionDir)) {
            fs.rmSync(sessionDir, { recursive: true, force: true });
            console.log('🧹 Sesiones anteriores limpiadas');
        }
    } catch (error) {
        console.log('⚠️ No se pudieron limpiar sesiones anteriores:', error.message);
    }
}

// Función para procesar mensajes de voz
async function processVoiceMessage(message) {
    try {
        console.log('🎤 Procesando mensaje de voz...');
        
        // Obtener el audio del mensaje
        const media = await message.downloadMedia();
        
        if (!media || !media.data) {
            console.log('❌ No se pudo obtener el audio del mensaje');
            return {
                success: false,
                error: 'No se pudo obtener el audio del mensaje'
            };
        }

        // Convertir base64 a buffer
        const audioBuffer = Buffer.from(media.data, 'base64');
        
        // Intentar primero con Whisper local, si falla usar OpenAI
        let transcription;
        let useLocalWhisper = true;
        
        try {
            console.log('🎯 Intentando transcripción con Whisper local...');
            transcription = await transcribeWithLocalWhisper(audioBuffer, `voice_${Date.now()}.ogg`);
            
            if (transcription.success) {
                console.log('✅ Whisper local exitoso');
            } else {
                throw new Error('Whisper local falló, usando OpenAI como respaldo');
            }
            
        } catch (localError) {
            console.log('⚠️ Whisper local no disponible, usando OpenAI como respaldo:', localError.message);
            useLocalWhisper = false;
            transcription = await transcribeAudioAutoLanguage(audioBuffer, `voice_${Date.now()}.ogg`);
        }
        
        if (transcription.success) {
            // Actualizar estadísticas
            whisperStats.totalTranscriptions++;
            whisperStats.successfulTranscriptions++;
            whisperStats.totalAudioDuration += transcription.duration || 0;
            whisperStats.lastTranscription = new Date();
            
            console.log('✅ Mensaje de voz transcrito:', transcription.text);
            
            // Generar JSON estructurado si es Whisper local
            let jsonOutput = null;
            if (useLocalWhisper) {
                jsonOutput = generateTranscriptionJSON(transcription, {
                    filename: `voice_${Date.now()}.ogg`,
                    size: audioBuffer.length
                });
            }
            
            // Analizar contexto del mensaje (solo si OpenAI está disponible)
            let contextAnalysis = null;
            if (!useLocalWhisper && process.env.WHISPER_API_KEY) {
                try {
                    console.log('🔄 Analizando contexto del mensaje...');
                    contextAnalysis = await convertAudioContextToJSON(
                        audioBuffer, 
                        `voice_${Date.now()}.ogg`
                    );
                    
                    if (contextAnalysis.success) {
                        console.log('✅ Contexto analizado:', contextAnalysis.context.intent);
                    }
                } catch (contextError) {
                    console.log('⚠️ Error analizando contexto:', contextError.message);
                }
            }
            
            return {
                success: true,
                text: transcription.text,
                language: transcription.language,
                duration: transcription.duration,
                model: transcription.model,
                method: useLocalWhisper ? 'local' : 'openai',
                jsonOutput: jsonOutput,
                context: contextAnalysis ? contextAnalysis.context : null,
                contextAnalysis: contextAnalysis
            };
        } else {
            // Actualizar estadísticas de error
            whisperStats.totalTranscriptions++;
            whisperStats.failedTranscriptions++;
            
            console.log('❌ Error transcribiendo mensaje de voz:', transcription.error);
            
            return {
                success: false,
                error: transcription.error
            };
        }
        
    } catch (error) {
        console.error('❌ Error procesando mensaje de voz:', error);
        
        // Actualizar estadísticas de error
        whisperStats.totalTranscriptions++;
        whisperStats.failedTranscriptions++;
        
        return {
            success: false,
            error: error.message
        };
    }
}

// Función para iniciar Vite automáticamente
function startVite() {
    if (viteStarted) {
        console.log('🚀 Vite ya está ejecutándose');
        return;
    }

    console.log('🚀 Iniciando Vite automáticamente...');
    
    try {
        // Cambiar al directorio frontend y ejecutar Vite
        viteProcess = spawn('npm', ['run', 'dev'], {
            cwd: path.join(__dirname, 'frontend'),
            stdio: 'pipe',
            shell: true
        });

        viteProcess.stdout.on('data', (data) => {
            const output = data.toString();
            console.log(`📱 Vite: ${output.trim()}`);
            
            // Detectar cuando Vite está listo
            if (output.includes('Local:') || output.includes('ready in')) {
                viteStarted = true;
                console.log('✅ Vite iniciado exitosamente en http://localhost:5173');
                console.log('🌐 Frontend disponible en: http://localhost:5173');
                
                // Notificar que Vite está listo para redirección
                console.log('🔄 Vite listo para redirección automática');
            }
        });

        viteProcess.stderr.on('data', (data) => {
            console.error(`❌ Error en Vite: ${data.toString()}`);
        });

        viteProcess.on('close', (code) => {
            console.log(`🛑 Vite terminado con código: ${code}`);
            viteStarted = false;
        });

        viteProcess.on('error', (error) => {
            console.error('❌ Error iniciando Vite:', error);
        });

    } catch (error) {
        console.error('❌ Error iniciando Vite:', error);
    }
}

// Función para detener Vite
function stopVite() {
    if (viteProcess && !viteProcess.killed) {
        console.log('🛑 Deteniendo Vite...');
        viteProcess.kill('SIGTERM');
        viteStarted = false;
    }
}

// Función para configurar eventos del bot
function setupBotEvents() {
    if (!botInstance) return;
    
    // Evento cuando se conecta
    botInstance.on('ready', () => {
        console.log('✅ Bot de WhatsApp listo!');
        botStatus = 'connected';
        lastConnection = new Date();
        qrGenerated = false;
        
        // Iniciar Vite automáticamente después de conectar WhatsApp
        if (!viteStarted) {
            console.log('🚀 WhatsApp conectado, iniciando Vite automáticamente...');
            startVite();
        }
    });
    
    // Evento cuando se genera QR
    botInstance.on('qr', async (qr) => {
        console.log('📱 Código QR generado');
        qrGenerated = true;
        
        // Limpiar el QR anterior antes de generar uno nuevo
        qrCode = null;
        
        // Generar QR como imagen base64
        const qrImage = await generateQRImage(qr);
        if (qrImage) {
            // Validar que el QR no esté duplicado
            if (qrImage.includes('data:image/png;base64,data:image/png;base64,')) {
                console.warn('⚠️ QR duplicado detectado, regenerando...');
                return; // No asignar este QR corrupto
            }
            
            console.log('🔍 QR generado, longitud:', qrImage.length);
            console.log('🔍 QR comienza con:', qrImage.substring(0, 50));
            qrCode = qrImage;
            botStatus = 'qr_ready';
            console.log('✅ QR convertido a imagen base64');
        }
    });
    
    // Evento cuando se autentica
    botInstance.on('authenticated', () => {
        console.log('🔐 WhatsApp autenticado');
        qrCode = null;
        qrGenerated = false;
        botStatus = 'connected';
        lastConnection = new Date();
    });
    
    // Evento cuando se desconecta
    botInstance.on('disconnected', (reason) => {
        console.log('❌ Bot desconectado:', reason);
        botStatus = 'offline';
        qrCode = null;
        qrGenerated = false;
        
        // Detener Vite cuando se desconecta WhatsApp
        if (viteStarted) {
            console.log('🛑 WhatsApp desconectado, deteniendo Vite...');
            stopVite();
        }
    });
    
            // Evento para mensajes entrantes
        botInstance.on('message', async (message) => {
            if (!message.fromMe) {
                messageCount++;
                console.log('📨 Mensaje recibido:', message.body);
                
                const startTime = Date.now();
                let responseText = '';
                let transcriptionInfo = null;
                
                // Verificar si es un mensaje de voz
                if (message.hasMedia && message.type === 'ptt') {
                    console.log('🎤 Mensaje de voz detectado, transcribiendo...');
                    
                    // Procesar mensaje de voz con Whisper
                    const transcription = await processVoiceMessage(message);
                    
                    if (transcription.success) {
                        transcriptionInfo = transcription;
                        responseText = `🎤 **Mensaje de voz transcrito:**\n"${transcription.text}"\n\n🌍 **Idioma:** ${transcription.language}\n⏱️ **Duración:** ${transcription.duration}s\n🤖 **Modelo:** ${transcription.model}`;
                    } else {
                        responseText = `❌ **Error transcribiendo audio:**\n${transcription.error}\n\n💡 Intenta enviar un mensaje de texto o un audio más claro.`;
                    }
                } else {
                    // Mensaje de texto normal - Analizar con IA automáticamente
                    try {
                        console.log('🧠 Analizando mensaje de texto con IA...');
                        
                        // Crear archivo temporal para análisis
                        const messageBlob = new Blob([message.body], { type: 'text/plain' });
                        const messageFile = new File([messageBlob], `mensaje_${Date.now()}.txt`, { type: 'text/plain' });
                        
                        // Analizar con ChatGPT y generar embedding
                        const analysisResult = await analyzeMessageWithAI(messageFile, 'text');
                        
                        if (analysisResult.success) {
                            console.log('✅ Mensaje analizado con IA:', analysisResult.analysis.intent);
                            
                            // Usar el nuevo sistema de enrutamiento inteligente
                            const routingResult = await routeMessageByType(
                                analysisResult.analysis, 
                                message.body, 
                                message.from
                            );
                            
                            if (routingResult.type === 'mcp') {
                                // Respuesta del MCP server
                                responseText = `🏪 **Respuesta del Sistema de Negocio:**\n\n📝 **Tu mensaje:** ${message.body}\n\n🧠 **Intención detectada:** ${analysisResult.analysis.intent}\n🎯 **Acción:** ${routingResult.businessAction.type}\n⚡ **Prioridad:** ${routingResult.businessAction.priority}\n\n💡 **Respuesta del Sistema:** ${routingResult.response}`;
                                
                                // Guardar información MCP en el contexto
                                transcriptionInfo = {
                                    success: true,
                                    text: message.body,
                                    language: 'es',
                                    duration: 0,
                                    model: 'gpt-3.5-turbo',
                                    method: 'openai',
                                    context: analysisResult.analysis,
                                    embedding: analysisResult.embedding,
                                    mcpData: routingResult.mcpData,
                                    businessAction: routingResult.businessAction,
                                    usedMCP: true
                                };
                            } else {
                                // Respuesta conversacional de ChatGPT
                                responseText = `🤖 **Análisis de IA:**\n\n📝 **Tu mensaje:** ${message.body}\n\n🧠 **Intención detectada:** ${analysisResult.analysis.intent}\n😊 **Sentimiento:** ${analysisResult.analysis.sentiment}\n⚡ **Urgencia:** ${analysisResult.analysis.urgency}\n🎯 **Temas:** ${analysisResult.analysis.topics?.join(', ') || 'No identificados'}\n\n💡 **Respuesta inteligente:** ${routingResult.response}`;
                                
                                // Guardar análisis en el contexto
                                transcriptionInfo = {
                                    success: true,
                                    text: message.body,
                                    language: 'es',
                                    duration: 0,
                                    model: 'gpt-3.5-turbo',
                                    method: 'openai',
                                    context: analysisResult.analysis,
                                    embedding: analysisResult.embedding,
                                    usedMCP: false
                                };
                            }
                        } else {
                            console.log('⚠️ Error en análisis de IA, usando respuesta estándar');
                            responseText = `🙌 Hola! Soy un bot de WhatsApp con Whisper integrado.\n\n📝 **Tu mensaje:** ${message.body}\n\n🎤 **Funcionalidades:**\n• Procesa mensajes de texto\n• Transcribe mensajes de voz con IA\n• Respuestas automáticas inteligentes`;
                        }
                    } catch (analysisError) {
                        console.log('⚠️ Error en análisis automático, usando respuesta estándar:', analysisError.message);
                        responseText = `🙌 Hola! Soy un bot de WhatsApp con Whisper integrado.\n\n📝 **Tu mensaje:** ${message.body}\n\n🎤 **Funcionalidades:**\n• Procesa mensajes de texto\n• Transcribe mensajes de voz con IA\n• Respuestas automáticas inteligentes`;
                    }
                }
                
                // Enviar respuesta
                try {
                    await message.reply(responseText);
                    
                    // Si fue un mensaje de voz exitoso, enviar confirmación adicional
                    if (transcriptionInfo && transcriptionInfo.success) {
                        setTimeout(async () => {
                            await message.reply('💡 **Consejo:** También puedes enviar mensajes de texto directamente. El bot procesará ambos tipos de mensajes.');
                        }, 1000);
                    }
                    
                    // Guardar en historial si MongoDB está disponible
                    try {
                        if (mongoose.connection.readyState === 1) {
                            const historyEntry = new History({
                                userId: message.from.split('@')[0],
                                userPhone: message.from,
                                userName: message._data.notifyName || 'Unknown',
                                interactionType: message.hasMedia && message.type === 'ptt' ? 'voice' : 'text',
                                messageContent: message.body || 'Mensaje de voz',
                                messageId: message.id._serialized,
                                transcription: transcriptionInfo ? {
                                    text: transcriptionInfo.text,
                                    language: transcriptionInfo.language,
                                    confidence: transcriptionInfo.confidence,
                                    duration: transcriptionInfo.duration,
                                    method: transcriptionInfo.method || 'local',
                                    success: transcriptionInfo.success,
                                    timestamp: new Date()
                                } : undefined,
                                botResponse: responseText,
                                responseType: 'text',
                                processingTime: Date.now() - startTime,
                                status: 'completed',
                                sessionId: botInstance.info?.wid?._serialized || 'unknown',
                                botVersion: '1.0.0',
                                whisperEnabled: true,
                                tags: ['whatsapp', 'bot'],
                                category: 'user-interaction',
                                // Información adicional para embeddings
                                context: transcriptionInfo && transcriptionInfo.context ? {
                                    intent: transcriptionInfo.context.intent,
                                    emotion: transcriptionInfo.context.emotion,
                                    urgency: transcriptionInfo.context.urgency,
                                    topics: transcriptionInfo.context.topics || [],
                                    entities: transcriptionInfo.context.entities || [],
                                    language: transcriptionInfo.context.language,
                                    confidence: transcriptionInfo.context.confidence,
                                    sentiment: transcriptionInfo.context.sentiment,
                                    context: transcriptionInfo.context.context,
                                    action_required: transcriptionInfo.context.action_required
                                } : {
                                    previousMessages: [], // Se puede expandir para incluir contexto
                                    userIntent: null, // Se puede analizar con IA
                                    conversationFlow: 'incoming',
                                    messageLength: message.body ? message.body.length : 0,
                                    hasMedia: message.hasMedia,
                                    mediaType: message.type
                                },
                                // Metadatos para análisis
                                metadata: {
                                    deviceInfo: message._data.deviceInfo || null,
                                    timestamp: message.timestamp,
                                    isGroup: message.from.endsWith('@g.us'),
                                    isBroadcast: message.from.endsWith('@broadcast'),
                                    isStatus: message.from.endsWith('@status'),
                                    isBusiness: message.from.endsWith('@c.us') && message._data.isBusiness
                                }
                            });
                            
                            await historyEntry.save();
                            console.log('💾 Interacción guardada en historial');
                            
                            // Actualizar contadores globales
                            messageCount++;
                            if (messageCount === 1) {
                                conversationCount++;
                            }
                            
                        } else {
                            console.log('⚠️ MongoDB no disponible, guardando en memoria temporal');
                            // Aquí podríamos implementar un sistema de caché temporal
                            // o guardar en archivos JSON como respaldo
                            saveMessageToCache({
                                userId: message.from.split('@')[0],
                                userPhone: message.from,
                                userName: message._data.notifyName || 'Unknown',
                                interactionType: message.hasMedia && message.type === 'ptt' ? 'voice' : 'text',
                                messageContent: message.body || 'Mensaje de voz',
                                messageId: message.id._serialized,
                                transcription: transcriptionInfo ? {
                                    text: transcriptionInfo.text,
                                    language: transcriptionInfo.language,
                                    confidence: transcriptionInfo.confidence,
                                    duration: transcriptionInfo.duration,
                                    method: transcriptionInfo.method || 'local',
                                    success: transcriptionInfo.success,
                                    timestamp: new Date()
                                } : undefined,
                                botResponse: responseText,
                                responseType: 'text',
                                processingTime: Date.now() - startTime,
                                status: 'completed',
                                sessionId: botInstance.info?.wid?._serialized || 'unknown',
                                botVersion: '1.0.0',
                                whisperEnabled: true,
                                tags: ['whatsapp', 'bot'],
                                category: 'user-interaction',
                                context: transcriptionInfo && transcriptionInfo.context ? {
                                    intent: transcriptionInfo.context.intent,
                                    emotion: transcriptionInfo.context.emotion,
                                    urgency: transcriptionInfo.context.urgency,
                                    topics: transcriptionInfo.context.topics || [],
                                    entities: transcriptionInfo.context.entities || [],
                                    language: transcriptionInfo.context.language,
                                    confidence: transcriptionInfo.context.confidence,
                                    sentiment: transcriptionInfo.context.sentiment,
                                    context: transcriptionInfo.context.context,
                                    action_required: transcriptionInfo.context.action_required
                                } : {
                                    previousMessages: [],
                                    userIntent: null,
                                    conversationFlow: 'incoming',
                                    messageLength: message.body ? message.body.length : 0,
                                    hasMedia: message.hasMedia,
                                    mediaType: message.type
                                },
                                metadata: {
                                    deviceInfo: message._data.deviceInfo || null,
                                    timestamp: message.timestamp,
                                    isGroup: message.from.endsWith('@g.us'),
                                    isBroadcast: message.from.endsWith('@broadcast'),
                                    isStatus: message.from.endsWith('@status'),
                                    isBusiness: message.from.endsWith('@c.us') && message._data.isBusiness
                                }
                            });
                            await syncCacheWithMongoDB(); // Sincronizar caché con MongoDB
                        }
                    } catch (dbError) {
                        console.error('⚠️ Error guardando en historial:', dbError.message);
                        // Continuar con la ejecución aunque falle el guardado
                    }
                    
                } catch (error) {
                    console.error('Error enviando mensaje:', error);
                }
            }
        });
    
    // Evento para errores
    botInstance.on('auth_failure', (error) => {
        console.error('❌ Error de autenticación:', error);
        botStatus = 'offline';
    });
    
    // Evento para errores generales
    botInstance.on('error', (error) => {
        console.error('❌ Error general del bot:', error);
        if (error.message.includes('Execution context was destroyed')) {
            console.log('🔄 Error de contexto de ejecución detectado, intentando reconectar...');
            setTimeout(async () => {
                try {
                    await safeDestroyBot();
                    console.log('🔄 Reiniciando bot después de error de contexto...');
                    setTimeout(initializeBot, 10000);
                } catch (destroyError) {
                    console.error('❌ Error al reiniciar bot:', destroyError);
                }
            }, 5000);
        }
    });
}

// Función para inicializar el bot de WhatsApp
async function initializeBot() {
    try {
        console.log('🚀 Inicializando bot de WhatsApp...');
        botStatus = 'connecting';
        
        // Limpiar sesiones si es necesario
        if (process.argv.includes('--clean-sessions')) {
            cleanSessions();
        }
        
        // Crear cliente de WhatsApp con configuración optimizada
        botInstance = new Client({
            authStrategy: new LocalAuth({
                clientId: 'bot-whatsapp-optimized',
                dataPath: path.join(__dirname, '.wwebjs_auth')
            }),
            puppeteer: {
                // Forzar el uso de nuestra versión de Puppeteer
                executablePath: require('puppeteer').executablePath(),
                headless: true,
                args: [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-dev-shm-usage',
                    '--disable-accelerated-2d-canvas',
                    '--no-first-run',
                    '--no-zygote',
                    '--disable-gpu',
                    '--disable-background-timer-throttling',
                    '--disable-backgrounding-occluded-windows',
                    '--disable-renderer-backgrounding',
                    '--disable-features=TranslateUI',
                    '--disable-ipc-flooding-protection',
                    '--disable-extensions',
                    '--disable-plugins',
                    '--disable-images',
                    '--disable-features=VizDisplayCompositor',
                    '--disable-blink-features=AutomationControlled',
                    '--no-default-browser-check',
                    '--disable-default-apps'
                ],
                timeout: 120000,
                protocolTimeout: 120000,
                waitForInitialPage: true
            },
            webVersion: '2.2402.5',
            webVersionCache: {
                type: 'local'
            },
            takeoverOnConflict: true,
            takeoverTimeoutMs: 10000
        });
        
        setupBotEvents(); // Configurar eventos del bot
        
        // Inicializar el cliente con reintentos
        let retryCount = 0;
        const maxRetries = 3;
        
        while (retryCount < maxRetries) {
            try {
                console.log(`🔄 Intento ${retryCount + 1} de ${maxRetries} para inicializar el bot...`);
                
                // Verificar que botInstance existe antes de intentar inicializar
                if (!botInstance) {
                    console.log('⚠️ botInstance es null, recreando...');
                    botInstance = new Client({
                        authStrategy: new LocalAuth({
                            clientId: 'bot-whatsapp-optimized',
                            dataPath: path.join(__dirname, '.wwebjs_auth')
                        }),
                        puppeteer: {
                            headless: true,
                            args: [
                                '--no-sandbox',
                                '--disable-setuid-sandbox',
                                '--disable-dev-shm-usage',
                                '--disable-accelerated-2d-canvas',
                                '--no-first-run',
                                '--no-zygote',
                                '--disable-gpu',
                                '--disable-background-timer-throttling',
                                '--disable-backgrounding-occluded-windows',
                                '--disable-renderer-backgrounding',
                                '--disable-features=TranslateUI',
                                '--disable-ipc-flooding-protection',
                                '--disable-extensions',
                                '--disable-plugins',
                                '--disable-images',
                                '--disable-features=VizDisplayCompositor',
                                '--disable-blink-features=AutomationControlled',
                                '--disable-features=VizDisplayCompositor',
                                '--no-default-browser-check',
                                '--disable-default-apps'
                            ],
                            timeout: 120000,
                            protocolTimeout: 120000,
                            waitForInitialPage: true
                        },
                        webVersion: '2.2402.5',
                        webVersionCache: {
                            type: 'local'
                        },
                        takeoverOnConflict: true,
                        takeoverTimeoutMs: 10000
                    });
                    setupBotEvents(); // Re-setup events after recreation
                }
                
                await botInstance.initialize();
                console.log('✅ Bot inicializado correctamente');
                break;
            } catch (error) {
                retryCount++;
                console.error(`❌ Error en intento ${retryCount}:`, error.message);
                
                if (retryCount >= maxRetries) {
                    console.error('❌ Máximo de reintentos alcanzado. Bot no pudo inicializarse.');
                    botStatus = 'offline';
                    throw error;
                }
                
                // Esperar antes del siguiente intento
                console.log(`⏳ Esperando 5 segundos antes del siguiente intento...`);
                await new Promise(resolve => setTimeout(resolve, 5000));
                
                // Limpiar la instancia anterior si existe
                await safeDestroyBot();
            }
        }
        
    } catch (error) {
        console.error('❌ Error al inicializar el bot después de reintentos:', error);
        botStatus = 'offline';
    }
}

// Rutas de la API
app.get('/api/status', (req, res) => {
    res.json({
        status: botStatus,
        qr: qrCode,
        lastConnection: lastConnection,
        timestamp: new Date().toISOString(),
        hasQR: !!qrCode,
        botReady: botStatus === 'connected',
        qrGenerated: qrGenerated,
        viteStatus: viteStarted ? 'running' : 'stopped',
        vitePort: VITE_PORT,
        whisperEnabled: true
    });
});

app.get('/api/stats', (req, res) => {
    try {
        const uptime = Math.floor((Date.now() - startTime) / 1000);
        res.json({
            success: true,
            stats: {
                messages: messageCount,
                conversations: conversationCount,
                uptime: uptime,
                botStatus: botStatus,
                viteStatus: viteStarted ? 'running' : 'stopped',
                whisper: whisperStats
            }
        });
    } catch (error) {
        console.error('Error al obtener estadísticas:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error al obtener estadísticas' 
        });
    }
});

// Nueva ruta para estadísticas de Whisper
app.get('/api/whisper/stats', (req, res) => {
    res.json({
        success: true,
        stats: whisperStats
    });
});

// Nueva ruta para estado de MongoDB
app.get('/api/mongodb/status', (req, res) => {
    const mongoStatus = getConnectionStatus();
    res.json({
        success: true,
        mongodb: mongoStatus
    });
});

// Nueva ruta para obtener chats activos
app.get('/api/chats/active', async (req, res) => {
    try {
        let activeChats = [];
        
        // Si MongoDB está disponible, obtener chats del historial
        if (mongoose.connection.readyState === 1) {
            const chatsFromDB = await History.aggregate([
                {
                    $group: {
                        _id: '$userPhone',
                        lastMessage: { $last: '$timestamp' },
                        totalMessages: { $sum: 1 },
                        userName: { $last: '$userName' },
                        lastInteractionType: { $last: '$interactionType' },
                        lastMessageContent: { $last: '$messageContent' }
                    }
                },
                {
                    $sort: { lastMessage: -1 }
                }
            ]);
            
            activeChats = chatsFromDB.map(chat => ({
                phone: chat._id,
                userName: chat.userName,
                lastMessage: chat.lastMessage,
                totalMessages: chat.totalMessages,
                lastInteractionType: chat.lastInteractionType,
                lastMessageContent: chat.lastMessageContent
            }));
        }
        
        // Agregar información del bot si está conectado
        if (botInstance && botInstance.info) {
            activeChats.push({
                phone: botInstance.info.wid._serialized,
                userName: 'Bot WhatsApp',
                lastMessage: new Date(),
                totalMessages: messageCount,
                lastInteractionType: 'system',
                lastMessageContent: 'Bot activo y funcionando',
                isBot: true
            });
        }
        
        res.json({
            success: true,
            data: {
                chats: activeChats,
                totalChats: activeChats.length,
                botStatus: botStatus,
                messageCount: messageCount
            }
        });
        
    } catch (error) {
        console.error('❌ Error obteniendo chats activos:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// Nueva ruta para obtener información de un chat específico
app.get('/api/chats/:phone', async (req, res) => {
    try {
        const { phone } = req.params;
        const { limit = 50 } = req.query;
        
        let chatHistory = [];
        let chatStats = {};
        
        // Si MongoDB está disponible, obtener del historial
        if (mongoose.connection.readyState === 1) {
            try {
                // Obtener historial del chat específico
                chatHistory = await History.find({ userPhone: phone })
                    .sort({ timestamp: -1 })
                    .limit(parseInt(limit))
                    .lean();
                
                // Obtener estadísticas del chat
                const statsResult = await History.aggregate([
                    { $match: { userPhone: phone } },
                    {
                        $group: {
                            _id: null,
                            totalMessages: { $sum: 1 },
                            totalVoiceMessages: {
                                $sum: { $cond: [{ $eq: ['$interactionType', 'voice'] }, 1, 0] }
                            },
                            successfulTranscriptions: {
                                $sum: { $cond: [{ $eq: ['$transcription.success', true] }, 1, 0] }
                            },
                            averageProcessingTime: { $avg: '$processingTime' },
                            firstMessage: { $max: '$timestamp' },
                            lastMessage: { $max: '$timestamp' }
                        }
                    }
                ]);
                
                chatStats = statsResult[0] || {};
            } catch (mongoError) {
                console.error('⚠️ Error consultando MongoDB:', mongoError.message);
            }
        }
        
        // Combinar con mensajes del caché temporal
        const cachedMessages = messageCache.filter(msg => msg.userPhone === phone);
        const combinedHistory = [...chatHistory, ...cachedMessages]
            .sort((a, b) => new Date(b.timestamp || b.cachedAt) - new Date(a.timestamp || a.cachedAt))
            .slice(0, parseInt(limit));
        
        // Calcular estadísticas combinadas
        const totalMessages = chatHistory.length + cachedMessages.length;
        const totalVoiceMessages = (chatStats.totalVoiceMessages || 0) + 
            cachedMessages.filter(msg => msg.interactionType === 'voice').length;
        const successfulTranscriptions = (chatStats.successfulTranscriptions || 0) + 
            cachedMessages.filter(msg => msg.transcription?.success).length;
        
        res.json({
            success: true,
            data: {
                phone,
                history: combinedHistory,
                stats: {
                    totalMessages,
                    totalVoiceMessages,
                    successfulTranscriptions,
                    averageProcessingTime: chatStats.averageProcessingTime || 0,
                    firstMessage: chatStats.firstMessage || cachedMessages[cachedMessages.length - 1]?.cachedAt,
                    lastMessage: chatStats.lastMessage || cachedMessages[0]?.cachedAt
                },
                totalMessages,
                cacheInfo: {
                    hasCache: cachedMessages.length > 0,
                    cacheSize: cachedMessages.length,
                    mongoAvailable: mongoose.connection.readyState === 1
                }
            }
        });
        
    } catch (error) {
        console.error('❌ Error obteniendo información del chat:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// Nueva ruta para obtener estadísticas del caché
app.get('/api/cache/stats', (req, res) => {
    try {
        const cacheStats = {
            totalCachedMessages: messageCache.length,
            maxCacheSize: MAX_CACHE_SIZE,
            cacheUsage: (messageCache.length / MAX_CACHE_SIZE * 100).toFixed(2) + '%',
            oldestMessage: messageCache.length > 0 ? messageCache[messageCache.length - 1]?.cachedAt : null,
            newestMessage: messageCache.length > 0 ? messageCache[0]?.cachedAt : null,
            mongoStatus: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
        };
        
        res.json({
            success: true,
            data: cacheStats
        });
        
    } catch (error) {
        console.error('❌ Error obteniendo estadísticas del caché:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// Nueva ruta para sincronizar caché manualmente
app.post('/api/cache/sync', async (req, res) => {
    try {
        await syncCacheWithMongoDB();
        
        res.json({
            success: true,
            message: 'Caché sincronizado exitosamente',
            data: {
                messagesSynced: messageCache.length,
                mongoStatus: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
            }
        });
        
    } catch (error) {
        console.error('❌ Error sincronizando caché:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// Nueva ruta para convertir contexto de audio a JSON
app.post('/api/whisper/context-to-json', upload.single('audio'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No se proporcionó archivo de audio'
            });
        }

        console.log('🔄 Convirtiendo contexto de audio a JSON...');
        
        const result = await convertAudioContextToJSON(
            req.file.buffer, 
            req.file.originalname
        );

        if (result.success) {
            // Actualizar estadísticas
            whisperStats.totalTranscriptions++;
            whisperStats.successfulTranscriptions++;
            whisperStats.totalAudioDuration += result.transcription.duration || 0;
            whisperStats.lastTranscription = new Date();
        } else {
            whisperStats.totalTranscriptions++;
            whisperStats.failedTranscriptions++;
        }

        res.json(result);

    } catch (error) {
        console.error('Error convirtiendo contexto a JSON:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Nueva ruta para analizar sentimiento del audio
app.post('/api/whisper/sentiment', upload.single('audio'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No se proporcionó archivo de audio'
            });
        }

        console.log('😊 Analizando sentimiento del audio...');
        
        const result = await analyzeAudioSentiment(
            req.file.buffer, 
            req.file.originalname
        );

        if (result.success) {
            // Actualizar estadísticas
            whisperStats.totalTranscriptions++;
            whisperStats.successfulTranscriptions++;
            whisperStats.totalAudioDuration += result.transcription.duration || 0;
            whisperStats.lastTranscription = new Date();
        } else {
            whisperStats.totalTranscriptions++;
            whisperStats.failedTranscriptions++;
        }

        res.json(result);

    } catch (error) {
        console.error('Error analizando sentimiento:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Nueva ruta para obtener información del shop de BizneAI
app.get('/api/bizneai/shop', async (req, res) => {
    try {
        const shopInfo = await bizneaiService.getShopInfo();
        res.json(shopInfo);
    } catch (error) {
        console.error('❌ Error obteniendo información del shop:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// Nueva ruta para buscar cliente por número de teléfono
app.get('/api/bizneai/customer/:phone', async (req, res) => {
    try {
        const { phone } = req.params;
        const customerInfo = await bizneaiService.findCustomerByPhone(phone);
        res.json(customerInfo);
    } catch (error) {
        console.error('❌ Error buscando cliente:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// Nueva ruta para obtener productos del shop
app.get('/api/bizneai/products', async (req, res) => {
    try {
        const products = await bizneaiService.getShopProducts();
        res.json(products);
    } catch (error) {
        console.error('❌ Error obteniendo productos:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// Nueva ruta para obtener estadísticas del shop
app.get('/api/bizneai/stats', async (req, res) => {
    try {
        const stats = await bizneaiService.getShopStats();
        res.json(stats);
    } catch (error) {
        console.error('❌ Error obteniendo estadísticas:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// Nueva ruta para obtener chat con información del cliente integrada
app.get('/api/chats/:phone/enhanced', async (req, res) => {
    try {
        const { phone } = req.params;
        const { limit = 50 } = req.query;
        
        let chatHistory = [];
        let chatStats = {};
        let customerInfo = null;
        
        // Si MongoDB está disponible, obtener del historial
        if (mongoose.connection.readyState === 1) {
            try {
                chatHistory = await History.find({ userPhone: phone })
                    .sort({ timestamp: -1 })
                    .limit(parseInt(limit))
                    .lean();
                
                const statsResult = await History.aggregate([
                    { $match: { userPhone: phone } },
                    {
                        $group: {
                            _id: null,
                            totalMessages: { $sum: 1 },
                            totalVoiceMessages: {
                                $sum: { $cond: [{ $eq: ['$interactionType', 'voice'] }, 1, 0] }
                            },
                            successfulTranscriptions: {
                                $sum: { $cond: [{ $eq: ['$transcription.success', true] }, 1, 0] }
                            },
                            averageProcessingTime: { $avg: '$processingTime' },
                            firstMessage: { $max: '$timestamp' },
                            lastMessage: { $max: '$timestamp' }
                        }
                    }
                ]);
                
                chatStats = statsResult[0] || {};
            } catch (mongoError) {
                console.error('⚠️ Error consultando MongoDB:', mongoError.message);
            }
        }
        
        // Combinar con mensajes del caché temporal
        const cachedMessages = messageCache.filter(msg => msg.userPhone === phone);
        const combinedHistory = [...chatHistory, ...cachedMessages]
            .sort((a, b) => new Date(b.timestamp || b.cachedAt) - new Date(a.timestamp || a.cachedAt))
            .slice(0, parseInt(limit));
        
        // Obtener información del cliente desde BizneAI
        try {
            const customerResult = await bizneaiService.findCustomerByPhone(phone);
            if (customerResult.success) {
                customerInfo = customerResult.data;
            }
        } catch (bizneaiError) {
            console.error('⚠️ Error obteniendo información del cliente:', bizneaiError.message);
        }
        
        // Calcular estadísticas combinadas
        const totalMessages = chatHistory.length + cachedMessages.length;
        const totalVoiceMessages = (chatStats.totalVoiceMessages || 0) + 
            cachedMessages.filter(msg => msg.interactionType === 'voice').length;
        const successfulTranscriptions = (chatStats.successfulTranscriptions || 0) + 
            cachedMessages.filter(msg => msg.transcription?.success).length;
        
        res.json({
            success: true,
            data: {
                phone,
                history: combinedHistory,
                stats: {
                    totalMessages,
                    totalVoiceMessages,
                    successfulTranscriptions,
                    averageProcessingTime: chatStats.averageProcessingTime || 0,
                    firstMessage: chatStats.firstMessage || cachedMessages[cachedMessages.length - 1]?.cachedAt,
                    lastMessage: chatStats.lastMessage || cachedMessages[0]?.cachedAt
                },
                totalMessages,
                cacheInfo: {
                    hasCache: cachedMessages.length > 0,
                    cacheSize: cachedMessages.length,
                    mongoAvailable: mongoose.connection.readyState === 1
                },
                customerInfo: customerInfo,
                shopInfo: {
                    name: 'Shot Cafe Especiales',
                    location: 'Merced, CDMX',
                    type: 'Coffee Shop'
                }
            }
        });
        
    } catch (error) {
        console.error('❌ Error obteniendo información del chat mejorada:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// Nueva ruta para transcribir audio manualmente
app.post('/api/whisper/transcribe', upload.single('audio'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No se proporcionó archivo de audio'
            });
        }

        console.log('🎤 Transcribiendo audio subido manualmente...');
        
        // Intentar primero con Whisper local
        let transcription;
        let useLocalWhisper = true;
        
        try {
            transcription = await transcribeWithLocalWhisper(
                req.file.buffer, 
                req.file.originalname
            );
            
            if (!transcription.success) {
                throw new Error('Whisper local falló');
            }
            
        } catch (localError) {
            console.log('⚠️ Whisper local no disponible, usando OpenAI como respaldo');
            useLocalWhisper = false;
            transcription = await transcribeAudioAutoLanguage(
                req.file.buffer, 
                req.file.originalname
            );
        }

        if (transcription.success) {
            // Actualizar estadísticas
            whisperStats.totalTranscriptions++;
            whisperStats.successfulTranscriptions++;
            whisperStats.totalAudioDuration += transcription.duration || 0;
            whisperStats.lastTranscription = new Date();
            
            // Generar JSON estructurado si es Whisper local
            let jsonOutput = null;
            if (useLocalWhisper) {
                jsonOutput = generateTranscriptionJSON(transcription, {
                    filename: req.file.originalname,
                    size: req.file.size
                });
            }
            
            // Agregar información del método usado
            transcription.method = useLocalWhisper ? 'local' : 'openai';
            transcription.jsonOutput = jsonOutput;
        } else {
            whisperStats.totalTranscriptions++;
            whisperStats.failedTranscriptions++;
        }

        res.json(transcription);

    } catch (error) {
        console.error('Error transcribiendo audio:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

app.post('/api/generate-qr', async (req, res) => {
    try {
        if (botInstance) {
            // Forzar regeneración del QR desconectando y reconectando
            await safeDestroyBot();
            
            // Reinicializar el bot
            setTimeout(async () => {
                await initializeBot();
            }, 3000);
            
            res.json({ 
                success: true, 
                message: 'QR regenerado',
                qr: qrCode 
            });
        } else {
            res.status(400).json({ 
                success: false, 
                message: 'Bot no inicializado' 
            });
        }
    } catch (error) {
        console.error('Error al generar QR:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error interno del servidor' 
        });
    }
});

app.post('/api/disconnect', async (req, res) => {
    try {
        if (botInstance) {
            await safeDestroyBot();
            
            // Detener Vite al desconectar el bot
            stopVite();
            
            res.json({ 
                success: true, 
                message: 'Bot desconectado y Vite detenido' 
            });
        } else {
            res.status(400).json({ 
                success: false, 
                message: 'Bot no inicializado' 
            });
        }
    } catch (error) {
        console.error('Error al desconectar:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error interno del servidor' 
        });
    }
});

app.post('/api/clean-sessions', (req, res) => {
    try {
        cleanSessions();
        res.json({ 
            success: true, 
            message: 'Sesiones limpiadas' 
        });
    } catch (error) {
        console.error('Error limpiando sesiones:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error interno del servidor' 
        });
    }
});

app.post('/api/restart-bot', async (req, res) => {
    try {
        if (botInstance) {
            await safeDestroyBot();
        }
        await initializeBot();
        res.json({ 
            success: true, 
            message: 'Bot reiniciado' 
        });
    } catch (error) {
        console.error('Error reiniciando bot:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error interno del servidor' 
        });
    }
});

// Nuevas rutas para controlar Vite
app.post('/api/vite/start', (req, res) => {
    try {
        if (!viteStarted) {
            startVite();
            res.json({ 
                success: true, 
                message: 'Vite iniciado manualmente' 
            });
        } else {
            res.json({ 
                success: false, 
                message: 'Vite ya está ejecutándose' 
            });
        }
    } catch (error) {
        console.error('Error iniciando Vite:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error interno del servidor' 
        });
    }
});

app.post('/api/vite/stop', (req, res) => {
    try {
        if (viteStarted) {
            stopVite();
            res.json({ 
                success: true, 
                message: 'Vite detenido' 
            });
        } else {
            res.json({ 
                success: false, 
                message: 'Vite no está ejecutándose' 
            });
        }
    } catch (error) {
        console.error('Error deteniendo Vite:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error interno del servidor' 
        });
    }
});

app.get('/api/vite/status', (req, res) => {
    res.json({
        success: true,
        viteStatus: viteStarted ? 'running' : 'stopped',
        vitePort: VITE_PORT,
        viteUrl: `http://localhost:${VITE_PORT}`
    });
});

// Ruta para limpiar el estado del QR
app.post('/api/clear-qr', (req, res) => {
    clearQRState();
    res.json({
        success: true,
        message: 'Estado del QR limpiado',
        status: botStatus,
        qr: qrCode,
        qrGenerated: qrGenerated,
        hasQR: !!qrCode
    });
});

// Ruta para obtener el estado completo del bot
app.get('/api/bot/status', (req, res) => {
    res.json({
        success: true,
        status: botStatus,
        qr: qrCode,
        qrGenerated: qrGenerated,
        hasQR: !!qrCode, // Agregar esta propiedad
        viteStarted: viteStarted,
        lastConnection: lastConnection,
        messageCount: messageCount,
        conversationCount: conversationCount,
        uptime: Date.now() - startTime
    });
});

// Ruta para obtener el QR actual
app.get('/api/qr', (req, res) => {
    if (qrCode) {
        res.json({
            success: true,
            qr: qrCode,
            status: botStatus,
            qrGenerated: qrGenerated
        });
    } else {
        res.status(404).json({
            success: false,
            message: 'QR no disponible'
        });
    }
});



// Manejo de errores 404
app.use((req, res) => {
    res.status(404).json({ 
        success: false, 
        message: 'Ruta no encontrada' 
    });
});

// Inicializar el bot y el servidor
async function startServer() {
    try {
        // Conectar a MongoDB Atlas
        const mongoConnected = await connectToMongoDB();
        if (!mongoConnected) {
            console.log('⚠️ MongoDB no disponible, continuando sin base de datos...');
        }
        
        // Inicializar el bot
        await initializeBot();
        
        // Iniciar el servidor
        app.listen(PORT, () => {
            console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
            console.log(`🔧 Panel de control: http://localhost:${PORT}`);
            console.log(`📱 Estado del bot: ${botStatus}`);
            console.log(`🚀 Tecnología: whatsapp-web.js optimizado`);
            console.log(`⚡ Vite se iniciará automáticamente después de conectar WhatsApp`);
            console.log(`🎤 Whisper integrado para transcripción de audio`);
            console.log(`🗄️ MongoDB: ${mongoConnected ? 'Conectado' : 'No disponible'}`);
        });
        
    } catch (error) {
        console.error('❌ Error al iniciar el servidor:', error);
        process.exit(1);
    }
}

// Manejo de señales para cierre limpio
process.on('SIGINT', async () => {
    console.log('\n🛑 Cerrando servidor...');
    if (botInstance) {
        try {
            await safeDestroyBot();
            console.log('✅ Bot desconectado correctamente');
        } catch (error) {
            console.error('❌ Error al desconectar el bot:', error);
        }
    }
    
    // Detener Vite
    stopVite();
    
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('\n🛑 Señal SIGTERM recibida, cerrando...');
    if (botInstance) {
        try {
            await safeDestroyBot();
        } catch (error) {
            console.error('Error al desconectar:', error);
        }
    }
    
    // Detener Vite
    stopVite();
    
    process.exit(0);
});

// Iniciar el servidor
startServer();
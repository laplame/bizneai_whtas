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
const { transcribeAudio, transcribeAudioAutoLanguage, getUsageStats } = require('./config/openai');

// Importar configuración de Whisper Local
const { transcribeWithLocalWhisper, generateTranscriptionJSON } = require('./config/whisper-local');

// Importar rutas de mensajes
const messagesRoutes = require('./routes/messages');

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
app.use(express.static(path.join(__dirname, 'public')));

// Rutas de API
app.use('/api/messages', messagesRoutes);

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

// Estadísticas de Whisper
let whisperStats = {
    totalTranscriptions: 0,
    successfulTranscriptions: 0,
    failedTranscriptions: 0,
    totalAudioDuration: 0,
    lastTranscription: null
};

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
            
            return {
                success: true,
                text: transcription.text,
                language: transcription.language,
                duration: transcription.duration,
                model: transcription.model,
                method: useLocalWhisper ? 'local' : 'openai',
                jsonOutput: jsonOutput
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

// Función para inicializar el bot con whatsapp-web.js optimizado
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
        
        // Evento cuando se genera el QR
        botInstance.on('qr', async (qr) => {
            console.log('📱 Código QR generado');
            qrGenerated = true;
            
            // Generar QR como imagen base64
            const qrImage = await generateQRImage(qr);
            if (qrImage) {
                qrCode = qrImage;
                botStatus = 'qr_ready';
                console.log('✅ QR convertido a imagen base64');
            }
        });
        
        // Evento cuando el cliente está listo
        botInstance.on('ready', () => {
            console.log('✅ Bot conectado y listo');
            botStatus = 'connected';
            lastConnection = new Date();
            qrCode = null;
            qrGenerated = false;
            
            // Iniciar Vite automáticamente después de conectar WhatsApp
            console.log('🎯 WhatsApp conectado, iniciando sistema de desarrollo Vite...');
            startVite();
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
                    // Mensaje de texto normal
                    responseText = `🙌 Hola! Soy un bot de WhatsApp con Whisper integrado.\n\n📝 **Tu mensaje:** ${message.body}\n\n🎤 **Funcionalidades:**\n• Procesa mensajes de texto\n• Transcribe mensajes de voz con IA\n• Respuestas automáticas inteligentes`;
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
                        await botInstance.destroy();
                        botStatus = 'offline';
                        console.log('🔄 Reiniciando bot después de error de contexto...');
                        setTimeout(initializeBot, 10000);
                    } catch (destroyError) {
                        console.error('❌ Error al destruir bot:', destroyError);
                    }
                }, 5000);
            }
        });
        
        // Inicializar el cliente con reintentos
        let retryCount = 0;
        const maxRetries = 3;
        
        while (retryCount < maxRetries) {
            try {
                console.log(`🔄 Intento ${retryCount + 1} de ${maxRetries} para inicializar el bot...`);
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
                if (botInstance) {
                    try {
                        await botInstance.destroy();
                    } catch (destroyError) {
                        console.log('⚠️ Error al destruir instancia anterior:', destroyError.message);
                    }
                }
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
            await botInstance.destroy();
            botStatus = 'offline';
            qrCode = null;
            qrGenerated = false;
            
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
            await botInstance.destroy();
            botStatus = 'offline';
            qrCode = null;
            qrGenerated = false;
            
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
            await botInstance.destroy();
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

// Ruta para el panel de control
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Ruta principal
app.get('/', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Bot WhatsApp - Panel de Control</title>
            <style>
                body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
                .status { color: #25d366; font-size: 24px; margin: 20px 0; }
                .link { color: #667eea; text-decoration: none; font-size: 18px; }
                .link:hover { text-decoration: underline; }
                .tech { color: #ff6b6b; font-size: 18px; margin: 20px 0; }
                .vite { color: #646cff; font-size: 18px; margin: 20px 0; }
                .whisper { color: #10b981; font-size: 18px; margin: 20px 0; }
            </style>
        </head>
        <body>
            <h1>🤖 Bot WhatsApp</h1>
            <div class="status">✅ Servidor activo y funcionando</div>
            <div class="tech">🚀 Tecnología: whatsapp-web.js optimizado</div>
            <div class="vite">⚡ Vite: ${viteStarted ? 'Ejecutándose' : 'Detenido'}</div>
            <div class="whisper">🎤 Whisper: Integrado y funcionando</div>
            <p>El bot está ejecutándose en segundo plano</p>
            <a href="/admin" class="link">🔧 Ir al Panel de Control</a>
            <br><br>
            <small>Estado del bot: ${botStatus} | Vite: ${viteStarted ? 'ON' : 'OFF'} | Whisper: ✅</small>
        </body>
        </html>
    `);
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
        // Inicializar el bot
        await initializeBot();
        
        // Iniciar el servidor
        app.listen(PORT, () => {
            console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
            console.log(`🔧 Panel de control: http://localhost:${PORT}/admin`);
            console.log(`📱 Estado del bot: ${botStatus}`);
            console.log(`🚀 Tecnología: whatsapp-web.js optimizado`);
            console.log(`⚡ Vite se iniciará automáticamente después de conectar WhatsApp`);
            console.log(`🎤 Whisper integrado para transcripción de audio`);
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
            await botInstance.destroy();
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
            await botInstance.destroy();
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

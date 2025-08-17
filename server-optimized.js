const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// Importar whatsapp-web.js optimizado
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Variables globales para el bot
let botInstance = null;
let qrCode = null;
let botStatus = 'offline';
let lastConnection = null;
let qrGenerated = false;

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

// Función para inicializar el bot con whatsapp-web.js optimizado
async function initializeBot() {
    try {
        console.log('🚀 Inicializando bot de WhatsApp con whatsapp-web.js optimizado...');
        botStatus = 'connecting';
        
        // Limpiar sesiones anteriores si existen
        const sessionDir = path.join(__dirname, '.wwebjs_auth');
        if (fs.existsSync(sessionDir)) {
            try {
                fs.rmSync(sessionDir, { recursive: true, force: true });
                console.log('🧹 Sesiones anteriores limpiadas');
            } catch (error) {
                console.log('⚠️ No se pudieron limpiar sesiones anteriores:', error.message);
            }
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
                    '--disable-javascript',
                    '--disable-web-security',
                    '--disable-features=VizDisplayCompositor'
                ],
                timeout: 60000,
                protocolTimeout: 60000
            },
            webVersion: '2.2402.5',
            webVersionCache: {
                type: 'local'
            }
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
                console.log('📏 Longitud del QR original:', qr.length);
                console.log('📏 Longitud del QR imagen:', qrImage.length);
            }
        });
        
        // Evento cuando el cliente está listo
        botInstance.on('ready', () => {
            console.log('✅ Bot conectado y listo');
            botStatus = 'connected';
            lastConnection = new Date();
            qrCode = null;
            qrGenerated = false;
        });
        
        // Evento cuando se desconecta
        botInstance.on('disconnected', (reason) => {
            console.log('❌ Bot desconectado:', reason);
            botStatus = 'offline';
            qrCode = null;
            qrGenerated = false;
        });
        
        // Evento para mensajes entrantes
        botInstance.on('message', async (message) => {
            if (!message.fromMe) {
                console.log('📨 Mensaje recibido:', message.body);
                
                // Respuesta automática simple
                try {
                    await message.reply('🙌 Hola! Soy un bot de WhatsApp optimizado. Tu mensaje: ' + message.body);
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
        
        // Inicializar el cliente
        await botInstance.initialize();
        
        console.log('✅ Bot inicializado correctamente con whatsapp-web.js optimizado');
        
    } catch (error) {
        console.error('❌ Error al inicializar el bot:', error);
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
        qrGenerated: qrGenerated
    });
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
            res.json({ 
                success: true, 
                message: 'Bot desconectado' 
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

app.get('/api/stats', (req, res) => {
    try {
        // Leer estadísticas del archivo de base de datos
        const dbPath = path.join(__dirname, 'db.json');
        let stats = { messages: 0, conversations: 0 };
        
        if (fs.existsSync(dbPath)) {
            const dbData = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
            stats = {
                messages: dbData.messages ? dbData.messages.length : 0,
                conversations: dbData.conversations ? dbData.conversations.length : 0,
                lastUpdate: new Date().toISOString()
            };
        }
        
        res.json({
            success: true,
            stats: stats,
            botStatus: botStatus,
            uptime: process.uptime(),
            qrGenerated: qrGenerated
        });
    } catch (error) {
        console.error('Error al obtener estadísticas:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error al obtener estadísticas' 
        });
    }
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
            <title>Bot WhatsApp - Servidor Optimizado</title>
            <style>
                body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
                .status { color: #25d366; font-size: 24px; margin: 20px 0; }
                .link { color: #667eea; text-decoration: none; font-size: 18px; }
                .link:hover { text-decoration: underline; }
                .tech { color: #ff6b6b; font-size: 18px; margin: 20px 0; }
            </style>
        </head>
        <body>
            <h1>🤖 Bot WhatsApp</h1>
            <div class="status">✅ Servidor activo y funcionando</div>
            <div class="tech">🚀 Tecnología: whatsapp-web.js optimizado</div>
            <p>El bot está ejecutándose en segundo plano</p>
            <a href="/admin" class="link">🔧 Ir al Panel de Control</a>
            <br><br>
            <small>Estado del bot: ${botStatus}</small>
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
    process.exit(0);
});

// Iniciar el servidor
startServer();

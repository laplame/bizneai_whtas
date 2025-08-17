const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// Importar Baileys (alternativa a whatsapp-web.js)
const { default: makeWASocket, DisconnectReason, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const { Boom } = require('@hapi/boom');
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
        const qrDataUrl = await qrcode.toDataURL(qrString);
        return qrDataUrl;
    } catch (error) {
        console.error('Error generando QR como imagen:', error);
        return null;
    }
}

// Función para inicializar el bot con Baileys
async function initializeBot() {
    try {
        console.log('🚀 Inicializando bot de WhatsApp con Baileys...');
        botStatus = 'connecting';
        
        // Crear directorio para la autenticación si no existe
        const authDir = path.join(__dirname, 'auth_info_baileys');
        if (!fs.existsSync(authDir)) {
            fs.mkdirSync(authDir, { recursive: true });
        }
        
        // Usar estado de autenticación multi-archivo
        const { state, saveCreds } = await useMultiFileAuthState(authDir);
        
        // Crear conexión de WhatsApp
        botInstance = makeWASocket({
            auth: state,
            printQRInTerminal: false,
            browser: ['Bot WhatsApp', 'Chrome', '1.0.0']
        });
        
        // Evento cuando se genera el QR
        botInstance.ev.on('connection.update', async (update) => {
            const { connection, lastDisconnect, qr } = update;
            
            if (qr) {
                console.log('📱 Código QR generado');
                qrGenerated = true;
                
                // Generar QR como imagen base64
                const qrImage = await generateQRImage(qr);
                if (qrImage) {
                    qrCode = qrImage;
                    botStatus = 'qr_ready';
                    console.log('✅ QR convertido a imagen base64');
                }
            }
            
            if (connection === 'close') {
                const shouldReconnect = (lastDisconnect?.error instanceof Boom)?.output?.statusCode !== DisconnectReason.loggedOut;
                console.log('❌ Conexión cerrada debido a:', lastDisconnect?.error, ', reconectando:', shouldReconnect);
                
                if (shouldReconnect) {
                    botStatus = 'offline';
                    qrCode = null;
                    qrGenerated = false;
                    // Intentar reconectar después de 5 segundos
                    setTimeout(initializeBot, 5000);
                } else {
                    botStatus = 'offline';
                    qrCode = null;
                    qrGenerated = false;
                }
            } else if (connection === 'open') {
                console.log('✅ Bot conectado y listo');
                botStatus = 'connected';
                lastConnection = new Date();
                qrCode = null;
                qrGenerated = false;
            }
        });
        
        // Evento para mensajes entrantes
        botInstance.ev.on('messages.upsert', async (m) => {
            const msg = m.messages[0];
            if (!msg.key.fromMe && m.type === 'notify') {
                console.log('📨 Mensaje recibido:', msg.message);
                
                // Aquí puedes implementar la lógica de respuesta del bot
                // Por ahora solo enviamos un eco
                try {
                    await botInstance.sendMessage(msg.key.remoteJid, {
                        text: '🙌 Hola! Soy un bot de WhatsApp creado con Baileys. Tu mensaje: ' + (msg.message?.conversation || 'Mensaje no reconocido')
                    });
                } catch (error) {
                    console.error('Error enviando mensaje:', error);
                }
            }
        });
        
        // Guardar credenciales cuando se actualicen
        botInstance.ev.on('creds.update', saveCreds);
        
        console.log('✅ Bot inicializado correctamente con Baileys');
        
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
            botInstance.end();
            botStatus = 'offline';
            qrCode = null;
            qrGenerated = false;
            
            // Reinicializar el bot
            setTimeout(async () => {
                await initializeBot();
            }, 2000);
            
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
            botInstance.end();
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
            <title>Bot WhatsApp - Servidor Activo (Baileys)</title>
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
            <div class="tech">🚀 Tecnología: Baileys (Alternativa a whatsapp-web.js)</div>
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
            console.log(`🚀 Tecnología: Baileys (Alternativa a whatsapp-web.js)`);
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
            botInstance.end();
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
            botInstance.end();
        } catch (error) {
            console.error('Error al desconectar:', error);
        }
    }
    process.exit(0);
});

// Iniciar el servidor
startServer();

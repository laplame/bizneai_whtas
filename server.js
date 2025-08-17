const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// Importar el bot de WhatsApp
const { createBot, createProvider, createFlow, addKeyword } = require('@bot-whatsapp/bot');
const WebWhatsappProvider = require('@bot-whatsapp/provider/web-whatsapp');
const JsonFileAdapter = require('@bot-whatsapp/database/json');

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

// Flujos del bot (copiados de app.js)
const flowSecundario = addKeyword(['2', 'siguiente']).addAnswer(['📄 Aquí tenemos el flujo secundario']);

const flowDocs = addKeyword(['doc', 'documentacion', 'documentación']).addAnswer(
    [
        '📄 Aquí encontras las documentación recuerda que puedes mejorarla',
        'https://bot-whatsapp.netlify.app/',
        '\n*2* Para siguiente paso.',
    ],
    null,
    null,
    [flowSecundario]
);

const flowTuto = addKeyword(['tutorial', 'tuto']).addAnswer(
    [
        '🙌 Aquí encontras un ejemplo rapido',
        'https://bot-whatsapp.netlify.app/docs/example/',
        '\n*2* Para siguiente paso.',
    ],
    null,
    null,
    [flowSecundario]
);

const flowGracias = addKeyword(['gracias', 'grac']).addAnswer(
    [
        '🚀 Puedes aportar tu granito de arena a este proyecto',
        '[*opencollective*] https://opencollective.com/bot-whatsapp',
        '[*buymeacoffee*] https://www.buymeacoffee.com/leifermendez',
        '[*patreon*] https://www.patreon.com/leifermendez',
        '\n*2* Para siguiente paso.',
    ],
    null,
    null,
    [flowSecundario]
);

const flowDiscord = addKeyword(['discord']).addAnswer(
    ['🤪 Únete al discord', 'https://link.codigoencasa.com/DISCORD', '\n*2* Para siguiente paso.'],
    null,
    null,
    [flowSecundario]
);

const flowPrincipal = addKeyword(['hola', 'ole', 'alo'])
    .addAnswer('🙌 Hola bienvenido a este *Chatbot*')
    .addAnswer(
        [
            'te comparto los siguientes links de interes sobre el proyecto',
            '👉 *doc* para ver la documentación',
            '👉 *gracias*  para ver la lista de videos',
            '👉 *discord* unirte al discord',
        ],
        null,
        null,
        [flowDocs, flowGracias, flowTuto, flowDiscord]
    );

// Función para inicializar el bot
async function initializeBot() {
    try {
        console.log('🚀 Inicializando bot de WhatsApp...');
        botStatus = 'connecting';
        
        const adapterDB = new JsonFileAdapter();
        const adapterFlow = createFlow([flowPrincipal]);
        
        // Configuración para evitar problemas de archivos bloqueados
        const adapterProvider = createProvider(WebWhatsappProvider, {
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
                    '--disable-renderer-backgrounding'
                ]
            }
        });

        botInstance = createBot({
            flow: adapterFlow,
            provider: adapterProvider,
            database: adapterDB,
        });

        // Eventos del bot
        adapterProvider.on('qr', (qr) => {
            console.log('📱 Código QR generado');
            // Convertir el QR a una URL de imagen base64
            qrCode = `data:image/png;base64,${qr}`;
            botStatus = 'qr_ready';
            console.log('✅ QR convertido a imagen base64');
        });

        // Evento alternativo para QR
        adapterProvider.on('qr', (qr) => {
            console.log('📱 Código QR generado (evento alternativo)');
            if (qr && typeof qr === 'string') {
                qrCode = `data:image/png;base64,${qr}`;
                botStatus = 'qr_ready';
                console.log('✅ QR convertido a imagen base64 (alternativo)');
            }
        });

        // Evento para cuando el cliente está listo
        adapterProvider.on('ready', () => {
            console.log('✅ Bot conectado y listo');
            botStatus = 'connected';
            lastConnection = new Date();
            qrCode = null;
        });

        // Evento para cuando se desconecta
        adapterProvider.on('disconnected', () => {
            console.log('❌ Bot desconectado');
            botStatus = 'offline';
            qrCode = null;
        });

        // Evento para errores de autenticación
        adapterProvider.on('auth_failure', (error) => {
            console.error('❌ Error de autenticación:', error);
            botStatus = 'offline';
        });

        // Evento para cuando se genera un nuevo QR
        adapterProvider.on('qr', (qr) => {
            console.log('📱 Nuevo código QR generado');
            if (qr && typeof qr === 'string') {
                qrCode = `data:image/png;base64,${qr}`;
                botStatus = 'qr_ready';
                console.log('✅ Nuevo QR convertido a imagen base64');
            }
        });

        adapterProvider.on('ready', () => {
            console.log('✅ Bot conectado y listo');
            botStatus = 'connected';
            lastConnection = new Date();
            qrCode = null;
        });

        adapterProvider.on('disconnected', () => {
            console.log('❌ Bot desconectado');
            botStatus = 'offline';
            qrCode = null;
        });

        adapterProvider.on('auth_failure', (error) => {
            console.error('❌ Error de autenticación:', error);
            botStatus = 'offline';
        });

        console.log('✅ Bot inicializado correctamente');
        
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
        botReady: botStatus === 'connected'
    });
});

app.post('/api/generate-qr', async (req, res) => {
    try {
        if (botInstance && botInstance.provider) {
            // Forzar regeneración del QR
            await botInstance.provider.disconnect();
            await botInstance.provider.connect();
            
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
        if (botInstance && botInstance.provider) {
            await botInstance.provider.disconnect();
            botStatus = 'offline';
            qrCode = null;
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
            uptime: process.uptime()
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
            status: botStatus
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
            <title>Bot WhatsApp - Servidor Activo</title>
            <style>
                body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
                .status { color: #25d366; font-size: 24px; margin: 20px 0; }
                .link { color: #667eea; text-decoration: none; font-size: 18px; }
                .link:hover { text-decoration: underline; }
            </style>
        </head>
        <body>
            <h1>🤖 Bot WhatsApp</h1>
            <div class="status">✅ Servidor activo y funcionando</div>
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
        });
        
    } catch (error) {
        console.error('❌ Error al iniciar el servidor:', error);
        process.exit(1);
    }
}

// Manejo de señales para cierre limpio
process.on('SIGINT', async () => {
    console.log('\n🛑 Cerrando servidor...');
    if (botInstance && botInstance.provider) {
        try {
            await botInstance.provider.disconnect();
            console.log('✅ Bot desconectado correctamente');
        } catch (error) {
            console.error('❌ Error al desconectar el bot:', error);
        }
    }
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('\n🛑 Señal SIGTERM recibida, cerrando...');
    if (botInstance && botInstance.provider) {
        try {
            await botInstance.provider.disconnect();
        } catch (error) {
            console.error('Error al desconectar:', error);
        }
    }
    process.exit(0);
});

// Iniciar el servidor
startServer();

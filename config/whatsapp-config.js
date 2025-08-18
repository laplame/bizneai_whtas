// Configuración optimizada para WhatsApp Web.js
module.exports = {
    // Configuración del cliente
    client: {
        authStrategy: {
            clientId: 'bot-whatsapp-optimized',
            dataPath: '.wwebjs_auth'
        },
        
        // Configuración de Puppeteer optimizada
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
                '--no-default-browser-check',
                '--disable-default-apps',
                '--disable-web-security',
                '--allow-running-insecure-content',
                '--disable-features=VizDisplayCompositor'
            ],
            timeout: 120000,
            protocolTimeout: 120000,
            waitForInitialPage: true
        },
        
        // Configuración de WhatsApp Web
        webVersion: '2.2402.5',
        webVersionCache: {
            type: 'local'
        },
        
        // Configuraciones adicionales
        takeoverOnConflict: true,
        takeoverTimeoutMs: 10000,
        
        // Configuración de reconexión
        restartOnAuthFail: true,
        maxQrCodeRetries: 5
    },
    
    // Configuración de reintentos
    retry: {
        maxAttempts: 3,
        delayBetweenAttempts: 5000,
        backoffMultiplier: 2
    },
    
    // Configuración de timeouts
    timeouts: {
        connection: 120000,
        qrGeneration: 60000,
        authentication: 180000
    },
    
    // Configuración de logging
    logging: {
        enabled: true,
        level: 'info',
        includeTimestamps: true
    }
};

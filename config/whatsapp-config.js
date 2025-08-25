// Configuración optimizada para WhatsApp Web.js
module.exports = {
    // Configuración del cliente
    client: {
        authStrategy: {
            clientId: `bot-whatsapp-optimized-${Date.now()}`,
            dataPath: `.wwebjs_auth-${Date.now()}`
        },
        
        // Configuración de Puppeteer optimizada
        puppeteer: {
            headless: true,
            // Usar Puppeteer en lugar de puppeteer-core
            executablePath: process.env.CHROME_PATH || undefined,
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
                '--disable-features=VizDisplayCompositor',
                '--single-process',
                '--no-zygote',
                '--disable-background-networking',
                '--disable-background-timer-throttling',
                '--disable-backgrounding-occluded-windows',
                '--disable-breakpad',
                '--disable-client-side-phishing-detection',
                '--disable-component-extensions-with-background-pages',
                '--disable-default-apps',
                '--disable-dev-shm-usage',
                '--disable-extensions',
                '--disable-features=Translate,BackForwardCache,AcceptCHFrame,AvoidUnnecessaryBeforeUnloadCheckSync',
                '--disable-hang-monitor',
                '--disable-ipc-flooding-protection',
                '--disable-popup-blocking',
                '--disable-prompt-on-repost',
                '--disable-renderer-backgrounding',
                '--disable-sync',
                '--force-color-profile=srgb',
                '--metrics-recording-only',
                '--no-first-run',
                '--enable-automation',
                '--password-store=basic',
                '--use-mock-keychain',
                '--enable-blink-features=IdleDetection',
                '--export-tagged-pdf',
                '--headless',
                '--hide-scrollbars',
                '--mute-audio',
                '--about:blank',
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
                '--no-default-browser-check',
                '--disable-default-apps',
                '--user-agent=Mozilla/5.0 (Macintosh; Intel Mac OS X 10_14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/101.0.4951.67 Safari/537.36',
                '--disable-blink-features=AutomationControlled',
                '--remote-debugging-port=0'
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
        takeoverOnConflict: false,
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

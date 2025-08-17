const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const fs = require('fs');
const path = require('path');

// Función para debuggear el QR de Baileys
async function debugBaileysQR() {
    try {
        console.log('🔍 Debuggeando QR de Baileys...');
        
        // Crear directorio para la autenticación si no existe
        const authDir = path.join(__dirname, 'auth_info_baileys_debug');
        if (!fs.existsSync(authDir)) {
            fs.mkdirSync(authDir, { recursive: true });
        }
        
        // Usar estado de autenticación multi-archivo
        const { state, saveCreds } = await useMultiFileAuthState(authDir);
        
        console.log('✅ Estado de autenticación creado');
        
        // Crear conexión de WhatsApp
        const botInstance = makeWASocket({
            auth: state,
            printQRInTerminal: true, // Mostrar QR en terminal para debug
            browser: ['Bot WhatsApp Debug', 'Chrome', '1.0.0']
        });
        
        console.log('✅ Conexión de WhatsApp creada');
        
        // Evento cuando se genera el QR
        botInstance.ev.on('connection.update', async (update) => {
            const { connection, lastDisconnect, qr } = update;
            
            if (qr) {
                console.log('\n📱 === CÓDIGO QR GENERADO ===');
                console.log('🔍 Tipo de dato:', typeof qr);
                console.log('📏 Longitud del string:', qr.length);
                console.log('📱 Contenido del QR:', qr);
                console.log('🔍 Primeros 50 caracteres:', qr.substring(0, 50));
                console.log('🔍 Últimos 50 caracteres:', qr.substring(qr.length - 50));
                
                // Verificar si el QR tiene el formato esperado
                if (qr.includes('@')) {
                    console.log('✅ QR contiene @ (formato WhatsApp válido)');
                } else {
                    console.log('⚠️ QR no contiene @ (formato inusual)');
                }
                
                // Verificar si el QR tiene la longitud típica
                if (qr.length > 20 && qr.length < 100) {
                    console.log('✅ Longitud del QR parece normal');
                } else {
                    console.log('⚠️ Longitud del QR inusual:', qr.length);
                }
                
                console.log('📱 === FIN DEL QR ===\n');
                
                // Guardar el QR en un archivo para análisis
                fs.writeFileSync('debug-qr.txt', qr);
                console.log('💾 QR guardado en debug-qr.txt');
                
                // Terminar después de capturar el QR
                setTimeout(() => {
                    console.log('🛑 Terminando debug...');
                    botInstance.end();
                    process.exit(0);
                }, 5000);
            }
            
            if (connection === 'open') {
                console.log('✅ Bot conectado (no se generó QR)');
                process.exit(0);
            }
        });
        
        // Guardar credenciales cuando se actualicen
        botInstance.ev.on('creds.update', saveCreds);
        
        // Timeout de seguridad
        setTimeout(() => {
            console.log('⏰ Timeout alcanzado, terminando...');
            botInstance.end();
            process.exit(0);
        }, 30000);
        
    } catch (error) {
        console.error('❌ Error en debug:', error);
        process.exit(1);
    }
}

// Ejecutar el debug
debugBaileysQR();

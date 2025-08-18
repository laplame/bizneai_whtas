#!/usr/bin/env node

const { Client, LocalAuth } = require('whatsapp-web.js');
const path = require('path');
const fs = require('fs');

console.log('🔍 Diagnóstico de WhatsApp Web.js');
console.log('==================================');
console.log('');

async function diagnoseWhatsApp() {
    try {
        console.log('📋 Verificando dependencias...');
        
        // Verificar versión de Node.js
        const nodeVersion = process.version;
        console.log(`✅ Node.js: ${nodeVersion}`);
        
        // Verificar versión de whatsapp-web.js
        const whatsappVersion = require('whatsapp-web.js/package.json').version;
        console.log(`✅ whatsapp-web.js: ${whatsappVersion}`);
        
        // Verificar versión de puppeteer
        const puppeteerVersion = require('puppeteer/package.json').version;
        console.log(`✅ Puppeteer: ${puppeteerVersion}`);
        
        console.log('');
        console.log('🔧 Verificando configuración del sistema...');
        
        // Verificar directorio de autenticación
        const authDir = path.join(__dirname, '.wwebjs_auth');
        if (fs.existsSync(authDir)) {
            console.log(`✅ Directorio de auth: ${authDir}`);
            const authFiles = fs.readdirSync(authDir);
            console.log(`   📁 Archivos de sesión: ${authFiles.length}`);
        } else {
            console.log(`⚠️ Directorio de auth no existe: ${authDir}`);
        }
        
        console.log('');
        console.log('🚀 Iniciando cliente de prueba...');
        
        // Crear cliente de prueba con configuración mínima
        const testClient = new Client({
            authStrategy: new LocalAuth({
                clientId: 'diagnostic-test',
                dataPath: path.join(__dirname, '.wwebjs_auth_test')
            }),
            puppeteer: {
                headless: true,
                args: [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-dev-shm-usage'
                ],
                timeout: 30000
            }
        });
        
        // Eventos de diagnóstico
        testClient.on('qr', (qr) => {
            console.log('📱 QR generado correctamente');
        });
        
        testClient.on('ready', () => {
            console.log('✅ Cliente de prueba conectado exitosamente');
            console.log('');
            console.log('🎯 DIAGNÓSTICO COMPLETADO - SISTEMA FUNCIONANDO');
            console.log('================================================');
            console.log('✅ Todas las dependencias están correctas');
            console.log('✅ La configuración es válida');
            console.log('✅ WhatsApp Web.js puede conectarse');
            console.log('');
            console.log('💡 El problema puede estar en:');
            console.log('   - Configuración específica del servidor');
            console.log('   - Conflictos de sesión');
            console.log('   - Problemas de red');
            console.log('');
            console.log('🔄 Cerrando cliente de prueba...');
            testClient.destroy();
        });
        
        testClient.on('auth_failure', (error) => {
            console.error('❌ Error de autenticación:', error.message);
            console.log('');
            console.log('🔧 SOLUCIONES RECOMENDADAS:');
            console.log('   1. Limpiar sesiones: node server.js --clean-sessions');
            console.log('   2. Verificar conexión a internet');
            console.log('   3. Revisar firewall/antivirus');
            testClient.destroy();
        });
        
        testClient.on('error', (error) => {
            console.error('❌ Error general:', error.message);
            console.log('');
            console.log('🔧 SOLUCIONES RECOMENDADAS:');
            console.log('   1. Actualizar dependencias: npm update');
            console.log('   2. Limpiar node_modules: rm -rf node_modules && npm install');
            console.log('   3. Verificar permisos del sistema');
            testClient.destroy();
        });
        
        // Inicializar con timeout
        const initPromise = testClient.initialize();
        const timeoutPromise = new Promise((_, reject) => {
            setTimeout(() => reject(new Error('Timeout de inicialización')), 60000);
        });
        
        await Promise.race([initPromise, timeoutPromise]);
        
    } catch (error) {
        console.error('❌ Error durante el diagnóstico:', error.message);
        console.log('');
        console.log('🔧 SOLUCIONES RECOMENDADAS:');
        console.log('   1. Verificar conexión a internet');
        console.log('   2. Actualizar Node.js a la versión LTS más reciente');
        console.log('   3. Limpiar cache de npm: npm cache clean --force');
        console.log('   4. Reinstalar dependencias: rm -rf node_modules package-lock.json && npm install');
        console.log('');
        console.log('📞 Si el problema persiste, revisa:');
        console.log('   - Logs del servidor');
        console.log('   - Configuración de firewall');
        console.log('   - Versiones de las dependencias');
    }
}

// Ejecutar diagnóstico
diagnoseWhatsApp();

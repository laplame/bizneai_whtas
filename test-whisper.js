#!/usr/bin/env node

/**
 * Script de prueba para Whisper Local
 * 
 * Este script prueba:
 * 1. Configuración de FFmpeg
 * 2. Conversión de audio
 * 3. Extracción de metadatos
 * 4. Generación de JSON
 */

const fs = require('fs');
const path = require('path');
const { 
    transcribeWithLocalWhisper, 
    generateTranscriptionJSON,
    convertAudioForWhisper,
    extractAudioMetadata 
} = require('./config/whisper-local');

// Colores para consola
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSuccess(message) {
    log(`✅ ${message}`, 'green');
}

function logError(message) {
    log(`❌ ${message}`, 'red');
}

function logInfo(message) {
    log(`ℹ️ ${message}`, 'blue');
}

function logWarning(message) {
    log(`⚠️ ${message}`, 'yellow');
}

async function testFFmpegConfiguration() {
    log('\n🔧 Probando configuración de FFmpeg...', 'cyan');
    
    try {
        const ffmpeg = require('fluent-ffmpeg');
        const ffmpegInstaller = require('@ffmpeg-installer/ffmpeg');
        
        logInfo(`FFmpeg instalado en: ${ffmpegInstaller.path}`);
        
        // Verificar que FFmpeg esté disponible
        ffmpeg.setFfmpegPath(ffmpegInstaller.path);
        
        logSuccess('FFmpeg configurado correctamente');
        return true;
        
    } catch (error) {
        logError(`Error configurando FFmpeg: ${error.message}`);
        return false;
    }
}

async function testAudioConversion() {
    log('\n🎵 Probando conversión de audio...', 'cyan');
    
    try {
        const testAudioPath = path.join(__dirname, 'temp', 'test_audio.wav');
        
        // Verificar si existe el archivo de prueba
        if (!fs.existsSync(testAudioPath)) {
            logWarning('Archivo de prueba no encontrado, creando uno nuevo...');
            const { createTestAudioFile } = require('./create-test-audio');
            createTestAudioFile();
        }
        
        // Leer archivo de audio real
        const testBuffer = fs.readFileSync(testAudioPath);
        logInfo(`Archivo de prueba cargado: ${(testBuffer.length / 1024).toFixed(2)} KB`);
        
        // Probar conversión
        const convertedAudio = await convertAudioForWhisper(testBuffer, 'wav');
        
        if (convertedAudio && convertedAudio.length > 0) {
            logSuccess(`Audio convertido exitosamente (${convertedAudio.length} bytes)`);
            return true;
        } else {
            logError('La conversión no produjo datos válidos');
            return false;
        }
        
    } catch (error) {
        logError(`Error en conversión de audio: ${error.message}`);
        return false;
    }
}

async function testMetadataExtraction() {
    log('\n📊 Probando extracción de metadatos...', 'cyan');
    
    try {
        const testAudioPath = path.join(__dirname, 'temp', 'test_audio.wav');
        
        if (!fs.existsSync(testAudioPath)) {
            logWarning('Archivo de prueba no encontrado, creando uno nuevo...');
            const { createTestAudioFile } = require('./create-test-audio');
            createTestAudioFile();
        }
        
        const testBuffer = fs.readFileSync(testAudioPath);
        const metadata = await extractAudioMetadata(testBuffer, 'test.wav');
        
        if (metadata) {
            logSuccess('Metadatos extraídos correctamente');
            logInfo(`Formato: ${metadata.format}`);
            logInfo(`Duración: ${metadata.duration}s`);
            logInfo(`Tamaño: ${metadata.size} bytes`);
            return true;
        } else {
            logError('No se pudieron extraer metadatos');
            return false;
        }
        
    } catch (error) {
        logError(`Error extrayendo metadatos: ${error.message}`);
        return false;
    }
}

async function testTranscription() {
    log('\n🎤 Probando transcripción...', 'cyan');
    
    try {
        const testAudioPath = path.join(__dirname, 'temp', 'test_audio.wav');
        
        if (!fs.existsSync(testAudioPath)) {
            logWarning('Archivo de prueba no encontrado, creando uno nuevo...');
            const { createTestAudioFile } = require('./create-test-audio');
            createTestAudioFile();
        }
        
        const testBuffer = fs.readFileSync(testAudioPath);
        const transcription = await transcribeWithLocalWhisper(testBuffer, 'test.wav');
        
        if (transcription.success) {
            logSuccess('Transcripción simulada exitosa');
            logInfo(`Texto: "${transcription.text}"`);
            logInfo(`Idioma: ${transcription.language}`);
            logInfo(`Modelo: ${transcription.model}`);
            logInfo(`Tiempo de procesamiento: ${transcription.processingTime}s`);
            return true;
        } else {
            logError(`Error en transcripción: ${transcription.error}`);
            return false;
        }
        
    } catch (error) {
        logError(`Error en transcripción: ${error.message}`);
        return false;
    }
}

async function testJSONGeneration() {
    log('\n📄 Probando generación de JSON...', 'cyan');
    
    try {
        const mockTranscription = {
            success: true,
            text: "Hola, este es un mensaje de prueba",
            language: "es",
            confidence: "0.85",
            model: "whisper-base-local",
            processingTime: "2.3"
        };
        
        const mockMetadata = {
            filename: "test.ogg",
            format: "ogg",
            duration: "5.2",
            size: "1024000",
            bitrate: "128000"
        };
        
        const jsonOutput = generateTranscriptionJSON(mockTranscription, mockMetadata);
        
        if (jsonOutput) {
            logSuccess('JSON generado correctamente');
            logInfo('Estructura del JSON:');
            console.log(JSON.stringify(jsonOutput, null, 2));
            return true;
        } else {
            logError('No se pudo generar JSON');
            return false;
        }
        
    } catch (error) {
        logError(`Error generando JSON: ${error.message}`);
        return false;
    }
}

async function testWhisperServer() {
    log('\n🌐 Probando servidor de Whisper...', 'cyan');
    
    try {
        const http = require('http');
        
        const options = {
            hostname: 'localhost',
            port: 3001,
            path: '/',
            method: 'GET',
            timeout: 5000
        };
        
        return new Promise((resolve) => {
            const req = http.request(options, (res) => {
                let data = '';
                
                res.on('data', (chunk) => {
                    data += chunk;
                });
                
                res.on('end', () => {
                    try {
                        const response = JSON.parse(data);
                        if (response.status === 'running') {
                            logSuccess('Servidor de Whisper respondiendo correctamente');
                            resolve(true);
                        } else {
                            logWarning(`Servidor de Whisper en estado: ${response.status}`);
                            resolve(false);
                        }
                    } catch (error) {
                        logError('Respuesta del servidor no es JSON válido');
                        resolve(false);
                    }
                });
            });
            
            req.on('error', (error) => {
                logWarning(`Servidor de Whisper no disponible: ${error.message}`);
                logInfo('Ejecuta "npm run whisper" para iniciar el servidor');
                resolve(false);
            });
            
            req.on('timeout', () => {
                logWarning('Timeout conectando al servidor de Whisper');
                resolve(false);
            });
            
            req.end();
        });
        
    } catch (error) {
        logError(`Error probando servidor: ${error.message}`);
        return false;
    }
}

async function runAllTests() {
    log('\n🚀 INICIANDO PRUEBAS DE WHISPER LOCAL', 'bright');
    log('=====================================\n', 'bright');
    
    const tests = [
        { name: 'Configuración de FFmpeg', fn: testFFmpegConfiguration },
        { name: 'Conversión de Audio', fn: testAudioConversion },
        { name: 'Extracción de Metadatos', fn: testMetadataExtraction },
        { name: 'Transcripción', fn: testTranscription },
        { name: 'Generación de JSON', fn: testJSONGeneration },
        { name: 'Servidor de Whisper', fn: testWhisperServer }
    ];
    
    let passedTests = 0;
    let totalTests = tests.length;
    
    for (const test of tests) {
        log(`\n🧪 Ejecutando: ${test.name}`, 'magenta');
        
        try {
            const result = await test.fn();
            if (result) {
                passedTests++;
            }
        } catch (error) {
            logError(`Error ejecutando ${test.name}: ${error.message}`);
        }
    }
    
    // Resumen final
    log('\n📊 RESUMEN DE PRUEBAS', 'bright');
    log('=====================', 'bright');
    log(`Pruebas pasadas: ${passedTests}/${totalTests}`, passedTests === totalTests ? 'green' : 'yellow');
    
    if (passedTests === totalTests) {
        logSuccess('🎉 ¡Todas las pruebas pasaron! El sistema está funcionando correctamente.');
    } else {
        logWarning(`⚠️ ${totalTests - passedTests} prueba(s) fallaron. Revisa los errores arriba.`);
    }
    
    // Recomendaciones
    log('\n💡 RECOMENDACIONES:', 'cyan');
    if (passedTests < totalTests) {
        logInfo('1. Verifica que todas las dependencias estén instaladas');
        logInfo('2. Asegúrate de que FFmpeg esté disponible');
        logInfo('3. Ejecuta "npm run whisper" para iniciar el servidor de Whisper');
        logInfo('4. Revisa los logs de error para más detalles');
    } else {
        logInfo('1. El sistema está listo para usar');
        logInfo('2. Ejecuta "npm run start:all" para iniciar ambos servidores');
        logInfo('3. Usa "npm run whisper" para solo el servidor de Whisper');
        logInfo('4. Consulta WHISPER_LOCAL_README.md para más información');
    }
}

// Ejecutar pruebas si se llama directamente
if (require.main === module) {
    runAllTests().catch((error) => {
        logError(`Error fatal en las pruebas: ${error.message}`);
        process.exit(1);
    });
}

module.exports = {
    testFFmpegConfiguration,
    testAudioConversion,
    testMetadataExtraction,
    testTranscription,
    testJSONGeneration,
    testWhisperServer,
    runAllTests
};

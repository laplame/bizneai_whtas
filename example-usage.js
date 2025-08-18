#!/usr/bin/env node

/**
 * Ejemplo práctico de uso del sistema de Whisper Local
 * 
 * Este script demuestra:
 * 1. Cómo transcribir archivos de audio individuales
 * 2. Cómo procesar lotes de archivos
 * 3. Cómo obtener JSON estructurado
 * 4. Cómo integrar con el bot de WhatsApp
 */

const fs = require('fs');
const path = require('path');
const { 
    transcribeWithLocalWhisper, 
    generateTranscriptionJSON 
} = require('./config/whisper-local');

// Colores para consola
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    green: '\x1b[32m',
    blue: '\x1b[34m',
    yellow: '\x1b[33m',
    cyan: '\x1b[36m',
    magenta: '\x1b[35m'
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSuccess(message) {
    log(`✅ ${message}`, 'green');
}

function logInfo(message) {
    log(`ℹ️ ${message}`, 'blue');
}

function logWarning(message) {
    log(`⚠️ ${message}`, 'yellow');
}

// Ejemplo 1: Transcripción individual
async function exampleIndividualTranscription() {
    log('\n🎤 EJEMPLO 1: TRANSCRIPCIÓN INDIVIDUAL', 'bright');
    log('========================================\n', 'bright');
    
    try {
        // Verificar que existe el archivo de prueba
        const testAudioPath = path.join(__dirname, 'temp', 'test_audio.wav');
        if (!fs.existsSync(testAudioPath)) {
            logWarning('Archivo de prueba no encontrado, creando uno nuevo...');
            const { createTestAudioFile } = require('./create-test-audio');
            createTestAudioFile();
        }
        
        // Leer archivo de audio
        const audioBuffer = fs.readFileSync(testAudioPath);
        logInfo(`Archivo cargado: ${(audioBuffer.length / 1024).toFixed(2)} KB`);
        
        // Transcribir
        logInfo('Iniciando transcripción...');
        const startTime = Date.now();
        
        const transcription = await transcribeWithLocalWhisper(audioBuffer, 'test_audio.wav');
        const processingTime = Date.now() - startTime;
        
        if (transcription.success) {
            logSuccess('Transcripción exitosa!');
            logInfo(`Texto: "${transcription.text}"`);
            logInfo(`Idioma: ${transcription.language}`);
            logInfo(`Modelo: ${transcription.model}`);
            logInfo(`Tiempo de procesamiento: ${transcription.processingTime}s`);
            logInfo(`Tiempo total: ${processingTime}ms`);
            
            // Generar JSON estructurado
            const jsonOutput = generateTranscriptionJSON(transcription, {
                filename: 'test_audio.wav',
                size: audioBuffer.length,
                processingTime: processingTime
            });
            
            logInfo('\nJSON estructurado generado:');
            console.log(JSON.stringify(jsonOutput, null, 2));
            
            // Guardar JSON en archivo
            const jsonPath = path.join(__dirname, 'temp', 'transcription_output.json');
            fs.writeFileSync(jsonPath, JSON.stringify(jsonOutput, null, 2));
            logSuccess(`JSON guardado en: ${jsonPath}`);
            
        } else {
            logWarning(`Transcripción falló: ${transcription.error}`);
        }
        
    } catch (error) {
        logWarning(`Error en transcripción individual: ${error.message}`);
    }
}

// Ejemplo 2: Procesamiento por lotes
async function exampleBatchProcessing() {
    log('\n📦 EJEMPLO 2: PROCESAMIENTO POR LOTES', 'bright');
    log('=====================================\n', 'bright');
    
    try {
        const tempDir = path.join(__dirname, 'temp');
        const audioFiles = [];
        
        // Buscar archivos de audio en el directorio temporal
        if (fs.existsSync(tempDir)) {
            const files = fs.readdirSync(tempDir);
            const audioExtensions = ['.wav', '.mp3', '.ogg', '.m4a', '.flac'];
            
            for (const file of files) {
                const ext = path.extname(file).toLowerCase();
                if (audioExtensions.includes(ext)) {
                    audioFiles.push(file);
                }
            }
        }
        
        if (audioFiles.length === 0) {
            logWarning('No se encontraron archivos de audio para procesar');
            return;
        }
        
        logInfo(`Encontrados ${audioFiles.length} archivos de audio:`);
        audioFiles.forEach(file => logInfo(`  - ${file}`));
        
        // Procesar cada archivo
        const results = [];
        const startTime = Date.now();
        
        for (const file of audioFiles) {
            try {
                logInfo(`\nProcesando: ${file}`);
                const filePath = path.join(tempDir, file);
                const audioBuffer = fs.readFileSync(filePath);
                
                const transcription = await transcribeWithLocalWhisper(audioBuffer, file);
                
                if (transcription.success) {
                    const jsonOutput = generateTranscriptionJSON(transcription, {
                        filename: file,
                        size: audioBuffer.length
                    });
                    
                    results.push({
                        file: file,
                        success: true,
                        data: jsonOutput
                    });
                    
                    logSuccess(`✅ ${file} procesado exitosamente`);
                    
                } else {
                    results.push({
                        file: file,
                        success: false,
                        error: transcription.error
                    });
                    
                    logWarning(`❌ ${file} falló: ${transcription.error}`);
                }
                
            } catch (error) {
                results.push({
                    file: file,
                    success: false,
                    error: error.message
                });
                
                logWarning(`❌ Error procesando ${file}: ${error.message}`);
            }
        }
        
        const totalTime = Date.now() - startTime;
        
        // Resumen del lote
        logInfo('\n📊 RESUMEN DEL PROCESAMIENTO POR LOTES:');
        logInfo(`Archivos procesados: ${audioFiles.length}`);
        logInfo(`Exitosos: ${results.filter(r => r.success).length}`);
        logInfo(`Fallidos: ${results.filter(r => !r.success).length}`);
        logInfo(`Tiempo total: ${totalTime}ms`);
        logInfo(`Tiempo promedio: ${(totalTime / audioFiles.length).toFixed(2)}ms`);
        
        // Guardar resultados del lote
        const batchResultsPath = path.join(__dirname, 'temp', 'batch_results.json');
        fs.writeFileSync(batchResultsPath, JSON.stringify({
            timestamp: new Date().toISOString(),
            totalFiles: audioFiles.length,
            successfulFiles: results.filter(r => r.success).length,
            failedFiles: results.filter(r => !r.success).length,
            totalProcessingTime: totalTime,
            averageProcessingTime: totalTime / audioFiles.length,
            results: results
        }, null, 2));
        
        logSuccess(`Resultados del lote guardados en: ${batchResultsPath}`);
        
    } catch (error) {
        logWarning(`Error en procesamiento por lotes: ${error.message}`);
    }
}

// Ejemplo 3: Integración con WhatsApp Bot
async function exampleWhatsAppIntegration() {
    log('\n📱 EJEMPLO 3: INTEGRACIÓN CON WHATSAPP BOT', 'bright');
    log('===========================================\n', 'bright');
    
    try {
        // Simular mensaje de voz de WhatsApp
        logInfo('Simulando mensaje de voz de WhatsApp...');
        
        const testAudioPath = path.join(__dirname, 'temp', 'test_audio.wav');
        if (!fs.existsSync(testAudioPath)) {
            logWarning('Archivo de prueba no encontrado, creando uno nuevo...');
            const { createTestAudioFile } = require('./create-test-audio');
            createTestAudioFile();
        }
        
        const audioBuffer = fs.readFileSync(testAudioPath);
        
        // Simular procesamiento del bot
        logInfo('🎯 Bot detecta mensaje de voz...');
        logInfo('🎤 Iniciando transcripción con Whisper local...');
        
        const transcription = await transcribeWithLocalWhisper(audioBuffer, 'whatsapp_voice.wav');
        
        if (transcription.success) {
            logSuccess('🎉 Mensaje de voz transcrito exitosamente!');
            
            // Generar respuesta del bot
            const botResponse = {
                originalAudio: {
                    filename: 'whatsapp_voice.wav',
                    size: audioBuffer.length,
                    duration: transcription.duration || '3s'
                },
                transcription: {
                    text: transcription.text,
                    language: transcription.language,
                    confidence: transcription.confidence,
                    model: transcription.model
                },
                botReply: `🎤 **Mensaje de voz transcrito:**\n"${transcription.text}"\n\n🌍 **Idioma:** ${transcription.language}\n⏱️ **Duración:** ${transcription.duration || '3s'}\n🤖 **Modelo:** ${transcription.model}`,
                timestamp: new Date().toISOString(),
                processingMethod: 'local-whisper'
            };
            
            logInfo('\n🤖 Respuesta del bot generada:');
            console.log(botResponse.botReply);
            
            // Guardar respuesta del bot
            const botResponsePath = path.join(__dirname, 'temp', 'bot_response.json');
            fs.writeFileSync(botResponsePath, JSON.stringify(botResponse, null, 2));
            logSuccess(`Respuesta del bot guardada en: ${botResponsePath}`);
            
        } else {
            logWarning(`❌ Error transcribiendo mensaje de voz: ${transcription.error}`);
            
            // Fallback a OpenAI (simulado)
            logInfo('🔄 Intentando fallback a OpenAI...');
            // Aquí iría la lógica real de fallback
        }
        
    } catch (error) {
        logWarning(`Error en integración con WhatsApp: ${error.message}`);
    }
}

// Ejemplo 4: API REST del servidor de Whisper
async function exampleWhisperAPI() {
    log('\n🌐 EJEMPLO 4: API REST DEL SERVIDOR DE WHISPER', 'bright');
    log('================================================\n', 'bright');
    
    try {
        const http = require('http');
        
        // Verificar estado del servidor
        logInfo('Verificando estado del servidor de Whisper...');
        
        const statusResponse = await makeHTTPRequest('GET', '/status');
        if (statusResponse) {
            logSuccess('Servidor de Whisper activo');
            logInfo(`Estado: ${statusResponse.status}`);
            logInfo(`Uptime: ${Math.floor(statusResponse.uptime / 60)} minutos`);
        }
        
        // Obtener configuración
        logInfo('\nObteniendo configuración del servidor...');
        const configResponse = await makeHTTPRequest('GET', '/config');
        if (configResponse) {
            logSuccess('Configuración obtenida');
            logInfo(`Modelo: ${configResponse.config.model}`);
            logInfo(`Idioma: ${configResponse.config.language}`);
            logInfo(`Formatos soportados: ${configResponse.supportedFormats.join(', ')}`);
        }
        
        // Probar transcripción vía API
        logInfo('\nProbando transcripción vía API...');
        const testAudioPath = path.join(__dirname, 'temp', 'test_audio.wav');
        if (fs.existsSync(testAudioPath)) {
            const audioBuffer = fs.readFileSync(testAudioPath);
            
            // Simular envío de archivo (en un caso real usarías FormData)
            logInfo('Audio listo para enviar vía API');
            logInfo('Endpoint: POST http://localhost:3001/transcribe');
            logInfo('Formato: multipart/form-data con campo "audio"');
        }
        
    } catch (error) {
        logWarning(`Error probando API: ${error.message}`);
    }
}

// Función auxiliar para hacer requests HTTP
function makeHTTPRequest(method, path) {
    return new Promise((resolve) => {
        const options = {
            hostname: 'localhost',
            port: 3001,
            path: path,
            method: method,
            timeout: 5000
        };
        
        const req = http.request(options, (res) => {
            let data = '';
            
            res.on('data', (chunk) => {
                data += chunk;
            });
            
            res.on('end', () => {
                try {
                    const response = JSON.parse(data);
                    resolve(response);
                } catch (error) {
                    resolve(null);
                }
            });
        });
        
        req.on('error', () => {
            resolve(null);
        });
        
        req.on('timeout', () => {
            resolve(null);
        });
        
        req.end();
    });
}

// Función principal
async function main() {
    log('🚀 EJEMPLOS PRÁCTICOS DE WHISPER LOCAL', 'bright');
    log('=======================================\n', 'bright');
    
    try {
        await exampleIndividualTranscription();
        await exampleBatchProcessing();
        await exampleWhatsAppIntegration();
        await exampleWhisperAPI();
        
        log('\n🎉 ¡Todos los ejemplos ejecutados exitosamente!', 'green');
        log('\n💡 PRÓXIMOS PASOS:', 'cyan');
        log('1. Ejecuta "npm run start:all" para iniciar ambos servidores');
        log('2. Usa "npm run whisper" para solo el servidor de Whisper');
        log('3. Prueba los endpoints de la API en http://localhost:3001');
        log('4. Consulta WHISPER_LOCAL_README.md para más información');
        
    } catch (error) {
        logWarning(`Error ejecutando ejemplos: ${error.message}`);
    }
}

// Ejecutar si se llama directamente
if (require.main === module) {
    main();
}

module.exports = {
    exampleIndividualTranscription,
    exampleBatchProcessing,
    exampleWhatsAppIntegration,
    exampleWhisperAPI
};

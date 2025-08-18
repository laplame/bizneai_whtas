const ffmpeg = require('fluent-ffmpeg');
const ffmpegInstaller = require('@ffmpeg-installer/ffmpeg');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

// Configurar FFmpeg
ffmpeg.setFfmpegPath(ffmpegInstaller.path);

// Configuración de Whisper local
const WHISPER_CONFIG = {
    model: 'base', // base, small, medium, large
    language: 'auto', // auto, es, en, etc.
    outputFormat: 'json',
    audioFormat: 'wav',
    sampleRate: 16000,
    channels: 1
};

// Función para convertir audio a formato compatible con Whisper
async function convertAudioForWhisper(audioBuffer, inputFormat = 'ogg') {
    return new Promise((resolve, reject) => {
        const tempDir = path.join(__dirname, '../temp');
        const inputFile = path.join(tempDir, `input_${Date.now()}.${inputFormat}`);
        const outputFile = path.join(tempDir, `output_${Date.now()}.wav`);
        
        // Crear directorio temporal si no existe
        if (!fs.existsSync(tempDir)) {
            fs.mkdirSync(tempDir, { recursive: true });
        }
        
        // Escribir buffer de audio a archivo temporal
        fs.writeFileSync(inputFile, audioBuffer);
        
        // Convertir audio usando FFmpeg con configuración robusta
        ffmpeg(inputFile)
            .audioChannels(WHISPER_CONFIG.channels)
            .audioFrequency(WHISPER_CONFIG.sampleRate)
            .audioCodec('pcm_s16le')
            .format(WHISPER_CONFIG.audioFormat)
            .on('start', (commandLine) => {
                console.log('🎵 FFmpeg iniciado:', commandLine);
            })
            .on('progress', (progress) => {
                console.log('📊 Progreso FFmpeg:', progress.percent + '%');
            })
            .on('end', () => {
                try {
                    // Leer archivo convertido
                    if (fs.existsSync(outputFile)) {
                        const convertedBuffer = fs.readFileSync(outputFile);
                        
                        // Limpiar archivos temporales
                        try {
                            if (fs.existsSync(inputFile)) fs.unlinkSync(inputFile);
                            if (fs.existsSync(outputFile)) fs.unlinkSync(outputFile);
                        } catch (error) {
                            console.log('⚠️ No se pudieron limpiar archivos temporales:', error.message);
                        }
                        
                        resolve(convertedBuffer);
                    } else {
                        reject(new Error('Archivo de salida no encontrado'));
                    }
                } catch (error) {
                    reject(new Error(`Error leyendo archivo convertido: ${error.message}`));
                }
            })
            .on('error', (error) => {
                // Limpiar archivos en caso de error
                try {
                    if (fs.existsSync(inputFile)) fs.unlinkSync(inputFile);
                    if (fs.existsSync(outputFile)) fs.unlinkSync(outputFile);
                } catch (cleanupError) {
                    console.log('⚠️ Error limpiando archivos:', cleanupError.message);
                }
                
                reject(new Error(`Error convirtiendo audio: ${error.message}`));
            })
            .save(outputFile);
    });
}

// Función para extraer metadatos del audio
async function extractAudioMetadata(audioBuffer, filename) {
    return new Promise((resolve, reject) => {
        const tempFile = path.join(__dirname, '../temp', `meta_${Date.now()}.ogg`);
        const tempDir = path.join(__dirname, '../temp');
        
        if (!fs.existsSync(tempDir)) {
            fs.mkdirSync(tempDir, { recursive: true });
        }
        
        fs.writeFileSync(tempFile, audioBuffer);
        
        // Usar ffprobe con configuración correcta
        const ffprobePath = ffmpegInstaller.path.replace('ffmpeg', 'ffprobe');
        
        ffmpeg.ffprobe(tempFile, { ffprobePath }, (error, metadata) => {
            try {
                fs.unlinkSync(tempFile);
            } catch (cleanupError) {
                console.log('⚠️ No se pudo limpiar archivo temporal:', cleanupError.message);
            }
            
            if (error) {
                // Si falla ffprobe, usar metadatos básicos
                console.log('⚠️ FFprobe falló, usando metadatos básicos:', error.message);
                resolve({
                    format: 'unknown',
                    duration: '0',
                    size: audioBuffer.length,
                    bitrate: '0',
                    filename: filename
                });
                return;
            }
            
            resolve({
                format: metadata.format?.format_name || 'unknown',
                duration: metadata.format?.duration || '0',
                size: metadata.format?.size || audioBuffer.length,
                bitrate: metadata.format?.bit_rate || '0',
                filename: filename
            });
        });
    });
}

// Función para transcribir audio usando Whisper local (simulado por ahora)
async function transcribeWithLocalWhisper(audioBuffer, filename) {
    try {
        console.log('🎤 Transcribiendo con Whisper local...');
        
        // Convertir audio a formato compatible
        const convertedAudio = await convertAudioForWhisper(audioBuffer);
        
        // Extraer metadatos
        const metadata = await extractAudioMetadata(audioBuffer, filename);
        
        // Simular transcripción (aquí implementarías whisper.cpp)
        // Por ahora, simulamos el proceso
        const transcription = await simulateLocalWhisper(convertedAudio, metadata);
        
        return {
            success: true,
            text: transcription.text,
            language: transcription.language,
            model: `whisper-${WHISPER_CONFIG.model}-local`,
            duration: metadata.duration,
            metadata: metadata,
            processingTime: transcription.processingTime,
            confidence: transcription.confidence
        };
        
    } catch (error) {
        console.error('❌ Error en Whisper local:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

// Función simulada de Whisper local (reemplazar con implementación real)
async function simulateLocalWhisper(audioBuffer, metadata) {
    // Simular tiempo de procesamiento
    const processingTime = Math.random() * 2 + 1; // 1-3 segundos
    
    // Simular texto transcrito
    const sampleTexts = [
        "Hola, este es un mensaje de prueba transcrito localmente.",
        "Hello, this is a test message transcribed locally.",
        "Bonjour, ceci est un message de test transcrit localement."
    ];
    
    const text = sampleTexts[Math.floor(Math.random() * sampleTexts.length)];
    const language = text.includes('Hola') ? 'es' : text.includes('Hello') ? 'en' : 'fr';
    
    return {
        text: text,
        language: language,
        processingTime: processingTime.toFixed(2),
        confidence: (Math.random() * 0.3 + 0.7).toFixed(2) // 0.7-1.0
    };
}

// Función para generar JSON estructurado de la transcripción
function generateTranscriptionJSON(transcription, metadata) {
    return {
        transcription: {
            text: transcription.text,
            language: transcription.language,
            confidence: transcription.confidence,
            model: transcription.model,
            processingTime: transcription.processingTime
        },
        audio: {
            filename: metadata.filename,
            format: metadata.format,
            duration: metadata.duration,
            size: metadata.size,
            bitrate: metadata.bitrate,
            sampleRate: WHISPER_CONFIG.sampleRate,
            channels: WHISPER_CONFIG.channels
        },
        processing: {
            timestamp: new Date().toISOString(),
            method: 'local-whisper',
            status: transcription.success ? 'success' : 'error',
            error: transcription.error || null
        }
    };
}

module.exports = {
    transcribeWithLocalWhisper,
    convertAudioForWhisper,
    extractAudioMetadata,
    generateTranscriptionJSON,
    WHISPER_CONFIG
};

const { createFFmpeg, fetchFile } = require('@ffmpeg/ffmpeg');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

// Configuración de Whisper local
const WHISPER_CONFIG = {
    model: 'base', // base, small, medium, large
    language: 'auto', // auto, es, en, etc.
    outputFormat: 'json',
    audioFormat: 'wav',
    sampleRate: 16000,
    channels: 1
};

// Función para convertir audio a formato compatible con Whisper usando @ffmpeg/ffmpeg
async function convertAudioForWhisper(audioBuffer, inputFormat = 'ogg') {
    try {
        const ffmpeg = createFFmpeg({ 
            log: true,
            corePath: '/ffmpeg/ffmpeg-core.js'
        });
        
        // Cargar FFmpeg
        await ffmpeg.load();
        
        const tempDir = path.join(__dirname, '../temp');
        if (!fs.existsSync(tempDir)) {
            fs.mkdirSync(tempDir, { recursive: true });
        }
        
        const inputFile = `input_${Date.now()}.${inputFormat}`;
        const outputFile = `output_${Date.now()}.wav`;
        
        // Escribir buffer de audio a archivo temporal
        const inputPath = path.join(tempDir, inputFile);
        fs.writeFileSync(inputPath, audioBuffer);
        
        // Leer archivo como Blob
        const inputBlob = await fetchFile(inputPath);
        
        // Escribir archivo de entrada
        ffmpeg.FS('writeFile', inputFile, inputBlob);
        
        // Ejecutar conversión
        await ffmpeg.run(
            '-i', inputFile,
            '-ac', WHISPER_CONFIG.channels.toString(),
            '-ar', WHISPER_CONFIG.sampleRate.toString(),
            '-acodec', 'pcm_s16le',
            '-f', WHISPER_CONFIG.audioFormat,
            outputFile
        );
        
        // Leer archivo de salida
        const outputData = ffmpeg.FS('readFile', outputFile);
        const outputBuffer = Buffer.from(outputData);
        
        // Limpiar archivos temporales
        try {
            if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath);
            ffmpeg.FS('unlink', inputFile);
            ffmpeg.FS('unlink', outputFile);
        } catch (error) {
            console.log('⚠️ No se pudieron limpiar archivos temporales:', error.message);
        }
        
        return outputBuffer;
        
    } catch (error) {
        console.error('❌ Error convirtiendo audio con @ffmpeg/ffmpeg:', error);
        throw new Error(`Error convirtiendo audio: ${error.message}`);
    }
}

// Función para extraer metadatos del audio usando @ffmpeg/ffmpeg
async function extractAudioMetadata(audioBuffer, filename) {
    try {
        const ffmpeg = createFFmpeg({ 
            log: true,
            corePath: '/ffmpeg/ffmpeg-core.js'
        });
        
        // Cargar FFmpeg
        await ffmpeg.load();
        
        const tempDir = path.join(__dirname, '../temp');
        if (!fs.existsSync(tempDir)) {
            fs.mkdirSync(tempDir, { recursive: true });
        }
        
        const tempFile = `meta_${Date.now()}.ogg`;
        const tempPath = path.join(tempDir, tempFile);
        fs.writeFileSync(tempPath, audioBuffer);
        
        // Leer archivo como Blob
        const inputBlob = await fetchFile(tempPath);
        
        // Escribir archivo de entrada
        ffmpeg.FS('writeFile', tempFile, inputBlob);
        
        // Ejecutar ffprobe para obtener metadatos
        await ffmpeg.run(
            '-i', tempFile,
            '-f', 'null',
            '-'
        );
        
        // Limpiar archivo temporal
        try {
            if (fs.existsSync(tempPath)) {
                fs.unlinkSync(tempPath);
            }
            ffmpeg.FS('unlink', tempFile);
        } catch (error) {
            console.log('⚠️ No se pudo limpiar archivo temporal:', error.message);
        }
        
        // Retornar metadatos básicos (ya que ffprobe no está disponible en @ffmpeg/ffmpeg)
        return {
            format: 'ogg',
            duration: 0, // No podemos obtener duración sin ffprobe
            size: audioBuffer.length,
            bitrate: 0,
            sampleRate: 0,
            channels: 0,
            codec: 'unknown'
        };
        
    } catch (error) {
        console.error('❌ Error obteniendo metadatos con @ffmpeg/ffmpeg:', error);
        
        // Retornar metadatos básicos en caso de error
        return {
            format: 'ogg',
            duration: 0,
            size: audioBuffer.length,
            bitrate: 0,
            sampleRate: 0,
            channels: 0,
            codec: 'unknown'
        };
    }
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

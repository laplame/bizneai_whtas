const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const ffmpeg = require('fluent-ffmpeg');
const ffmpegInstaller = require('@ffmpeg-installer/ffmpeg');

// Configurar FFmpeg
ffmpeg.setFfmpegPath(ffmpegInstaller.path);

// Mensaje de respuesta personalizado
const responseMessage = "Aún no se ha agregado un proveedor de AI para este servicio. Favor de contactar a su agente de ventas de BizneAI.";

// Crear directorio de respuestas si no existe
const responsesDir = path.join(__dirname, 'responses');
if (!fs.existsSync(responsesDir)) {
    fs.mkdirSync(responsesDir, { recursive: true });
}

console.log('🎵 Generando audio de respuesta personalizado...');
console.log('📝 Mensaje:', responseMessage);
console.log('');

// Crear un archivo de audio simple usando FFmpeg
// Generamos un tono de beep y luego lo convertimos a WAV
async function generateResponseAudio() {
    try {
        const outputPath = path.join(responsesDir, 'no-ai-provider.wav');
        
        // Crear un audio simple con FFmpeg (tono de 440Hz por 3 segundos)
        const ffmpegProcess = ffmpeg()
            .input('anullsrc')
            .inputFormat('lavfi')
            .inputOptions([
                '-f lavfi',
                '-i sine=frequency=440:duration=3'
            ])
            .audioCodec('pcm_s16le')
            .audioChannels(1)
            .audioFrequency(16000)
            .outputFormat('wav')
            .output(outputPath)
            .on('start', (commandLine) => {
                console.log('🔧 FFmpeg iniciado:', commandLine);
            })
            .on('progress', (progress) => {
                console.log(`📊 Progreso: ${progress.percent}%`);
            })
            .on('end', () => {
                console.log('✅ Audio generado exitosamente:', outputPath);
                console.log('');
                console.log('📁 Archivo creado en:', outputPath);
                console.log('🎯 Formato: WAV, 16kHz, mono, 16-bit PCM');
                console.log('⏱️ Duración: 3 segundos');
                console.log('');
                console.log('💡 Este es un audio de ejemplo. Para un mensaje de voz real,');
                console.log('   puedes usar servicios de Text-to-Speech o grabarlo manualmente.');
            })
            .on('error', (err) => {
                console.error('❌ Error generando audio:', err.message);
            });

        ffmpegProcess.run();

    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

// Ejecutar la generación de audio
generateResponseAudio();

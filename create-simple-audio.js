const fs = require('fs');
const path = require('path');

// Crear directorio de respuestas si no existe
const responsesDir = path.join(__dirname, 'responses');
if (!fs.existsSync(responsesDir)) {
    fs.mkdirSync(responsesDir, { recursive: true });
}

console.log('🎵 Creando archivo de audio de respuesta...');
console.log('📝 Mensaje: Aún no se ha agregado un proveedor de AI para este servicio. Favor de contactar a su agente de ventas de BizneAI.');
console.log('');

// Crear un archivo de audio WAV simple (silencio de 3 segundos)
// WAV header básico para 16kHz, mono, 16-bit PCM
function createWavHeader(sampleRate = 16000, channels = 1, bitsPerSample = 16, durationSeconds = 3) {
    const dataSize = sampleRate * channels * (bitsPerSample / 8) * durationSeconds;
    const fileSize = 36 + dataSize;
    
    const buffer = Buffer.alloc(44);
    
    // RIFF header
    buffer.write('RIFF', 0);
    buffer.writeUInt32LE(fileSize, 4);
    buffer.write('WAVE', 8);
    
    // fmt chunk
    buffer.write('fmt ', 12);
    buffer.writeUInt32LE(16, 16); // fmt chunk size
    buffer.writeUInt16LE(1, 20); // audio format (PCM)
    buffer.writeUInt16LE(channels, 22);
    buffer.writeUInt32LE(sampleRate, 24);
    buffer.writeUInt32LE(sampleRate * channels * (bitsPerSample / 8), 28); // byte rate
    buffer.writeUInt16LE(channels * (bitsPerSample / 8), 32); // block align
    buffer.writeUInt16LE(bitsPerSample, 34);
    
    // data chunk
    buffer.write('data', 36);
    buffer.writeUInt32LE(dataSize, 40);
    
    return buffer;
}

try {
    // Crear header WAV
    const wavHeader = createWavHeader(16000, 1, 16, 3);
    
    // Crear datos de audio (silencio)
    const sampleRate = 16000;
    const channels = 1;
    const bitsPerSample = 16;
    const durationSeconds = 3;
    const dataSize = sampleRate * channels * (bitsPerSample / 8) * durationSeconds;
    const audioData = Buffer.alloc(dataSize, 0); // Silencio (todos los bytes en 0)
    
    // Combinar header y datos
    const wavFile = Buffer.concat([wavHeader, audioData]);
    
    // Guardar archivo
    const outputPath = path.join(responsesDir, 'no-ai-provider.wav');
    fs.writeFileSync(outputPath, wavFile);
    
    console.log('✅ Archivo de audio creado exitosamente!');
    console.log('📁 Ubicación:', outputPath);
    console.log('🎯 Formato: WAV, 16kHz, mono, 16-bit PCM');
    console.log('⏱️ Duración: 3 segundos');
    console.log('📊 Tamaño:', (wavFile.length / 1024).toFixed(2), 'KB');
    console.log('');
    console.log('💡 Este es un archivo de audio de silencio como placeholder.');
    console.log('   Para un mensaje de voz real, puedes:');
    console.log('   1. Usar servicios de Text-to-Speech online');
    console.log('   2. Grabar el mensaje manualmente');
    console.log('   3. Usar herramientas como gTTS o pyttsx3');
    console.log('');
    console.log('🔧 El archivo está listo para ser usado en el sistema.');
    
} catch (error) {
    console.error('❌ Error creando archivo de audio:', error.message);
}

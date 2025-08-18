#!/usr/bin/env node

/**
 * Script para crear un archivo de audio de prueba
 * Genera un archivo WAV simple con un tono de prueba
 */

const fs = require('fs');
const path = require('path');

// Función para generar un archivo WAV simple
function createTestWAV(durationSeconds = 3, sampleRate = 16000, frequency = 440) {
    const numSamples = durationSeconds * sampleRate;
    const audioData = new Int16Array(numSamples);
    
    // Generar un tono sinusoidal simple
    for (let i = 0; i < numSamples; i++) {
        const t = i / sampleRate;
        audioData[i] = Math.floor(32767 * 0.3 * Math.sin(2 * Math.PI * frequency * t));
    }
    
    // Crear encabezado WAV
    const header = Buffer.alloc(44);
    
    // RIFF header
    header.write('RIFF', 0);
    header.writeUInt32LE(36 + audioData.length * 2, 4);
    header.write('WAVE', 8);
    
    // fmt chunk
    header.write('fmt ', 12);
    header.writeUInt32LE(16, 16); // chunk size
    header.writeUInt16LE(1, 20);  // audio format (PCM)
    header.writeUInt16LE(1, 22);  // channels
    header.writeUInt32LE(sampleRate, 24); // sample rate
    header.writeUInt32LE(sampleRate * 2, 28); // byte rate
    header.writeUInt16LE(2, 32);  // block align
    header.writeUInt16LE(16, 34); // bits per sample
    
    // data chunk
    header.write('data', 36);
    header.writeUInt32LE(audioData.length * 2, 40);
    
    // Combinar header y datos
    const audioBuffer = Buffer.concat([header, Buffer.from(audioData.buffer)]);
    
    return audioBuffer;
}

// Función para crear archivo de prueba
function createTestAudioFile() {
    try {
        const tempDir = path.join(__dirname, 'temp');
        
        // Crear directorio temporal si no existe
        if (!fs.existsSync(tempDir)) {
            fs.mkdirSync(tempDir, { recursive: true });
        }
        
        // Crear archivo WAV de prueba
        const testWAV = createTestWAV(3, 16000, 440); // 3 segundos, 440Hz
        const wavPath = path.join(tempDir, 'test_audio.wav');
        fs.writeFileSync(wavPath, testWAV);
        
        console.log('✅ Archivo de audio de prueba creado:');
        console.log(`📁 Ubicación: ${wavPath}`);
        console.log(`📊 Tamaño: ${(testWAV.length / 1024).toFixed(2)} KB`);
        console.log(`⏱️ Duración: 3 segundos`);
        console.log(`🎵 Frecuencia: 440 Hz (La4)`);
        console.log(`🔊 Sample Rate: 16 kHz`);
        console.log(`📡 Canales: 1 (mono)`);
        
        return wavPath;
        
    } catch (error) {
        console.error('❌ Error creando archivo de audio de prueba:', error.message);
        return null;
    }
}

// Función para crear archivo OGG de prueba (simulado)
function createTestOGG() {
    try {
        const tempDir = path.join(__dirname, 'temp');
        
        if (!fs.existsSync(tempDir)) {
            fs.mkdirSync(tempDir, { recursive: true });
        }
        
        // Crear un archivo OGG simulado (en realidad es WAV renombrado)
        // En un caso real, usarías una librería como node-ogg
        const testWAV = createTestWAV(2, 16000, 880); // 2 segundos, 880Hz
        const oggPath = path.join(tempDir, 'test_audio.ogg');
        fs.writeFileSync(oggPath, testWAV);
        
        console.log('\n✅ Archivo OGG de prueba creado:');
        console.log(`📁 Ubicación: ${oggPath}`);
        console.log(`📊 Tamaño: ${(testWAV.length / 1024).toFixed(2)} KB`);
        console.log(`⏱️ Duración: 2 segundos`);
        console.log(`🎵 Frecuencia: 880 Hz (A5)`);
        
        return oggPath;
        
    } catch (error) {
        console.error('❌ Error creando archivo OGG de prueba:', error.message);
        return null;
    }
}

// Función para crear archivo MP3 de prueba (simulado)
function createTestMP3() {
    try {
        const tempDir = path.join(__dirname, 'temp');
        
        if (!fs.existsSync(tempDir)) {
            fs.mkdirSync(tempDir, { recursive: true });
        }
        
        // Crear un archivo MP3 simulado
        const testWAV = createTestWAV(1, 16000, 220); // 1 segundo, 220Hz
        const mp3Path = path.join(tempDir, 'test_audio.mp3');
        fs.writeFileSync(mp3Path, testWAV);
        
        console.log('\n✅ Archivo MP3 de prueba creado:');
        console.log(`📁 Ubicación: ${mp3Path}`);
        console.log(`📊 Tamaño: ${(testWAV.length / 1024).toFixed(2)} KB`);
        console.log(`⏱️ Duración: 1 segundo`);
        console.log(`🎵 Frecuencia: 220 Hz (A3)`);
        
        return mp3Path;
        
    } catch (error) {
        console.error('❌ Error creando archivo MP3 de prueba:', error.message);
        return null;
    }
}

// Función principal
function main() {
    console.log('🎵 CREANDO ARCHIVOS DE AUDIO DE PRUEBA');
    console.log('=====================================\n');
    
    const wavFile = createTestAudioFile();
    const oggFile = createTestOGG();
    const mp3File = createTestMP3();
    
    if (wavFile && oggFile && mp3File) {
        console.log('\n🎉 ¡Todos los archivos de prueba creados exitosamente!');
        console.log('\n💡 Ahora puedes ejecutar:');
        console.log('   npm run test:whisper');
        console.log('\n📁 Los archivos están en el directorio:');
        console.log(`   ${path.join(__dirname, 'temp')}`);
    } else {
        console.log('\n⚠️ Algunos archivos no se pudieron crear');
    }
}

// Ejecutar si se llama directamente
if (require.main === module) {
    main();
}

module.exports = {
    createTestWAV,
    createTestAudioFile,
    createTestOGG,
    createTestMP3
};

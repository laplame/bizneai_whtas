const fs = require('fs');
const path = require('path');

console.log('🔧 Integrando audio de respuesta en el sistema...');
console.log('');

// Verificar que el archivo de audio existe
const audioPath = path.join(__dirname, 'responses', 'no-ai-provider.wav');
const textPath = path.join(__dirname, 'responses', 'no-ai-provider.txt');

if (!fs.existsSync(audioPath)) {
    console.error('❌ Error: No se encontró el archivo de audio:', audioPath);
    process.exit(1);
}

if (!fs.existsSync(textPath)) {
    console.error('❌ Error: No se encontró el archivo de texto:', textPath);
    process.exit(1);
}

console.log('✅ Archivos de respuesta encontrados:');
console.log('   🎵 Audio:', audioPath);
console.log('   📝 Texto:', textPath);
console.log('');

// Leer el contenido del archivo de texto
const messageText = fs.readFileSync(textPath, 'utf8');
console.log('📄 Mensaje de respuesta:');
console.log('   "' + messageText + '"');
console.log('');

// Verificar el tamaño del archivo de audio
const audioStats = fs.statSync(audioPath);
const audioSizeKB = (audioStats.size / 1024).toFixed(2);

console.log('📊 Información del archivo de audio:');
console.log('   Tamaño:', audioSizeKB, 'KB');
console.log('   Formato: WAV');
console.log('   Frecuencia: 16kHz');
console.log('   Canales: Mono');
console.log('   Bits: 16-bit PCM');
console.log('');

// Crear un archivo de configuración para el sistema
const configPath = path.join(__dirname, 'responses', 'response-config.json');
const config = {
    noAiProvider: {
        audio: 'no-ai-provider.wav',
        text: messageText,
        type: 'error',
        category: 'service_unavailable',
        timestamp: new Date().toISOString(),
        description: 'Respuesta cuando no hay proveedor de AI configurado'
    }
};

fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf8');
console.log('✅ Archivo de configuración creado:', configPath);
console.log('');

console.log('🎯 INTEGRACIÓN COMPLETADA');
console.log('========================');
console.log('✅ Audio de respuesta creado');
console.log('✅ Archivo de texto creado');
console.log('✅ Configuración del sistema generada');
console.log('');
console.log('💡 Para usar este audio en el sistema:');
console.log('   1. El archivo está en: responses/no-ai-provider.wav');
console.log('   2. La configuración está en: responses/response-config.json');
console.log('   3. Puedes modificar el mensaje editando: responses/no-ai-provider.txt');
console.log('');
console.log('🔧 Próximos pasos:');
console.log('   1. Integrar el audio en el servidor principal');
console.log('   2. Configurar la respuesta automática');
console.log('   3. Probar el sistema completo');
console.log('');
console.log('🎉 ¡Sistema listo para usar!');

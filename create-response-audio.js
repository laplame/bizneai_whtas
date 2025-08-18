const fs = require('fs');
const path = require('path');

// Mensaje de respuesta personalizado
const responseMessage = "Aún no se ha agregado un proveedor de AI para este servicio. Favor de contactar a su agente de ventas de BizneAI.";

// Crear directorio de respuestas si no existe
const responsesDir = path.join(__dirname, 'responses');
if (!fs.existsSync(responsesDir)) {
    fs.mkdirSync(responsesDir, { recursive: true });
}

// Crear archivo de texto con el mensaje
const textFilePath = path.join(responsesDir, 'no-ai-provider.txt');
fs.writeFileSync(textFilePath, responseMessage, 'utf8');

console.log('📝 Archivo de texto creado:', textFilePath);
console.log('📄 Contenido:', responseMessage);
console.log('');
console.log('💡 Para convertir este texto a audio, puedes usar:');
console.log('   1. Text-to-Speech online (como Google Translate, Azure, etc.)');
console.log('   2. Herramientas de línea de comandos como gTTS o pyttsx3');
console.log('   3. Servicios de TTS como Amazon Polly, Google Cloud TTS');
console.log('');
console.log('📁 El archivo de audio debe guardarse en: responses/no-ai-provider.wav');
console.log('🎯 Formato recomendado: WAV, 16kHz, mono, 16-bit PCM');
console.log('');
console.log('✅ Script completado. Ahora puedes generar el audio manualmente.');

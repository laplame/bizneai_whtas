const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

// Crear directorio de respuestas si no existe
const responsesDir = path.join(__dirname, 'responses');
if (!fs.existsSync(responsesDir)) {
    fs.mkdirSync(responsesDir, { recursive: true });
}

console.log('🎵 Generando audio con Text-to-Speech...');
console.log('📝 Mensaje: Aún no se ha agregado un proveedor de AI para este servicio. Favor de contactar a su agente de ventas de BizneAI.');
console.log('');

// Función para generar audio usando el comando 'say' de Windows
function generateTTSAudio() {
    const message = "Aún no se ha agregado un proveedor de AI para este servicio. Favor de contactar a su agente de ventas de BizneAI.";
    const outputPath = path.join(responsesDir, 'no-ai-provider-tts.wav');
    
    console.log('🔧 Usando comando say de Windows...');
    
    // Comando say de Windows (PowerShell)
    const sayCommand = 'powershell';
    const sayArgs = [
        '-Command',
        `Add-Type -AssemblyName System.Speech; (New-Object System.Speech.Synthesis.SpeechSynthesizer).Speak('${message}')`
    ];
    
    console.log('📢 Generando audio...');
    
    const sayProcess = spawn(sayCommand, sayArgs);
    
    sayProcess.on('close', (code) => {
        if (code === 0) {
            console.log('✅ Audio generado exitosamente!');
            console.log('📁 Ubicación:', outputPath);
            console.log('');
            console.log('💡 Nota: El comando say de Windows no guarda archivos.');
            console.log('   Para generar un archivo de audio real, puedes:');
            console.log('   1. Usar servicios online como Google Translate TTS');
            console.log('   2. Usar herramientas como gTTS (Python)');
            console.log('   3. Grabar el mensaje manualmente');
            console.log('   4. Usar servicios como Amazon Polly o Azure TTS');
            console.log('');
            console.log('🔧 El archivo placeholder ya está creado en: responses/no-ai-provider.wav');
        } else {
            console.log(`❌ Error en comando say (código: ${code})`);
        }
    });
    
    sayProcess.on('error', (error) => {
        console.error('❌ Error ejecutando comando say:', error.message);
        console.log('');
        console.log('💡 Alternativas para generar audio:');
        console.log('   1. Usar servicios TTS online');
        console.log('   2. Grabar manualmente');
        console.log('   3. Usar herramientas como gTTS o pyttsx3');
    });
}

// Ejecutar generación de TTS
generateTTSAudio();

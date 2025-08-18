const OpenAI = require('openai');

// Configuración de OpenAI
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || 'your-api-key-here',
    organization: process.env.OPENAI_ORG_ID, // Opcional
});

// Función para transcribir audio usando Whisper
async function transcribeAudio(audioBuffer, filename = 'audio.ogg') {
    try {
        console.log('🎤 Transcribiendo audio con Whisper...');
        
        // Crear un archivo temporal para el audio
        const audioFile = new File([audioBuffer], filename, {
            type: 'audio/ogg',
        });

        // Transcribir usando Whisper
        const transcription = await openai.audio.transcriptions.create({
            file: audioFile,
            model: 'whisper-1',
            language: 'es', // Español por defecto
            response_format: 'text',
        });

        console.log('✅ Audio transcrito exitosamente');
        return {
            success: true,
            text: transcription,
            model: 'whisper-1'
        };

    } catch (error) {
        console.error('❌ Error transcribiendo audio:', error);
        return {
            success: false,
            error: error.message,
            text: null
        };
    }
}

// Función para detectar idioma automáticamente
async function transcribeAudioAutoLanguage(audioBuffer, filename = 'audio.ogg') {
    try {
        console.log('🌍 Transcribiendo audio con detección automática de idioma...');
        
        const audioFile = new File([audioBuffer], filename, {
            type: 'audio/ogg',
        });

        const transcription = await openai.audio.transcriptions.create({
            file: audioFile,
            model: 'whisper-1',
            response_format: 'verbose_json',
        });

        console.log('✅ Audio transcrito con detección de idioma');
        return {
            success: true,
            text: transcription.text,
            language: transcription.language,
            model: 'whisper-1',
            duration: transcription.duration
        };

    } catch (error) {
        console.error('❌ Error transcribiendo audio:', error);
        return {
            success: false,
            error: error.message,
            text: null
        };
    }
}

// Función para obtener estadísticas de uso
async function getUsageStats() {
    try {
        const usage = await openai.usage.list({
            date: new Date().toISOString().split('T')[0]
        });
        
        return {
            success: true,
            usage: usage.data
        };
    } catch (error) {
        console.error('❌ Error obteniendo estadísticas de uso:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

module.exports = {
    openai,
    transcribeAudio,
    transcribeAudioAutoLanguage,
    getUsageStats
};

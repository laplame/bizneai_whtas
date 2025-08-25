const OpenAI = require('openai');

// Configuración de OpenAI
const openai = new OpenAI({
    apiKey: process.env.WHISPER_API_KEY || process.env.OPENAI_API_KEY || 'your-api-key-here',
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

// Función para convertir contexto de audio a JSON estructurado
async function convertAudioContextToJSON(audioBuffer, filename = 'audio.ogg') {
    try {
        console.log('🔄 Convirtiendo contexto de audio a JSON estructurado...');
        
        // Primero transcribir el audio
        const transcription = await transcribeAudioAutoLanguage(audioBuffer, filename);
        
        if (!transcription.success) {
            throw new Error('Error en la transcripción: ' + transcription.error);
        }

        // Crear prompt para análisis del contexto
        const prompt = `Analiza el siguiente mensaje de audio y genera un JSON estructurado con la siguiente información:

Mensaje: "${transcription.text}"

Genera un JSON con esta estructura:
{
    "intent": "intención principal del usuario",
    "emotion": "emoción detectada (neutral, feliz, triste, enojado, etc.)",
    "urgency": "nivel de urgencia (baja, media, alta)",
    "topics": ["tema1", "tema2"],
    "entities": ["entidad1", "entidad2"],
    "language": "idioma detectado",
    "confidence": 0.95,
    "sentiment": "positivo/negativo/neutral",
    "context": "contexto adicional relevante",
    "action_required": "acción requerida si aplica"
}

Responde SOLO con el JSON válido, sin texto adicional.`;

        // Usar GPT para analizar el contexto
        const completion = await openai.chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [
                {
                    role: 'system',
                    content: 'Eres un asistente experto en análisis de contexto de mensajes de audio. Responde SOLO con JSON válido.'
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            temperature: 0.3,
            max_tokens: 500
        });

        const jsonResponse = completion.choices[0].message.content;
        
        // Intentar parsear el JSON
        let parsedContext;
        try {
            parsedContext = JSON.parse(jsonResponse);
        } catch (parseError) {
            console.warn('⚠️ Error parseando JSON, creando estructura básica');
            parsedContext = {
                intent: 'no_detectado',
                emotion: 'neutral',
                urgency: 'baja',
                topics: [],
                entities: [],
                language: transcription.language || 'es',
                confidence: 0.5,
                sentiment: 'neutral',
                context: transcription.text,
                action_required: null
            };
        }

        console.log('✅ Contexto convertido a JSON exitosamente');
        return {
            success: true,
            transcription: transcription,
            context: parsedContext,
            rawJson: jsonResponse
        };

    } catch (error) {
        console.error('❌ Error convirtiendo contexto a JSON:', error);
        return {
            success: false,
            error: error.message,
            transcription: null,
            context: null
        };
    }
}

// Función para analizar sentimiento del audio
async function analyzeAudioSentiment(audioBuffer, filename = 'audio.ogg') {
    try {
        console.log('😊 Analizando sentimiento del audio...');
        
        const transcription = await transcribeAudioAutoLanguage(audioBuffer, filename);
        
        if (!transcription.success) {
            throw new Error('Error en la transcripción: ' + transcription.error);
        }

        const prompt = `Analiza el sentimiento del siguiente mensaje de audio y responde SOLO con un JSON:

Mensaje: "${transcription.text}"

JSON requerido:
{
    "sentiment": "positivo/negativo/neutral",
    "confidence": 0.95,
    "emotion": "emoción principal",
    "tone": "tono del mensaje",
    "intensity": "baja/media/alta"
}`;

        const completion = await openai.chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [
                {
                    role: 'system',
                    content: 'Eres un analizador de sentimientos. Responde SOLO con JSON válido.'
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            temperature: 0.2,
            max_tokens: 200
        });

        const jsonResponse = completion.choices[0].message.content;
        
        try {
            const parsedSentiment = JSON.parse(jsonResponse);
            return {
                success: true,
                transcription: transcription,
                sentiment: parsedSentiment
            };
        } catch (parseError) {
            throw new Error('Error parseando análisis de sentimiento');
        }

    } catch (error) {
        console.error('❌ Error analizando sentimiento:', error);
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
    getUsageStats,
    convertAudioContextToJSON,
    analyzeAudioSentiment
};

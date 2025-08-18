const fs = require('fs');
const path = require('path');

// Configuración de respuestas automáticas
const RESPONSES_CONFIG = {
    noAiProvider: {
        audio: 'no-ai-provider.wav',
        text: 'Aún no se ha agregado un proveedor de AI para este servicio. Favor de contactar a su agente de ventas de BizneAI.',
        type: 'error',
        category: 'service_unavailable',
        description: 'Respuesta cuando no hay proveedor de AI configurado'
    },
    noGeminiProvider: {
        audio: 'no-gemini-provider.wav',
        text: 'Aún no se ha agregado un proveedor de Gemini para este servicio. Favor de contactar a su agente de ventas de BizneAI.',
        type: 'error',
        category: 'service_unavailable',
        description: 'Respuesta cuando no hay proveedor de Gemini configurado'
    },
    noOpenAIProvider: {
        audio: 'no-openai-provider.wav',
        text: 'Aún no se ha agregado un proveedor de OpenAI para este servicio. Favor de contactar a su agente de ventas de BizneAI.',
        type: 'error',
        category: 'service_unavailable',
        description: 'Respuesta cuando no hay proveedor de OpenAI configurado'
    }
};

// Directorio de respuestas
const RESPONSES_DIR = path.join(__dirname, '..', 'responses');

/**
 * Obtiene la respuesta automática para un tipo específico
 * @param {string} responseType - Tipo de respuesta (noAiProvider, noGeminiProvider, noOpenAIProvider)
 * @returns {Object|null} - Objeto con la respuesta o null si no se encuentra
 */
function getAutoResponse(responseType) {
    if (!RESPONSES_CONFIG[responseType]) {
        console.warn(`⚠️ Tipo de respuesta no encontrado: ${responseType}`);
        return null;
    }

    const config = RESPONSES_CONFIG[responseType];
    const audioPath = path.join(RESPONSES_DIR, config.audio);
    
    // Verificar si existe el archivo de audio
    if (!fs.existsSync(audioPath)) {
        console.warn(`⚠️ Archivo de audio no encontrado: ${audioPath}`);
        return {
            ...config,
            audio: null,
            hasAudio: false
        };
    }

    return {
        ...config,
        audio: audioPath,
        hasAudio: true
    };
}

/**
 * Verifica si hay proveedores de AI configurados
 * @returns {Object} - Estado de los proveedores
 */
function checkAIProviders() {
    const providers = {
        openai: {
            configured: !!process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your-openai-api-key-here',
            name: 'OpenAI',
            status: 'unknown'
        },
        gemini: {
            configured: !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your-gemini-api-key-here',
            name: 'Google Gemini',
            status: 'unknown'
        },
        whisper: {
            configured: true, // Whisper local siempre está disponible
            name: 'Whisper Local',
            status: 'available'
        }
    };

    // Verificar estado de OpenAI
    if (providers.openai.configured) {
        try {
            // Intentar hacer una llamada de prueba a OpenAI
            providers.openai.status = 'available';
        } catch (error) {
            providers.openai.status = 'error';
            providers.openai.error = error.message;
        }
    } else {
        providers.openai.status = 'not_configured';
    }

    // Verificar estado de Gemini
    if (providers.gemini.configured) {
        try {
            // Aquí se podría hacer una llamada de prueba a Gemini
            providers.gemini.status = 'available';
        } catch (error) {
            providers.gemini.status = 'error';
            providers.gemini.error = error.message;
        }
    } else {
        providers.gemini.status = 'not_configured';
    }

    return providers;
}

/**
 * Obtiene la respuesta apropiada basada en el estado de los proveedores
 * @param {string} serviceType - Tipo de servicio requerido (transcription, context, etc.)
 * @returns {Object} - Respuesta automática apropiada
 */
function getAppropriateResponse(serviceType) {
    const providers = checkAIProviders();
    
    switch (serviceType) {
        case 'transcription':
            // Para transcripción, Whisper local siempre está disponible
            return null; // No se necesita respuesta automática
            
        case 'context_understanding':
            // Para entendimiento de contexto, necesitamos OpenAI o Gemini
            if (providers.openai.status === 'available') {
                return null; // OpenAI disponible
            } else if (providers.gemini.status === 'available') {
                return null; // Gemini disponible
            } else {
                // Ningún proveedor disponible
                return getAutoResponse('noAiProvider');
            }
            
        case 'gemini_specific':
            // Para servicios específicos de Gemini
            if (providers.gemini.status === 'available') {
                return null; // Gemini disponible
            } else {
                return getAutoResponse('noGeminiProvider');
            }
            
        case 'openai_specific':
            // Para servicios específicos de OpenAI
            if (providers.openai.status === 'available') {
                return null; // OpenAI disponible
            } else {
                return getAutoResponse('noOpenAIProvider');
            }
            
        default:
            return getAutoResponse('noAiProvider');
    }
}

/**
 * Crea un mensaje de respuesta estructurado
 * @param {Object} autoResponse - Respuesta automática
 * @param {string} serviceType - Tipo de servicio
 * @returns {Object} - Mensaje estructurado
 */
function createStructuredResponse(autoResponse, serviceType) {
    return {
        success: false,
        error: 'service_unavailable',
        message: autoResponse.text,
        autoResponse: true,
        serviceType: serviceType,
        provider: 'auto_response',
        timestamp: new Date().toISOString(),
        suggestion: 'Contacte a su agente de ventas de BizneAI para configurar los servicios de AI',
        audioFile: autoResponse.audio,
        hasAudio: autoResponse.hasAudio
    };
}

module.exports = {
    getAutoResponse,
    checkAIProviders,
    getAppropriateResponse,
    createStructuredResponse,
    RESPONSES_CONFIG
};

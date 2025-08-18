const fs = require('fs');
const path = require('path');

// Configuración de mensajes del bot
const MESSAGES_CONFIG = {
    // Mensajes de bienvenida
    welcome: {
        id: 'welcome',
        name: 'Mensaje de Bienvenida',
        description: 'Mensaje que se envía cuando un usuario inicia conversación',
        defaultText: '¡Hola! 👋 Bienvenido a nuestro servicio. ¿En qué puedo ayudarte?',
        category: 'welcome',
        type: 'text',
        active: true,
        editable: true,
        keywords: ['hola', 'buenos días', 'hello', 'hi', 'buenas'],
        delay: 0
    },

    // Mensaje por defecto cuando no se entiende
    defaultResponse: {
        id: 'defaultResponse',
        name: 'Respuesta por Defecto',
        description: 'Mensaje que se envía cuando el bot no entiende la consulta',
        defaultText: 'Disculpa, no entiendo tu consulta. ¿Podrías reformularla de otra manera? 🤔',
        category: 'fallback',
        type: 'text',
        active: true,
        editable: true,
        keywords: [],
        delay: 1000
    },

    // Mensaje de error de AI
    aiError: {
        id: 'aiError',
        name: 'Error de Inteligencia Artificial',
        description: 'Mensaje cuando hay problemas con los servicios de AI',
        defaultText: 'Lo siento, estoy teniendo problemas para procesar tu consulta. Inténtalo de nuevo en unos momentos. 🔧',
        category: 'error',
        type: 'text',
        active: true,
        editable: true,
        keywords: [],
        delay: 0
    },

    // Mensaje de procesamiento
    processing: {
        id: 'processing',
        name: 'Mensaje de Procesamiento',
        description: 'Mensaje que se envía mientras se procesa la consulta',
        defaultText: 'Estoy procesando tu consulta, un momento por favor... ⏳',
        category: 'status',
        type: 'text',
        active: true,
        editable: true,
        keywords: [],
        delay: 0
    },

    // Mensaje de agradecimiento
    thankYou: {
        id: 'thankYou',
        name: 'Mensaje de Agradecimiento',
        description: 'Mensaje de agradecimiento por usar el servicio',
        defaultText: '¡Gracias por contactarnos! Si tienes más preguntas, no dudes en preguntar. 😊',
        category: 'courtesy',
        type: 'text',
        active: true,
        editable: true,
        keywords: ['gracias', 'thank you', 'thanks', 'perfecto', 'excelente'],
        delay: 0
    },

    // Mensaje de despedida
    goodbye: {
        id: 'goodbye',
        name: 'Mensaje de Despedida',
        description: 'Mensaje cuando el usuario se despide',
        defaultText: '¡Hasta luego! Ha sido un placer ayudarte. Que tengas un excelente día. 👋',
        category: 'courtesy',
        type: 'text',
        active: true,
        editable: true,
        keywords: ['adiós', 'hasta luego', 'goodbye', 'bye', 'nos vemos'],
        delay: 0
    }
};

// Archivo de configuración personalizada
const CUSTOM_MESSAGES_FILE = path.join(__dirname, '..', 'data', 'custom-messages.json');

/**
 * Carga los mensajes personalizados desde el archivo
 * @returns {Array} - Array de mensajes personalizados
 */
function loadCustomMessages() {
    try {
        if (fs.existsSync(CUSTOM_MESSAGES_FILE)) {
            const data = fs.readFileSync(CUSTOM_MESSAGES_FILE, 'utf8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.error('❌ Error cargando mensajes personalizados:', error.message);
    }
    return [];
}

/**
 * Guarda los mensajes personalizados en el archivo
 * @param {Array} messages - Array de mensajes a guardar
 * @returns {boolean} - true si se guardó correctamente
 */
function saveCustomMessages(messages) {
    try {
        // Crear directorio si no existe
        const dir = path.dirname(CUSTOM_MESSAGES_FILE);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        
        fs.writeFileSync(CUSTOM_MESSAGES_FILE, JSON.stringify(messages, null, 2), 'utf8');
        return true;
    } catch (error) {
        console.error('❌ Error guardando mensajes personalizados:', error.message);
        return false;
    }
}

/**
 * Obtiene todos los mensajes (configuración + personalizados)
 * @returns {Object} - Objeto con mensajes de configuración y personalizados
 */
function getAllMessages() {
    const customMessages = loadCustomMessages();
    
    return {
        config: MESSAGES_CONFIG,
        custom: customMessages,
        all: { ...MESSAGES_CONFIG, ...customMessages }
    };
}

/**
 * Obtiene un mensaje específico por ID
 * @param {string} messageId - ID del mensaje
 * @returns {Object|null} - Mensaje encontrado o null
 */
function getMessageById(messageId) {
    const allMessages = getAllMessages();
    
    // Buscar en mensajes de configuración
    if (allMessages.config[messageId]) {
        return allMessages.config[messageId];
    }
    
    // Buscar en mensajes personalizados
    const customMessage = allMessages.custom.find(msg => msg.id === messageId);
    if (customMessage) {
        return customMessage;
    }
    
    return null;
}

/**
 * Actualiza un mensaje de configuración
 * @param {string} messageId - ID del mensaje
 * @param {Object} updates - Campos a actualizar
 * @returns {boolean} - true si se actualizó correctamente
 */
function updateConfigMessage(messageId, updates) {
    if (!MESSAGES_CONFIG[messageId]) {
        return false;
    }
    
    // Actualizar solo los campos editables
    if (updates.text !== undefined) {
        MESSAGES_CONFIG[messageId].defaultText = updates.text;
    }
    if (updates.active !== undefined) {
        MESSAGES_CONFIG[messageId].active = updates.active;
    }
    if (updates.keywords !== undefined) {
        MESSAGES_CONFIG[messageId].keywords = updates.keywords;
    }
    if (updates.delay !== undefined) {
        MESSAGES_CONFIG[messageId].delay = updates.delay;
    }
    
    return true;
}

/**
 * Crea un nuevo mensaje personalizado
 * @param {Object} message - Datos del mensaje
 * @returns {boolean} - true si se creó correctamente
 */
function createCustomMessage(message) {
    const customMessages = loadCustomMessages();
    
    // Generar ID único
    const newId = `custom_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const newMessage = {
        id: newId,
        name: message.name || 'Mensaje Personalizado',
        description: message.description || 'Mensaje personalizado del usuario',
        text: message.text || '',
        category: message.category || 'custom',
        type: message.type || 'text',
        active: message.active !== undefined ? message.active : true,
        editable: true,
        keywords: message.keywords || [],
        delay: message.delay || 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    customMessages.push(newMessage);
    return saveCustomMessages(customMessages);
}

/**
 * Actualiza un mensaje personalizado
 * @param {string} messageId - ID del mensaje
 * @param {Object} updates - Campos a actualizar
 * @returns {boolean} - true si se actualizó correctamente
 */
function updateCustomMessage(messageId, updates) {
    const customMessages = loadCustomMessages();
    const messageIndex = customMessages.findIndex(msg => msg.id === messageId);
    
    if (messageIndex === -1) {
        return false;
    }
    
    // Actualizar campos
    Object.keys(updates).forEach(key => {
        if (key !== 'id' && key !== 'createdAt') {
            customMessages[messageIndex][key] = updates[key];
        }
    });
    
    customMessages[messageIndex].updatedAt = new Date().toISOString();
    
    return saveCustomMessages(customMessages);
}

/**
 * Elimina un mensaje personalizado
 * @param {string} messageId - ID del mensaje
 * @returns {boolean} - true si se eliminó correctamente
 */
function deleteCustomMessage(messageId) {
    const customMessages = loadCustomMessages();
    const filteredMessages = customMessages.filter(msg => msg.id !== messageId);
    
    if (filteredMessages.length === customMessages.length) {
        return false; // No se encontró el mensaje
    }
    
    return saveCustomMessages(filteredMessages);
}

/**
 * Obtiene mensajes por categoría
 * @param {string} category - Categoría de mensajes
 * @returns {Array} - Array de mensajes de la categoría
 */
function getMessagesByCategory(category) {
    const allMessages = getAllMessages();
    const messages = [];
    
    // Agregar mensajes de configuración
    Object.values(allMessages.config).forEach(msg => {
        if (msg.category === category) {
            messages.push({ ...msg, source: 'config' });
        }
    });
    
    // Agregar mensajes personalizados
    allMessages.custom.forEach(msg => {
        if (msg.category === category) {
            messages.push({ ...msg, source: 'custom' });
        }
    });
    
    return messages;
}

/**
 * Busca mensajes por palabras clave
 * @param {string} searchTerm - Término de búsqueda
 * @returns {Array} - Array de mensajes que coinciden
 */
function searchMessages(searchTerm) {
    const allMessages = getAllMessages();
    const results = [];
    
    const searchLower = searchTerm.toLowerCase();
    
    // Buscar en mensajes de configuración
    Object.values(allMessages.config).forEach(msg => {
        if (msg.name.toLowerCase().includes(searchLower) ||
            msg.description.toLowerCase().includes(searchLower) ||
            msg.text.toLowerCase().includes(searchLower) ||
            msg.keywords.some(keyword => keyword.toLowerCase().includes(searchLower))) {
            results.push({ ...msg, source: 'config' });
        }
    });
    
    // Buscar en mensajes personalizados
    allMessages.custom.forEach(msg => {
        if (msg.name.toLowerCase().includes(searchLower) ||
            msg.description.toLowerCase().includes(searchLower) ||
            msg.text.toLowerCase().includes(searchLower) ||
            msg.keywords.some(keyword => keyword.toLowerCase().includes(searchLower))) {
            results.push({ ...msg, source: 'custom' });
        }
    });
    
    return results;
}

/**
 * Obtiene estadísticas de mensajes
 * @returns {Object} - Estadísticas de mensajes
 */
function getMessageStats() {
    const allMessages = getAllMessages();
    const stats = {
        total: 0,
        config: Object.keys(allMessages.config).length,
        custom: allMessages.custom.length,
        active: 0,
        inactive: 0,
        byCategory: {},
        byType: {}
    };
    
    // Contar mensajes activos/inactivos y por categoría/tipo
    Object.values(allMessages.config).forEach(msg => {
        stats.total++;
        if (msg.active) stats.active++;
        else stats.inactive++;
        
        stats.byCategory[msg.category] = (stats.byCategory[msg.category] || 0) + 1;
        stats.byType[msg.type] = (stats.byType[msg.type] || 0) + 1;
    });
    
    allMessages.custom.forEach(msg => {
        stats.total++;
        if (msg.active) stats.active++;
        else stats.inactive++;
        
        stats.byCategory[msg.category] = (stats.byCategory[msg.category] || 0) + 1;
        stats.byType[msg.type] = (stats.byType[msg.type] || 0) + 1;
    });
    
    return stats;
}

module.exports = {
    MESSAGES_CONFIG,
    getAllMessages,
    getMessageById,
    updateConfigMessage,
    createCustomMessage,
    updateCustomMessage,
    deleteCustomMessage,
    getMessagesByCategory,
    searchMessages,
    getMessageStats,
    loadCustomMessages,
    saveCustomMessages
};

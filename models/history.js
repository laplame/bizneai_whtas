const mongoose = require('mongoose');

// Esquema para el historial de interacciones
const historySchema = new mongoose.Schema({
    // Información del usuario
    userId: {
        type: String,
        required: true,
        index: true
    },
    userPhone: {
        type: String,
        required: true,
        index: true
    },
    userName: {
        type: String,
        default: 'Unknown'
    },
    
    // Información de la interacción
    interactionType: {
        type: String,
        enum: ['text', 'voice', 'image', 'file', 'location', 'contact'],
        required: true
    },
    messageContent: {
        type: String,
        required: true
    },
    messageId: {
        type: String,
        unique: true,
        required: true
    },
    
    // Información de transcripción (si es mensaje de voz)
    transcription: {
        text: String,
        language: String,
        confidence: Number,
        model: String,
        duration: Number,
        success: Boolean,
        error: String
    },
    
    // Respuesta del bot
    botResponse: {
        type: String,
        default: ''
    },
    responseType: {
        type: String,
        enum: ['text', 'audio', 'image', 'file'],
        default: 'text'
    },
    
    // Metadatos de la interacción
    timestamp: {
        type: Date,
        default: Date.now,
        index: true
    },
    processingTime: {
        type: Number, // en milisegundos
        default: 0
    },
    
    // Estado de la interacción
    status: {
        type: String,
        enum: ['pending', 'processing', 'completed', 'error'],
        default: 'completed'
    },
    
    // Información del sistema
    sessionId: String,
    botVersion: String,
    whisperEnabled: {
        type: Boolean,
        default: true
    },
    
    // Tags y categorización
    tags: [String],
    category: {
        type: String,
        default: 'general'
    },
    
    // Información de error (si aplica)
    error: {
        message: String,
        code: String,
        stack: String
    }
}, {
    timestamps: true, // Agrega createdAt y updatedAt automáticamente
    collection: process.env.MONGODB_COLLECTION_HISTORY || 'history'
});

// Índices para optimizar consultas
historySchema.index({ timestamp: -1 });
historySchema.index({ userPhone: 1, timestamp: -1 });
historySchema.index({ interactionType: 1, timestamp: -1 });
historySchema.index({ status: 1, timestamp: -1 });
historySchema.index({ 'transcription.success': 1, timestamp: -1 });

// Métodos estáticos para consultas comunes
historySchema.statics.findByUser = function(userPhone, limit = 50) {
    return this.find({ userPhone })
        .sort({ timestamp: -1 })
        .limit(limit);
};

historySchema.statics.findByDateRange = function(startDate, endDate) {
    return this.find({
        timestamp: {
            $gte: startDate,
            $lte: endDate
        }
    }).sort({ timestamp: -1 });
};

historySchema.statics.findVoiceMessages = function(limit = 100) {
    return this.find({ 
        interactionType: 'voice',
        'transcription.success': true 
    })
    .sort({ timestamp: -1 })
    .limit(limit);
};

historySchema.statics.getStats = function() {
    return this.aggregate([
        {
            $group: {
                _id: null,
                totalInteractions: { $sum: 1 },
                totalVoiceMessages: {
                    $sum: { $cond: [{ $eq: ['$interactionType', 'voice'] }, 1, 0] }
                },
                successfulTranscriptions: {
                    $sum: { $cond: [{ $eq: ['$transcription.success', true] }, 1, 0] }
                },
                averageProcessingTime: { $avg: '$processingTime' }
            }
        }
    ]);
};

// Métodos de instancia
historySchema.methods.markAsError = function(errorMessage, errorCode = 'UNKNOWN') {
    this.status = 'error';
    this.error = {
        message: errorMessage,
        code: errorCode,
        timestamp: new Date()
    };
    return this.save();
};

historySchema.methods.updateTranscription = function(transcriptionData) {
    this.transcription = {
        ...this.transcription,
        ...transcriptionData
    };
    return this.save();
};

// Crear el modelo
const History = mongoose.model('History', historySchema);

module.exports = History;

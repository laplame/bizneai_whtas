const fs = require('fs');
const path = require('path');

// Estructura de una interacción MCP
class MCPInteraction {
    constructor(data) {
        this.id = data.id || this.generateId();
        this.timestamp = data.timestamp || new Date().toISOString();
        this.userId = data.userId || null;
        this.userPhone = data.userPhone || null;
        this.userName = data.userName || null;
        this.interactionType = data.interactionType || 'unknown'; // 'voice', 'text', 'image', 'file'
        this.inputContent = data.inputContent || null;
        this.inputFormat = data.inputFormat || null; // 'audio', 'text', 'image', 'file'
        this.mcpRequest = data.mcpRequest || null;
        this.mcpResponse = data.mcpResponse || null;
        this.mcpStatus = data.mcpStatus || 'pending'; // 'pending', 'success', 'error', 'timeout'
        this.mcpError = data.mcpError || null;
        this.processingTime = data.processingTime || null; // en milisegundos
        this.aiProvider = data.aiProvider || null; // 'openai', 'gemini', 'local'
        this.transcriptionResult = data.transcriptionResult || null;
        this.contextUnderstanding = data.contextUnderstanding || null;
        this.shopAction = data.shopAction || null; // 'search', 'purchase', 'inquiry', 'support'
        this.shopResponse = data.shopResponse || null;
        this.outputFormat = data.outputFormat || null; // 'text', 'voice', 'image', 'chart'
        this.outputContent = data.outputContent || null;
        this.sessionId = data.sessionId || null;
        this.metadata = data.metadata || {};
        this.tags = data.tags || [];
        this.priority = data.priority || 'normal'; // 'low', 'normal', 'high', 'urgent'
        this.status = data.status || 'active'; // 'active', 'archived', 'deleted'
    }

    generateId() {
        return `mcp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    toJSON() {
        return {
            id: this.id,
            timestamp: this.timestamp,
            userId: this.userId,
            userPhone: this.userPhone,
            userName: this.userName,
            interactionType: this.interactionType,
            inputContent: this.inputContent,
            inputFormat: this.inputFormat,
            mcpRequest: this.mcpRequest,
            mcpResponse: this.mcpResponse,
            mcpStatus: this.mcpStatus,
            mcpError: this.mcpError,
            processingTime: this.processingTime,
            aiProvider: this.aiProvider,
            transcriptionResult: this.transcriptionResult,
            contextUnderstanding: this.contextUnderstanding,
            shopAction: this.shopAction,
            shopResponse: this.shopResponse,
            outputFormat: this.outputFormat,
            outputContent: this.outputContent,
            sessionId: this.sessionId,
            metadata: this.metadata,
            tags: this.tags,
            priority: this.priority,
            status: this.status
        };
    }

    // Métodos de utilidad
    isSuccessful() {
        return this.mcpStatus === 'success';
    }

    hasError() {
        return this.mcpStatus === 'error';
    }

    isPending() {
        return this.mcpStatus === 'pending';
    }

    getDuration() {
        if (this.processingTime) {
            return `${this.processingTime}ms`;
        }
        return 'N/A';
    }

    getStatusIcon() {
        switch (this.mcpStatus) {
            case 'success': return '✅';
            case 'error': return '❌';
            case 'pending': return '⏳';
            case 'timeout': return '⏰';
            default: return '❓';
        }
    }

    getPriorityIcon() {
        switch (this.priority) {
            case 'urgent': return '🚨';
            case 'high': return '🔴';
            case 'normal': return '🟡';
            case 'low': return '🟢';
            default: return '⚪';
        }
    }
}

// Gestor del historial MCP
class MCPHistoryManager {
    constructor() {
        this.historyFile = path.join(__dirname, '..', 'data', 'mcp-history.json');
        this.history = [];
        this.maxHistorySize = 10000; // Máximo 10,000 interacciones
        this.loadHistory();
    }

    // Cargar historial desde archivo
    loadHistory() {
        try {
            if (fs.existsSync(this.historyFile)) {
                const data = fs.readFileSync(this.historyFile, 'utf8');
                this.history = JSON.parse(data).map(item => new MCPInteraction(item));
            } else {
                // Crear directorio si no existe
                const dataDir = path.dirname(this.historyFile);
                if (!fs.existsSync(dataDir)) {
                    fs.mkdirSync(dataDir, { recursive: true });
                }
                this.saveHistory();
            }
        } catch (error) {
            console.error('❌ Error cargando historial MCP:', error.message);
            this.history = [];
        }
    }

    // Guardar historial en archivo
    saveHistory() {
        try {
            const data = JSON.stringify(this.history, null, 2);
            fs.writeFileSync(this.historyFile, data, 'utf8');
        } catch (error) {
            console.error('❌ Error guardando historial MCP:', error.message);
        }
    }

    // Agregar nueva interacción
    addInteraction(interactionData) {
        const interaction = new MCPInteraction(interactionData);
        this.history.unshift(interaction); // Agregar al inicio

        // Limpiar historial si excede el tamaño máximo
        if (this.history.length > this.maxHistorySize) {
            this.history = this.history.slice(0, this.maxHistorySize);
        }

        this.saveHistory();
        return interaction;
    }

    // Obtener interacciones con filtros
    getInteractions(filters = {}) {
        let filtered = [...this.history];

        // Filtrar por estado
        if (filters.status) {
            filtered = filtered.filter(item => item.status === filters.status);
        }

        // Filtrar por tipo de interacción
        if (filters.interactionType) {
            filtered = filtered.filter(item => item.interactionType === filters.interactionType);
        }

        // Filtrar por estado MCP
        if (filters.mcpStatus) {
            filtered = filtered.filter(item => item.mcpStatus === filters.mcpStatus);
        }

        // Filtrar por proveedor AI
        if (filters.aiProvider) {
            filtered = filtered.filter(item => item.aiProvider === filters.aiProvider);
        }

        // Filtrar por acción del shop
        if (filters.shopAction) {
            filtered = filtered.filter(item => item.shopAction === filters.shopAction);
        }

        // Filtrar por usuario
        if (filters.userPhone) {
            filtered = filtered.filter(item => item.userPhone === filters.userPhone);
        }

        // Filtrar por rango de fechas
        if (filters.startDate) {
            filtered = filtered.filter(item => new Date(item.timestamp) >= new Date(filters.startDate));
        }

        if (filters.endDate) {
            filtered = filtered.filter(item => new Date(item.timestamp) <= new Date(filters.endDate));
        }

        // Ordenar por timestamp (más reciente primero)
        filtered.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        // Paginación
        const page = filters.page || 1;
        const limit = filters.limit || 50;
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;

        return {
            interactions: filtered.slice(startIndex, endIndex),
            total: filtered.length,
            page: page,
            limit: limit,
            totalPages: Math.ceil(filtered.length / limit)
        };
    }

    // Obtener estadísticas
    getStats() {
        const total = this.history.length;
        const successful = this.history.filter(item => item.isSuccessful()).length;
        const errors = this.history.filter(item => item.hasError()).length;
        const pending = this.history.filter(item => item.isPending()).length;

        const byType = {};
        const byProvider = {};
        const byAction = {};

        this.history.forEach(item => {
            // Contar por tipo de interacción
            byType[item.interactionType] = (byType[item.interactionType] || 0) + 1;

            // Contar por proveedor AI
            if (item.aiProvider) {
                byProvider[item.aiProvider] = (byProvider[item.aiProvider] || 0) + 1;
            }

            // Contar por acción del shop
            if (item.shopAction) {
                byAction[item.shopAction] = (byAction[item.shopAction] || 0) + 1;
            }
        });

        return {
            total,
            successful,
            errors,
            pending,
            successRate: total > 0 ? ((successful / total) * 100).toFixed(2) : 0,
            byType,
            byProvider,
            byAction,
            averageProcessingTime: this.calculateAverageProcessingTime()
        };
    }

    // Calcular tiempo promedio de procesamiento
    calculateAverageProcessingTime() {
        const validTimes = this.history
            .filter(item => item.processingTime)
            .map(item => item.processingTime);

        if (validTimes.length === 0) return 0;

        const average = validTimes.reduce((sum, time) => sum + time, 0) / validTimes.length;
        return Math.round(average);
    }

    // Buscar interacciones por texto
    searchInteractions(query) {
        const searchTerm = query.toLowerCase();
        return this.history.filter(item => {
            return (
                (item.inputContent && item.inputContent.toLowerCase().includes(searchTerm)) ||
                (item.transcriptionResult && item.transcriptionResult.toLowerCase().includes(searchTerm)) ||
                (item.contextUnderstanding && item.contextUnderstanding.toLowerCase().includes(searchTerm)) ||
                (item.shopResponse && item.shopResponse.toLowerCase().includes(searchTerm)) ||
                (item.userName && item.userName.toLowerCase().includes(searchTerm)) ||
                (item.userPhone && item.userPhone.includes(searchTerm)) ||
                (item.tags && item.tags.some(tag => tag.toLowerCase().includes(searchTerm)))
            );
        });
    }

    // Obtener interacción por ID
    getInteractionById(id) {
        return this.history.find(item => item.id === id);
    }

    // Actualizar interacción
    updateInteraction(id, updates) {
        const index = this.history.findIndex(item => item.id === id);
        if (index !== -1) {
            this.history[index] = { ...this.history[index], ...updates };
            this.saveHistory();
            return this.history[index];
        }
        return null;
    }

    // Eliminar interacción
    deleteInteraction(id) {
        const index = this.history.findIndex(item => item.id === id);
        if (index !== -1) {
            const deleted = this.history.splice(index, 1)[0];
            this.saveHistory();
            return deleted;
        }
        return null;
    }

    // Limpiar historial antiguo
    cleanupOldHistory(daysToKeep = 30) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

        const initialCount = this.history.length;
        this.history = this.history.filter(item => new Date(item.timestamp) >= cutoffDate);
        const removedCount = initialCount - this.history.length;

        if (removedCount > 0) {
            this.saveHistory();
            console.log(`🧹 Limpieza de historial MCP: ${removedCount} interacciones removidas`);
        }

        return removedCount;
    }

    // Exportar historial
    exportHistory(format = 'json') {
        switch (format.toLowerCase()) {
            case 'json':
                return JSON.stringify(this.history, null, 2);
            case 'csv':
                return this.convertToCSV();
            default:
                throw new Error(`Formato no soportado: ${format}`);
        }
    }

    // Convertir a CSV
    convertToCSV() {
        if (this.history.length === 0) return '';

        const headers = Object.keys(this.history[0].toJSON());
        const csvRows = [headers.join(',')];

        this.history.forEach(item => {
            const values = headers.map(header => {
                const value = item[header];
                if (typeof value === 'string' && value.includes(',')) {
                    return `"${value}"`;
                }
                return value || '';
            });
            csvRows.push(values.join(','));
        });

        return csvRows.join('\n');
    }
}

module.exports = {
    MCPInteraction,
    MCPHistoryManager
};

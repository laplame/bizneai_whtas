const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

// Archivo de almacenamiento de respuestas automáticas
const AUTO_RESPONSES_FILE = path.join(__dirname, '..', 'data', 'auto-responses.json');

// Asegurar que el directorio existe
const dataDir = path.dirname(AUTO_RESPONSES_FILE);
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

// Cargar respuestas automáticas desde el archivo
function loadAutoResponses() {
    try {
        if (fs.existsSync(AUTO_RESPONSES_FILE)) {
            const data = fs.readFileSync(AUTO_RESPONSES_FILE, 'utf8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.error('❌ Error cargando respuestas automáticas:', error.message);
    }
    return [];
}

// Guardar respuestas automáticas en el archivo
function saveAutoResponses(responses) {
    try {
        fs.writeFileSync(AUTO_RESPONSES_FILE, JSON.stringify(responses, null, 2), 'utf8');
        return true;
    } catch (error) {
        console.error('❌ Error guardando respuestas automáticas:', error.message);
        return false;
    }
}

// Generar ID único
function generateId() {
    return `auto_response_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// GET /api/auto-responses - Obtener todas las respuestas automáticas
router.get('/', (req, res) => {
    try {
        const responses = loadAutoResponses();
        res.json({
            success: true,
            data: responses,
            total: responses.length
        });
    } catch (error) {
        console.error('❌ Error obteniendo respuestas automáticas:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// GET /api/auto-responses/:id - Obtener una respuesta automática específica
router.get('/:id', (req, res) => {
    try {
        const responses = loadAutoResponses();
        const response = responses.find(r => r.id === req.params.id);
        
        if (!response) {
            return res.status(404).json({
                success: false,
                error: 'No encontrado',
                message: 'Respuesta automática no encontrada'
            });
        }
        
        res.json({
            success: true,
            data: response
        });
    } catch (error) {
        console.error('❌ Error obteniendo respuesta automática:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// POST /api/auto-responses - Crear nueva respuesta automática
router.post('/', (req, res) => {
    try {
        const { name, description, text, category, type, keywords, delay, active, triggerType, priority, conditions } = req.body;
        
        // Validaciones básicas
        if (!name || !text) {
            return res.status(400).json({
                success: false,
                error: 'Datos incompletos',
                message: 'El nombre y el texto de la respuesta son requeridos'
            });
        }
        
        const responses = loadAutoResponses();
        
        // Verificar si ya existe una respuesta con el mismo nombre
        if (responses.find(r => r.name === name)) {
            return res.status(400).json({
                success: false,
                error: 'Nombre duplicado',
                message: 'Ya existe una respuesta automática con ese nombre'
            });
        }
        
        const newResponse = {
            id: generateId(),
            name,
            description: description || '',
            text,
            category: category || 'general',
            type: type || 'text',
            keywords: keywords || '',
            delay: delay || 0,
            active: active !== undefined ? active : true,
            triggerType: triggerType || 'keyword',
            priority: priority || 1,
            conditions: conditions || {
                timeOfDay: 'any',
                dayOfWeek: 'any',
                userType: 'any'
            },
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        responses.push(newResponse);
        
        if (saveAutoResponses(responses)) {
            res.status(201).json({
                success: true,
                data: newResponse,
                message: 'Respuesta automática creada exitosamente'
            });
        } else {
            res.status(500).json({
                success: false,
                error: 'Error de persistencia',
                message: 'No se pudo guardar la respuesta automática'
            });
        }
    } catch (error) {
        console.error('❌ Error creando respuesta automática:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// PUT /api/auto-responses/:id - Actualizar respuesta automática
router.put('/:id', (req, res) => {
    try {
        const responses = loadAutoResponses();
        const index = responses.findIndex(r => r.id === req.params.id);
        
        if (index === -1) {
            return res.status(404).json({
                success: false,
                error: 'No encontrado',
                message: 'Respuesta automática no encontrada'
            });
        }
        
        const updatedResponse = {
            ...responses[index],
            ...req.body,
            updatedAt: new Date().toISOString()
        };
        
        responses[index] = updatedResponse;
        
        if (saveAutoResponses(responses)) {
            res.json({
                success: true,
                data: updatedResponse,
                message: 'Respuesta automática actualizada exitosamente'
            });
        } else {
            res.status(500).json({
                success: false,
                error: 'Error de persistencia',
                message: 'No se pudo actualizar la respuesta automática'
            });
        }
    } catch (error) {
        console.error('❌ Error actualizando respuesta automática:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// DELETE /api/auto-responses/:id - Eliminar respuesta automática
router.delete('/:id', (req, res) => {
    try {
        const responses = loadAutoResponses();
        const index = responses.findIndex(r => r.id === req.params.id);
        
        if (index === -1) {
            return res.status(404).json({
                success: false,
                error: 'No encontrado',
                message: 'Respuesta automática no encontrada'
            });
        }
        
        const deletedResponse = responses[index];
        responses.splice(index, 1);
        
        if (saveAutoResponses(responses)) {
            res.json({
                success: true,
                data: deletedResponse,
                message: 'Respuesta automática eliminada exitosamente'
            });
        } else {
            res.status(500).json({
                success: false,
                error: 'Error de persistencia',
                message: 'No se pudo eliminar la respuesta automática'
            });
        }
    } catch (error) {
        console.error('❌ Error eliminando respuesta automática:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// GET /api/auto-responses/stats - Obtener estadísticas
router.get('/stats/overview', (req, res) => {
    try {
        const responses = loadAutoResponses();
        
        const stats = {
            totalResponses: responses.length,
            activeResponses: responses.filter(r => r.active).length,
            categories: [...new Set(responses.map(r => r.category))],
            totalTriggers: 0, // Esto se implementaría con un sistema de tracking
            successRate: 0, // Esto se implementaría con métricas de éxito
            byCategory: {},
            byType: {}
        };
        
        // Estadísticas por categoría
        responses.forEach(response => {
            if (!stats.byCategory[response.category]) {
                stats.byCategory[response.category] = 0;
            }
            stats.byCategory[response.category]++;
            
            if (!stats.byType[response.type]) {
                stats.byType[response.type] = 0;
            }
            stats.byType[response.type]++;
        });
        
        res.json({
            success: true,
            data: stats
        });
    } catch (error) {
        console.error('❌ Error obteniendo estadísticas:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// POST /api/auto-responses/:id/test - Probar respuesta automática
router.post('/:id/test', (req, res) => {
    try {
        const responses = loadAutoResponses();
        const response = responses.find(r => r.id === req.params.id);
        
        if (!response) {
            return res.status(404).json({
                success: false,
                error: 'No encontrado',
                message: 'Respuesta automática no encontrada'
            });
        }
        
        // Simular envío de respuesta automática
        const testResult = {
            id: response.id,
            name: response.name,
            text: response.text,
            category: response.category,
            delay: response.delay,
            active: response.active,
            testSentAt: new Date().toISOString(),
            status: 'simulated'
        };
        
        res.json({
            success: true,
            data: testResult,
            message: 'Respuesta automática probada exitosamente (simulación)'
        });
    } catch (error) {
        console.error('❌ Error probando respuesta automática:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// POST /api/auto-responses/:id/duplicate - Duplicar respuesta automática
router.post('/:id/duplicate', (req, res) => {
    try {
        const responses = loadAutoResponses();
        const originalResponse = responses.find(r => r.id === req.params.id);
        
        if (!originalResponse) {
            return res.status(404).json({
                success: false,
                error: 'No encontrado',
                message: 'Respuesta automática no encontrada'
            });
        }
        
        const duplicatedResponse = {
            ...originalResponse,
            id: generateId(),
            name: `${originalResponse.name} (Copia)`,
            active: false, // La copia se crea inactiva por defecto
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        responses.push(duplicatedResponse);
        
        if (saveAutoResponses(responses)) {
            res.json({
                success: true,
                data: duplicatedResponse,
                message: 'Respuesta automática duplicada exitosamente'
            });
        } else {
            res.status(500).json({
                success: false,
                error: 'Error de persistencia',
                message: 'No se pudo duplicar la respuesta automática'
            });
        }
    } catch (error) {
        console.error('❌ Error duplicando respuesta automática:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// GET /api/auto-responses/export/json - Exportar respuestas automáticas
router.get('/export/json', (req, res) => {
    try {
        const responses = loadAutoResponses();
        const exportData = {
            exportDate: new Date().toISOString(),
            totalResponses: responses.length,
            responses: responses
        };
        
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', `attachment; filename="auto-responses-${Date.now()}.json"`);
        res.json(exportData);
    } catch (error) {
        console.error('❌ Error exportando respuestas automáticas:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

module.exports = router;

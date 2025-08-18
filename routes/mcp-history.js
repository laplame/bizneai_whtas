const express = require('express');
const router = express.Router();
const { MCPHistoryManager } = require('../models/mcp-interaction');

const historyManager = new MCPHistoryManager();

// GET /api/mcp/history - Obtener historial con filtros
router.get('/history', (req, res) => {
    try {
        const filters = {
            status: req.query.status,
            interactionType: req.query.interactionType,
            mcpStatus: req.query.mcpStatus,
            aiProvider: req.query.aiProvider,
            shopAction: req.query.shopAction,
            userPhone: req.query.userPhone,
            startDate: req.query.startDate,
            endDate: req.query.endDate,
            page: parseInt(req.query.page) || 1,
            limit: parseInt(req.query.limit) || 50
        };

        const result = historyManager.getInteractions(filters);
        res.json(result);
    } catch (error) {
        console.error('Error obteniendo historial MCP:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// GET /api/mcp/history/:id - Obtener interacción específica
router.get('/history/:id', (req, res) => {
    try {
        const interaction = historyManager.getInteractionById(req.params.id);
        if (!interaction) {
            return res.status(404).json({ error: 'Interacción no encontrada' });
        }
        res.json(interaction);
    } catch (error) {
        console.error('Error obteniendo interacción MCP:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// POST /api/mcp/history - Crear nueva interacción
router.post('/history', (req, res) => {
    try {
        const interaction = historyManager.addInteraction(req.body);
        res.status(201).json(interaction);
    } catch (error) {
        console.error('Error creando interacción MCP:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// PUT /api/mcp/history/:id - Actualizar interacción
router.put('/history/:id', (req, res) => {
    try {
        const interaction = historyManager.updateInteraction(req.params.id, req.body);
        if (!interaction) {
            return res.status(404).json({ error: 'Interacción no encontrada' });
        }
        res.json(interaction);
    } catch (error) {
        console.error('Error actualizando interacción MCP:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// DELETE /api/mcp/history/:id - Eliminar interacción
router.delete('/history/:id', (req, res) => {
    try {
        const interaction = historyManager.deleteInteraction(req.params.id);
        if (!interaction) {
            return res.status(404).json({ error: 'Interacción no encontrada' });
        }
        res.json({ message: 'Interacción eliminada exitosamente', interaction });
    } catch (error) {
        console.error('Error eliminando interacción MCP:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// GET /api/mcp/stats - Obtener estadísticas
router.get('/stats', (req, res) => {
    try {
        const stats = historyManager.getStats();
        res.json(stats);
    } catch (error) {
        console.error('Error obteniendo estadísticas MCP:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// GET /api/mcp/search - Buscar interacciones por texto
router.get('/search', (req, res) => {
    try {
        const { q } = req.query;
        if (!q) {
            return res.status(400).json({ error: 'Query de búsqueda requerida' });
        }

        const results = historyManager.searchInteractions(q);
        res.json({ results, total: results.length });
    } catch (error) {
        console.error('Error buscando interacciones MCP:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// GET /api/mcp/export - Exportar historial
router.get('/export', (req, res) => {
    try {
        const { format = 'json' } = req.query;
        const data = historyManager.exportHistory(format);
        
        res.setHeader('Content-Type', format === 'csv' ? 'text/csv' : 'application/json');
        res.setHeader('Content-Disposition', `attachment; filename="mcp-history-${new Date().toISOString().split('T')[0]}.${format}"`);
        
        res.send(data);
    } catch (error) {
        console.error('Error exportando historial MCP:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

// POST /api/mcp/cleanup - Limpiar historial antiguo
router.post('/cleanup', (req, res) => {
    try {
        const { days = 30 } = req.body;
        const removedCount = historyManager.cleanupOldHistory(days);
        res.json({ 
            message: `Limpieza completada`, 
            removedCount, 
            daysKept: days 
        });
    } catch (error) {
        console.error('Error limpiando historial MCP:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});

module.exports = router;

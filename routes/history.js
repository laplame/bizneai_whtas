const express = require('express');
const router = express.Router();
const History = require('../models/history');

// GET /api/history - Obtener historial con paginación y filtros
router.get('/', async (req, res) => {
    try {
        const {
            page = 1,
            limit = 20,
            userPhone,
            interactionType,
            status,
            startDate,
            endDate,
            search
        } = req.query;

        // Construir filtros
        const filters = {};
        
        if (userPhone) {
            filters.userPhone = { $regex: userPhone, $options: 'i' };
        }
        
        if (interactionType) {
            filters.interactionType = interactionType;
        }
        
        if (status) {
            filters.status = status;
        }
        
        if (startDate || endDate) {
            filters.timestamp = {};
            if (startDate) filters.timestamp.$gte = new Date(startDate);
            if (endDate) filters.timestamp.$lte = new Date(endDate);
        }
        
        if (search) {
            filters.$or = [
                { messageContent: { $regex: search, $options: 'i' } },
                { botResponse: { $regex: search, $options: 'i' } },
                { userName: { $regex: search, $options: 'i' } }
            ];
        }

        // Calcular skip para paginación
        const skip = (parseInt(page) - 1) * parseInt(limit);

        // Ejecutar consulta
        const [history, total] = await Promise.all([
            History.find(filters)
                .sort({ timestamp: -1 })
                .skip(skip)
                .limit(parseInt(limit))
                .lean(),
            History.countDocuments(filters)
        ]);

        // Calcular información de paginación
        const totalPages = Math.ceil(total / parseInt(limit));
        const hasNextPage = page < totalPages;
        const hasPrevPage = page > 1;

        res.json({
            success: true,
            data: {
                history,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total,
                    totalPages,
                    hasNextPage,
                    hasPrevPage
                }
            }
        });

    } catch (error) {
        console.error('❌ Error obteniendo historial:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// GET /api/history/stats - Obtener estadísticas del historial
router.get('/stats', async (req, res) => {
    try {
        const stats = await History.getStats();
        
        // Obtener estadísticas adicionales
        const [totalUsers, recentActivity] = await Promise.all([
            History.distinct('userPhone').countDocuments(),
            History.countDocuments({
                timestamp: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
            })
        ]);

        const result = {
            success: true,
            stats: {
                ...stats[0],
                totalUsers,
                recentActivity24h: recentActivity
            }
        };

        res.json(result);

    } catch (error) {
        console.error('❌ Error obteniendo estadísticas:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// GET /api/history/user/:phone - Obtener historial de un usuario específico
router.get('/user/:phone', async (req, res) => {
    try {
        const { phone } = req.params;
        const { limit = 50 } = req.query;

        const history = await History.findByUser(phone, parseInt(limit));

        res.json({
            success: true,
            data: history
        });

    } catch (error) {
        console.error('❌ Error obteniendo historial del usuario:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// GET /api/history/voice - Obtener solo mensajes de voz
router.get('/voice', async (req, res) => {
    try {
        const { limit = 100 } = req.query;

        const voiceMessages = await History.findVoiceMessages(parseInt(limit));

        res.json({
            success: true,
            data: voiceMessages
        });

    } catch (error) {
        console.error('❌ Error obteniendo mensajes de voz:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// GET /api/history/:id - Obtener una interacción específica
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const interaction = await History.findById(id);

        if (!interaction) {
            return res.status(404).json({
                success: false,
                error: 'Interacción no encontrada'
            });
        }

        res.json({
            success: true,
            data: interaction
        });

    } catch (error) {
        console.error('❌ Error obteniendo interacción:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// DELETE /api/history/:id - Eliminar una interacción
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const deleted = await History.findByIdAndDelete(id);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                error: 'Interacción no encontrada'
            });
        }

        res.json({
            success: true,
            message: 'Interacción eliminada exitosamente'
        });

    } catch (error) {
        console.error('❌ Error eliminando interacción:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// POST /api/history - Crear nueva entrada de historial
router.post('/', async (req, res) => {
    try {
        const historyData = req.body;

        // Validar datos requeridos
        if (!historyData.userPhone || !historyData.messageContent || !historyData.interactionType) {
            return res.status(400).json({
                success: false,
                error: 'Datos incompletos',
                required: ['userPhone', 'messageContent', 'interactionType']
            });
        }

        // Generar ID único para el mensaje si no se proporciona
        if (!historyData.messageId) {
            historyData.messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        }

        const newHistory = new History(historyData);
        await newHistory.save();

        res.status(201).json({
            success: true,
            message: 'Historial creado exitosamente',
            data: newHistory
        });

    } catch (error) {
        console.error('❌ Error creando historial:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

module.exports = router;

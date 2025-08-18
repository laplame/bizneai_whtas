const express = require('express');
const router = express.Router();
const messagesConfig = require('../config/messages-config');

// GET /api/messages - Obtener todos los mensajes
router.get('/', (req, res) => {
    try {
        const messages = messagesConfig.getAllMessages();
        res.json({
            success: true,
            data: messages
        });
    } catch (error) {
        console.error('❌ Error obteniendo mensajes:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// GET /api/messages/stats - Obtener estadísticas de mensajes
router.get('/stats', (req, res) => {
    try {
        const stats = messagesConfig.getMessageStats();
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

// GET /api/messages/:id - Obtener mensaje específico
router.get('/:id', (req, res) => {
    try {
        const { id } = req.params;
        const message = messagesConfig.getMessageById(id);
        
        if (!message) {
            return res.status(404).json({
                success: false,
                error: 'Mensaje no encontrado'
            });
        }
        
        res.json({
            success: true,
            data: message
        });
    } catch (error) {
        console.error('❌ Error obteniendo mensaje:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// GET /api/messages/category/:category - Obtener mensajes por categoría
router.get('/category/:category', (req, res) => {
    try {
        const { category } = req.params;
        const messages = messagesConfig.getMessagesByCategory(category);
        
        res.json({
            success: true,
            data: messages
        });
    } catch (error) {
        console.error('❌ Error obteniendo mensajes por categoría:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// GET /api/messages/search/:term - Buscar mensajes
router.get('/search/:term', (req, res) => {
    try {
        const { term } = req.params;
        const messages = messagesConfig.searchMessages(term);
        
        res.json({
            success: true,
            data: messages
        });
    } catch (error) {
        console.error('❌ Error buscando mensajes:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// PUT /api/messages/:id - Actualizar mensaje de configuración
router.put('/:id', (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        
        // Verificar si es un mensaje de configuración
        const message = messagesConfig.getMessageById(id);
        if (!message) {
            return res.status(404).json({
                success: false,
                error: 'Mensaje no encontrado'
            });
        }
        
        if (message.source === 'config') {
            // Actualizar mensaje de configuración
            const success = messagesConfig.updateConfigMessage(id, updates);
            if (!success) {
                return res.status(400).json({
                    success: false,
                    error: 'No se pudo actualizar el mensaje de configuración'
                });
            }
        } else {
            // Actualizar mensaje personalizado
            const success = messagesConfig.updateCustomMessage(id, updates);
            if (!success) {
                return res.status(400).json({
                    success: false,
                    error: 'No se pudo actualizar el mensaje personalizado'
                });
            }
        }
        
        // Obtener mensaje actualizado
        const updatedMessage = messagesConfig.getMessageById(id);
        
        res.json({
            success: true,
            data: updatedMessage,
            message: 'Mensaje actualizado correctamente'
        });
    } catch (error) {
        console.error('❌ Error actualizando mensaje:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// POST /api/messages - Crear nuevo mensaje personalizado
router.post('/', (req, res) => {
    try {
        const messageData = req.body;
        
        // Validar campos requeridos
        if (!messageData.name || !messageData.text) {
            return res.status(400).json({
                success: false,
                error: 'Nombre y texto son campos requeridos'
            });
        }
        
        // Crear mensaje personalizado
        const success = messagesConfig.createCustomMessage(messageData);
        
        if (!success) {
            return res.status(500).json({
                success: false,
                error: 'No se pudo crear el mensaje personalizado'
            });
        }
        
        // Obtener mensaje creado
        const customMessages = messagesConfig.loadCustomMessages();
        const newMessage = customMessages.find(msg => 
            msg.name === messageData.name && msg.text === messageData.text
        );
        
        res.status(201).json({
            success: true,
            data: newMessage,
            message: 'Mensaje personalizado creado correctamente'
        });
    } catch (error) {
        console.error('❌ Error creando mensaje personalizado:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// DELETE /api/messages/:id - Eliminar mensaje personalizado
router.delete('/:id', (req, res) => {
    try {
        const { id } = req.params;
        
        // Verificar si es un mensaje personalizado
        const message = messagesConfig.getMessageById(id);
        if (!message) {
            return res.status(404).json({
                success: false,
                error: 'Mensaje no encontrado'
            });
        }
        
        if (message.source === 'config') {
            return res.status(400).json({
                success: false,
                error: 'No se pueden eliminar mensajes de configuración del sistema'
            });
        }
        
        // Eliminar mensaje personalizado
        const success = messagesConfig.deleteCustomMessage(id);
        
        if (!success) {
            return res.status(500).json({
                success: false,
                error: 'No se pudo eliminar el mensaje personalizado'
            });
        }
        
        res.json({
            success: true,
            message: 'Mensaje personalizado eliminado correctamente'
        });
    } catch (error) {
        console.error('❌ Error eliminando mensaje personalizado:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// POST /api/messages/:id/test - Probar mensaje
router.post('/:id/test', (req, res) => {
    try {
        const { id } = req.params;
        const message = messagesConfig.getMessageById(id);
        
        if (!message) {
            return res.status(404).json({
                success: false,
                error: 'Mensaje no encontrado'
            });
        }
        
        // Simular envío de mensaje de prueba
        const testResult = {
            messageId: id,
            messageName: message.name,
            text: message.text || message.defaultText,
            delay: message.delay || 0,
            timestamp: new Date().toISOString(),
            status: 'sent',
            simulated: true
        };
        
        res.json({
            success: true,
            data: testResult,
            message: 'Mensaje de prueba enviado correctamente'
        });
    } catch (error) {
        console.error('❌ Error probando mensaje:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// POST /api/messages/:id/duplicate - Duplicar mensaje
router.post('/:id/duplicate', (req, res) => {
    try {
        const { id } = req.params;
        const message = messagesConfig.getMessageById(id);
        
        if (!message) {
            return res.status(404).json({
                success: false,
                error: 'Mensaje no encontrado'
            });
        }
        
        // Crear copia del mensaje
        const duplicateData = {
            name: `${message.name} (Copia)`,
            description: `${message.description} - Copia`,
            text: message.text || message.defaultText,
            category: message.category,
            type: message.type,
            active: false, // Por defecto inactivo
            keywords: [...(message.keywords || [])],
            delay: message.delay || 0
        };
        
        const success = messagesConfig.createCustomMessage(duplicateData);
        
        if (!success) {
            return res.status(500).json({
                success: false,
                error: 'No se pudo duplicar el mensaje'
            });
        }
        
        // Obtener mensaje duplicado
        const customMessages = messagesConfig.loadCustomMessages();
        const duplicatedMessage = customMessages.find(msg => 
            msg.name === duplicateData.name
        );
        
        res.json({
            success: true,
            data: duplicatedMessage,
            message: 'Mensaje duplicado correctamente'
        });
    } catch (error) {
        console.error('❌ Error duplicando mensaje:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

// GET /api/messages/export/json - Exportar mensajes en JSON
router.get('/export/json', (req, res) => {
    try {
        const messages = messagesConfig.getAllMessages();
        const exportData = {
            exportDate: new Date().toISOString(),
            totalMessages: messagesConfig.getMessageStats().total,
            messages: messages
        };
        
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', `attachment; filename="bot-messages-${new Date().toISOString().split('T')[0]}.json"`);
        res.json(exportData);
    } catch (error) {
        console.error('❌ Error exportando mensajes:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor',
            message: error.message
        });
    }
});

module.exports = router;

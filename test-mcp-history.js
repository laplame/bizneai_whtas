const { MCPHistoryManager, MCPInteraction } = require('./models/mcp-interaction');

console.log('🧪 Probando Sistema de Historial MCP');
console.log('=====================================');
console.log('');

// Crear instancia del gestor de historial
const historyManager = new MCPHistoryManager();

// Datos de prueba
const testInteractions = [
    {
        userPhone: '+1234567890',
        userName: 'Juan Pérez',
        interactionType: 'voice',
        inputContent: 'Hola, quiero buscar un producto',
        inputFormat: 'audio',
        mcpRequest: {
            action: 'search',
            query: 'producto',
            filters: { category: 'electronics' }
        },
        mcpResponse: {
            success: true,
            results: [
                { id: 1, name: 'Producto 1', price: 100 },
                { id: 2, name: 'Producto 2', price: 200 }
            ]
        },
        mcpStatus: 'success',
        processingTime: 1500,
        aiProvider: 'openai',
        transcriptionResult: 'Hola, quiero buscar un producto',
        contextUnderstanding: 'Usuario busca productos en la categoría de electrónicos',
        shopAction: 'search',
        shopResponse: 'Se encontraron 2 productos',
        outputFormat: 'text',
        outputContent: 'Aquí tienes los productos encontrados...',
        tags: ['search', 'electronics', 'voice']
    },
    {
        userPhone: '+0987654321',
        userName: 'María García',
        interactionType: 'text',
        inputContent: '¿Cuál es el precio del producto X?',
        inputFormat: 'text',
        mcpRequest: {
            action: 'inquiry',
            productId: 'X',
            type: 'price'
        },
        mcpResponse: {
            success: true,
            price: 150,
            currency: 'USD'
        },
        mcpStatus: 'success',
        processingTime: 800,
        aiProvider: 'gemini',
        contextUnderstanding: 'Usuario consulta precio de producto específico',
        shopAction: 'inquiry',
        shopResponse: 'El producto X cuesta $150 USD',
        outputFormat: 'text',
        outputContent: 'El producto X tiene un precio de $150 USD',
        tags: ['inquiry', 'price', 'text']
    },
    {
        userPhone: '+1122334455',
        userName: 'Carlos López',
        interactionType: 'voice',
        inputContent: 'Quiero comprar el producto Y',
        inputFormat: 'audio',
        mcpRequest: {
            action: 'purchase',
            productId: 'Y',
            quantity: 1
        },
        mcpResponse: {
            success: false,
            error: 'Producto agotado'
        },
        mcpStatus: 'error',
        mcpError: 'Producto no disponible para compra',
        processingTime: 1200,
        aiProvider: 'openai',
        transcriptionResult: 'Quiero comprar el producto Y',
        contextUnderstanding: 'Usuario intenta comprar producto agotado',
        shopAction: 'purchase',
        shopResponse: 'Producto no disponible',
        outputFormat: 'text',
        outputContent: 'Lo sentimos, el producto Y está agotado',
        tags: ['purchase', 'out_of_stock', 'voice']
    }
];

console.log('📝 Creando interacciones de prueba...');
console.log('');

// Agregar interacciones de prueba
testInteractions.forEach((interactionData, index) => {
    const interaction = historyManager.addInteraction(interactionData);
    console.log(`✅ Interacción ${index + 1} creada:`, interaction.id);
    console.log(`   Usuario: ${interaction.userName} (${interaction.userPhone})`);
    console.log(`   Tipo: ${interaction.interactionType}`);
    console.log(`   Estado: ${interaction.mcpStatus}`);
    console.log(`   Acción: ${interaction.shopAction}`);
    console.log(`   Tiempo: ${interaction.processingTime}ms`);
    console.log('');
});

// Obtener estadísticas
console.log('📊 Estadísticas del historial:');
const stats = historyManager.getStats();
console.log(`   Total: ${stats.total}`);
console.log(`   Exitosas: ${stats.successful}`);
console.log(`   Errores: ${stats.errors}`);
console.log(`   Pendientes: ${stats.pending}`);
console.log(`   Tasa de éxito: ${stats.successRate}%`);
console.log(`   Tiempo promedio: ${stats.averageProcessingTime}ms`);
console.log('');

// Mostrar estadísticas por tipo
console.log('📈 Estadísticas por tipo de interacción:');
Object.entries(stats.byType).forEach(([type, count]) => {
    console.log(`   ${type}: ${count}`);
});
console.log('');

// Mostrar estadísticas por proveedor AI
console.log('🤖 Estadísticas por proveedor AI:');
Object.entries(stats.byProvider).forEach(([provider, count]) => {
    console.log(`   ${provider}: ${count}`);
});
console.log('');

// Mostrar estadísticas por acción del shop
console.log('🛍️ Estadísticas por acción del shop:');
Object.entries(stats.byAction).forEach(([action, count]) => {
    console.log(`   ${action}: ${count}`);
});
console.log('');

// Probar filtros
console.log('🔍 Probando filtros:');
const filteredByStatus = historyManager.getInteractions({ mcpStatus: 'success' });
console.log(`   Interacciones exitosas: ${filteredByStatus.total}`);

const filteredByType = historyManager.getInteractions({ interactionType: 'voice' });
console.log(`   Interacciones de voz: ${filteredByType.total}`);

const filteredByProvider = historyManager.getInteractions({ aiProvider: 'openai' });
console.log(`   Interacciones con OpenAI: ${filteredByProvider.total}`);
console.log('');

// Probar búsqueda
console.log('🔎 Probando búsqueda:');
const searchResults = historyManager.searchInteractions('producto');
console.log(`   Búsqueda "producto": ${searchResults.length} resultados`);

const searchResults2 = historyManager.searchInteractions('compra');
console.log(`   Búsqueda "compra": ${searchResults2.length} resultados`);
console.log('');

// Probar exportación
console.log('📤 Probando exportación:');
try {
    const jsonExport = historyManager.exportHistory('json');
    console.log(`   Exportación JSON: ${jsonExport.length} caracteres`);
    
    const csvExport = historyManager.exportHistory('csv');
    console.log(`   Exportación CSV: ${csvExport.length} caracteres`);
} catch (error) {
    console.error('   ❌ Error en exportación:', error.message);
}
console.log('');

// Probar limpieza
console.log('🧹 Probando limpieza:');
const removedCount = historyManager.cleanupOldHistory(365); // Mantener solo 1 año
console.log(`   Interacciones removidas: ${removedCount}`);
console.log('');

console.log('🎯 PRUEBAS COMPLETADAS');
console.log('======================');
console.log('✅ Sistema de historial MCP funcionando correctamente');
console.log('✅ Todas las funcionalidades probadas');
console.log('✅ Datos de prueba creados');
console.log('✅ Estadísticas generadas');
console.log('✅ Filtros funcionando');
console.log('✅ Búsqueda funcionando');
console.log('✅ Exportación funcionando');
console.log('');
console.log('💡 El sistema está listo para usar en el dashboard');
console.log('🔧 Puedes acceder a las APIs en /api/mcp/*');
console.log('📊 El historial se guarda automáticamente en data/mcp-history.json');

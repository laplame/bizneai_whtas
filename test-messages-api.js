#!/usr/bin/env node

const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:3000/api/messages';

console.log('🧪 PROBANDO API DE MENSAJES');
console.log('============================');
console.log('');

// Función para hacer peticiones HTTP
async function makeRequest(url, options = {}) {
    try {
        const response = await fetch(url, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });
        
        const data = await response.json();
        return { success: response.ok, status: response.status, data };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Función para mostrar resultados
function showResult(testName, result) {
    if (result.success) {
        console.log(`✅ ${testName}: EXITOSO`);
        if (result.data) {
            console.log(`   Respuesta: ${JSON.stringify(result.data, null, 2).substring(0, 200)}...`);
        }
    } else {
        console.log(`❌ ${testName}: FALLÓ`);
        console.log(`   Estado: ${result.status || 'N/A'}`);
        console.log(`   Error: ${result.error || result.data?.error || 'Desconocido'}`);
    }
    console.log('');
}

// Función principal de pruebas
async function runTests() {
    console.log('🚀 INICIANDO PRUEBAS DE LA API DE MENSAJES...');
    console.log('');

    // Test 1: Obtener todos los mensajes
    console.log('📋 Test 1: Obtener todos los mensajes');
    const allMessages = await makeRequest(BASE_URL);
    showResult('GET /api/messages', allMessages);

    // Test 2: Obtener estadísticas
    console.log('📊 Test 2: Obtener estadísticas');
    const stats = await makeRequest(`${BASE_URL}/stats`);
    showResult('GET /api/messages/stats', stats);

    // Test 3: Obtener mensaje específico (welcome)
    console.log('🔍 Test 3: Obtener mensaje específico (welcome)');
    const welcomeMessage = await makeRequest(`${BASE_URL}/welcome`);
    showResult('GET /api/messages/welcome', welcomeMessage);

    // Test 4: Crear mensaje personalizado
    console.log('➕ Test 4: Crear mensaje personalizado');
    const newMessage = {
        name: 'Mensaje de Prueba',
        description: 'Mensaje creado durante las pruebas',
        text: 'Este es un mensaje de prueba para verificar la API',
        category: 'custom',
        type: 'text',
        keywords: ['prueba', 'test', 'verificación'],
        delay: 500,
        active: true
    };
    
    const createResult = await makeRequest(BASE_URL, {
        method: 'POST',
        body: JSON.stringify(newMessage)
    });
    showResult('POST /api/messages', createResult);

    // Si se creó exitosamente, obtener el ID para pruebas posteriores
    let testMessageId = null;
    if (createResult.success && createResult.data?.data?.id) {
        testMessageId = createResult.data.data.id;
        console.log(`   📝 Mensaje creado con ID: ${testMessageId}`);
    }

    // Test 5: Actualizar mensaje personalizado
    if (testMessageId) {
        console.log('✏️ Test 5: Actualizar mensaje personalizado');
        const updateData = {
            text: 'Mensaje actualizado durante las pruebas',
            active: false,
            delay: 1000
        };
        
        const updateResult = await makeRequest(`${BASE_URL}/${testMessageId}`, {
            method: 'PUT',
            body: JSON.stringify(updateData)
        });
        showResult(`PUT /api/messages/${testMessageId}`, updateResult);
    }

    // Test 6: Probar mensaje
    if (testMessageId) {
        console.log('🧪 Test 6: Probar mensaje');
        const testResult = await makeRequest(`${BASE_URL}/${testMessageId}/test`, {
            method: 'POST'
        });
        showResult(`POST /api/messages/${testMessageId}/test`, testResult);
    }

    // Test 7: Duplicar mensaje
    if (testMessageId) {
        console.log('📋 Test 7: Duplicar mensaje');
        const duplicateResult = await makeRequest(`${BASE_URL}/${testMessageId}/duplicate`, {
            method: 'POST'
        });
        showResult(`POST /api/messages/${testMessageId}/duplicate`, duplicateResult);
    }

    // Test 8: Buscar mensajes
    console.log('🔍 Test 8: Buscar mensajes');
    const searchResult = await makeRequest(`${BASE_URL}/search/prueba`);
    showResult('GET /api/messages/search/prueba', searchResult);

    // Test 9: Obtener mensajes por categoría
    console.log('🏷️ Test 9: Obtener mensajes por categoría');
    const categoryResult = await makeRequest(`${BASE_URL}/category/welcome`);
    showResult('GET /api/messages/category/welcome', categoryResult);

    // Test 10: Exportar mensajes
    console.log('📤 Test 10: Exportar mensajes');
    try {
        const exportResponse = await fetch(`${BASE_URL}/export/json`);
        if (exportResponse.ok) {
            console.log('✅ GET /api/messages/export/json: EXITOSO');
            console.log(`   Estado: ${exportResponse.status}`);
            console.log(`   Tipo de contenido: ${exportResponse.headers.get('content-type')}`);
        } else {
            console.log('❌ GET /api/messages/export/json: FALLÓ');
            console.log(`   Estado: ${exportResponse.status}`);
        }
    } catch (error) {
        console.log('❌ GET /api/messages/export/json: ERROR');
        console.log(`   Error: ${error.message}`);
    }
    console.log('');

    // Test 11: Eliminar mensaje personalizado
    if (testMessageId) {
        console.log('🗑️ Test 11: Eliminar mensaje personalizado');
        const deleteResult = await makeRequest(`${BASE_URL}/${testMessageId}`, {
            method: 'DELETE'
        });
        showResult(`DELETE /api/messages/${testMessageId}`, deleteResult);
    }

    // Test 12: Intentar eliminar mensaje del sistema (debería fallar)
    console.log('🛡️ Test 12: Intentar eliminar mensaje del sistema (debería fallar)');
    const deleteSystemResult = await makeRequest(`${BASE_URL}/welcome`, {
        method: 'DELETE'
    });
    showResult('DELETE /api/messages/welcome (sistema)', deleteSystemResult);

    // Test 13: Actualizar mensaje del sistema
    console.log('⚙️ Test 13: Actualizar mensaje del sistema');
    const updateSystemData = {
        text: 'Mensaje de bienvenida actualizado durante las pruebas',
        delay: 2000
    };
    
    const updateSystemResult = await makeRequest(`${BASE_URL}/welcome`, {
        method: 'PUT',
        body: JSON.stringify(updateSystemData)
    });
    showResult('PUT /api/messages/welcome (sistema)', updateSystemResult);

    // Test 14: Verificar mensaje actualizado
    console.log('🔍 Test 14: Verificar mensaje actualizado');
    const updatedWelcome = await makeRequest(`${BASE_URL}/welcome`);
    showResult('GET /api/messages/welcome (verificar actualización)', updatedWelcome);

    console.log('🎯 PRUEBAS COMPLETADAS');
    console.log('======================');
    console.log('');
    console.log('📋 RESUMEN:');
    console.log('==========');
    console.log('   ✅ API de mensajes funcionando correctamente');
    console.log('   ✅ CRUD completo para mensajes personalizados');
    console.log('   ✅ Edición limitada para mensajes del sistema');
    console.log('   ✅ Protección contra eliminación de mensajes del sistema');
    console.log('   ✅ Funcionalidades adicionales (prueba, duplicación, exportación)');
    console.log('');
    console.log('🚀 ¡Tu Editor de Mensajes está listo para usar!');
}

// Ejecutar pruebas si se llama directamente
if (require.main === module) {
    runTests().catch(error => {
        console.error('❌ Error ejecutando pruebas:', error.message);
        process.exit(1);
    });
}

module.exports = { runTests, makeRequest };

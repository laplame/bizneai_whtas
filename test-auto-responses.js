const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

async function testAutoResponses() {
    console.log('🧪 Probando APIs de Respuestas Automáticas...\n');

    try {
        // 1. Obtener todas las respuestas automáticas
        console.log('1️⃣ GET /api/auto-responses');
        const getAllResponse = await axios.get(`${BASE_URL}/auto-responses`);
        console.log('✅ Respuestas obtenidas:', getAllResponse.data.total);
        console.log('📝 Datos:', getAllResponse.data.data.length > 0 ? 'Sí' : 'No');
        console.log('');

        // 2. Obtener estadísticas
        console.log('2️⃣ GET /api/auto-responses/stats/overview');
        const statsResponse = await axios.get(`${BASE_URL}/auto-responses/stats/overview`);
        console.log('✅ Estadísticas obtenidas');
        console.log('📊 Total respuestas:', statsResponse.data.data.totalResponses);
        console.log('🟢 Respuestas activas:', statsResponse.data.data.activeResponses);
        console.log('🏷️ Categorías:', statsResponse.data.data.categories.join(', '));
        console.log('');

        // 3. Crear nueva respuesta automática
        console.log('3️⃣ POST /api/auto-responses');
        const newResponse = {
            name: 'Respuesta de Prueba',
            description: 'Esta es una respuesta de prueba creada por el script',
            text: '¡Hola! Esta es una respuesta de prueba. 🧪',
            category: 'test',
            type: 'text',
            keywords: 'prueba,test,hola',
            delay: 2000,
            active: true,
            triggerType: 'keyword',
            priority: 2,
            conditions: {
                timeOfDay: 'any',
                dayOfWeek: 'any',
                userType: 'any'
            }
        };

        const createResponse = await axios.post(`${BASE_URL}/auto-responses`, newResponse);
        console.log('✅ Respuesta creada');
        console.log('🆔 ID:', createResponse.data.data.id);
        console.log('📝 Nombre:', createResponse.data.data.name);
        console.log('');

        const createdId = createResponse.data.data.id;

        // 4. Obtener respuesta específica
        console.log('4️⃣ GET /api/auto-responses/:id');
        const getOneResponse = await axios.get(`${BASE_URL}/auto-responses/${createdId}`);
        console.log('✅ Respuesta obtenida');
        console.log('📝 Nombre:', getOneResponse.data.data.name);
        console.log('');

        // 5. Actualizar respuesta
        console.log('5️⃣ PUT /api/auto-responses/:id');
        const updateData = {
            text: '¡Hola! Esta es una respuesta de prueba ACTUALIZADA. 🧪✨',
            delay: 3000
        };

        const updateResponse = await axios.put(`${BASE_URL}/auto-responses/${createdId}`, updateData);
        console.log('✅ Respuesta actualizada');
        console.log('📝 Texto nuevo:', updateResponse.data.data.text);
        console.log('⏱️ Delay nuevo:', updateResponse.data.data.delay);
        console.log('');

        // 6. Probar respuesta
        console.log('6️⃣ POST /api/auto-responses/:id/test');
        const testResponse = await axios.post(`${BASE_URL}/auto-responses/${createdId}/test`);
        console.log('✅ Respuesta probada');
        console.log('📝 Estado:', testResponse.data.data.status);
        console.log('');

        // 7. Duplicar respuesta
        console.log('7️⃣ POST /api/auto-responses/:id/duplicate');
        const duplicateResponse = await axios.post(`${BASE_URL}/auto-responses/${createdId}/duplicate`);
        console.log('✅ Respuesta duplicada');
        console.log('🆔 ID duplicado:', duplicateResponse.data.data.id);
        console.log('📝 Nombre duplicado:', duplicateResponse.data.data.name);
        console.log('');

        const duplicatedId = duplicateResponse.data.data.id;

        // 8. Exportar respuestas
        console.log('8️⃣ GET /api/auto-responses/export/json');
        const exportResponse = await axios.get(`${BASE_URL}/auto-responses/export/json`);
        console.log('✅ Respuestas exportadas');
        console.log('📅 Fecha de exportación:', exportResponse.data.exportDate);
        console.log('📊 Total exportado:', exportResponse.data.totalResponses);
        console.log('');

        // 9. Eliminar respuestas de prueba
        console.log('9️⃣ DELETE /api/auto-responses/:id (respuesta original)');
        await axios.delete(`${BASE_URL}/auto-responses/${createdId}`);
        console.log('✅ Respuesta original eliminada');

        console.log('9️⃣ DELETE /api/auto-responses/:id (respuesta duplicada)');
        await axios.delete(`${BASE_URL}/auto-responses/${duplicatedId}`);
        console.log('✅ Respuesta duplicada eliminada');
        console.log('');

        // 10. Verificar eliminación
        console.log('🔟 Verificando eliminación...');
        try {
            await axios.get(`${BASE_URL}/auto-responses/${createdId}`);
            console.log('❌ Error: La respuesta aún existe');
        } catch (error) {
            if (error.response && error.response.status === 404) {
                console.log('✅ Respuesta eliminada correctamente');
            } else {
                console.log('❌ Error inesperado:', error.message);
            }
        }

        console.log('\n🎉 ¡Todas las pruebas completadas exitosamente!');

    } catch (error) {
        console.error('\n❌ Error durante las pruebas:', error.message);
        
        if (error.response) {
            console.error('📊 Estado:', error.response.status);
            console.error('📝 Respuesta:', error.response.data);
        }
        
        process.exit(1);
    }
}

// Ejecutar pruebas
testAutoResponses();

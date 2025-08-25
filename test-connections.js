const { connectToMongoDB, getConnectionStatus } = require('./config/mongodb');
const { openai } = require('./config/openai');
require('dotenv').config({ path: './.env' });

async function testConnections() {
    console.log('🔍 Iniciando diagnóstico de conexiones...\n');
    
    // Debug: mostrar todas las variables de entorno
    console.log('🔍 Debug - Todas las variables de entorno:');
    Object.keys(process.env).forEach(key => {
        if (key.includes('MONGODB') || key.includes('WHISPER') || key.includes('OPENAI')) {
            console.log(`   ${key}: ${process.env[key] ? '✅ Configurada' : '❌ No configurada'}`);
        }
    });
    
    // 1. Verificar variables de entorno
    console.log('\n📋 Variables de entorno:');
    console.log(`   MONGODB_ATLAS: ${process.env.MONGODB_ATLAS ? '✅ Configurada' : '❌ No configurada'}`);
    console.log(`   WHISPER_API_KEY: ${process.env.WHISPER_API_KEY ? '✅ Configurada' : '❌ No configurada'}`);
    console.log(`   OPENAI_API_KEY: ${process.env.OPENAI_API_KEY ? '✅ Configurada' : '❌ No configurada'}`);
    console.log(`   OPENAI_ORG_ID: ${process.env.OPENAI_ORG_ID ? '✅ Configurada' : '❌ No configurada'}`);
    
    // 2. Probar conexión a MongoDB
    console.log('\n🗄️ Probando conexión a MongoDB...');
    try {
        const mongoResult = await connectToMongoDB();
        if (mongoResult) {
            console.log('✅ MongoDB conectado exitosamente');
            const status = getConnectionStatus();
            console.log(`   Estado: ${status.status}`);
            console.log(`   Base de datos: ${status.name}`);
            console.log(`   Host: ${status.host}`);
        } else {
            console.log('❌ Error conectando a MongoDB');
        }
    } catch (error) {
        console.log('❌ Error en conexión MongoDB:', error.message);
    }
    
    // 3. Probar conexión a OpenAI
    console.log('\n🤖 Probando conexión a OpenAI...');
    try {
        // Intentar hacer una llamada simple a la API
        const models = await openai.models.list();
        console.log('✅ OpenAI conectado exitosamente');
        console.log(`   Modelos disponibles: ${models.data.length}`);
        console.log(`   Primer modelo: ${models.data[0]?.id || 'N/A'}`);
    } catch (error) {
        console.log('❌ Error conectando a OpenAI:', error.message);
        
        if (error.message.includes('401')) {
            console.log('   💡 Error 401: API key inválida o expirada');
        } else if (error.message.includes('429')) {
            console.log('   💡 Error 429: Límite de rate excedido');
        } else if (error.message.includes('500')) {
            console.log('   💡 Error 500: Error interno de OpenAI');
        }
    }
    
    // 4. Probar transcripción simple (si OpenAI está disponible)
    console.log('\n🎤 Probando funcionalidad de Whisper...');
    try {
        // Crear un buffer de audio de prueba (solo para verificar la configuración)
        const testBuffer = Buffer.from('test audio data');
        
        // Verificar que la función esté disponible
        const { transcribeAudio } = require('./config/openai');
        console.log('✅ Funciones de Whisper disponibles');
        
        // Intentar una transcripción (esto fallará por el buffer de prueba, pero verificará la configuración)
        try {
            await transcribeAudio(testBuffer, 'test.ogg');
        } catch (transcriptionError) {
            if (transcriptionError.message.includes('Invalid file')) {
                console.log('   ✅ Configuración de Whisper correcta (error esperado por buffer de prueba)');
            } else {
                console.log('   ⚠️ Error inesperado en Whisper:', transcriptionError.message);
            }
        }
        
    } catch (error) {
        console.log('❌ Error en configuración de Whisper:', error.message);
    }
    
    console.log('\n🔍 Diagnóstico completado');
}

// Ejecutar el diagnóstico
testConnections().catch(console.error);

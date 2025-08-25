require('dotenv').config({ path: './.env' });

const { connectToMongoDB, getConnectionStatus } = require('./config/mongodb');

async function testMongoDB() {
    console.log('🗄️ Probando conexión a MongoDB...');
    console.log('MONGODB_ATLAS:', process.env.MONGODB_ATLAS ? '✅ Configurada' : '❌ No configurada');
    
    try {
        const result = await connectToMongoDB();
        if (result) {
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
}

testMongoDB().catch(console.error);

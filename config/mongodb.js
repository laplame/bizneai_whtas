const mongoose = require('mongoose');

// Configuración de MongoDB Atlas
const MONGODB_URI = process.env.MONGODB_ATLAS;
const DATABASE_NAME = process.env.MONGODB_DATABASE || 'db_bot';

// Verificar que la URI esté configurada
if (!MONGODB_URI) {
    console.error('❌ MONGODB_ATLAS no está configurada en las variables de entorno');
    process.exit(1);
}

// Opciones de conexión optimizadas
const connectionOptions = {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
    bufferCommands: true,
    autoIndex: false,
    maxIdleTimeMS: 30000,
    family: 4
};

// Función para conectar a MongoDB
async function connectToMongoDB() {
    try {
        console.log('🗄️ Conectando a MongoDB Atlas...');
        
        await mongoose.connect(MONGODB_URI, connectionOptions);
        
        console.log('✅ MongoDB Atlas conectado exitosamente');
        console.log(`📊 Base de datos: ${DATABASE_NAME}`);
        
        // Configurar eventos de conexión
        mongoose.connection.on('connected', () => {
            console.log('🔗 Mongoose conectado a MongoDB Atlas');
        });
        
        mongoose.connection.on('error', (err) => {
            console.error('❌ Error de conexión MongoDB:', err);
        });
        
        mongoose.connection.on('disconnected', () => {
            console.log('🔌 Mongoose desconectado de MongoDB Atlas');
        });
        
        return true;
        
    } catch (error) {
        console.error('❌ Error conectando a MongoDB Atlas:', error.message);
        return false;
    }
}

// Función para desconectar de MongoDB
async function disconnectFromMongoDB() {
    try {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
            console.log('✅ Desconectado de MongoDB Atlas');
        }
    } catch (error) {
        console.error('❌ Error desconectando de MongoDB Atlas:', error.message);
    }
}

// Función para verificar el estado de la conexión
function getConnectionStatus() {
    const states = {
        0: 'disconnected',
        1: 'connected',
        2: 'connecting',
        3: 'disconnecting'
    };
    
    return {
        status: states[mongoose.connection.readyState] || 'unknown',
        readyState: mongoose.connection.readyState,
        host: mongoose.connection.host,
        port: mongoose.connection.port,
        name: mongoose.connection.name
    };
}

module.exports = {
    connectToMongoDB,
    disconnectFromMongoDB,
    getConnectionStatus,
    mongoose
};

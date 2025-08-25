require('dotenv').config({ path: './.env' });

console.log('🔍 Script de prueba simplificado');
console.log('MONGODB_ATLAS:', process.env.MONGODB_ATLAS ? '✅ Configurada' : '❌ No configurada');
console.log('WHISPER_API_KEY:', process.env.WHISPER_API_KEY ? '✅ Configurada' : '❌ No configurada');

// Probar MongoDB
const { connectToMongoDB, getConnectionStatus } = require('./config/mongodb');
console.log('✅ MongoDB config cargado');

// Probar OpenAI
const { openai } = require('./config/openai');
console.log('✅ OpenAI config cargado');

console.log('🔍 Script completado');

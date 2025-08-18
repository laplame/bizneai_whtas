#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

console.log('🔌 PROBANDO CONEXIÓN CON OPENAI');
console.log('================================');
console.log('');

// Cargar variables de entorno
dotenv.config();

// Función para verificar la API key
function checkAPIKey() {
    console.log('🔑 VERIFICANDO API KEY');
    console.log('=======================');
    
    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
        console.log('❌ OPENAI_API_KEY no está definida');
        console.log('   Verifica que tengas un archivo .env con esta variable');
        return false;
    }
    
    if (apiKey === 'your-api-key-here' || apiKey === '') {
        console.log('❌ OPENAI_API_KEY tiene un valor placeholder o está vacía');
        console.log('   Edita el archivo .env y agrega tu API key real');
        return false;
    }
    
    // Verificar formato de la API key
    if (!apiKey.startsWith('sk-')) {
        console.log('⚠️  La API key no tiene el formato esperado (debería empezar con "sk-")');
        console.log(`   Formato actual: ${apiKey.substring(0, 10)}...`);
    }
    
    console.log('✅ OPENAI_API_KEY está configurada');
    console.log(`   Formato: ${apiKey.substring(0, 8)}...${apiKey.substring(apiKey.length - 4)}`);
    console.log(`   Longitud: ${apiKey.length} caracteres`);
    
    return true;
}

// Función para verificar otras variables de configuración
function checkOtherConfig() {
    console.log('');
    console.log('⚙️ VERIFICANDO OTRAS CONFIGURACIONES');
    console.log('====================================');
    
    const configs = [
        { name: 'OPENAI_ORGANIZATION', required: false },
        { name: 'OPENAI_MODEL', required: false, default: 'gpt-4' },
        { name: 'OPENAI_MAX_TOKENS', required: false, default: '150' },
        { name: 'OPENAI_TEMPERATURE', required: false, default: '0.7' },
        { name: 'OPENAI_TIMEOUT', required: false, default: '30000' }
    ];
    
    configs.forEach(config => {
        const value = process.env[config.name];
        if (value) {
            console.log(`   ✅ ${config.name}: ${value}`);
        } else {
            if (config.required) {
                console.log(`   ❌ ${config.name}: NO DEFINIDA (REQUERIDA)`);
            } else {
                console.log(`   ⚠️  ${config.name}: NO DEFINIDA (usando valor por defecto: ${config.default})`);
            }
        }
    });
}

// Función para probar la conexión con OpenAI
async function testOpenAIConnection() {
    console.log('');
    console.log('🌐 PROBANDO CONEXIÓN CON OPENAI');
    console.log('================================');
    
    try {
        // Verificar si la librería openai está instalada
        let OpenAI;
        try {
            OpenAI = require('openai');
        } catch (error) {
            console.log('❌ Librería "openai" no está instalada');
            console.log('   Instálala con: npm install openai');
            return false;
        }
        
        console.log('✅ Librería "openai" está instalada');
        
        // Crear cliente OpenAI
        const openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
            organization: process.env.OPENAI_ORGANIZATION || undefined
        });
        
        console.log('✅ Cliente OpenAI creado correctamente');
        
        // Probar con una llamada simple
        console.log('🔄 Probando llamada a la API...');
        
        const response = await openai.chat.completions.create({
            model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
            messages: [
                {
                    role: 'user',
                    content: 'Responde solo con "OK" si puedes recibir este mensaje.'
                }
            ],
            max_tokens: parseInt(process.env.OPENAI_MAX_TOKENS) || 10,
            temperature: parseFloat(process.env.OPENAI_TEMPERATURE) || 0.7
        });
        
        console.log('✅ Conexión exitosa con OpenAI!');
        console.log(`   Modelo usado: ${response.model}`);
        console.log(`   Respuesta: ${response.choices[0].message.content}`);
        console.log(`   Tokens usados: ${response.usage.total_tokens}`);
        
        return true;
        
    } catch (error) {
        console.log('❌ Error conectando con OpenAI:');
        console.log(`   Tipo: ${error.type || 'Desconocido'}`);
        console.log(`   Código: ${error.code || 'N/A'}`);
        console.log(`   Mensaje: ${error.message}`);
        
        // Analizar errores específicos
        if (error.code === 'invalid_api_key') {
            console.log('');
            console.log('🔍 ANÁLISIS DEL ERROR:');
            console.log('   - La API key proporcionada no es válida');
            console.log('   - Verifica que la hayas copiado correctamente');
            console.log('   - Confirma que tu cuenta de OpenAI tenga créditos');
        } else if (error.code === 'insufficient_quota') {
            console.log('');
            console.log('🔍 ANÁLISIS DEL ERROR:');
            console.log('   - Tu cuenta de OpenAI no tiene créditos suficientes');
            console.log('   - Visita: https://platform.openai.com/account/billing');
        } else if (error.code === 'rate_limit_exceeded') {
            console.log('');
            console.log('🔍 ANÁLISIS DEL ERROR:');
            console.log('   - Has excedido el límite de llamadas a la API');
            console.log('   - Espera un momento antes de intentar nuevamente');
        } else if (error.message.includes('ENOTFOUND') || error.message.includes('ECONNREFUSED')) {
            console.log('');
            console.log('🔍 ANÁLISIS DEL ERROR:');
            console.log('   - Problema de conectividad de red');
            console.log('   - Verifica tu conexión a internet');
            console.log('   - Revisa si hay firewall o proxy bloqueando');
        }
        
        return false;
    }
}

// Función para mostrar información del archivo .env
function showEnvFileInfo() {
    console.log('');
    console.log('📁 INFORMACIÓN DEL ARCHIVO .ENV');
    console.log('================================');
    
    const envPath = path.join(__dirname, '.env');
    
    if (!fs.existsSync(envPath)) {
        console.log('❌ Archivo .env no existe');
        console.log('   Creando archivo de ejemplo...');
        
        const envContent = `# Configuración de OpenAI
OPENAI_API_KEY=tu-api-key-real-aqui
OPENAI_ORGANIZATION=tu-organization-id-aqui
OPENAI_MODEL=gpt-4
OPENAI_MAX_TOKENS=150
OPENAI_TEMPERATURE=0.7
OPENAI_TIMEOUT=30000

# Configuración del servidor
PORT=3000
NODE_ENV=development`;
        
        try {
            fs.writeFileSync(envPath, envContent, 'utf8');
            console.log('✅ Archivo .env creado exitosamente');
            console.log('📝 IMPORTANTE: Edita este archivo y agrega tu API key real');
        } catch (error) {
            console.log(`❌ Error creando archivo .env: ${error.message}`);
        }
    } else {
        console.log('✅ Archivo .env existe');
        
        try {
            const content = fs.readFileSync(envPath, 'utf8');
            const lines = content.split('\n');
            
            console.log('📄 Contenido actual:');
            lines.forEach((line, index) => {
                if (line.trim() && !line.startsWith('#')) {
                    if (line.includes('OPENAI_API_KEY')) {
                        const parts = line.split('=');
                        if (parts.length > 1) {
                            const keyValue = parts[1].trim();
                            if (keyValue && keyValue !== '' && keyValue !== 'tu-api-key-real-aqui') {
                                console.log(`   ${index + 1}: ${parts[0]}=${keyValue.substring(0, 8)}...${keyValue.substring(keyValue.length - 4)}`);
                            } else {
                                console.log(`   ${index + 1}: ${parts[0]}=[PLACEHOLDER - NECESITA SER EDITADO]`);
                            }
                        }
                    } else {
                        console.log(`   ${index + 1}: ${line}`);
                    }
                }
            });
        } catch (error) {
            console.log(`❌ Error leyendo archivo .env: ${error.message}`);
        }
    }
}

// Función para mostrar pasos de solución
function showSolutionSteps() {
    console.log('');
    console.log('🔧 PASOS PARA RESOLVER EL PROBLEMA');
    console.log('===================================');
    
    console.log('1. 📝 EDITAR ARCHIVO .ENV:');
    console.log('   - Abre el archivo .env en la raíz del proyecto');
    console.log('   - Cambia: OPENAI_API_KEY=tu-api-key-real-aqui');
    console.log('   - Por: OPENAI_API_KEY=sk-tu-api-key-real-de-openai');
    console.log('');
    
    console.log('2. 🔑 OBTENER API KEY:');
    console.log('   - Ve a: https://platform.openai.com/api-keys');
    console.log('   - Crea una nueva API key o copia una existente');
    console.log('   - La API key debe empezar con "sk-"');
    console.log('');
    
    console.log('3. 🔄 REINICIAR SERVIDOR:');
    console.log('   - Detén el servidor (Ctrl+C)');
    console.log('   - Inicia el servidor nuevamente: node server.js');
    console.log('');
    
    console.log('4. 🧪 PROBAR CONEXIÓN:');
    console.log('   - Ejecuta: node test-openai-connection.js');
    console.log('   - Debería mostrar "Conexión exitosa con OpenAI!"');
    console.log('');
    
    console.log('5. 💰 VERIFICAR CRÉDITOS:');
    console.log('   - Ve a: https://platform.openai.com/account/billing');
    console.log('   - Confirma que tu cuenta tenga créditos disponibles');
    console.log('');
}

// Función principal
async function main() {
    console.log('🚀 INICIANDO PRUEBA DE CONEXIÓN OPENAI...');
    console.log('');
    
    // Verificar API key
    const apiKeyOk = checkAPIKey();
    
    // Verificar otras configuraciones
    checkOtherConfig();
    
    // Mostrar información del archivo .env
    showEnvFileInfo();
    
    if (apiKeyOk) {
        // Probar conexión
        const connectionOk = await testOpenAIConnection();
        
        if (connectionOk) {
            console.log('');
            console.log('🎉 ¡CONEXIÓN EXITOSA!');
            console.log('=====================');
            console.log('   Tu configuración de OpenAI está funcionando correctamente');
            console.log('   Puedes usar el bot de WhatsApp sin problemas');
        } else {
            console.log('');
            console.log('❌ PROBLEMA DE CONEXIÓN DETECTADO');
            console.log('=================================');
            showSolutionSteps();
        }
    } else {
        console.log('');
        console.log('❌ PROBLEMA DE CONFIGURACIÓN DETECTADO');
        console.log('======================================');
        showSolutionSteps();
    }
    
    console.log('');
    console.log('📋 RESUMEN:');
    console.log('==========');
    console.log(`   API Key configurada: ${apiKeyOk ? '✅' : '❌'}`);
    console.log(`   Conexión exitosa: ${apiKeyOk ? '🔄 Probar...' : '❌ No se puede probar'}`);
    
    if (!apiKeyOk) {
        console.log('');
        console.log('🚨 ACCIÓN REQUERIDA:');
        console.log('   Edita el archivo .env y agrega tu API key real de OpenAI');
    }
}

// Ejecutar si se llama directamente
if (require.main === module) {
    main().catch(error => {
        console.error('❌ Error inesperado:', error.message);
        process.exit(1);
    });
}

module.exports = { main, checkAPIKey, testOpenAIConnection };

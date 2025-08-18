#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');

console.log('🔧 CORRECTOR AUTOMÁTICO DE CONFIGURACIÓN OPENAI');
console.log('================================================');
console.log('');

// Crear interfaz de lectura
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

// Función para hacer pregunta al usuario
function askQuestion(question) {
    return new Promise((resolve) => {
        rl.question(question, (answer) => {
            resolve(answer);
        });
    });
}

// Función para verificar si existe un archivo
function fileExists(filePath) {
    try {
        return fs.existsSync(filePath);
    } catch (error) {
        return false;
    }
}

// Función para leer archivo de forma segura
function readFileSafely(filePath) {
    try {
        return fs.readFileSync(filePath, 'utf8');
    } catch (error) {
        return null;
    }
}

// Función para verificar el archivo .env actual
function checkCurrentEnv() {
    console.log('📁 VERIFICANDO ARCHIVO .ENV ACTUAL');
    console.log('==================================');
    
    const envPath = path.join(__dirname, '.env');
    
    if (!fileExists(envPath)) {
        console.log('❌ Archivo .env no existe');
        return null;
    }
    
    const content = readFileSafely(envPath);
    if (!content) {
        console.log('❌ No se puede leer el archivo .env');
        return null;
    }
    
    console.log('✅ Archivo .env existe y se puede leer');
    
    // Buscar la línea de OPENAI_API_KEY
    const lines = content.split('\n');
    const apiKeyLine = lines.find(line => line.startsWith('OPENAI_API_KEY'));
    
    if (apiKeyLine) {
        const parts = apiKeyLine.split('=');
        if (parts.length > 1) {
            const keyValue = parts[1].trim();
            if (keyValue && keyValue !== '' && keyValue !== 'your-api-key-here' && keyValue !== 'tu-api-key-aqui') {
                console.log(`   ✅ API Key encontrada: ${keyValue.substring(0, 8)}...${keyValue.substring(keyValue.length - 4)}`);
                return { content, lines, apiKeyLine, keyValue };
            } else {
                console.log('   ❌ API Key vacía o placeholder');
                return { content, lines, apiKeyLine, keyValue: null };
            }
        }
    }
    
    console.log('   ❌ No se encontró línea OPENAI_API_KEY');
    return { content, lines, apiKeyLine: null, keyValue: null };
}

// Función para crear archivo .env desde cero
function createNewEnv() {
    console.log('');
    console.log('🆕 CREANDO NUEVO ARCHIVO .ENV');
    console.log('===============================');
    
    const envContent = `# Configuración de OpenAI
OPENAI_API_KEY=tu-api-key-real-aqui
OPENAI_ORGANIZATION=tu-organization-id-aqui
OPENAI_MODEL=gpt-4
OPENAI_MAX_TOKENS=150
OPENAI_TEMPERATURE=0.7
OPENAI_TIMEOUT=30000

# Configuración del servidor
PORT=3000
NODE_ENV=development

# Configuración de WhatsApp
WHATSAPP_SESSION_PATH=./sessions
WHATSAPP_QR_TIMEOUT=60000

# Configuración de Whisper
WHISPER_MODEL=base
WHISPER_LOCAL_URL=http://localhost:9000`;
    
    const envPath = path.join(__dirname, '.env');
    
    try {
        fs.writeFileSync(envPath, envContent, 'utf8');
        console.log('✅ Archivo .env creado exitosamente');
        return true;
    } catch (error) {
        console.log(`❌ Error creando archivo .env: ${error.message}`);
        return false;
    }
}

// Función para actualizar la API key en el archivo existente
function updateApiKey(content, lines, apiKeyLine, newApiKey) {
    console.log('');
    console.log('🔄 ACTUALIZANDO API KEY EN ARCHIVO .ENV');
    console.log('========================================');
    
    const envPath = path.join(__dirname, '.env');
    
    if (apiKeyLine) {
        // Reemplazar la línea existente
        const newLines = lines.map(line => {
            if (line.startsWith('OPENAI_API_KEY')) {
                return `OPENAI_API_KEY=${newApiKey}`;
            }
            return line;
        });
        
        const newContent = newLines.join('\n');
        
        try {
            fs.writeFileSync(envPath, newContent, 'utf8');
            console.log('✅ API Key actualizada exitosamente');
            return true;
        } catch (error) {
            console.log(`❌ Error actualizando archivo: ${error.message}`);
            return false;
        }
    } else {
        // Agregar nueva línea al final
        const newContent = content + `\nOPENAI_API_KEY=${newApiKey}`;
        
        try {
            fs.writeFileSync(envPath, newContent, 'utf8');
            console.log('✅ API Key agregada exitosamente');
            return true;
        } catch (error) {
            console.log(`❌ Error actualizando archivo: ${error.message}`);
            return false;
        }
    }
}

// Función para verificar formato de API key
function validateApiKey(apiKey) {
    if (!apiKey || apiKey.trim() === '') {
        return { valid: false, error: 'La API key no puede estar vacía' };
    }
    
    if (!apiKey.startsWith('sk-')) {
        return { valid: false, error: 'La API key debe empezar con "sk-"' };
    }
    
    if (apiKey.length < 20) {
        return { valid: false, error: 'La API key parece ser muy corta' };
    }
    
    return { valid: true };
}

// Función para mostrar instrucciones de obtención de API key
function showApiKeyInstructions() {
    console.log('');
    console.log('🔑 INSTRUCCIONES PARA OBTENER API KEY');
    console.log('======================================');
    console.log('');
    console.log('1. 🌐 Ve a: https://platform.openai.com/api-keys');
    console.log('2. 🔐 Inicia sesión en tu cuenta de OpenAI');
    console.log('3. ➕ Haz clic en "Create new secret key"');
    console.log('4. 📝 Dale un nombre descriptivo (ej: "WhatsApp Bot")');
    console.log('5. 📋 Copia la API key generada (empieza con "sk-")');
    console.log('6. 💾 Guárdala en un lugar seguro');
    console.log('7. ⚠️  IMPORTANTE: No la compartas ni la subas a GitHub');
    console.log('');
}

// Función para hacer backup del archivo .env
function backupEnvFile() {
    const envPath = path.join(__dirname, '.env');
    const backupPath = path.join(__dirname, '.env.backup.' + Date.now());
    
    if (fileExists(envPath)) {
        try {
            const content = readFileSafely(envPath);
            fs.writeFileSync(backupPath, content, 'utf8');
            console.log(`✅ Backup creado: ${path.basename(backupPath)}`);
            return true;
        } catch (error) {
            console.log(`⚠️  No se pudo crear backup: ${error.message}`);
            return false;
        }
    }
    return false;
}

// Función principal
async function main() {
    console.log('🚀 INICIANDO CORRECCIÓN AUTOMÁTICA...');
    console.log('');
    
    // Verificar archivo .env actual
    const envInfo = checkCurrentEnv();
    
    if (envInfo && envInfo.keyValue) {
        console.log('');
        console.log('✅ Tu archivo .env ya tiene una API key configurada');
        console.log('   Si sigues teniendo problemas, puede ser que:');
        console.log('   - La API key haya expirado');
        console.log('   - No tengas créditos en tu cuenta');
        console.log('   - Haya un problema de red');
        console.log('');
        
        const updateChoice = await askQuestion('¿Quieres actualizar la API key? (s/n): ');
        if (updateChoice.toLowerCase() !== 's' && updateChoice.toLowerCase() !== 'si' && updateChoice.toLowerCase() !== 'y' && updateChoice.toLowerCase() !== 'yes') {
            console.log('✅ Manteniendo configuración actual');
            rl.close();
            return;
        }
    }
    
    // Crear backup
    backupEnvFile();
    
    // Crear o actualizar archivo .env
    if (!envInfo) {
        if (!createNewEnv()) {
            console.log('❌ No se pudo crear el archivo .env');
            rl.close();
            return;
        }
    }
    
    // Solicitar nueva API key
    console.log('');
    console.log('🔑 INGRESA TU API KEY DE OPENAI');
    console.log('=================================');
    showApiKeyInstructions();
    
    const apiKey = await askQuestion('Pega tu API key aquí: ');
    
    // Validar API key
    const validation = validateApiKey(apiKey);
    if (!validation.valid) {
        console.log(`❌ API key inválida: ${validation.error}`);
        rl.close();
        return;
    }
    
    console.log('✅ API key válida');
    
    // Actualizar archivo
    if (envInfo) {
        updateApiKey(envInfo.content, envInfo.lines, envInfo.apiKeyLine, apiKey);
    } else {
        // Si no había archivo, crear uno nuevo con la API key
        const envContent = `# Configuración de OpenAI
OPENAI_API_KEY=${apiKey}
OPENAI_ORGANIZATION=tu-organization-id-aqui
OPENAI_MODEL=gpt-4
OPENAI_MAX_TOKENS=150
OPENAI_TEMPERATURE=0.7
OPENAI_TIMEOUT=30000

# Configuración del servidor
PORT=3000
NODE_ENV=development

# Configuración de WhatsApp
WHATSAPP_SESSION_PATH=./sessions
WHATSAPP_QR_TIMEOUT=60000

# Configuración de Whisper
WHISPER_MODEL=base
WHISPER_LOCAL_URL=http://localhost:9000`;
        
        const envPath = path.join(__dirname, '.env');
        try {
            fs.writeFileSync(envPath, envContent, 'utf8');
            console.log('✅ Archivo .env creado con tu API key');
        } catch (error) {
            console.log(`❌ Error creando archivo: ${error.message}`);
            rl.close();
            return;
        }
    }
    
    console.log('');
    console.log('🎉 ¡CONFIGURACIÓN COMPLETADA!');
    console.log('==============================');
    console.log('');
    console.log('📋 PRÓXIMOS PASOS:');
    console.log('   1. 🔄 Reinicia el servidor: node server.js');
    console.log('   2. 🧪 Prueba la conexión: node test-openai-connection.js');
    console.log('   3. 📱 Usa el bot de WhatsApp normalmente');
    console.log('');
    console.log('💡 Si tienes problemas:');
    console.log('   - Verifica que tu cuenta de OpenAI tenga créditos');
    console.log('   - Confirma que la API key sea válida');
    console.log('   - Revisa la conectividad de red');
    console.log('');
    console.log('🔒 Tu API key está segura en el archivo .env');
    console.log('   Este archivo NO se sube a GitHub por defecto');
    
    rl.close();
}

// Ejecutar si se llama directamente
if (require.main === module) {
    main().catch(error => {
        console.error('❌ Error inesperado:', error.message);
        rl.close();
        process.exit(1);
    });
}

module.exports = { main, validateApiKey, updateApiKey };

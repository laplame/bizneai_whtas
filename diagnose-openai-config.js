#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

console.log('🔍 DIAGNÓSTICO EXTENSO DE CONFIGURACIÓN OPENAI');
console.log('================================================');
console.log('');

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

// Función para verificar contenido de archivo
function checkFileContent(filePath, description) {
    console.log(`📁 Verificando: ${description}`);
    console.log(`   Ruta: ${filePath}`);
    
    if (!fileExists(filePath)) {
        console.log(`   ❌ NO EXISTE: ${filePath}`);
        return false;
    }
    
    const content = readFileSafely(filePath);
    if (!content) {
        console.log(`   ❌ NO SE PUEDE LEER: ${filePath}`);
        return false;
    }
    
    console.log(`   ✅ EXISTE y se puede leer`);
    console.log(`   📏 Tamaño: ${content.length} caracteres`);
    
    // Verificar si contiene la API key
    if (content.includes('OPENAI_API_KEY')) {
        console.log(`   🔑 Contiene: OPENAI_API_KEY`);
        
        // Verificar si tiene valor
        const lines = content.split('\n');
        const apiKeyLine = lines.find(line => line.startsWith('OPENAI_API_KEY'));
        if (apiKeyLine) {
            const parts = apiKeyLine.split('=');
            if (parts.length > 1) {
                const keyValue = parts[1].trim();
                if (keyValue && keyValue !== '' && keyValue !== 'your-api-key-here') {
                    console.log(`   ✅ API Key configurada: ${keyValue.substring(0, 8)}...${keyValue.substring(keyValue.length - 4)}`);
                } else {
                    console.log(`   ❌ API Key vacía o placeholder`);
                }
            }
        }
    } else {
        console.log(`   ❌ NO contiene OPENAI_API_KEY`);
    }
    
    // Verificar otras variables importantes
    const importantVars = ['OPENAI_ORGANIZATION', 'OPENAI_MODEL', 'OPENAI_MAX_TOKENS'];
    importantVars.forEach(varName => {
        if (content.includes(varName)) {
            console.log(`   🔧 Contiene: ${varName}`);
        }
    });
    
    console.log('');
    return true;
}

// Función para verificar variables de entorno
function checkEnvironmentVariables() {
    console.log('🌍 VERIFICANDO VARIABLES DE ENTORNO');
    console.log('===================================');
    
    // Cargar .env si existe
    const envPath = path.join(__dirname, '.env');
    if (fileExists(envPath)) {
        console.log('📁 Cargando archivo .env...');
        dotenv.config({ path: envPath });
    } else {
        console.log('📁 No se encontró archivo .env');
    }
    
    // Verificar variables críticas
    const criticalVars = [
        'OPENAI_API_KEY',
        'OPENAI_ORGANIZATION',
        'OPENAI_MODEL'
    ];
    
    criticalVars.forEach(varName => {
        const value = process.env[varName];
        if (value) {
            if (varName === 'OPENAI_API_KEY') {
                console.log(`   ✅ ${varName}: ${value.substring(0, 8)}...${value.substring(value.length - 4)}`);
            } else {
                console.log(`   ✅ ${varName}: ${value}`);
            }
        } else {
            console.log(`   ❌ ${varName}: NO DEFINIDA`);
        }
    });
    
    // Verificar variables adicionales
    const additionalVars = [
        'OPENAI_MAX_TOKENS',
        'OPENAI_TEMPERATURE',
        'OPENAI_TIMEOUT'
    ];
    
    additionalVars.forEach(varName => {
        const value = process.env[varName];
        if (value) {
            console.log(`   🔧 ${varName}: ${value}`);
        } else {
            console.log(`   ⚠️  ${varName}: NO DEFINIDA (usando valores por defecto)`);
        }
    });
    
    console.log('');
}

// Función para verificar archivos de configuración
function checkConfigFiles() {
    console.log('📋 VERIFICANDO ARCHIVOS DE CONFIGURACIÓN');
    console.log('==========================================');
    
    const configFiles = [
        { path: '.env', description: 'Archivo de variables de entorno' },
        { path: 'env.example', description: 'Archivo de ejemplo de variables' },
        { path: 'config/openai.js', description: 'Configuración de OpenAI' },
        { path: 'config/whisper-local.js', description: 'Configuración de Whisper local' },
        { path: 'config/auto-responses.js', description: 'Configuración de respuestas automáticas' }
    ];
    
    configFiles.forEach(file => {
        checkFileContent(file.path, file.description);
    });
}

// Función para verificar dependencias
function checkDependencies() {
    console.log('📦 VERIFICANDO DEPENDENCIAS');
    console.log('============================');
    
    const packageJsonPath = path.join(__dirname, 'package.json');
    if (!fileExists(packageJsonPath)) {
        console.log('❌ No se encontró package.json');
        return;
    }
    
    try {
        const packageJson = JSON.parse(readFileSafely(packageJsonPath));
        
        // Verificar dependencias de OpenAI
        const openaiDeps = ['openai', 'dotenv'];
        openaiDeps.forEach(dep => {
            if (packageJson.dependencies && packageJson.dependencies[dep]) {
                console.log(`   ✅ ${dep}: ${packageJson.dependencies[dep]}`);
            } else if (packageJson.devDependencies && packageJson.devDependencies[dep]) {
                console.log(`   🔧 ${dep}: ${packageJson.devDependencies[dep]} (dev)`);
            } else {
                console.log(`   ❌ ${dep}: NO INSTALADA`);
            }
        });
        
        // Verificar otras dependencias importantes
        const otherDeps = ['whatsapp-web.js', 'puppeteer', 'express'];
        otherDeps.forEach(dep => {
            if (packageJson.dependencies && packageJson.dependencies[dep]) {
                console.log(`   ✅ ${dep}: ${packageJson.dependencies[dep]}`);
            } else {
                console.log(`   ⚠️  ${dep}: NO INSTALADA`);
            }
        });
        
    } catch (error) {
        console.log(`   ❌ Error leyendo package.json: ${error.message}`);
    }
    
    console.log('');
}

// Función para verificar la configuración actual de OpenAI
function checkOpenAIConfig() {
    console.log('🤖 VERIFICANDO CONFIGURACIÓN ACTUAL DE OPENAI');
    console.log('=============================================');
    
    try {
        // Intentar cargar la configuración de OpenAI
        const openaiConfigPath = path.join(__dirname, 'config', 'openai.js');
        if (fileExists(openaiConfigPath)) {
            console.log('📁 Cargando configuración de OpenAI...');
            
            // Verificar el contenido del archivo
            const content = readFileSafely(openaiConfigPath);
            if (content) {
                // Verificar si contiene la configuración correcta
                if (content.includes('process.env.OPENAI_API_KEY')) {
                    console.log('   ✅ Usa variables de entorno para API Key');
                } else if (content.includes('OPENAI_API_KEY')) {
                    console.log('   ⚠️  API Key hardcodeada en el archivo');
                } else {
                    console.log('   ❌ No se encontró configuración de API Key');
                }
                
                // Verificar otros aspectos de la configuración
                if (content.includes('new OpenAI')) {
                    console.log('   ✅ Cliente OpenAI configurado correctamente');
                }
                
                if (content.includes('apiKey:')) {
                    console.log('   ✅ Propiedad apiKey configurada');
                }
                
                if (content.includes('organization:')) {
                    console.log('   ✅ Organización configurada');
                }
            }
        } else {
            console.log('   ❌ No se encontró archivo de configuración de OpenAI');
        }
        
    } catch (error) {
        console.log(`   ❌ Error verificando configuración: ${error.message}`);
    }
    
    console.log('');
}

// Función para generar archivo .env de ejemplo
function generateEnvExample() {
    console.log('🔧 GENERANDO ARCHIVO .ENV DE EJEMPLO');
    console.log('=====================================');
    
    const envExamplePath = path.join(__dirname, '.env.example');
    const envPath = path.join(__dirname, '.env');
    
    if (fileExists(envPath)) {
        console.log('📁 Archivo .env ya existe');
        console.log('   Ruta: ' + envPath);
        
        // Mostrar contenido del .env actual
        const content = readFileSafely(envPath);
        if (content) {
            console.log('   📄 Contenido actual:');
            const lines = content.split('\n');
            lines.forEach(line => {
                if (line.trim() && !line.startsWith('#')) {
                    if (line.includes('OPENAI_API_KEY')) {
                        const parts = line.split('=');
                        if (parts.length > 1) {
                            const keyValue = parts[1].trim();
                            if (keyValue && keyValue !== '' && keyValue !== 'your-api-key-here') {
                                console.log(`      ${parts[0]}=${keyValue.substring(0, 8)}...${keyValue.substring(keyValue.length - 4)}`);
                            } else {
                                console.log(`      ${parts[0]}=[VACÍO O PLACEHOLDER]`);
                            }
                        }
                    } else {
                        console.log(`      ${line}`);
                    }
                }
            });
        }
    } else {
        console.log('📁 Archivo .env NO existe');
        console.log('   Creando archivo .env de ejemplo...');
        
        const envContent = `# Configuración de OpenAI
OPENAI_API_KEY=tu-api-key-aqui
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
        
        try {
            fs.writeFileSync(envPath, envContent, 'utf8');
            console.log('   ✅ Archivo .env creado exitosamente');
            console.log('   📝 IMPORTANTE: Edita el archivo .env y agrega tu API key real');
        } catch (error) {
            console.log(`   ❌ Error creando archivo .env: ${error.message}`);
        }
    }
    
    console.log('');
}

// Función para verificar permisos de archivos
function checkFilePermissions() {
    console.log('🔐 VERIFICANDO PERMISOS DE ARCHIVOS');
    console.log('====================================');
    
    const importantFiles = [
        '.env',
        'config/openai.js',
        'data/',
        'sessions/'
    ];
    
    importantFiles.forEach(filePath => {
        const fullPath = path.join(__dirname, filePath);
        if (fileExists(fullPath)) {
            try {
                const stats = fs.statSync(fullPath);
                console.log(`   📁 ${filePath}:`);
                console.log(`      Permisos: ${stats.mode.toString(8)}`);
                console.log(`      Propietario: ${stats.uid}`);
                console.log(`      Grupo: ${stats.gid}`);
                console.log(`      Tamaño: ${stats.size} bytes`);
                console.log(`      Última modificación: ${stats.mtime}`);
            } catch (error) {
                console.log(`      ❌ Error leyendo permisos: ${error.message}`);
            }
        } else {
            console.log(`   ❌ ${filePath}: NO EXISTE`);
        }
    });
    
    console.log('');
}

// Función para mostrar recomendaciones
function showRecommendations() {
    console.log('💡 RECOMENDACIONES PARA RESOLVER EL PROBLEMA');
    console.log('============================================');
    console.log('');
    
    console.log('1. 🔑 VERIFICAR API KEY:');
    console.log('   - Asegúrate de que tu API key de OpenAI sea válida');
    console.log('   - Verifica que no tenga espacios extra o caracteres especiales');
    console.log('   - Confirma que tu cuenta de OpenAI tenga créditos disponibles');
    console.log('');
    
    console.log('2. 📁 ARCHIVO .ENV:');
    console.log('   - Crea un archivo .env en la raíz del proyecto');
    console.log('   - Agrega: OPENAI_API_KEY=tu-api-key-real');
    console.log('   - NO incluyas comillas alrededor de la API key');
    console.log('');
    
    console.log('3. 🔄 REINICIAR SERVIDOR:');
    console.log('   - Después de modificar .env, reinicia el servidor');
    console.log('   - Las variables de entorno se cargan al iniciar el proceso');
    console.log('');
    
    console.log('4. 🧪 PROBAR CONFIGURACIÓN:');
    console.log('   - Ejecuta: node -e "require(\'dotenv\').config(); console.log(process.env.OPENAI_API_KEY)"');
    console.log('   - Debería mostrar tu API key (parcialmente oculta)');
    console.log('');
    
    console.log('5. 🔍 VERIFICAR LOGS:');
    console.log('   - Revisa la consola del servidor para errores detallados');
    console.log('   - Verifica que no haya conflictos con otras configuraciones');
    console.log('');
}

// Función principal de diagnóstico
function runDiagnosis() {
    console.log('🚀 INICIANDO DIAGNÓSTICO COMPLETO...');
    console.log('');
    
    // Verificar archivos de configuración
    checkConfigFiles();
    
    // Verificar variables de entorno
    checkEnvironmentVariables();
    
    // Verificar dependencias
    checkDependencies();
    
    // Verificar configuración de OpenAI
    checkOpenAIConfig();
    
    // Verificar permisos
    checkFilePermissions();
    
    // Generar .env de ejemplo si es necesario
    generateEnvExample();
    
    // Mostrar recomendaciones
    showRecommendations();
    
    console.log('🎯 DIAGNÓSTICO COMPLETADO');
    console.log('==========================');
    console.log('');
    console.log('📋 RESUMEN DE PROBLEMAS ENCONTRADOS:');
    
    // Verificar si la API key está configurada
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey || apiKey === '' || apiKey === 'your-api-key-here') {
        console.log('   ❌ OPENAI_API_KEY no está configurada correctamente');
        console.log('   🔧 SOLUCIÓN: Edita el archivo .env y agrega tu API key real');
    } else {
        console.log('   ✅ OPENAI_API_KEY está configurada');
    }
    
    // Verificar archivo .env
    const envPath = path.join(__dirname, '.env');
    if (!fileExists(envPath)) {
        console.log('   ❌ Archivo .env no existe');
        console.log('   🔧 SOLUCIÓN: Se creó un archivo .env de ejemplo');
    } else {
        console.log('   ✅ Archivo .env existe');
    }
    
    console.log('');
    console.log('🚀 PRÓXIMOS PASOS:');
    console.log('   1. Edita el archivo .env con tu API key real');
    console.log('   2. Reinicia el servidor');
    console.log('   3. Ejecuta este diagnóstico nuevamente para verificar');
    console.log('');
    console.log('💡 Si el problema persiste, revisa los logs del servidor');
}

// Ejecutar diagnóstico
if (require.main === module) {
    runDiagnosis();
}

module.exports = { runDiagnosis };

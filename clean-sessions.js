#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🧹 Limpieza de sesiones de WhatsApp Web.js');
console.log('==========================================');
console.log('');

function cleanSessions() {
    try {
        // Directorios de sesión a limpiar
        const sessionDirs = [
            '.wwebjs_auth',
            '.wwebjs_auth_test',
            '.wwebjs_cache'
        ];
        
        let cleanedCount = 0;
        
        sessionDirs.forEach(dirName => {
            const dirPath = path.join(__dirname, dirName);
            
            if (fs.existsSync(dirPath)) {
                console.log(`🗑️ Limpiando directorio: ${dirName}`);
                
                try {
                    // Eliminar archivos dentro del directorio
                    const files = fs.readdirSync(dirPath);
                    files.forEach(file => {
                        const filePath = path.join(dirPath, file);
                        if (fs.statSync(filePath).isFile()) {
                            fs.unlinkSync(filePath);
                            console.log(`   📄 Eliminado: ${file}`);
                        }
                    });
                    
                    // Eliminar directorio
                    fs.rmdirSync(dirPath);
                    console.log(`   📁 Directorio eliminado: ${dirName}`);
                    cleanedCount++;
                    
                } catch (error) {
                    console.log(`   ⚠️ Error al limpiar ${dirName}: ${error.message}`);
                }
            } else {
                console.log(`ℹ️ Directorio no existe: ${dirName}`);
            }
        });
        
        // Limpiar archivos temporales
        const tempDir = path.join(__dirname, 'temp');
        if (fs.existsSync(tempDir)) {
            console.log('🗑️ Limpiando archivos temporales...');
            try {
                const tempFiles = fs.readdirSync(tempDir);
                tempFiles.forEach(file => {
                    const filePath = path.join(tempDir, file);
                    if (fs.statSync(filePath).isFile()) {
                        fs.unlinkSync(filePath);
                        console.log(`   📄 Eliminado: ${file}`);
                    }
                });
                cleanedCount++;
            } catch (error) {
                console.log(`   ⚠️ Error al limpiar archivos temporales: ${error.message}`);
            }
        }
        
        console.log('');
        console.log('✅ LIMPIEZA COMPLETADA');
        console.log('======================');
        console.log(`📊 Directorios limpiados: ${cleanedCount}`);
        console.log('');
        console.log('💡 Próximos pasos:');
        console.log('   1. Reinicia el servidor: node server.js');
        console.log('   2. Escanea el nuevo código QR');
        console.log('   3. Si persisten problemas, ejecuta: node diagnose-whatsapp.js');
        console.log('');
        console.log('🔒 Las sesiones anteriores han sido eliminadas por seguridad');
        
    } catch (error) {
        console.error('❌ Error durante la limpieza:', error.message);
        console.log('');
        console.log('🔧 SOLUCIONES ALTERNATIVAS:');
        console.log('   1. Eliminar manualmente la carpeta .wwebjs_auth');
        console.log('   2. Reiniciar el sistema');
        console.log('   3. Verificar permisos de escritura');
    }
}

// Ejecutar limpieza
cleanSessions();

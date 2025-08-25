#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Construyendo aplicación React...');

try {
    // Cambiar al directorio del frontend
    process.chdir('./frontend');
    
    // Instalar dependencias si no existen
    if (!fs.existsSync('./node_modules')) {
        console.log('📦 Instalando dependencias...');
        execSync('npm install', { stdio: 'inherit' });
    }
    
    // Construir la aplicación
    console.log('🔨 Construyendo aplicación...');
    execSync('npm run build', { stdio: 'inherit' });
    
    // Volver al directorio raíz
    process.chdir('..');
    
    // Limpiar directorio public (mantener ffmpeg)
    console.log('🧹 Limpiando directorio public...');
    const publicDir = './public';
    const ffmpegDir = './public/ffmpeg';
    
    if (fs.existsSync(publicDir)) {
        const files = fs.readdirSync(publicDir);
        files.forEach(file => {
            if (file !== 'ffmpeg') {
                const filePath = path.join(publicDir, file);
                if (fs.lstatSync(filePath).isDirectory()) {
                    fs.rmSync(filePath, { recursive: true, force: true });
                } else {
                    fs.unlinkSync(filePath);
                }
            }
        });
    }
    
    // Copiar archivos construidos
    console.log('📁 Copiando archivos construidos...');
    execSync('cp -r frontend/dist/* public/', { stdio: 'inherit' });
    
    console.log('✅ ¡Aplicación React construida y copiada exitosamente!');
    console.log('🌐 La aplicación estará disponible en http://localhost:3000');
    
} catch (error) {
    console.error('❌ Error construyendo la aplicación:', error.message);
    process.exit(1);
}

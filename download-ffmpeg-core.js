#!/usr/bin/env node

/**
 * Script para descargar los archivos core de FFmpeg
 * Necesarios para que @ffmpeg/ffmpeg funcione
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

const FFMPEG_CORE_VERSION = '0.11.0';
const FFMPEG_CORE_URL = `https://unpkg.com/@ffmpeg/core@${FFMPEG_CORE_VERSION}/dist`;

const files = [
    'ffmpeg-core.js',
    'ffmpeg-core.wasm'
];

const publicDir = path.join(__dirname, 'public', 'ffmpeg');

async function downloadFile(url, filepath) {
    return new Promise((resolve, reject) => {
        const file = fs.createWriteStream(filepath);
        
        https.get(url, (response) => {
            if (response.statusCode !== 200) {
                reject(new Error(`HTTP ${response.statusCode}: ${response.statusMessage}`));
                return;
            }
            
            response.pipe(file);
            
            file.on('finish', () => {
                file.close();
                resolve();
            });
            
            file.on('error', (err) => {
                fs.unlink(filepath, () => {}); // Delete the file async
                reject(err);
            });
        }).on('error', (err) => {
            reject(err);
        });
    });
}

async function main() {
    try {
        console.log('🚀 Descargando archivos core de FFmpeg...');
        
        // Crear directorio si no existe
        if (!fs.existsSync(publicDir)) {
            fs.mkdirSync(publicDir, { recursive: true });
            console.log('📁 Directorio creado:', publicDir);
        }
        
        // Descargar cada archivo
        for (const filename of files) {
            const url = `${FFMPEG_CORE_URL}/${filename}`;
            const filepath = path.join(publicDir, filename);
            
            console.log(`📥 Descargando ${filename}...`);
            await downloadFile(url, filepath);
            console.log(`✅ ${filename} descargado`);
        }
        
        console.log('🎉 Todos los archivos core de FFmpeg han sido descargados exitosamente!');
        console.log(`📁 Ubicación: ${publicDir}`);
        
    } catch (error) {
        console.error('❌ Error descargando archivos core de FFmpeg:', error.message);
        process.exit(1);
    }
}

main();

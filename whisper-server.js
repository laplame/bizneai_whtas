const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { 
    transcribeWithLocalWhisper, 
    generateTranscriptionJSON,
    WHISPER_CONFIG 
} = require('./config/whisper-local');

const app = express();
const PORT = process.env.WHISPER_PORT || 3001;

// Configuración de multer para archivos de audio
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 50 * 1024 * 1024, // 50MB máximo
    },
    fileFilter: (req, file, cb) => {
        // Permitir solo archivos de audio
        if (file.mimetype.startsWith('audio/')) {
            cb(null, true);
        } else {
            cb(new Error('Solo se permiten archivos de audio'), false);
        }
    }
});

// Middleware
app.use(cors());
app.use(express.json());

// Crear directorio temporal si no existe
const tempDir = path.join(__dirname, 'temp');
if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
}

// Endpoint principal de estado
app.get('/', (req, res) => {
    res.json({
        service: 'Whisper Local Server',
        status: 'running',
        version: '1.0.0',
        config: WHISPER_CONFIG,
        endpoints: {
            transcribe: 'POST /transcribe',
            batch: 'POST /batch',
            status: 'GET /status',
            config: 'GET /config'
        }
    });
});

// Endpoint para transcripción individual
app.post('/transcribe', upload.single('audio'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'No se proporcionó archivo de audio'
            });
        }

        console.log(`🎤 Transcribiendo: ${req.file.originalname} (${req.file.size} bytes)`);
        
        const startTime = Date.now();
        
        // Transcribir audio
        const transcription = await transcribeWithLocalWhisper(
            req.file.buffer, 
            req.file.originalname
        );
        
        const processingTime = Date.now() - startTime;
        
        if (transcription.success) {
            // Generar JSON estructurado
            const jsonOutput = generateTranscriptionJSON(transcription, {
                filename: req.file.originalname,
                size: req.file.size,
                processingTime: processingTime
            });
            
            console.log(`✅ Transcripción exitosa en ${processingTime}ms`);
            
            res.json({
                success: true,
                data: jsonOutput,
                processingTime: processingTime
            });
            
        } else {
            console.log(`❌ Error en transcripción: ${transcription.error}`);
            res.status(500).json({
                success: false,
                error: transcription.error,
                processingTime: processingTime
            });
        }
        
    } catch (error) {
        console.error('❌ Error en endpoint /transcribe:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Endpoint para transcripción por lotes
app.post('/batch', upload.array('audio', 10), async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'No se proporcionaron archivos de audio'
            });
        }

        console.log(`📦 Procesando lote de ${req.files.length} archivos`);
        
        const results = [];
        const startTime = Date.now();
        
        // Procesar cada archivo
        for (const file of req.files) {
            try {
                console.log(`🎤 Procesando: ${file.originalname}`);
                
                const transcription = await transcribeWithLocalWhisper(
                    file.buffer, 
                    file.originalname
                );
                
                const jsonOutput = generateTranscriptionJSON(transcription, {
                    filename: file.originalname,
                    size: file.size
                });
                
                results.push({
                    filename: file.originalname,
                    success: transcription.success,
                    data: jsonOutput,
                    error: transcription.error || null
                });
                
            } catch (error) {
                console.error(`❌ Error procesando ${file.originalname}:`, error);
                results.push({
                    filename: file.originalname,
                    success: false,
                    error: error.message
                });
            }
        }
        
        const totalTime = Date.now() - startTime;
        
        console.log(`✅ Lote procesado en ${totalTime}ms`);
        
        res.json({
            success: true,
            batchSize: req.files.length,
            results: results,
            totalProcessingTime: totalTime,
            averageTime: totalTime / req.files.length
        });
        
    } catch (error) {
        console.error('❌ Error en endpoint /batch:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Endpoint para obtener estado del servidor
app.get('/status', (req, res) => {
    res.json({
        success: true,
        status: 'running',
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        config: WHISPER_CONFIG,
        timestamp: new Date().toISOString()
    });
});

// Endpoint para obtener configuración
app.get('/config', (req, res) => {
    res.json({
        success: true,
        config: WHISPER_CONFIG,
        supportedFormats: ['wav', 'mp3', 'ogg', 'm4a', 'flac'],
        maxFileSize: '50MB',
        features: [
            'Transcripción local',
            'Conversión automática de formato',
            'Extracción de metadatos',
            'Salida JSON estructurada',
            'Procesamiento por lotes'
        ]
    });
});

// Endpoint para limpiar archivos temporales
app.post('/cleanup', (req, res) => {
    try {
        const files = fs.readdirSync(tempDir);
        let cleanedCount = 0;
        
        for (const file of files) {
            try {
                const filePath = path.join(tempDir, file);
                const stats = fs.statSync(filePath);
                
                // Limpiar archivos más antiguos de 1 hora
                if (Date.now() - stats.mtime.getTime() > 60 * 60 * 1000) {
                    fs.unlinkSync(filePath);
                    cleanedCount++;
                }
            } catch (error) {
                console.log(`⚠️ No se pudo limpiar ${file}:`, error.message);
            }
        }
        
        res.json({
            success: true,
            message: `Limpieza completada`,
            filesCleaned: cleanedCount,
            totalFiles: files.length
        });
        
    } catch (error) {
        console.error('❌ Error en limpieza:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Manejo de errores
app.use((error, req, res, next) => {
    console.error('❌ Error no manejado:', error);
    res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
        message: error.message
    });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🎤 Servidor de Whisper Local ejecutándose en http://localhost:${PORT}`);
    console.log(`⚙️ Configuración: ${JSON.stringify(WHISPER_CONFIG, null, 2)}`);
    console.log(`📁 Directorio temporal: ${tempDir}`);
});

// Limpieza automática cada hora
setInterval(() => {
    try {
        const files = fs.readdirSync(tempDir);
        let cleanedCount = 0;
        
        for (const file of files) {
            try {
                const filePath = path.join(tempDir, file);
                const stats = fs.statSync(filePath);
                
                if (Date.now() - stats.mtime.getTime() > 60 * 60 * 1000) {
                    fs.unlinkSync(filePath);
                    cleanedCount++;
                }
            } catch (error) {
                // Ignorar errores de limpieza
            }
        }
        
        if (cleanedCount > 0) {
            console.log(`🧹 Limpieza automática: ${cleanedCount} archivos removidos`);
        }
        
    } catch (error) {
        // Ignorar errores de limpieza automática
    }
}, 60 * 60 * 1000); // Cada hora

// Manejo de señales para cierre limpio
process.on('SIGINT', () => {
    console.log('\n🛑 Cerrando servidor de Whisper...');
    
    // Limpiar archivos temporales
    try {
        const files = fs.readdirSync(tempDir);
        for (const file of files) {
            try {
                fs.unlinkSync(path.join(tempDir, file));
            } catch (error) {
                // Ignorar errores de limpieza
            }
        }
        console.log('✅ Archivos temporales limpiados');
    } catch (error) {
        console.log('⚠️ No se pudieron limpiar archivos temporales');
    }
    
    process.exit(0);
});

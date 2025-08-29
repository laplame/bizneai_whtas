const express = require('express');
const router = express.Router();
const multer = require('multer');
const OpenAI = require('openai');
const fs = require('fs');
const path = require('path');

// Configuración de multer para archivos
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 25 * 1024 * 1024, // 25MB máximo
    },
    fileFilter: (req, file, cb) => {
        // Permitir audio, imágenes y documentos
        if (file.mimetype.startsWith('audio/') || 
            file.mimetype.startsWith('image/') || 
            file.mimetype.includes('text') ||
            file.mimetype.includes('pdf') ||
            file.mimetype.includes('document')) {
            cb(null, true);
        } else {
            cb(new Error('Tipo de archivo no soportado'), false);
        }
    }
});

// Configuración de OpenAI
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || process.env.WHISPER_API_KEY,
    organization: process.env.OPENAI_ORG_ID
});

// POST /api/analyze/message - Analizar mensaje con ChatGPT y generar embedding
router.post('/message', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'No se proporcionó archivo'
            });
        }

        const fileType = req.body.type || 'text';
        const fileBuffer = req.file.buffer;
        const fileName = req.file.originalname;

        console.log(`🔍 Analizando mensaje: ${fileName} (${fileType})`);

        let content = '';
        let transcription = null;

        // Procesar según el tipo de archivo
        switch (fileType) {
            case 'voice':
                // Transcribir audio con Whisper
                try {
                    const audioFile = new File([fileBuffer], fileName, {
                        type: req.file.mimetype,
                    });

                    transcription = await openai.audio.transcriptions.create({
                        file: audioFile,
                        model: 'whisper-1',
                        response_format: 'verbose_json',
                    });

                    content = transcription.text;
                    console.log('✅ Audio transcrito:', content);
                } catch (whisperError) {
                    console.error('❌ Error en Whisper:', whisperError);
                    return res.status(500).json({
                        success: false,
                        error: 'Error transcribiendo audio: ' + whisperError.message
                    });
                }
                break;

            case 'image':
                // Analizar imagen con GPT-4 Vision
                try {
                    const base64Image = fileBuffer.toString('base64');
                    
                    const visionResponse = await openai.chat.completions.create({
                        model: 'gpt-4-vision-preview',
                        messages: [
                            {
                                role: 'user',
                                content: [
                                    {
                                        type: 'text',
                                        text: `Analiza esta imagen y proporciona:
1. Descripción detallada del contenido
2. Elementos principales visibles
3. Contexto o situación
4. Cualquier texto visible
5. Objetos o personas identificables

Responde en español de manera clara y estructurada.`
                                    },
                                    {
                                        type: 'image_url',
                                        image_url: {
                                            url: `data:${req.file.mimetype};base64,${base64Image}`
                                        }
                                    }
                                ]
                            }
                        ],
                        max_tokens: 500
                    });

                    content = visionResponse.choices[0].message.content;
                    console.log('✅ Imagen analizada:', content);
                } catch (visionError) {
                    console.error('❌ Error en GPT-4 Vision:', visionError);
                    return res.status(500).json({
                        success: false,
                        error: 'Error analizando imagen: ' + visionError.message
                    });
                }
                break;

            case 'text':
            default:
                // Leer contenido de texto
                try {
                    if (req.file.mimetype.includes('pdf')) {
                        // Para PDFs, por ahora solo extraer texto básico
                        content = `Documento PDF: ${fileName}`;
                    } else {
                        content = fileBuffer.toString('utf-8');
                    }
                    console.log('✅ Texto extraído:', content.substring(0, 100) + '...');
                } catch (textError) {
                    console.error('❌ Error leyendo texto:', textError);
                    return res.status(500).json({
                        success: false,
                        error: 'Error leyendo archivo de texto: ' + textError.message
                    });
                }
                break;
        }

        // Analizar contenido con ChatGPT
        let analysis = null;
        try {
            const analysisPrompt = `Analiza el siguiente mensaje y proporciona un análisis estructurado en formato JSON:

Mensaje: "${content}"

Genera un JSON con esta estructura exacta:
{
    "content": "contenido del mensaje",
    "intent": "intención principal del usuario",
    "sentiment": "positivo/negativo/neutral",
    "urgency": "baja/media/alta",
    "confidence": 85,
    "topics": ["tema1", "tema2"],
    "entities": ["entidad1", "entidad2"],
    "language": "idioma detectado",
    "emotion": "emoción principal",
    "action_required": "acción requerida si aplica"
}

Responde SOLO con el JSON válido, sin texto adicional.`;

            const analysisResponse = await openai.chat.completions.create({
                model: 'gpt-3.5-turbo',
                messages: [
                    {
                        role: 'system',
                        content: 'Eres un analizador experto de mensajes. Responde SOLO con JSON válido.'
                    },
                    {
                        role: 'user',
                        content: analysisPrompt
                    }
                ],
                temperature: 0.3,
                max_tokens: 500
            });

            const jsonResponse = analysisResponse.choices[0].message.content;
            analysis = JSON.parse(jsonResponse);
            console.log('✅ Análisis generado:', analysis.intent);
        } catch (analysisError) {
            console.error('❌ Error en análisis:', analysisError);
            return res.status(500).json({
                success: false,
                error: 'Error analizando contenido: ' + analysisError.message
            });
        }

        // Generar embedding
        let embedding = null;
        try {
            const embeddingResponse = await openai.embeddings.create({
                model: 'text-embedding-ada-002',
                input: content,
                encoding_format: 'float'
            });

            embedding = {
                vector: embeddingResponse.data[0].embedding,
                model: 'text-embedding-ada-002',
                dimensions: embeddingResponse.data[0].embedding.length,
                usage: embeddingResponse.usage,
                timestamp: new Date().toISOString(),
                content_hash: Buffer.from(content).toString('base64').substring(0, 16)
            };

            console.log('✅ Embedding generado:', embedding.dimensions, 'dimensiones');
        } catch (embeddingError) {
            console.error('❌ Error generando embedding:', embeddingError);
            return res.status(500).json({
                success: false,
                error: 'Error generando embedding: ' + embeddingError.message
            });
        }

        // Respuesta exitosa
        res.json({
            success: true,
            fileInfo: {
                name: fileName,
                type: fileType,
                size: req.file.size,
                mimeType: req.file.mimetype
            },
            transcription: transcription ? {
                text: transcription.text,
                language: transcription.language,
                duration: transcription.duration
            } : null,
            analysis: analysis,
            embedding: embedding,
            processingTime: Date.now() - req.startTime || 0
        });

    } catch (error) {
        console.error('❌ Error general en análisis:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor: ' + error.message
        });
    }
});

// GET /api/analyze/status - Estado del servicio de análisis
router.get('/status', (req, res) => {
    res.json({
        success: true,
        status: 'active',
        services: {
            openai: !!process.env.OPENAI_API_KEY || !!process.env.WHISPER_API_KEY,
            whisper: !!process.env.WHISPER_API_KEY,
            vision: !!process.env.OPENAI_API_KEY,
            embeddings: !!process.env.OPENAI_API_KEY
        },
        supportedTypes: ['audio', 'image', 'text', 'pdf'],
        maxFileSize: '25MB'
    });
});

// GET /api/analyze/models - Modelos disponibles
router.get('/models', (req, res) => {
    res.json({
        success: true,
        models: {
            transcription: 'whisper-1',
            vision: 'gpt-4-vision-preview',
            analysis: 'gpt-3.5-turbo',
            embeddings: 'text-embedding-ada-002'
        }
    });
});

module.exports = router;

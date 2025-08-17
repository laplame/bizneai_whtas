import { createServer } from 'vite'
import { fileURLToPath, URL } from 'node:url'
import express from 'express'
import cors from 'cors'
import path from 'path'
import fs from 'fs'
import { Client, LocalAuth } from 'whatsapp-web.js'
import qrcode from 'qrcode'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Configuración del servidor
const PORT = 5173
const app = express()

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, 'dist')))

// Variables globales del bot
let botInstance = null
let botStatus = 'offline'
let qrCode = null
let botReady = false
let qrGenerated = false
let lastConnection = null
let messageCount = 0
let conversationCount = 0
let startTime = Date.now()

// Función para limpiar sesiones anteriores
const cleanSessions = () => {
  try {
    const authPath = path.join(__dirname, '.wwebjs_auth')
    if (fs.existsSync(authPath)) {
      fs.rmSync(authPath, { recursive: true, force: true })
      console.log('🧹 Sesiones anteriores limpiadas')
    }
  } catch (error) {
    console.error('Error limpiando sesiones:', error)
  }
}

// Función para generar imagen QR
const generateQRImage = async (qrString) => {
  try {
    const qrImage = await qrcode.toDataURL(qrString, {
      width: 300,
      margin: 2
    })
    return qrImage
  } catch (error) {
    console.error('Error generando QR:', error)
    return null
  }
}

// Función para inicializar el bot
const initializeBot = async () => {
  try {
    console.log('🚀 Inicializando bot de WhatsApp integrado...')
    
    // Limpiar sesiones si es necesario
    if (process.argv.includes('--clean-sessions')) {
      cleanSessions()
    }

    botInstance = new Client({
      authStrategy: new LocalAuth({ 
        clientId: 'bot-whatsapp-integrated', 
        dataPath: path.join(__dirname, '.wwebjs_auth') 
      }),
      puppeteer: {
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--single-process',
          '--disable-gpu',
          '--disable-extensions',
          '--disable-plugins',
          '--disable-images',
          '--disable-javascript',
          '--disable-default-apps',
          '--disable-sync',
          '--disable-translate',
          '--hide-scrollbars',
          '--mute-audio',
          '--no-zygote',
          '--disable-web-security',
          '--disable-features=VizDisplayCompositor'
        ],
        timeout: 60000,
        protocolTimeout: 60000
      },
      webVersion: '2.2402.5',
      webVersionCache: { type: 'local' }
    })

    // Eventos del bot
    botInstance.on('qr', async (qr) => {
      console.log('📱 Código QR generado')
      qrCode = await generateQRImage(qr)
      botStatus = 'qr_ready'
      qrGenerated = true
      console.log('✅ QR convertido a imagen base64')
      console.log(`📏 Longitud del QR original: ${qr.length}`)
      console.log(`📏 Longitud del QR imagen: ${qrCode ? qrCode.length : 0}`)
    })

    botInstance.on('ready', () => {
      console.log('✅ Bot listo y conectado')
      botStatus = 'connected'
      botReady = true
      qrGenerated = false
      qrCode = null
      lastConnection = new Date()
    })

    botInstance.on('disconnected', (reason) => {
      console.log('❌ Bot desconectado:', reason)
      botStatus = 'offline'
      botReady = false
      qrGenerated = false
      qrCode = null
    })

    botInstance.on('message', async (message) => {
      messageCount++
      console.log(`📨 Mensaje recibido de ${message.from}: ${message.body}`)
      
      // Aquí puedes implementar la lógica de respuestas automáticas
      // basada en la configuración del dashboard
    })

    botInstance.on('auth_failure', (msg) => {
      console.error('❌ Error de autenticación:', msg)
      botStatus = 'auth_failed'
    })

    await botInstance.initialize()
    console.log('✅ Bot inicializado correctamente')
    
  } catch (error) {
    console.error('❌ Error inicializando bot:', error)
    botStatus = 'error'
  }
}

// API Routes
app.get('/api/status', (req, res) => {
  res.json({
    status: botStatus,
    qr: qrCode,
    lastConnection,
    hasQR: !!qrCode,
    botReady,
    qrGenerated
  })
})

app.get('/api/stats', (req, res) => {
  const uptime = Math.floor((Date.now() - startTime) / 1000)
  res.json({
    stats: {
      messages: messageCount,
      conversations: conversationCount,
      uptime,
      botStatus
    }
  })
})

app.post('/api/generate-qr', async (req, res) => {
  try {
    if (botInstance) {
      await botInstance.destroy()
    }
    await initializeBot()
    res.json({ success: true, message: 'QR regenerado' })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

app.post('/api/disconnect', async (req, res) => {
  try {
    if (botInstance) {
      await botInstance.destroy()
      botInstance = null
      botStatus = 'offline'
      botReady = false
      qrGenerated = false
      qrCode = null
    }
    res.json({ success: true, message: 'Bot desconectado' })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

app.post('/api/clean-sessions', (req, res) => {
  try {
    cleanSessions()
    res.json({ success: true, message: 'Sesiones limpiadas' })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

app.post('/api/restart-bot', async (req, res) => {
  try {
    if (botInstance) {
      await botInstance.destroy()
    }
    await initializeBot()
    res.json({ success: true, message: 'Bot reiniciado' })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// Ruta para el dashboard
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'))
})

// Ruta para todas las demás páginas del frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'))
})

// Inicializar bot y servidor
const startServer = async () => {
  try {
    // Inicializar bot
    await initializeBot()
    
    // Iniciar servidor
    app.listen(PORT, () => {
      console.log(`🚀 Servidor integrado ejecutándose en http://localhost:${PORT}`)
      console.log(`🔧 Panel de control: http://localhost:${PORT}/admin`)
      console.log(`📱 Estado del bot: ${botStatus}`)
      console.log(`🚀 Tecnología: whatsapp-web.js integrado`)
    })
  } catch (error) {
    console.error('❌ Error iniciando servidor:', error)
  }
}

// Manejo de señales para cierre limpio
process.on('SIGINT', async () => {
  console.log('\n🛑 Cerrando servidor...')
  if (botInstance) {
    await botInstance.destroy()
  }
  process.exit(0)
})

process.on('SIGTERM', async () => {
  console.log('\n🛑 Cerrando servidor...')
  if (botInstance) {
    await botInstance.destroy()
  }
  process.exit(0)
})

startServer()

import React, { useState, useEffect } from 'react'
import { Activity, Wifi, WifiOff, RefreshCw, Power, QrCode, Play, Square, ExternalLink } from 'lucide-react'
import axios from 'axios'

const BotStatus = () => {
  const [botStatus, setBotStatus] = useState({
    status: 'offline',
    qr: null,
    lastConnection: null,
    hasQR: false,
    botReady: false,
    qrGenerated: false,
    viteStatus: 'stopped',
    vitePort: 5173
  })
  const [viteStatus, setViteStatus] = useState({
    status: 'stopped',
    port: 5173,
    url: 'http://localhost:5173'
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchBotStatus()
    fetchViteStatus()
    const interval = setInterval(() => {
      fetchBotStatus()
      fetchViteStatus()
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const clearQRState = async () => {
    try {
      console.log('🧹 Limpiando estado del QR...')
      await axios.post('/api/clear-qr')
      console.log('✅ Estado del QR limpiado desde el backend')
      
      // Actualizar el estado local inmediatamente
      setBotStatus(prev => ({
        ...prev,
        qr: null,
        qrGenerated: false,
        hasQR: false
      }))
      
      // Recargar el estado completo después
      setTimeout(() => {
        fetchBotStatus()
      }, 500)
      
    } catch (error) {
      console.error('❌ Error limpiando QR:', error)
      // Fallback: limpiar solo el estado local
      setBotStatus(prev => ({
        ...prev,
        qr: null,
        qrGenerated: false,
        hasQR: false
      }))
    }
  }

  const fetchBotStatus = async () => {
    try {
      const response = await axios.get('/api/bot/status')
      console.log('🔍 Bot Status Response:', response.data)
      
      // Validar que el QR no esté duplicado
      let qrData = response.data.qr
      if (qrData && qrData.includes('data:image/png;base64,data:image/png;base64,')) {
        console.warn('⚠️ QR duplicado detectado, limpiando...')
        qrData = null
      }
      
      setBotStatus({
        ...response.data,
        qr: qrData,
        hasQR: !!qrData // Asegurar que hasQR esté correctamente establecido
      })
    } catch (error) {
      console.error('Error fetching bot status:', error)
    }
  }

  const fetchViteStatus = async () => {
    try {
      const response = await axios.get('/api/vite/status')
      setViteStatus(response.data)
    } catch (error) {
      console.error('Error fetching Vite status:', error)
    }
  }

  const handleGenerateQR = async () => {
    setLoading(true)
    try {
      console.log('🔄 Generando nuevo QR...')
      const response = await axios.post('/api/generate-qr')
      console.log('✅ QR generado:', response.data)
      
      // Esperar un poco y luego actualizar el estado
      setTimeout(() => {
        fetchBotStatus()
      }, 1000)
      
    } catch (error) {
      console.error('❌ Error generating QR:', error)
      alert('Error al generar el QR. Verifica que el bot esté funcionando.')
    } finally {
      setLoading(false)
    }
  }

  const handleDisconnect = async () => {
    if (confirm('¿Estás seguro de que quieres desconectar el bot?')) {
      try {
        await axios.post('/api/disconnect')
        await fetchBotStatus()
        await fetchViteStatus()
      } catch (error) {
        console.error('Error disconnecting bot:', error)
      }
    }
  }

  const handleStartVite = async () => {
    try {
      await axios.post('/api/vite/start')
      alert('Vite iniciado exitosamente')
      setTimeout(() => {
        fetchViteStatus()
      }, 2000)
    } catch (error) {
      console.error('Error starting Vite:', error)
      alert('Error iniciando Vite')
    }
  }

  const handleStopVite = async () => {
    if (confirm('¿Estás seguro de que quieres detener Vite?')) {
      try {
        await axios.post('/api/vite/stop')
        alert('Vite detenido exitosamente')
        setTimeout(() => {
          fetchViteStatus()
        }, 2000)
      } catch (error) {
        console.error('Error stopping Vite:', error)
        alert('Error deteniendo Vite')
      }
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'connected':
        return 'text-green-600 bg-green-100'
      case 'connecting':
        return 'text-yellow-600 bg-yellow-100'
      case 'qr_ready':
        return 'text-blue-600 bg-blue-100'
      default:
        return 'text-red-600 bg-red-100'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'connected':
        return <Wifi className="w-5 h-5" />
      case 'connecting':
        return <RefreshCw className="w-5 h-5 animate-spin" />
      case 'qr_ready':
        return <QrCode className="w-5 h-5" />
      default:
        return <WifiOff className="w-5 h-5" />
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'connected':
        return 'Conectado'
      case 'connecting':
        return 'Conectando...'
      case 'qr_ready':
        return 'QR Listo'
      default:
        return 'Desconectado'
    }
  }

  const getViteStatusColor = (status) => {
    switch (status) {
      case 'running':
        return 'text-green-600 bg-green-100'
      case 'stopped':
        return 'text-red-600 bg-red-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  const getViteStatusText = (status) => {
    switch (status) {
      case 'running':
        return 'Ejecutándose'
      case 'stopped':
        return 'Detenido'
      default:
        return 'Desconocido'
    }
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Estado del Bot</h1>
        <p className="text-gray-600">Monitorea y controla el estado de tu bot de WhatsApp y Vite</p>
      </div>

      {/* Estado principal */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
              botStatus.status === 'connected' ? 'bg-green-100' : 'bg-gray-100'
            }`}>
              {getStatusIcon(botStatus.status)}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Estado del Bot</h3>
              <p className={`text-sm px-2 py-1 rounded-full inline-block ${getStatusColor(botStatus.status)}`}>
                {getStatusText(botStatus.status)}
              </p>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Conectado:</span>
              <span className="text-sm font-medium">
                {botStatus.botReady ? 'Sí' : 'No'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">QR Generado:</span>
              <span className="text-sm font-medium">
                {botStatus.qrGenerated ? 'Sí' : 'No'}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Activity className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Última Conexión</h3>
              <p className="text-sm text-gray-500">Estado de la sesión</p>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Fecha:</span>
              <span className="text-sm font-medium">
                {botStatus.lastConnection 
                  ? new Date(botStatus.lastConnection).toLocaleDateString('es-ES')
                  : 'Nunca'
                }
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Hora:</span>
              <span className="text-sm font-medium">
                {botStatus.lastConnection 
                  ? new Date(botStatus.lastConnection).toLocaleTimeString('es-ES')
                  : '-'
                }
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
              botStatus.hasQR ? 'bg-green-100' : 'bg-gray-100'
            }`}>
              <QrCode className={`w-6 h-6 ${
                botStatus.hasQR ? 'text-green-600' : 'text-gray-600'
              }`} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Código QR</h3>
              <p className="text-sm text-gray-500">Estado de autenticación</p>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Disponible:</span>
              <span className={`text-sm font-medium px-2 py-1 rounded-full ${
                botStatus.hasQR ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
              }`}>
                {botStatus.hasQR ? 'Sí' : 'No'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Estado:</span>
              <span className={`text-sm font-medium px-2 py-1 rounded-full ${
                loading ? 'bg-yellow-100 text-yellow-800' : 
                botStatus.hasQR ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
              }`}>
                {loading ? 'Generando...' : botStatus.hasQR ? 'Listo' : 'No disponible'}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
              viteStatus.status === 'running' ? 'bg-green-100' : 'bg-gray-100'
            }`}>
              <Activity className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Estado de Vite</h3>
              <p className={`text-sm px-2 py-1 rounded-full inline-block ${getViteStatusColor(viteStatus.status)}`}>
                {getViteStatusText(viteStatus.status)}
              </p>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Puerto:</span>
              <span className="text-sm font-medium">{viteStatus.port}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">URL:</span>
              <span className="text-sm font-medium text-blue-600">
                <a href={viteStatus.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  {viteStatus.port}
                </a>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Controles del bot */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Controles del Bot</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={handleGenerateQR}
            disabled={loading}
            className="flex items-center justify-center space-x-2 bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Generando...' : 'Regenerar QR'}</span>
          </button>
          
          <button
            onClick={handleDisconnect}
            className="flex items-center justify-center space-x-2 bg-red-500 text-white px-6 py-3 rounded-lg hover:bg-red-600 transition-colors"
          >
            <Power className="w-5 h-5" />
            <span>Desconectar Bot</span>
          </button>
          
          <button
            onClick={fetchBotStatus}
            className="flex items-center justify-center space-x-2 bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition-colors"
          >
            <Activity className="w-5 h-5" />
            <span>Actualizar Estado</span>
          </button>
        </div>
      </div>

      {/* Controles de Vite */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Controles de Vite</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {viteStatus.status === 'stopped' ? (
            <button
              onClick={handleStartVite}
              className="flex items-center justify-center space-x-2 bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition-colors"
            >
              <Play className="w-5 h-5" />
              <span>Iniciar Vite</span>
            </button>
          ) : (
            <button
              onClick={handleStopVite}
              className="flex items-center justify-center space-x-2 bg-red-500 text-white px-6 py-3 rounded-lg hover:bg-red-600 transition-colors"
            >
              <Square className="w-5 h-5" />
              <span>Detener Vite</span>
            </button>
          )}
          
          {viteStatus.status === 'running' && (
            <a
              href={viteStatus.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center space-x-2 bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors"
            >
              <ExternalLink className="w-5 h-5" />
              <span>Abrir Frontend</span>
            </a>
          )}
          
          <button
            onClick={fetchViteStatus}
            className="flex items-center space-x-2 bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition-colors"
          >
            <Activity className="w-4 h-4" />
            <span>Actualizar Estado</span>
          </button>
          
          <button
            onClick={clearQRState}
            className="flex items-center space-x-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
          >
            <Square className="w-4 h-4" />
            <span>Limpiar QR</span>
          </button>
        </div>
      </div>

      {/* Código QR */}
      {botStatus.hasQR && botStatus.qr && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Código QR</h2>
          <div className="flex justify-center">
            <img 
              src={botStatus.qr} 
              alt="Código QR de WhatsApp" 
              className="max-w-xs border border-gray-200 rounded-lg"
            />
          </div>
          <p className="text-center text-sm text-gray-600 mt-4">
            Escanea este código QR con WhatsApp para conectar tu dispositivo
          </p>
          <div className="text-center mt-4">
            <button
              onClick={clearQRState}
              className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
            >
              Limpiar QR
            </button>
          </div>
        </div>
      )}

      {/* Estado del QR cuando no está disponible */}
      {!botStatus.hasQR && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Código QR</h2>
          <div className="text-center py-8">
            <QrCode className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">No hay código QR disponible</p>
            <button
              onClick={handleGenerateQR}
              disabled={loading}
              className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <RefreshCw className={`w-5 h-5 inline mr-2 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Generando...' : 'Generar QR'}
            </button>
          </div>
        </div>
      )}
      


      {/* Información del sistema */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Información del Sistema</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-3">Estado del Bot</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Estado:</span>
                <span className={`text-sm px-2 py-1 rounded-full ${getStatusColor(botStatus.status)}`}>
                  {getStatusText(botStatus.status)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Bot Listo:</span>
                <span className={`text-sm px-2 py-1 rounded-full ${
                  botStatus.botReady ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {botStatus.botReady ? 'Sí' : 'No'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">QR Disponible:</span>
                <span className={`text-sm px-2 py-1 rounded-full ${
                  botStatus.hasQR ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {botStatus.hasQR ? 'Sí' : 'No'}
                </span>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-3">Estado de Vite</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Estado:</span>
                <span className={`text-sm px-2 py-1 rounded-full ${getViteStatusColor(viteStatus.status)}`}>
                  {getViteStatusText(viteStatus.status)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Puerto:</span>
                <span className="text-sm font-medium">{viteStatus.port}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">URL:</span>
                <span className="text-sm font-medium text-blue-600">
                  <a href={viteStatus.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                    {viteStatus.url}
                  </a>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BotStatus

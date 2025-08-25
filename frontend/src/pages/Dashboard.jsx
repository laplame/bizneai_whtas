import React, { useState, useEffect } from 'react'
import { MessageSquare, Users, Clock, Activity, Play, Square, ExternalLink, Mic, QrCode, Wifi, WifiOff, RefreshCw, Power, Bot, Database, Zap } from 'lucide-react'
import axios from 'axios'
import ActiveChats from '../components/ActiveChats'

const Dashboard = () => {
  const [stats, setStats] = useState({
    messages: 0,
    conversations: 0,
    uptime: 0,
    botStatus: 'offline',
    viteStatus: 'stopped',
    qr: null,
    hasQR: false,
    qrGenerated: false,
    whisper: {
      totalTranscriptions: 0,
      successfulTranscriptions: 0,
      failedTranscriptions: 0,
      totalAudioDuration: 0,
      lastTranscription: null
    }
  })
  const [viteStatus, setViteStatus] = useState({
    status: 'stopped',
    port: 5173,
    url: 'http://localhost:5173'
  })
  const [loading, setLoading] = useState(false)

  // Configurar axios para usar el puerto del backend
  const API_BASE_URL = 'http://localhost:3000'

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/stats`)
        if (response.data.success && response.data.stats) {
          setStats(response.data.stats)
        }
      } catch (error) {
        console.error('Error fetching stats:', error)
      }
    }

    const fetchBotStatus = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/bot/status`)
        setStats(prev => ({
          ...prev,
          botStatus: response.data.status,
          qr: response.data.qr,
          hasQR: response.data.hasQR,
          qrGenerated: response.data.qrGenerated
        }))
      } catch (error) {
        console.error('Error fetching bot status:', error)
      }
    }

    const fetchViteStatus = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/vite/status`)
        setViteStatus(response.data)
      } catch (error) {
        console.error('Error fetching Vite status:', error)
      }
    }

    fetchStats()
    fetchBotStatus()
    fetchViteStatus()
    
    const interval = setInterval(() => {
      fetchStats()
      fetchBotStatus()
      fetchViteStatus()
    }, 5000)
    
    return () => clearInterval(interval)
  }, [])

  const handleRegenerateQR = async () => {
    setLoading(true)
    try {
      await axios.post(`${API_BASE_URL}/api/generate-qr`)
      alert('QR regenerado exitosamente')
      setTimeout(() => {
        window.location.reload()
      }, 1000)
    } catch (error) {
      console.error('Error regenerando QR:', error)
      alert('Error regenerando QR')
    } finally {
      setLoading(false)
    }
  }

  const handleDisconnectBot = async () => {
    if (confirm('¿Estás seguro de que quieres desconectar el bot?')) {
      try {
        await axios.post(`${API_BASE_URL}/api/disconnect`)
        alert('Bot desconectado exitosamente')
        setTimeout(() => {
          window.location.reload()
        }, 1000)
      } catch (error) {
        console.error('Error desconectando bot:', error)
        alert('Error desconectando bot')
      }
    }
  }

  const handleCleanSessions = async () => {
    if (confirm('¿Estás seguro de que quieres limpiar todas las sesiones? Esto desconectará el bot.')) {
      try {
        await axios.post(`${API_BASE_URL}/api/clean-sessions`)
        alert('Sesiones limpiadas exitosamente')
        setTimeout(() => {
          window.location.reload()
        }, 1000)
      } catch (error) {
        console.error('Error limpiando sesiones:', error)
        alert('Error limpiando sesiones')
      }
    }
  }

  const handleRestartBot = async () => {
    if (confirm('¿Estás seguro de que quieres reiniciar el bot?')) {
      try {
        await axios.post(`${API_BASE_URL}/api/restart-bot`)
        alert('Bot reiniciado exitosamente')
        setTimeout(() => {
          window.location.reload()
        }, 2000)
      } catch (error) {
        console.error('Error reiniciando bot:', error)
        alert('Error reiniciando bot')
      }
    }
  }

  const handleStartVite = async () => {
    try {
      await axios.post(`${API_BASE_URL}/api/vite/start`)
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
        await axios.post(`${API_BASE_URL}/api/vite/stop`)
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

  const formatUptime = (uptime) => {
    const seconds = Math.floor(uptime / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)
    
    if (days > 0) return `${days}d ${hours % 24}h ${minutes % 60}m`
    if (hours > 0) return `${hours}h ${minutes % 60}m`
    if (minutes > 0) return `${minutes}m ${seconds % 60}s`
    return `${seconds}s`
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">WhatsApp Bot Dashboard</h1>
                <p className="text-sm text-gray-600">Panel de Control Inteligente</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {/* Indicador de monitoreo en tiempo real */}
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-green-600 font-medium">Monitoreando</span>
              </div>
              
              <span className="text-sm text-gray-500">
                Puerto: {viteStatus.port}
              </span>
              
              <a
                href={viteStatus.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Abrir Frontend
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Estado del Bot - Tarjeta Principal */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Estado del Bot WhatsApp</h2>
            <div className="flex items-center space-x-3">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(stats.botStatus)}`}>
                {getStatusIcon(stats.botStatus)}
                <span className="ml-2">{getStatusText(stats.botStatus)}</span>
              </span>
              
              {/* Indicador de conexión en tiempo real */}
              {stats.botStatus === 'connected' && (
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-green-600 font-medium">Conectado</span>
                </div>
              )}
            </div>
          </div>

          {/* Estado del Bot */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 mb-6 border border-blue-200">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">📱 Estado del Bot WhatsApp</h3>
              
              {stats.hasQR && stats.qr ? (
                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-2">QR disponible para escanear</p>
                  <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    <QrCode className="w-4 h-4 mr-2" />
                    QR Listo
                  </div>
                </div>
              ) : (
                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-2">Estado actual del bot</p>
                  <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    stats.botStatus === 'connected' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {getStatusIcon(stats.botStatus)}
                    <span className="ml-2">{getStatusText(stats.botStatus)}</span>
                  </div>
                </div>
              )}
              
              <p className="text-sm text-gray-600 mb-4">
                {stats.botStatus === 'connected' 
                  ? 'El bot está conectado y funcionando correctamente'
                  : stats.hasQR 
                    ? 'Escanea el código QR con WhatsApp para conectar'
                    : 'El bot no está generando un código QR en este momento'
                }
              </p>
              
              <div className="flex justify-center space-x-3">
                <button
                  onClick={handleRegenerateQR}
                  disabled={loading}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                  {loading ? 'Generando...' : 'Regenerar QR'}
                </button>
                <button
                  onClick={handleDisconnectBot}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  <Power className="w-4 h-4 mr-2" />
                  Desconectar
                </button>
              </div>
            </div>
          </div>

          {/* Controles del Bot */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={handleRegenerateQR}
              disabled={loading}
              className="flex items-center justify-center space-x-2 bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Generando...' : 'Regenerar QR'}</span>
            </button>
            
            <button
              onClick={handleDisconnectBot}
              className="flex items-center justify-center space-x-2 bg-red-500 text-white px-6 py-3 rounded-lg hover:bg-red-600 transition-colors"
            >
              <Power className="w-5 h-5" />
              <span>Desconectar Bot</span>
            </button>
            
            <button
              onClick={handleRestartBot}
              className="flex items-center justify-center space-x-2 bg-yellow-500 text-white px-6 py-3 rounded-lg hover:bg-yellow-600 transition-colors"
            >
              <Activity className="w-5 h-5" />
              <span>Reiniciar Bot</span>
            </button>
          </div>
        </div>

        {/* Estadísticas del Sistema */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Mensajes</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.messages}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Conversaciones</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.conversations}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Tiempo Activo</p>
                <p className="text-2xl font-semibold text-gray-900">{formatUptime(stats.uptime)}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Mic className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Transcripciones</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.whisper.successfulTranscriptions}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Estado de Vite */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Estado de Vite (Desarrollo)</h3>
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
              viteStatus.status === 'running' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {viteStatus.status === 'running' ? 'Ejecutándose' : 'Detenido'}
            </span>
          </div>
          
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
              onClick={handleCleanSessions}
              className="flex items-center justify-center space-x-2 bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors"
            >
              <Database className="w-5 h-5" />
              <span>Limpiar Sesiones</span>
            </button>
          </div>
        </div>

        {/* Chats Activos */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Chats Activos</h3>
          <ActiveChats />
        </div>
      </div>
    </div>
  )
}

export default Dashboard

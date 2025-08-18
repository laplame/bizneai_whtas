import React, { useState, useEffect } from 'react'
import { MessageSquare, Users, Clock, Activity, Play, Square, ExternalLink, Mic } from 'lucide-react'
import axios from 'axios'

const Dashboard = () => {
  const [stats, setStats] = useState({
    messages: 0,
    conversations: 0,
    uptime: 0,
    botStatus: 'offline',
    viteStatus: 'stopped',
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

  // Configurar axios para usar el puerto del backend
  const API_BASE_URL = 'http://localhost:3000'

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/stats`)
        setStats(response.data.stats)
      } catch (error) {
        console.error('Error fetching stats:', error)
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
    fetchViteStatus()
    
    const interval = setInterval(() => {
      fetchStats()
      fetchViteStatus()
    }, 5000)
    
    return () => clearInterval(interval)
  }, [])

  const handleRegenerateQR = async () => {
    try {
      await axios.post(`${API_BASE_URL}/api/generate-qr`)
      alert('QR regenerado exitosamente')
      await fetchStats()
    } catch (error) {
      console.error('Error regenerando QR:', error)
      alert('Error regenerando QR')
    }
  }

  const handleDisconnectBot = async () => {
    if (confirm('¿Estás seguro de que quieres desconectar el bot?')) {
      try {
        await axios.post(`${API_BASE_URL}/api/disconnect`)
        alert('Bot desconectado exitosamente')
        await fetchStats()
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
        await fetchStats()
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
        await fetchStats()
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
      // Actualizar estado después de un momento
      setTimeout(async () => {
        const response = await axios.get(`${API_BASE_URL}/api/vite/status`)
        setViteStatus(response.data)
      }, 2000)
    } catch (error) {
      console.error('Error iniciando Vite:', error)
      alert('Error iniciando Vite')
    }
  }

  const handleStopVite = async () => {
    if (confirm('¿Estás seguro de que quieres detener Vite?')) {
      try {
        await axios.post(`${API_BASE_URL}/api/vite/stop`)
        alert('Vite detenido exitosamente')
        // Actualizar estado después de un momento
        setTimeout(async () => {
          const response = await axios.get(`${API_BASE_URL}/api/vite/status`)
          setViteStatus(response.data)
        }, 2000)
      } catch (error) {
        console.error('Error deteniendo Vite:', error)
        alert('Error deteniendo Vite')
      }
    }
  }

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/stats`)
      setStats(response.data.stats)
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }

  const cards = [
    {
      title: 'Mensajes',
      value: stats.messages,
      icon: MessageSquare,
      color: 'bg-blue-500',
      textColor: 'text-blue-500'
    },
    {
      title: 'Conversaciones',
      value: stats.conversations,
      icon: Users,
      color: 'bg-green-500',
      textColor: 'text-green-500'
    },
    {
      title: 'Tiempo Activo',
      value: `${Math.floor(stats.uptime / 60)} min`,
      icon: Clock,
      color: 'bg-purple-500',
      textColor: 'text-purple-500'
    },
    {
      title: 'Estado',
      value: stats.botStatus === 'connected' ? 'Conectado' : 'Desconectado',
      icon: Activity,
      color: stats.botStatus === 'connected' ? 'bg-green-500' : 'bg-red-500',
      textColor: stats.botStatus === 'connected' ? 'text-green-500' : 'text-red-500'
    },
    {
      title: 'Transcripciones',
      value: stats.whisper?.successfulTranscriptions || 0,
      icon: Mic,
      color: 'bg-emerald-500',
      textColor: 'text-emerald-500'
    }
  ]

  const getViteStatusColor = (status) => {
    switch (status) {
      case 'running':
        return 'bg-green-100 text-green-800'
      case 'stopped':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Resumen del estado y actividad del bot</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        {cards.map((card, index) => (
          <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{card.title}</p>
                <p className="text-2xl font-bold text-gray-900">{card.value}</p>
              </div>
              <div className={`w-12 h-12 ${card.color} rounded-lg flex items-center justify-center`}>
                <card.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Estado de Vite */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Estado de Vite</h2>
          <div className="flex items-center space-x-3">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getViteStatusColor(viteStatus.status)}`}>
              {getViteStatusText(viteStatus.status)}
            </span>
            {viteStatus.status === 'running' && (
              <a
                href={viteStatus.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-2 bg-blue-500 text-white px-3 py-1 rounded-lg hover:bg-blue-600 transition-colors text-sm"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Abrir Frontend</span>
              </a>
            )}
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Puerto</p>
            <p className="text-lg font-semibold text-gray-900">{viteStatus.port}</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">URL</p>
            <p className="text-sm font-medium text-gray-900 break-all">{viteStatus.url}</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Estado</p>
            <p className={`text-sm font-medium ${getViteStatusColor(viteStatus.status)}`}>
              {getViteStatusText(viteStatus.status)}
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-center space-x-4">
          {viteStatus.status === 'stopped' ? (
            <button
              onClick={handleStartVite}
              className="flex items-center space-x-2 bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 transition-colors"
            >
              <Play className="w-4 h-4" />
              <span>Iniciar Vite</span>
            </button>
          ) : (
            <button
              onClick={handleStopVite}
              className="flex items-center space-x-2 bg-red-500 text-white px-6 py-2 rounded-lg hover:bg-red-600 transition-colors"
            >
              <Square className="w-4 h-4" />
              <span>Detener Vite</span>
            </button>
          )}
        </div>
      </div>

      {/* Estado de Whisper */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Estado de Whisper</h2>
          <div className="flex items-center space-x-3">
            <span className="px-3 py-1 rounded-full text-sm font-medium bg-emerald-100 text-emerald-800">
              🎤 IA de Transcripción
            </span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Total</p>
            <p className="text-lg font-semibold text-gray-900">{stats.whisper?.totalTranscriptions || 0}</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Exitosas</p>
            <p className="text-lg font-semibold text-green-600">{stats.whisper?.successfulTranscriptions || 0}</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Fallidas</p>
            <p className="text-lg font-semibold text-red-600">{stats.whisper?.failedTranscriptions || 0}</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">Duración Total</p>
            <p className="text-lg font-semibold text-gray-900">{Math.floor((stats.whisper?.totalAudioDuration || 0) / 60)} min</p>
          </div>
        </div>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            {stats.whisper?.lastTranscription 
              ? `Última transcripción: ${new Date(stats.whisper.lastTranscription).toLocaleString('es-ES')}`
              : 'Ninguna transcripción aún'
            }
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Actividad Reciente</h3>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-600">Bot conectado exitosamente</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-sm text-gray-600">Sistema iniciado</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span className="text-sm text-gray-600">Configuración cargada</span>
            </div>
            {viteStatus.status === 'running' && (
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Vite ejecutándose en puerto {viteStatus.port}</span>
              </div>
            )}
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
              <span className="text-sm text-gray-600">Whisper integrado para transcripción de audio</span>
            </div>
            {stats.whisper?.totalTranscriptions > 0 && (
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span className="text-sm text-gray-600">{stats.whisper.successfulTranscriptions} transcripciones exitosas</span>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Acciones Rápidas</h3>
          <div className="space-y-3">
            <button 
              onClick={handleRegenerateQR}
              className="w-full bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
            >
              Regenerar QR
            </button>
            <button 
              onClick={handleDisconnectBot}
              className="w-full bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
            >
              Desconectar Bot
            </button>
            <button 
              onClick={handleCleanSessions}
              className="w-full bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors"
            >
              🧹 Limpiar Sesiones
            </button>
            <button 
              onClick={handleRestartBot}
              className="w-full bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition-colors"
            >
              🔄 Reiniciar Bot
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard

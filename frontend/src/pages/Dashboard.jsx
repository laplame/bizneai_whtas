import React, { useState, useEffect } from 'react'
import { MessageSquare, Users, Clock, Activity } from 'lucide-react'
import axios from 'axios'

const Dashboard = () => {
  const [stats, setStats] = useState({
    messages: 0,
    conversations: 0,
    uptime: 0,
    botStatus: 'offline'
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

    fetchStats()
    const interval = setInterval(fetchStats, 5000)
    return () => clearInterval(interval)
  }, [])

  const handleTestMessage = async () => {
    try {
      // Implementar envío de mensaje de prueba
      alert('Funcionalidad de mensaje de prueba en desarrollo')
    } catch (error) {
      console.error('Error enviando mensaje de prueba:', error)
    }
  }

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
    }
  ]

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Resumen del estado y actividad del bot</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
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
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Acciones Rápidas</h3>
          <div className="space-y-3">
            <button 
              onClick={handleTestMessage}
              className="w-full bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
            >
              Enviar Mensaje de Prueba
            </button>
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

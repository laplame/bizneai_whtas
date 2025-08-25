import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { 
  Save, 
  Plus, 
  Trash2, 
  MessageSquare, 
  Send,
  Search,
  Filter,
  Download,
  Copy,
  Settings,
  Eye,
  Edit3,
  X,
  CheckCircle,
  AlertCircle,
  Clock,
  Tag,
  FileText,
  Mic,
  Image,
  Zap,
  BarChart3,
  RefreshCw
} from 'lucide-react'

const MessageEditor = () => {
  const [messages, setMessages] = useState({ config: {}, custom: [], all: {} })
  const [stats, setStats] = useState({})
  const [editingMessage, setEditingMessage] = useState(null)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [newMessage, setNewMessage] = useState({
    name: '',
    description: '',
    text: '',
    category: 'custom',
    type: 'text',
    keywords: '',
    delay: 0,
    active: true
  })

  // Configurar axios para usar el puerto del backend
  const API_BASE_URL = 'http://localhost:3000'

  // Cargar mensajes desde la API
  useEffect(() => {
    loadMessages()
    loadStats()
  }, [])

  const loadMessages = async () => {
    try {
      setLoading(true)
      setError(null)
      console.log('🔄 Cargando mensajes desde:', `${API_BASE_URL}/api/messages`)
      
      const response = await axios.get(`${API_BASE_URL}/api/messages`)
      console.log('✅ Respuesta de la API:', response.data)
      
      if (response.data.success && response.data.data) {
        setMessages(response.data.data)
        console.log('📝 Mensajes cargados:', response.data.data)
      } else {
        console.warn('⚠️ API no devolvió datos válidos:', response.data)
        setMessages({ config: {}, custom: [], all: {} })
      }
    } catch (error) {
      console.error('❌ Error cargando mensajes:', error)
      setError('Error al cargar los mensajes. Verifica la conexión al servidor.')
      // Establecer mensajes por defecto en caso de error
      setMessages({ config: {}, custom: [], all: {} })
    } finally {
      setLoading(false)
    }
  }

  const loadStats = async () => {
    try {
      console.log('📊 Cargando estadísticas desde:', `${API_BASE_URL}/api/messages/stats`)
      
      const response = await axios.get(`${API_BASE_URL}/api/messages/stats`)
      console.log('✅ Estadísticas cargadas:', response.data)
      
      if (response.data.success && response.data.data) {
        setStats(response.data.data)
      } else {
        console.warn('⚠️ API de estadísticas no devolvió datos válidos')
        setStats({})
      }
    } catch (error) {
      console.error('❌ Error cargando estadísticas:', error)
      setStats({})
    }
  }

  const handleSaveMessage = async () => {
    if (!newMessage.name || !newMessage.text) {
      alert('Por favor completa todos los campos requeridos')
      return
    }

    try {
      if (editingMessage) {
        // Actualizar mensaje existente
        const response = await axios.put(`${API_BASE_URL}/api/messages/${editingMessage.id}`, {
          text: newMessage.text,
          active: newMessage.active,
          keywords: newMessage.keywords.split(',').map(k => k.trim()),
          delay: newMessage.delay
        })
        
        if (response.ok) {
          alert('Mensaje actualizado exitosamente')
          setEditingMessage(null)
          resetNewMessage()
          loadMessages()
        }
      } else {
        // Crear nuevo mensaje
        const response = await axios.post(`${API_BASE_URL}/api/messages`, newMessage)
        
        if (response.ok) {
          alert('Mensaje creado exitosamente')
          resetNewMessage()
          loadMessages()
        }
      }
    } catch (error) {
      console.error('Error guardando mensaje:', error)
      alert('Error al guardar el mensaje')
    }
  }

  const handleEditMessage = (message) => {
    setEditingMessage(message)
    setNewMessage({
      name: message.name || '',
      description: message.description || '',
      text: message.text || message.defaultText || '',
      category: message.category || 'custom',
      type: message.type || 'text',
      keywords: Array.isArray(message.keywords) ? message.keywords.join(', ') : '',
      delay: message.delay || 0,
      active: message.active !== undefined ? message.active : true
    })
  }

  const handleDeleteMessage = async (id) => {
    if (confirm('¿Estás seguro de que quieres eliminar este mensaje?')) {
      try {
        const response = await axios.delete(`${API_BASE_URL}/api/messages/${id}`)
        
        if (response.ok) {
          alert('Mensaje eliminado exitosamente')
          loadMessages()
        }
      } catch (error) {
        console.error('Error eliminando mensaje:', error)
        alert('Error al eliminar el mensaje')
      }
    }
  }

  const handleToggleActive = async (id, currentActive) => {
    try {
      const response = await axios.put(`${API_BASE_URL}/api/messages/${id}`, {
        active: !currentActive
      })
      
      if (response.ok) {
        loadMessages()
      }
    } catch (error) {
      console.error('Error cambiando estado del mensaje:', error)
      alert('Error al cambiar el estado del mensaje')
    }
  }

  const handleDuplicateMessage = (message) => {
    setNewMessage({
      name: `${message.name} (Copia)`,
      description: message.description || '',
      text: message.text || message.defaultText || '',
      category: 'custom',
      type: message.type || 'text',
      keywords: Array.isArray(message.keywords) ? message.keywords.join(', ') : '',
      delay: message.delay || 0,
      active: true
    })
    setEditingMessage(null)
  }

  const handleTestMessage = (message) => {
    alert(`Probando mensaje: ${message.name}\n\nContenido: ${message.text || message.defaultText}`)
  }

  const resetNewMessage = () => {
    setNewMessage({
      name: '',
      description: '',
      text: '',
      category: 'custom',
      type: 'text',
      keywords: '',
      delay: 0,
      active: true
    })
  }

  const getFilteredMessages = () => {
    let allMessages = []
    
    // Agregar mensajes de configuración
    if (messages.config) {
      Object.values(messages.config).forEach(msg => {
        allMessages.push({ ...msg, source: 'config' })
      })
    }
    
    // Agregar mensajes personalizados
    if (messages.custom) {
      messages.custom.forEach(msg => {
        allMessages.push({ ...msg, source: 'custom' })
      })
    }
    
    // Filtrar por categoría
    if (selectedCategory !== 'all') {
      allMessages = allMessages.filter(msg => msg.category === selectedCategory)
    }
    
    // Filtrar por búsqueda
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      allMessages = allMessages.filter(msg => 
        msg.name?.toLowerCase().includes(term) ||
        msg.text?.toLowerCase().includes(term) ||
        msg.defaultText?.toLowerCase().includes(term) ||
        msg.description?.toLowerCase().includes(term)
      )
    }
    
    return allMessages
  }

  const getCategoryColor = (category) => {
    switch (category) {
      case 'welcome': return 'bg-blue-100 text-blue-800'
      case 'fallback': return 'bg-yellow-100 text-yellow-800'
      case 'error': return 'bg-red-100 text-red-800'
      case 'status': return 'bg-purple-100 text-purple-800'
      case 'courtesy': return 'bg-green-100 text-green-800'
      case 'custom': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <RefreshCw className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Cargando mensajes...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-center">
            <AlertCircle className="w-6 h-6 text-red-500 mr-3" />
            <div>
              <h3 className="text-lg font-medium text-red-800">Error al cargar mensajes</h3>
              <p className="text-red-700 mt-1">{error}</p>
            </div>
          </div>
          <button
            onClick={loadMessages}
            className="mt-4 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
          >
            Reintentar
          </button>
        </div>
      </div>
    )
  }

  const filteredMessages = getFilteredMessages()

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Editor de Mensajes</h1>
        <p className="text-gray-600">Gestiona las respuestas automáticas del bot y mensajes del sistema</p>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <BarChart3 className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Total Mensajes</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total || 0}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Activos</p>
              <p className="text-2xl font-bold text-gray-900">{stats.active || 0}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Settings className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Sistema</p>
              <p className="text-2xl font-bold text-gray-900">{stats.config || 0}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Tag className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Personalizados</p>
              <p className="text-2xl font-bold text-gray-900">{stats.custom || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Formulario para crear/editar mensajes */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          {editingMessage ? 'Editar Mensaje' : 'Nuevo Mensaje Personalizado'}
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nombre del Mensaje
            </label>
            <input
              type="text"
              value={newMessage.name}
              onChange={(e) => setNewMessage({...newMessage, name: e.target.value})}
              placeholder="Mensaje de bienvenida"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              disabled={editingMessage?.source === 'config'}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Categoría
            </label>
            <select
              value={newMessage.category}
              onChange={(e) => setNewMessage({...newMessage, category: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              disabled={editingMessage?.source === 'config'}
            >
              <option value="custom">Personalizado</option>
              <option value="welcome">Bienvenida</option>
              <option value="fallback">Respuesta por defecto</option>
              <option value="error">Error</option>
              <option value="status">Estado</option>
              <option value="courtesy">Cortesía</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descripción
            </label>
            <input
              type="text"
              value={newMessage.description}
              onChange={(e) => setNewMessage({...newMessage, description: e.target.value})}
              placeholder="Descripción del mensaje"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              disabled={editingMessage?.source === 'config'}
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Contenido del Mensaje
            </label>
            <textarea
              value={newMessage.text}
              onChange={(e) => setNewMessage({...newMessage, text: e.target.value})}
              placeholder="Escribe aquí el contenido del mensaje..."
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              disabled={editingMessage?.source === 'config'}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Palabras Clave (separadas por comas)
            </label>
            <input
              type="text"
              value={newMessage.keywords}
              onChange={(e) => setNewMessage({...newMessage, keywords: e.target.value})}
              placeholder="hola, buenos días, hello"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              disabled={editingMessage?.source === 'config'}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Delay (ms)
            </label>
            <input
              type="number"
              value={newMessage.delay}
              onChange={(e) => setNewMessage({...newMessage, delay: parseInt(e.target.value) || 0})}
              placeholder="1000"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              disabled={editingMessage?.source === 'config'}
            />
          </div>

          <div className="md:col-span-2">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={newMessage.active}
                onChange={(e) => setNewMessage({...newMessage, active: e.target.checked})}
                className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                disabled={editingMessage?.source === 'config'}
              />
              <span className="ml-2 text-sm text-gray-700">Mensaje activo</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end space-x-3 mt-6">
          {editingMessage && (
            <button
              onClick={() => {
                setEditingMessage(null)
                resetNewMessage()
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
          )}
          <button
            onClick={handleSaveMessage}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center"
          >
            <Save className="w-4 h-4 mr-2" />
            {editingMessage ? 'Actualizar' : 'Crear'} Mensaje
          </button>
        </div>
      </div>

      {/* Filtros y búsqueda */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar mensajes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">Todas las categorías</option>
              <option value="welcome">Bienvenida</option>
              <option value="fallback">Respuesta por defecto</option>
              <option value="error">Error</option>
              <option value="status">Estado</option>
              <option value="courtesy">Cortesía</option>
              <option value="custom">Personalizado</option>
            </select>
          </div>
          
          <button
            onClick={loadMessages}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Actualizar
          </button>
        </div>
      </div>

      {/* Lista de mensajes */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Mensajes ({filteredMessages.length})</h2>
        
        <div className="space-y-4">
          {filteredMessages.map((message) => (
            <div key={message.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(message.category)}`}>
                      {message.category}
                    </span>
                    {message.source === 'config' && (
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                        Sistema
                      </span>
                    )}
                    {message.active ? (
                      <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                        Activo
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                        Inactivo
                      </span>
                    )}
                    {message.delay > 0 && (
                      <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                        Delay: {message.delay}ms
                      </span>
                    )}
                  </div>
                  
                  <h3 className="font-medium text-gray-900 mb-1">{message.name}</h3>
                  {message.description && (
                    <p className="text-sm text-gray-600 mb-2">{message.description}</p>
                  )}
                  
                  {message.keywords && message.keywords.length > 0 && (
                    <div className="mb-2">
                      <span className="text-sm font-medium text-gray-700">Palabras clave:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {message.keywords.map((keyword, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-gray-200 text-gray-700 rounded text-xs"
                          >
                            {keyword}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div className="mb-3">
                    <span className="text-sm font-medium text-gray-700">Respuesta:</span>
                    <p className="text-gray-600 mt-1">{message.text || message.defaultText}</p>
                  </div>
                </div>
                
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleTestMessage(message)}
                    className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                    title="Probar mensaje"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                  
                  {message.source !== 'config' && (
                    <button
                      onClick={() => handleDuplicateMessage(message)}
                      className="p-2 text-purple-600 hover:bg-purple-100 rounded-lg transition-colors"
                      title="Duplicar mensaje"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  )}
                  
                  <button
                    onClick={() => handleEditMessage(message)}
                    className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-colors"
                    title="Editar mensaje"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  
                  <button
                    onClick={() => handleToggleActive(message.id, message.active)}
                    className={`p-2 rounded-lg transition-colors ${
                      message.active 
                        ? 'text-yellow-600 hover:bg-yellow-100' 
                        : 'text-green-600 hover:bg-green-100'
                    }`}
                    title={message.active ? 'Desactivar' : 'Activar'}
                  >
                    <span className="text-xs">{message.active ? 'ON' : 'OFF'}</span>
                  </button>
                  
                  {message.source !== 'config' && (
                    <button
                      onClick={() => handleDeleteMessage(message.id)}
                      className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                      title="Eliminar mensaje"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredMessages.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>No se encontraron mensajes que coincidan con los filtros</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default MessageEditor

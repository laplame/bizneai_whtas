import React, { useState, useEffect } from 'react'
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

  // Cargar mensajes desde la API
  useEffect(() => {
    loadMessages()
    loadStats()
  }, [])

  const loadMessages = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/messages')
      const data = await response.json()
      if (data.success) {
        setMessages(data.data)
      }
    } catch (error) {
      console.error('Error cargando mensajes:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadStats = async () => {
    try {
      const response = await fetch('/api/messages/stats')
      const data = await response.json()
      if (data.success) {
        setStats(data.data)
      }
    } catch (error) {
      console.error('Error cargando estadísticas:', error)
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
        const response = await fetch(`/api/messages/${editingMessage.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: newMessage.text,
            active: newMessage.active,
            keywords: newMessage.keywords.split(',').map(k => k.trim()),
            delay: newMessage.delay
          })
        })
        
        if (response.ok) {
          await loadMessages()
          setEditingMessage(null)
        }
      } else {
        // Crear nuevo mensaje personalizado
        const response = await fetch('/api/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...newMessage,
            keywords: newMessage.keywords.split(',').map(k => k.trim())
          })
        })
        
        if (response.ok) {
          await loadMessages()
        }
      }

      // Limpiar formulario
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
      keywords: (message.keywords || []).join(', '),
      delay: message.delay || 0,
      active: message.active !== undefined ? message.active : true
    })
  }

  const handleDeleteMessage = async (id) => {
    if (confirm('¿Estás seguro de que quieres eliminar este mensaje?')) {
      try {
        const response = await fetch(`/api/messages/${id}`, { method: 'DELETE' })
        if (response.ok) {
          await loadMessages()
          await loadStats()
        }
      } catch (error) {
        console.error('Error eliminando mensaje:', error)
        alert('Error al eliminar el mensaje')
      }
    }
  }

  const handleToggleActive = async (id, currentActive) => {
    try {
      const response = await fetch(`/api/messages/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !currentActive })
      })
      
      if (response.ok) {
        await loadMessages()
        await loadStats()
      }
    } catch (error) {
      console.error('Error cambiando estado:', error)
    }
  }

  const handleTestMessage = async (message) => {
    try {
      const response = await fetch(`/api/messages/${message.id}/test`, { method: 'POST' })
      const data = await response.json()
      
      if (data.success) {
        alert(`✅ Mensaje de prueba enviado: "${data.data.text}"`)
      }
    } catch (error) {
      console.error('Error probando mensaje:', error)
      alert('Error al probar el mensaje')
    }
  }

  const handleDuplicateMessage = async (message) => {
    try {
      const response = await fetch(`/api/messages/${message.id}/duplicate`, { method: 'POST' })
      if (response.ok) {
        await loadMessages()
        await loadStats()
        alert('Mensaje duplicado correctamente')
      }
    } catch (error) {
      console.error('Error duplicando mensaje:', error)
      alert('Error al duplicar el mensaje')
    }
  }

  const handleExportMessages = async () => {
    try {
      const response = await fetch('/api/messages/export/json')
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `bot-messages-${new Date().toISOString().split('T')[0]}.json`
      a.click()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error exportando mensajes:', error)
      alert('Error al exportar mensajes')
    }
  }

  const getFilteredMessages = () => {
    let filtered = []
    
    // Agregar mensajes de configuración
    Object.values(messages.config || {}).forEach(msg => {
      if (selectedCategory === 'all' || msg.category === selectedCategory) {
        if (!searchTerm || 
            msg.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            msg.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (msg.text || msg.defaultText || '').toLowerCase().includes(searchTerm.toLowerCase())) {
          filtered.push({ ...msg, source: 'config' })
        }
      }
    })
    
    // Agregar mensajes personalizados
    (messages.custom || []).forEach(msg => {
      if (selectedCategory === 'all' || msg.category === selectedCategory) {
        if (!searchTerm || 
            msg.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            msg.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            msg.text.toLowerCase().includes(searchTerm.toLowerCase())) {
          filtered.push({ ...msg, source: 'custom' })
        }
      }
    })
    
    return filtered
  }

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'welcome': return <MessageSquare className="w-4 h-4" />
      case 'fallback': return <AlertCircle className="w-4 h-4" />
      case 'error': return <X className="w-4 h-4" />
      case 'status': return <Clock className="w-4 h-4" />
      case 'courtesy': return <CheckCircle className="w-4 h-4" />
      case 'custom': return <Tag className="w-4 h-4" />
      default: return <FileText className="w-4 h-4" />
    }
  }

  const getTypeIcon = (type) => {
    switch (type) {
      case 'text': return <FileText className="w-4 h-4" />
      case 'audio': return <Mic className="w-4 h-4" />
      case 'image': return <Image className="w-4 h-4" />
      default: return <Zap className="w-4 h-4" />
    }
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
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
        <p className="mt-2 text-center text-gray-600">Cargando mensajes...</p>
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
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Delay (ms)
            </label>
            <input
              type="number"
              value={newMessage.delay}
              onChange={(e) => setNewMessage({...newMessage, delay: parseInt(e.target.value)})}
              placeholder="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div className="flex items-center space-x-3">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={newMessage.active}
                onChange={(e) => setNewMessage({...newMessage, active: e.target.checked})}
                className="w-4 h-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Mensaje Activo</span>
            </label>
          </div>
        </div>

        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Descripción
          </label>
          <input
            type="text"
            value={newMessage.description}
            onChange={(e) => setNewMessage({...newMessage, description: e.target.value})}
            placeholder="Descripción del mensaje..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            disabled={editingMessage?.source === 'config'}
          />
        </div>

        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Respuesta del Bot
          </label>
          <textarea
            value={newMessage.text}
            onChange={(e) => setNewMessage({...newMessage, text: e.target.value})}
            placeholder="Escribe la respuesta que enviará el bot..."
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>

        <div className="mt-6 flex space-x-3">
          <button
            onClick={handleSaveMessage}
            className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 transition-colors flex items-center space-x-2"
          >
            <Save className="w-4 h-4" />
            <span>{editingMessage ? 'Actualizar' : 'Guardar'}</span>
          </button>
          
          {editingMessage && (
            <button
              onClick={() => {
                setEditingMessage(null)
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
              }}
              className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-colors"
            >
              Cancelar
            </button>
          )}
        </div>
      </div>

      {/* Barra de herramientas */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Búsqueda */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Buscar en mensajes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Filtros y acciones */}
          <div className="flex gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <Filter className="w-4 h-4 mr-2" />
              Filtros
            </button>
            
            <button
              onClick={handleExportMessages}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Download className="w-4 h-4 mr-2" />
              Exportar
            </button>
            
            <button
              onClick={() => { loadMessages(); loadStats(); }}
              className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Actualizar
            </button>
          </div>
        </div>

        {/* Filtros expandibles */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  selectedCategory === 'all'
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Todos ({stats.total || 0})
              </button>
              
              <button
                onClick={() => setSelectedCategory('welcome')}
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  selectedCategory === 'welcome'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Bienvenida ({stats.byCategory?.welcome || 0})
              </button>
              
              <button
                onClick={() => setSelectedCategory('fallback')}
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  selectedCategory === 'fallback'
                    ? 'bg-yellow-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Por Defecto ({stats.byCategory?.fallback || 0})
              </button>
              
              <button
                onClick={() => setSelectedCategory('custom')}
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  selectedCategory === 'custom'
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Personalizados ({stats.byCategory?.custom || 0})
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Lista de mensajes */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">
            Mensajes ({filteredMessages.length})
          </h2>
        </div>

        <div className="space-y-4">
          {filteredMessages.map((message) => (
            <div
              key={message.id}
              className={`border rounded-lg p-4 ${
                message.active ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(message.category)}`}>
                      <div className="flex items-center space-x-1">
                        {getCategoryIcon(message.category)}
                        <span>{message.category}</span>
                      </div>
                    </span>
                    
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      message.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {message.active ? 'Activo' : 'Inactivo'}
                    </span>
                    
                    {message.source === 'config' && (
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                        Sistema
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

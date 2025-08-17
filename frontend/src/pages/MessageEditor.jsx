import React, { useState, useEffect } from 'react'
import { 
  Save, 
  Plus, 
  Trash2, 
  MessageSquare, 
  Hash, 
  Send,
  Eye,
  EyeOff
} from 'lucide-react'
import axios from 'axios'

const MessageEditor = () => {
  const [messages, setMessages] = useState([])
  const [editingMessage, setEditingMessage] = useState(null)
  const [showPreview, setShowPreview] = useState(false)
  const [newMessage, setNewMessage] = useState({
    keywords: '',
    response: '',
    type: 'text',
    delay: 0,
    active: true
  })

  // Tipos de mensaje disponibles
  const messageTypes = [
    { value: 'text', label: 'Texto Simple', icon: MessageSquare },
    { value: 'media', label: 'Media (Imagen/Audio)', icon: MessageSquare },
    { value: 'template', label: 'Plantilla', icon: MessageSquare },
    { value: 'flow', label: 'Flujo de Conversación', icon: MessageSquare }
  ]

  // Mensajes de ejemplo
  const exampleMessages = [
    {
      id: 1,
      keywords: ['hola', 'buenos días', 'hello'],
      response: '¡Hola! 👋 Bienvenido a nuestro servicio. ¿En qué puedo ayudarte?',
      type: 'text',
      delay: 0,
      active: true
    },
    {
      id: 2,
      keywords: ['precio', 'costo', 'cuánto cuesta'],
      response: 'Los precios varían según el servicio. Te envío nuestro catálogo completo 📋',
      type: 'text',
      delay: 1000,
      active: true
    },
    {
      id: 3,
      keywords: ['horario', 'cuándo abren', 'días laborales'],
      response: 'Estamos disponibles de lunes a viernes de 9:00 AM a 6:00 PM 🕘',
      type: 'text',
      delay: 0,
      active: true
    }
  ]

  useEffect(() => {
    // Cargar mensajes de ejemplo
    setMessages(exampleMessages)
  }, [])

  const handleSaveMessage = () => {
    if (!newMessage.keywords || !newMessage.response) {
      alert('Por favor completa todos los campos')
      return
    }

    const keywords = newMessage.keywords.split(',').map(k => k.trim())
    
    if (editingMessage) {
      // Editar mensaje existente
      setMessages(messages.map(msg => 
        msg.id === editingMessage.id 
          ? { ...newMessage, id: msg.id, keywords }
          : msg
      ))
      setEditingMessage(null)
    } else {
      // Agregar nuevo mensaje
      const newMsg = {
        ...newMessage,
        id: Date.now(),
        keywords
      }
      setMessages([...messages, newMsg])
    }

    // Limpiar formulario
    setNewMessage({
      keywords: '',
      response: '',
      type: 'text',
      delay: 0,
      active: true
    })
  }

  const handleEditMessage = (message) => {
    setEditingMessage(message)
    setNewMessage({
      keywords: message.keywords.join(', '),
      response: message.response,
      type: message.type,
      delay: message.delay,
      active: message.active
    })
  }

  const handleDeleteMessage = (id) => {
    if (confirm('¿Estás seguro de que quieres eliminar este mensaje?')) {
      setMessages(messages.filter(msg => msg.id !== id))
    }
  }

  const handleToggleActive = (id) => {
    setMessages(messages.map(msg => 
      msg.id === id ? { ...msg, active: !msg.active } : msg
    ))
  }

  const handleTestMessage = async (message) => {
    try {
      // Aquí podrías implementar el envío de un mensaje de prueba
      alert(`Mensaje de prueba: "${message.response}"`)
    } catch (error) {
      console.error('Error enviando mensaje de prueba:', error)
    }
  }

  const exportMessages = () => {
    const dataStr = JSON.stringify(messages, null, 2)
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)
    
    const exportFileDefaultName = 'whatsapp-bot-messages.json'
    
    const linkElement = document.createElement('a')
    linkElement.setAttribute('href', dataUri)
    linkElement.setAttribute('download', exportFileDefaultName)
    linkElement.click()
  }

  const importMessages = (event) => {
    const file = event.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const importedMessages = JSON.parse(e.target.result)
          setMessages(importedMessages)
          alert('Mensajes importados exitosamente')
        } catch (error) {
          alert('Error al importar el archivo')
        }
      }
      reader.readAsText(file)
    }
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Editor de Mensajes</h1>
        <p className="text-gray-600">Personaliza las respuestas automáticas del bot</p>
      </div>

      {/* Formulario para crear/editar mensajes */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          {editingMessage ? 'Editar Mensaje' : 'Nuevo Mensaje'}
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
              Tipo de Mensaje
            </label>
            <select
              value={newMessage.type}
              onChange={(e) => setNewMessage({...newMessage, type: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              {messageTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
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
            Respuesta del Bot
          </label>
          <textarea
            value={newMessage.response}
            onChange={(e) => setNewMessage({...newMessage, response: e.target.value})}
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
                  keywords: '',
                  response: '',
                  type: 'text',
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

      {/* Lista de mensajes */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">
            Mensajes Configurados ({messages.length})
          </h2>
          
          <div className="flex space-x-3">
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors flex items-center space-x-2"
            >
              {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span>{showPreview ? 'Ocultar' : 'Vista Previa'}</span>
            </button>
            
            <button
              onClick={exportMessages}
              className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition-colors"
            >
              Exportar
            </button>
            
            <label className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors cursor-pointer">
              Importar
              <input
                type="file"
                accept=".json"
                onChange={importMessages}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`border rounded-lg p-4 ${
                message.active ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      message.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {message.active ? 'Activo' : 'Inactivo'}
                    </span>
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                      {message.type}
                    </span>
                    {message.delay > 0 && (
                      <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                        Delay: {message.delay}ms
                      </span>
                    )}
                  </div>
                  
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
                  
                  <div className="mb-3">
                    <span className="text-sm font-medium text-gray-700">Respuesta:</span>
                    <p className="text-gray-600 mt-1">{message.response}</p>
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
                  
                  <button
                    onClick={() => handleEditMessage(message)}
                    className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-colors"
                    title="Editar mensaje"
                  >
                    <MessageSquare className="w-4 h-4" />
                  </button>
                  
                  <button
                    onClick={() => handleToggleActive(message.id)}
                    className={`p-2 rounded-lg transition-colors ${
                      message.active 
                        ? 'text-yellow-600 hover:bg-yellow-100' 
                        : 'text-green-600 hover:bg-green-100'
                    }`}
                    title={message.active ? 'Desactivar' : 'Activar'}
                  >
                    {message.active ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  
                  <button
                    onClick={() => handleDeleteMessage(message.id)}
                    className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                    title="Eliminar mensaje"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default MessageEditor

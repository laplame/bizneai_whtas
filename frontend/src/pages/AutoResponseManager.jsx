import React, { useState, useEffect } from 'react';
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
  RefreshCw,
  Bot,
  Smartphone,
  MessageCircle,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';

const AutoResponseManager = () => {
  const [autoResponses, setAutoResponses] = useState([]);
  const [editingResponse, setEditingResponse] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [stats, setStats] = useState({});

  const [newResponse, setNewResponse] = useState({
    name: '',
    description: '',
    text: '',
    category: 'general',
    type: 'text',
    keywords: '',
    delay: 0,
    active: true,
    triggerType: 'keyword', // 'keyword', 'pattern', 'always'
    priority: 1,
    conditions: {
      timeOfDay: 'any', // 'morning', 'afternoon', 'evening', 'night', 'any'
      dayOfWeek: 'any', // 'monday', 'tuesday', etc., 'any'
      userType: 'any' // 'new', 'returning', 'vip', 'any'
    }
  });

  // Cargar respuestas automáticas
  useEffect(() => {
    loadAutoResponses();
    loadStats();
  }, []);

  const loadAutoResponses = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/auto-responses');
      const data = await response.json();
      if (data.success) {
        setAutoResponses(data.data);
      }
    } catch (error) {
      console.error('Error cargando respuestas automáticas:', error);
      // Cargar respuestas de ejemplo si la API no está disponible
      loadExampleResponses();
    } finally {
      setLoading(false);
    }
  };

  const loadExampleResponses = () => {
    const examples = [
      {
        id: 'welcome_msg',
        name: 'Mensaje de Bienvenida',
        description: 'Respuesta automática al iniciar conversación',
        text: '¡Hola! 👋 Soy tu asistente virtual. ¿En qué puedo ayudarte hoy?',
        category: 'welcome',
        type: 'text',
        keywords: 'hola,hello,hi,buenos días,buenas',
        delay: 0,
        active: true,
        triggerType: 'keyword',
        priority: 1,
        conditions: {
          timeOfDay: 'any',
          dayOfWeek: 'any',
          userType: 'new'
        }
      },
      {
        id: 'info_request',
        name: 'Solicitud de Información',
        description: 'Respuesta cuando el usuario pide información',
        text: '¡Con gusto te ayudo! 📚 ¿Qué información específica necesitas?',
        category: 'information',
        type: 'text',
        keywords: 'información,info,ayuda,consulta',
        delay: 500,
        active: true,
        triggerType: 'keyword',
        priority: 2,
        conditions: {
          timeOfDay: 'any',
          dayOfWeek: 'any',
          userType: 'any'
        }
      },
      {
        id: 'voice_message',
        name: 'Mensaje de Voz',
        description: 'Respuesta cuando se recibe un mensaje de voz',
        text: '🎤 He recibido tu mensaje de voz. Estoy procesándolo...',
        category: 'voice',
        type: 'text',
        keywords: '',
        delay: 0,
        active: true,
        triggerType: 'pattern',
        priority: 3,
        conditions: {
          timeOfDay: 'any',
          dayOfWeek: 'any',
          userType: 'any'
        }
      },
      {
        id: 'goodbye_msg',
        name: 'Mensaje de Despedida',
        description: 'Respuesta cuando el usuario se despide',
        text: '¡Hasta luego! 👋 Ha sido un placer ayudarte. Que tengas un excelente día.',
        category: 'courtesy',
        type: 'text',
        keywords: 'adiós,hasta luego,goodbye,bye,nos vemos',
        delay: 1000,
        active: true,
        triggerType: 'keyword',
        priority: 1,
        conditions: {
          timeOfDay: 'any',
          dayOfWeek: 'any',
          userType: 'any'
        }
      }
    ];
    setAutoResponses(examples);
  };

  const loadStats = async () => {
    try {
      const response = await fetch('/api/auto-responses/stats');
      const data = await response.json();
      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Error cargando estadísticas:', error);
      // Estadísticas de ejemplo
      setStats({
        totalResponses: 4,
        activeResponses: 4,
        categories: ['welcome', 'information', 'voice', 'courtesy'],
        totalTriggers: 0,
        successRate: 0
      });
    }
  };

  const handleSaveResponse = async () => {
    if (!newResponse.name || !newResponse.text) {
      alert('Por favor completa todos los campos requeridos');
      return;
    }

    try {
      if (editingResponse) {
        // Actualizar respuesta existente
        const response = await fetch(`/api/auto-responses/${editingResponse.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newResponse)
        });
        
        if (response.ok) {
          setAutoResponses(prev => prev.map(r => 
            r.id === editingResponse.id ? { ...r, ...newResponse } : r
          ));
          setEditingResponse(null);
        }
      } else {
        // Crear nueva respuesta
        const response = await fetch('/api/auto-responses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...newResponse,
            keywords: newResponse.keywords.split(',').map(k => k.trim()).filter(k => k)
          })
        });
        
        if (response.ok) {
          const savedResponse = await response.json();
          setAutoResponses(prev => [...prev, savedResponse.data]);
        }
      }
      
      setShowForm(false);
      resetForm();
    } catch (error) {
      console.error('Error guardando respuesta:', error);
      alert('Error al guardar la respuesta automática');
    }
  };

  const handleDeleteResponse = async (id) => {
    if (!confirm('¿Estás seguro de que quieres eliminar esta respuesta automática?')) {
      return;
    }

    try {
      const response = await fetch(`/api/auto-responses/${id}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        setAutoResponses(prev => prev.filter(r => r.id !== id));
      }
    } catch (error) {
      console.error('Error eliminando respuesta:', error);
      alert('Error al eliminar la respuesta automática');
    }
  };

  const handleToggleActive = async (id, currentActive) => {
    try {
      const response = await fetch(`/api/auto-responses/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !currentActive })
      });
      
      if (response.ok) {
        setAutoResponses(prev => prev.map(r => 
          r.id === id ? { ...r, active: !currentActive } : r
        ));
      }
    } catch (error) {
      console.error('Error cambiando estado:', error);
    }
  };

  const handleEditResponse = (response) => {
    setEditingResponse(response);
    setNewResponse({
      name: response.name,
      description: response.description,
      text: response.text,
      category: response.category,
      type: response.type,
      keywords: response.keywords,
      delay: response.delay,
      active: response.active,
      triggerType: response.triggerType || 'keyword',
      priority: response.priority || 1,
      conditions: response.conditions || {
        timeOfDay: 'any',
        dayOfWeek: 'any',
        userType: 'any'
      }
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setNewResponse({
      name: '',
      description: '',
      text: '',
      category: 'general',
      type: 'text',
      keywords: '',
      delay: 0,
      active: true,
      triggerType: 'keyword',
      priority: 1,
      conditions: {
        timeOfDay: 'any',
        dayOfWeek: 'any',
        userType: 'any'
      }
    });
    setEditingResponse(null);
  };

  const filteredResponses = autoResponses.filter(response => {
    const matchesSearch = response.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         response.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         response.text.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || response.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ['all', 'welcome', 'information', 'voice', 'courtesy', 'general', 'error', 'status'];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <Bot className="text-blue-600" size={32} />
                Gestor de Respuestas Automáticas
              </h1>
              <p className="text-gray-600 mt-2">
                Configura y personaliza las respuestas automáticas de tu bot de WhatsApp
              </p>
            </div>
            <button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors"
            >
              <Plus size={20} />
              Nueva Respuesta
            </button>
          </div>
        </div>

        {/* Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center">
              <MessageCircle className="text-blue-600" size={24} />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Respuestas</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalResponses || 0}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center">
              <ToggleRight className="text-green-600" size={24} />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Activas</p>
                <p className="text-2xl font-bold text-gray-900">{stats.activeResponses || 0}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center">
              <Tag className="text-purple-600" size={24} />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Categorías</p>
                <p className="text-2xl font-bold text-gray-900">{stats.categories?.length || 0}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center">
              <BarChart3 className="text-orange-600" size={24} />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Tasa de Éxito</p>
                <p className="text-2xl font-bold text-gray-900">{stats.successRate || 0}%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filtros y Búsqueda */}
        <div className="bg-white p-6 rounded-lg shadow-sm border mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Buscar respuestas automáticas..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <div className="flex gap-4">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category === 'all' ? 'Todas las categorías' : category.charAt(0).toUpperCase() + category.slice(1)}
                  </option>
                ))}
              </select>
              
              <button
                onClick={loadAutoResponses}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg flex items-center gap-2 transition-colors"
              >
                <RefreshCw size={20} />
                Actualizar
              </button>
            </div>
          </div>
        </div>

        {/* Lista de Respuestas */}
        <div className="bg-white rounded-lg shadow-sm border">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Cargando respuestas automáticas...</p>
            </div>
          ) : (
            <div className="overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Respuesta
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Categoría
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Palabras Clave
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredResponses.map((response) => (
                    <tr key={response.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{response.name}</div>
                          <div className="text-sm text-gray-500">{response.description}</div>
                          <div className="text-sm text-gray-600 mt-1 max-w-xs truncate">
                            {response.text}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          response.category === 'welcome' ? 'bg-green-100 text-green-800' :
                          response.category === 'information' ? 'bg-blue-100 text-blue-800' :
                          response.category === 'voice' ? 'bg-purple-100 text-purple-800' :
                          response.category === 'courtesy' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {response.category}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          {response.keywords ? (
                            <div className="flex flex-wrap gap-1">
                              {response.keywords.split(',').map((keyword, index) => (
                                <span key={index} className="inline-flex px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded">
                                  {keyword.trim()}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-gray-400">Sin palabras clave</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleToggleActive(response.id, response.active)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            response.active ? 'bg-blue-600' : 'bg-gray-200'
                          }`}
                        >
                          <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            response.active ? 'translate-x-6' : 'translate-x-1'
                          }`} />
                        </button>
                        <span className="ml-2 text-sm text-gray-500">
                          {response.active ? 'Activa' : 'Inactiva'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEditResponse(response)}
                            className="text-blue-600 hover:text-blue-900 p-1"
                          >
                            <Edit3 size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteResponse(response.id)}
                            className="text-red-600 hover:text-red-900 p-1"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {filteredResponses.length === 0 && (
                <div className="text-center py-8">
                  <MessageCircle className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No hay respuestas automáticas</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {searchTerm || selectedCategory !== 'all' 
                      ? 'No se encontraron respuestas con los filtros aplicados.'
                      : 'Comienza creando tu primera respuesta automática.'
                    }
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal de Formulario */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">
                    {editingResponse ? 'Editar Respuesta Automática' : 'Nueva Respuesta Automática'}
                  </h2>
                  <button
                    onClick={() => {
                      setShowForm(false);
                      resetForm();
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X size={24} />
                  </button>
                </div>

                <form onSubmit={(e) => { e.preventDefault(); handleSaveResponse(); }}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nombre *
                      </label>
                      <input
                        type="text"
                        value={newResponse.name}
                        onChange={(e) => setNewResponse({...newResponse, name: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Ej: Mensaje de Bienvenida"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Categoría
                      </label>
                      <select
                        value={newResponse.category}
                        onChange={(e) => setNewResponse({...newResponse, category: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="general">General</option>
                        <option value="welcome">Bienvenida</option>
                        <option value="information">Información</option>
                        <option value="voice">Voz</option>
                        <option value="courtesy">Cortesía</option>
                        <option value="error">Error</option>
                        <option value="status">Estado</option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Descripción
                    </label>
                    <textarea
                      value={newResponse.description}
                      onChange={(e) => setNewResponse({...newResponse, description: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      rows={2}
                      placeholder="Describe cuándo se debe activar esta respuesta..."
                    />
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Respuesta *
                    </label>
                    <textarea
                      value={newResponse.text}
                      onChange={(e) => setNewResponse({...newResponse, text: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      rows={3}
                      placeholder="Escribe la respuesta que enviará el bot..."
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Palabras Clave
                      </label>
                      <input
                        type="text"
                        value={newResponse.keywords}
                        onChange={(e) => setNewResponse({...newResponse, keywords: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="palabra1,palabra2,palabra3"
                      />
                      <p className="text-xs text-gray-500 mt-1">Separadas por comas</p>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Delay (ms)
                      </label>
                      <input
                        type="number"
                        value={newResponse.delay}
                        onChange={(e) => setNewResponse({...newResponse, delay: parseInt(e.target.value) || 0})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        min="0"
                        step="100"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Prioridad
                      </label>
                      <select
                        value={newResponse.priority}
                        onChange={(e) => setNewResponse({...newResponse, priority: parseInt(e.target.value)})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value={1}>Baja</option>
                        <option value={2}>Media</option>
                        <option value={3}>Alta</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="active"
                        checked={newResponse.active}
                        onChange={(e) => setNewResponse({...newResponse, active: e.target.checked})}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="active" className="ml-2 text-sm text-gray-700">
                        Respuesta activa
                      </label>
                    </div>
                    
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setShowForm(false);
                          resetForm();
                        }}
                        className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2 transition-colors"
                      >
                        <Save size={16} />
                        {editingResponse ? 'Actualizar' : 'Crear'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AutoResponseManager;

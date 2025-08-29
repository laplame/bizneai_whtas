import React, { useState, useEffect } from 'react';
import { 
    Search, 
    Filter, 
    Download, 
    Trash2, 
    Eye, 
    Clock, 
    User, 
    MessageSquare,
    Mic,
    Image,
    FileText,
    CheckCircle,
    XCircle,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    BarChart3,
    Phone,
    Tag,
    Zap,
    Calendar,
    Brain,
    Sparkles
} from 'lucide-react';

const MessageHistory = () => {
    const [interactions, setInteractions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedType, setSelectedType] = useState('all'); // all, voice, text, image
    const [filters, setFilters] = useState({
        status: '',
        mcpStatus: '',
        aiProvider: '',
        userPhone: '',
        startDate: '',
        endDate: '',
        page: 1,
        limit: 20
    });
    const [stats, setStats] = useState({});
    const [selectedInteraction, setSelectedInteraction] = useState(null);
    const [showDetails, setShowDetails] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0
    });
    
    // Estado para el analizador de IA
    const [showAnalyzer, setShowAnalyzer] = useState(false);
    const [selectedMessage, setSelectedMessage] = useState(null);
    const [analysisResult, setAnalysisResult] = useState(null);
    const [analyzing, setAnalyzing] = useState(false);

    // Cargar datos iniciales
    useEffect(() => {
        loadInteractions();
        loadStats();
    }, [filters, selectedType]);

    const loadInteractions = async () => {
        try {
            setLoading(true);
            const queryParams = new URLSearchParams();
            
            // Agregar filtro de tipo si no es 'all'
            if (selectedType !== 'all') {
                queryParams.append('interactionType', selectedType);
            }
            
            Object.keys(filters).forEach(key => {
                if (filters[key]) {
                    queryParams.append(key, filters[key]);
                }
            });
            
            const response = await fetch(`/api/history?${queryParams}`);
            const data = await response.json();
            setInteractions(data.data?.history || []);
            setPagination({
                page: data.page || 1,
                limit: data.limit || 20,
                total: data.total || 0,
                totalPages: data.totalPages || 0
            });
        } catch (error) {
            console.error('Error cargando historial MCP:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadStats = async () => {
        try {
            const response = await fetch('/api/history/stats');
            const data = await response.json();
            setStats(data);
        } catch (error) {
            console.error('Error cargando estadísticas MCP:', error);
        }
    };

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({
            ...prev,
            [key]: value,
            page: 1
        }));
    };

    const handleSearch = () => {
        if (searchQuery.trim()) {
            handleFilterChange('search', searchQuery.trim());
        }
    };

    const clearFilters = () => {
        setFilters({
            status: '',
            mcpStatus: '',
            aiProvider: '',
            userPhone: '',
            startDate: '',
            endDate: '',
            page: 1,
            limit: 20
        });
        setSearchQuery('');
    };

    const exportHistory = async (format) => {
        try {
            const queryParams = new URLSearchParams();
            if (selectedType !== 'all') {
                queryParams.append('interactionType', selectedType);
            }
            
            const response = await fetch(`/api/history/export?format=${format}&${queryParams}`);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `mensajes-${selectedType}-${new Date().toISOString().split('T')[0]}.${format}`;
            a.click();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error exportando historial:', error);
        }
    };

    // Analizar mensaje con IA
    const analyzeMessageWithAI = async (message) => {
        if (!message) return;
        
        setSelectedMessage(message);
        setShowAnalyzer(true);
        setAnalysisResult(null);
        setAnalyzing(true);
        
        try {
            // Crear un archivo temporal con el contenido del mensaje
            const messageContent = message.messageContent || message.inputContent || 'Sin contenido';
            const blob = new Blob([messageContent], { type: 'text/plain' });
            const file = new File([blob], `mensaje_${message.id}.txt`, { type: 'text/plain' });
            
            const formData = new FormData();
            formData.append('file', file);
            formData.append('type', 'text');
            
            const response = await fetch('/api/analyze/message', {
                method: 'POST',
                body: formData
            });
            
            const data = await response.json();
            
            if (data.success) {
                setAnalysisResult(data);
            } else {
                setError(data.error || 'Error en el análisis');
            }
        } catch (err) {
            setError('Error de conexión: ' + err.message);
        } finally {
            setAnalyzing(false);
        }
    };

    const deleteInteraction = async (id) => {
        if (window.confirm('¿Estás seguro de que quieres eliminar esta interacción?')) {
            try {
                await fetch(`/api/mcp/history/${id}`, { method: 'DELETE' });
                loadInteractions();
                loadStats();
            } catch (error) {
                console.error('Error eliminando interacción:', error);
            }
        }
    };

    const viewInteractionDetails = async (id) => {
        try {
            const response = await fetch(`/api/mcp/history/${id}`);
            const data = await response.json();
            setSelectedInteraction(data);
            setShowDetails(true);
        } catch (error) {
            console.error('Error cargando detalles:', error);
        }
    };

    const changePage = (newPage) => {
        if (newPage >= 1 && newPage <= pagination.totalPages) {
            handleFilterChange('page', newPage);
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'success': return <CheckCircle className="w-4 h-4 text-green-500" />;
            case 'error': return <XCircle className="w-4 h-4 text-red-500" />;
            case 'pending': return <Clock className="w-4 h-4 text-yellow-500" />;
            case 'timeout': return <AlertCircle className="w-4 h-4 text-orange-500" />;
            default: return <AlertCircle className="w-4 h-4 text-gray-500" />;
        }
    };

    const getTypeIcon = (type) => {
        switch (type) {
            case 'voice': return <Mic className="w-4 h-4 text-blue-500" />;
            case 'text': return <MessageSquare className="w-4 h-4 text-green-500" />;
            case 'image': return <Image className="w-4 h-4 text-purple-500" />;
            case 'file': return <FileText className="w-4 h-4 text-orange-500" />;
            default: return <FileText className="w-4 h-4 text-gray-500" />;
        }
    };

    const formatDate = (timestamp) => {
        return new Date(timestamp).toLocaleString('es-ES', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatDuration = (ms) => {
        if (!ms) return 'N/A';
        if (ms < 1000) return `${ms}ms`;
        return `${(ms / 1000).toFixed(2)}s`;
    };

    const getTypeStats = () => {
        if (!stats.byType) return {};
        return stats.byType;
    };

    if (loading) {
        return (
            <div className="p-6">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-center text-gray-600">Cargando historial de mensajes...</p>
            </div>
        );
    }

    const typeStats = getTypeStats();

    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">
                📱 Historial de Mensajes
            </h1>

            {/* Selector de tipo de mensaje */}
            <div className="mb-6">
                <div className="flex space-x-2">
                    <button
                        onClick={() => setSelectedType('all')}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                            selectedType === 'all'
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        <BarChart3 className="w-4 h-4 inline mr-2" />
                        Todos ({stats.total || 0})
                    </button>
                    <button
                        onClick={() => setSelectedType('voice')}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                            selectedType === 'voice'
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        <Mic className="w-4 h-4 inline mr-2" />
                        Audio ({typeStats.voice || 0})
                    </button>
                    <button
                        onClick={() => setSelectedType('text')}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                            selectedType === 'text'
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        <MessageSquare className="w-4 h-4 inline mr-2" />
                        Texto ({typeStats.text || 0})
                    </button>
                    <button
                        onClick={() => setSelectedType('image')}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                            selectedType === 'image'
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        <Image className="w-4 h-4 inline mr-2" />
                        Imágenes ({typeStats.image || 0})
                    </button>
                </div>
            </div>

            {/* Estadísticas del tipo seleccionado */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-white p-4 rounded-lg shadow">
                    <div className="flex items-center">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            {selectedType === 'all' && <BarChart3 className="w-6 h-6 text-blue-600" />}
                            {selectedType === 'voice' && <Mic className="w-6 h-6 text-blue-600" />}
                            {selectedType === 'text' && <MessageSquare className="w-6 h-6 text-green-600" />}
                            {selectedType === 'image' && <Image className="w-6 h-6 text-purple-600" />}
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-500">
                                {selectedType === 'all' ? 'Total Mensajes' :
                                 selectedType === 'voice' ? 'Mensajes de Audio' :
                                 selectedType === 'text' ? 'Mensajes de Texto' :
                                 'Mensajes de Imagen'}
                            </p>
                            <p className="text-2xl font-bold text-gray-900">
                                {selectedType === 'all' ? (stats.total || 0) :
                                 typeStats[selectedType] || 0}
                            </p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                    <div className="flex items-center">
                        <div className="p-2 bg-green-100 rounded-lg">
                            <CheckCircle className="w-6 h-6 text-green-600" />
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-500">Tasa de Éxito</p>
                            <p className="text-2xl font-bold text-gray-900">{stats.successRate || 0}%</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                    <div className="flex items-center">
                        <div className="p-2 bg-yellow-100 rounded-lg">
                            <Zap className="w-6 h-6 text-yellow-600" />
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-500">Tiempo Promedio</p>
                            <p className="text-2xl font-bold text-gray-900">
                                {formatDuration(stats.averageProcessingTime || 0)}
                            </p>
                        </div>
                    </div>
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
                                placeholder="Buscar en mensajes, usuarios, tags..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>
                    </div>

                    {/* Botones de acción */}
                    <div className="flex gap-2">
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                        >
                            <Filter className="w-4 h-4 mr-2" />
                            Filtros
                        </button>
                        <button
                            onClick={() => exportHistory('json')}
                            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                            <Download className="w-4 h-4 mr-2" />
                            Exportar JSON
                        </button>
                        <button
                            onClick={() => exportHistory('csv')}
                            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                        >
                            <Download className="w-4 h-4 mr-2" />
                            Exportar CSV
                        </button>
                        <button
                            onClick={() => setShowAnalyzer(true)}
                            className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                        >
                            <Brain className="w-4 h-4 mr-2" />
                            Analizador IA
                        </button>
                    </div>
                </div>

                {/* Filtros expandibles */}
                {showFilters && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <select
                                value={filters.mcpStatus}
                                onChange={(e) => handleFilterChange('mcpStatus', e.target.value)}
                                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">Todos los estados</option>
                                <option value="success">Exitoso</option>
                                <option value="error">Error</option>
                                <option value="pending">Pendiente</option>
                                <option value="timeout">Timeout</option>
                            </select>

                            <select
                                value={filters.aiProvider}
                                onChange={(e) => handleFilterChange('aiProvider', e.target.value)}
                                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">Todos los proveedores</option>
                                <option value="openai">OpenAI</option>
                                <option value="gemini">Gemini</option>
                                <option value="local">Local</option>
                            </select>

                            <input
                                type="text"
                                placeholder="Teléfono del usuario"
                                value={filters.userPhone}
                                onChange={(e) => handleFilterChange('userPhone', e.target.value)}
                                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            />

                            <input
                                type="date"
                                value={filters.startDate}
                                onChange={(e) => handleFilterChange('startDate', e.target.value)}
                                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div className="mt-4 flex gap-2">
                            <button
                                onClick={clearFilters}
                                className="px-4 py-2 text-gray-600 hover:text-gray-800"
                            >
                                Limpiar filtros
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Tabla de mensajes */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Estado
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Usuario
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Tipo
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Mensaje
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Tiempo
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Fecha
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Acciones
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {interactions.map((interaction) => (
                            <tr key={interaction.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        {getStatusIcon(interaction.mcpStatus)}
                                        <span className={`ml-2 inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                            interaction.mcpStatus === 'success' ? 'bg-green-100 text-green-800' :
                                            interaction.mcpStatus === 'error' ? 'bg-red-100 text-red-800' :
                                            interaction.mcpStatus === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                            'bg-gray-100 text-gray-800'
                                        }`}>
                                            {interaction.mcpStatus}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <User className="w-4 h-4 text-gray-400 mr-2" />
                                        <div>
                                            <div className="text-sm font-medium text-gray-900">
                                                {interaction.userName || 'Sin nombre'}
                                            </div>
                                            <div className="text-sm text-gray-500 flex items-center">
                                                <Phone className="w-3 h-3 mr-1" />
                                                {interaction.userPhone || 'Sin teléfono'}
                                            </div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        {getTypeIcon(interaction.interactionType)}
                                        <span className="ml-2 text-sm text-gray-900 capitalize">
                                            {interaction.interactionType}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="max-w-xs">
                                        <p className="text-sm text-gray-900 truncate">
                                            {interaction.inputContent || 'Sin contenido'}
                                        </p>
                                        {interaction.transcriptionResult && (
                                            <p className="text-xs text-gray-500 mt-1">
                                                <Mic className="w-3 h-3 inline mr-1" />
                                                {interaction.transcriptionResult}
                                            </p>
                                        )}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {formatDuration(interaction.processingTime)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {formatDate(interaction.timestamp)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <div className="flex space-x-2">
                                        <button
                                            onClick={() => viewInteractionDetails(interaction.id)}
                                            className="text-blue-600 hover:text-blue-900"
                                            title="Ver detalles"
                                        >
                                            <Eye className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => analyzeMessageWithAI(interaction)}
                                            className="text-purple-600 hover:text-purple-900"
                                            title="Analizar con IA"
                                        >
                                            <Brain className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => deleteInteraction(interaction.id)}
                                            className="text-red-600 hover:text-red-900"
                                            title="Eliminar"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Paginación */}
                {pagination.totalPages > 1 && (
                    <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                        <div className="flex-1 flex justify-between sm:hidden">
                            <button
                                onClick={() => changePage(pagination.page - 1)}
                                disabled={pagination.page <= 1}
                                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                            >
                                Anterior
                            </button>
                            <button
                                onClick={() => changePage(pagination.page + 1)}
                                disabled={pagination.page >= pagination.totalPages}
                                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                            >
                                Siguiente
                            </button>
                        </div>
                        <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                            <div>
                                <p className="text-sm text-gray-700">
                                    Mostrando{' '}
                                    <span className="font-medium">{(pagination.page - 1) * pagination.limit + 1}</span>
                                    {' '}a{' '}
                                    <span className="font-medium">
                                        {Math.min(pagination.page * pagination.limit, pagination.total)}
                                    </span>
                                    {' '}de{' '}
                                    <span className="font-medium">{pagination.total}</span>
                                    {' '}resultados
                                </p>
                            </div>
                            <div>
                                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                                    <button
                                        onClick={() => changePage(pagination.page - 1)}
                                        disabled={pagination.page <= 1}
                                        className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                                    >
                                        <ChevronLeft className="w-5 h-5" />
                                    </button>
                                    
                                    {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                                        const pageNum = i + 1;
                                        return (
                                            <button
                                                key={pageNum}
                                                onClick={() => changePage(pageNum)}
                                                className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                                                    pageNum === pagination.page
                                                        ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                                                        : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                                                }`}
                                            >
                                                {pageNum}
                                            </button>
                                        );
                                    })}
                                    
                                    <button
                                        onClick={() => changePage(pagination.page + 1)}
                                        disabled={pagination.page >= pagination.totalPages}
                                        className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                                    >
                                        <ChevronRight className="w-5 h-5" />
                                    </button>
                                </nav>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal del analizador de IA */}
            {showAnalyzer && selectedMessage && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                    <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-2/3 shadow-lg rounded-md bg-white">
                        <div className="mt-3">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-medium text-gray-900 flex items-center">
                                    <Brain className="w-5 h-5 mr-2 text-purple-600" />
                                    Análisis de IA - Mensaje Seleccionado
                                </h3>
                                <button
                                    onClick={() => setShowAnalyzer(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <XCircle className="w-6 h-6" />
                                </button>
                            </div>
                            
                            {/* Información del mensaje */}
                            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                                <h4 className="font-medium text-gray-700 mb-2">Mensaje Original</h4>
                                <p className="text-gray-900">
                                    {selectedMessage.messageContent || selectedMessage.inputContent || 'Sin contenido'}
                                </p>
                                <div className="mt-2 text-sm text-gray-500">
                                    <span>Usuario: {selectedMessage.userName || selectedMessage.userPhone || 'N/A'}</span>
                                    <span className="mx-2">•</span>
                                    <span>Tipo: {selectedMessage.interactionType || 'N/A'}</span>
                                    <span className="mx-2">•</span>
                                    <span>Fecha: {formatDate(selectedMessage.timestamp)}</span>
                                </div>
                            </div>

                            {/* Estado de análisis */}
                            {analyzing && (
                                <div className="text-center py-8">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                                    <p className="text-lg text-gray-700">Analizando mensaje con IA...</p>
                                    <p className="text-sm text-gray-500 mt-2">
                                        Esto puede tomar unos segundos
                                    </p>
                                </div>
                            )}

                            {/* Resultados del análisis */}
                            {analysisResult && !analyzing && (
                                <div className="space-y-6">
                                    {/* Análisis de ChatGPT */}
                                    <div className="bg-blue-50 p-4 rounded-lg">
                                        <h4 className="font-medium text-gray-700 mb-3 flex items-center">
                                            <Sparkles className="w-4 h-4 mr-2 text-blue-600" />
                                            Análisis de ChatGPT
                                        </h4>
                                        
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <h5 className="text-sm font-medium text-gray-600 mb-2">Intención</h5>
                                                <p className="text-gray-900">{analysisResult.analysis.intent}</p>
                                            </div>
                                            <div>
                                                <h5 className="text-sm font-medium text-gray-600 mb-2">Sentimiento</h5>
                                                <p className="text-gray-900">{analysisResult.analysis.sentiment}</p>
                                            </div>
                                            <div>
                                                <h5 className="text-sm font-medium text-gray-600 mb-2">Urgencia</h5>
                                                <p className="text-gray-900">{analysisResult.analysis.urgency}</p>
                                            </div>
                                            <div>
                                                <h5 className="text-sm font-medium text-gray-600 mb-2">Confianza</h5>
                                                <p className="text-gray-900">{analysisResult.analysis.confidence}%</p>
                                            </div>
                                        </div>

                                        {/* Temas */}
                                        {analysisResult.analysis.topics && analysisResult.analysis.topics.length > 0 && (
                                            <div className="mt-4">
                                                <h5 className="text-sm font-medium text-gray-600 mb-2">Temas Identificados</h5>
                                                <div className="flex flex-wrap gap-2">
                                                    {analysisResult.analysis.topics.map((topic, index) => (
                                                        <span
                                                            key={index}
                                                            className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                                                        >
                                                            {topic}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Información del embedding */}
                                    {analysisResult.embedding && (
                                        <div className="bg-purple-50 p-4 rounded-lg">
                                            <h4 className="font-medium text-gray-700 mb-3 flex items-center">
                                                <Brain className="w-4 h-4 mr-2 text-purple-600" />
                                                Embedding Generado
                                            </h4>
                                            
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                                                <div>
                                                    <h5 className="text-sm font-medium text-gray-600 mb-1">Dimensiones</h5>
                                                    <p className="text-lg font-bold text-purple-900">{analysisResult.embedding.dimensions}</p>
                                                </div>
                                                <div>
                                                    <h5 className="text-sm font-medium text-gray-600 mb-1">Modelo</h5>
                                                    <p className="text-sm text-gray-900">{analysisResult.embedding.model}</p>
                                                </div>
                                                <div>
                                                    <h5 className="text-sm font-medium text-gray-600 mb-1">Tokens</h5>
                                                    <p className="text-sm text-gray-900">{analysisResult.embedding.usage?.total_tokens || 'N/A'}</p>
                                                </div>
                                                <div>
                                                    <h5 className="text-sm font-medium text-gray-600 mb-1">Hash</h5>
                                                    <p className="text-xs text-gray-900 font-mono">{analysisResult.embedding.content_hash}</p>
                                                </div>
                                            </div>

                                            {/* Gráfico simple del embedding */}
                                            <div className="mb-4">
                                                <h5 className="text-sm font-medium text-gray-600 mb-2">Primeras 20 Dimensiones</h5>
                                                <div className="h-32 bg-white rounded-lg p-3 overflow-hidden">
                                                    <div className="flex items-end justify-between h-full space-x-1">
                                                        {analysisResult.embedding.vector?.slice(0, 20).map((value, index) => (
                                                            <div
                                                                key={index}
                                                                className="bg-gradient-to-t from-purple-500 to-blue-500 rounded-t"
                                                                style={{
                                                                    height: `${Math.abs(value * 100)}%`,
                                                                    width: '6px',
                                                                    minHeight: '2px'
                                                                }}
                                                                title={`Dimensión ${index + 1}: ${value.toFixed(4)}`}
                                                            />
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Acciones */}
                                            <div className="flex space-x-2">
                                                <button
                                                    onClick={() => {
                                                        navigator.clipboard.writeText(JSON.stringify(analysisResult.embedding, null, 2));
                                                        alert('Embedding copiado al portapapeles');
                                                    }}
                                                    className="flex items-center px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                                                >
                                                    <Copy className="w-4 h-4 mr-2" />
                                                    Copiar Embedding
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        const dataStr = JSON.stringify(analysisResult.embedding, null, 2);
                                                        const dataBlob = new Blob([dataStr], { type: 'application/json' });
                                                        const url = URL.createObjectURL(dataBlob);
                                                        const link = document.createElement('a');
                                                        link.href = url;
                                                        link.download = `embedding-${selectedMessage.id}.json`;
                                                        link.click();
                                                        URL.revokeObjectURL(url);
                                                    }}
                                                    className="flex items-center px-3 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors"
                                                >
                                                    <Download className="w-4 h-4 mr-2" />
                                                    Descargar
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="mt-6 flex justify-end">
                                <button
                                    onClick={() => setShowAnalyzer(false)}
                                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                                >
                                    Cerrar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de detalles */}
            {showDetails && selectedInteraction && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                    <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
                        <div className="mt-3">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-medium text-gray-900">
                                    Detalles del Mensaje
                                </h3>
                                <button
                                    onClick={() => setShowDetails(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <XCircle className="w-6 h-6" />
                                </button>
                            </div>
                            
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">ID</label>
                                        <p className="mt-1 text-sm text-gray-900">{selectedInteraction.id}</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Estado</label>
                                        <p className="mt-1 text-sm text-gray-900">{selectedInteraction.mcpStatus}</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Usuario</label>
                                        <p className="mt-1 text-sm text-gray-900">{selectedInteraction.userName || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Teléfono</label>
                                        <p className="mt-1 text-sm text-gray-900">{selectedInteraction.userPhone || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Tipo</label>
                                        <p className="mt-1 text-sm text-gray-900 capitalize">{selectedInteraction.interactionType}</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Proveedor AI</label>
                                        <p className="mt-1 text-sm text-gray-900">{selectedInteraction.aiProvider || 'N/A'}</p>
                                    </div>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Mensaje de Entrada</label>
                                    <p className="mt-1 text-sm text-gray-900 bg-gray-50 p-3 rounded">
                                        {selectedInteraction.inputContent || 'N/A'}
                                    </p>
                                </div>
                                
                                {selectedInteraction.transcriptionResult && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Transcripción</label>
                                        <p className="mt-1 text-sm text-gray-900 bg-gray-50 p-3 rounded">
                                            {selectedInteraction.transcriptionResult}
                                        </p>
                                    </div>
                                )}
                                
                                {selectedInteraction.context && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Análisis de Contexto</label>
                                        <div className="mt-1 bg-gray-50 p-3 rounded">
                                            <div className="grid grid-cols-2 gap-3 text-sm">
                                                <div>
                                                    <span className="font-medium text-gray-600">Intención:</span>
                                                    <span className="ml-2 text-gray-900">{selectedInteraction.context.intent || 'N/A'}</span>
                                                </div>
                                                <div>
                                                    <span className="font-medium text-gray-600">Emoción:</span>
                                                    <span className="ml-2 text-gray-900">{selectedInteraction.context.emotion || 'N/A'}</span>
                                                </div>
                                                <div>
                                                    <span className="font-medium text-gray-600">Urgencia:</span>
                                                    <span className="ml-2 text-gray-900">{selectedInteraction.context.urgency || 'N/A'}</span>
                                                </div>
                                                <div>
                                                    <span className="font-medium text-gray-600">Sentimiento:</span>
                                                    <span className="ml-2 text-gray-900">{selectedInteraction.context.sentiment || 'N/A'}</span>
                                                </div>
                                                <div>
                                                    <span className="font-medium text-gray-600">Confianza:</span>
                                                    <span className="ml-2 text-gray-900">{(selectedInteraction.context.confidence * 100).toFixed(1)}%</span>
                                                </div>
                                                <div>
                                                    <span className="font-medium text-gray-600">Idioma:</span>
                                                    <span className="ml-2 text-gray-900">{selectedInteraction.context.language || 'N/A'}</span>
                                                </div>
                                            </div>
                                            
                                            {selectedInteraction.context.topics && selectedInteraction.context.topics.length > 0 && (
                                                <div className="mt-3">
                                                    <span className="font-medium text-gray-600">Temas:</span>
                                                    <div className="mt-1 flex flex-wrap gap-2">
                                                        {selectedInteraction.context.topics.map((topic, index) => (
                                                            <span key={index} className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800">
                                                                {topic}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                            
                                            {selectedInteraction.context.entities && selectedInteraction.context.entities.length > 0 && (
                                                <div className="mt-3">
                                                    <span className="font-medium text-gray-600">Entidades:</span>
                                                    <div className="mt-1 flex flex-wrap gap-2">
                                                        {selectedInteraction.context.entities.map((entity, index) => (
                                                            <span key={index} className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-800">
                                                                {entity}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                            
                                            {selectedInteraction.context.action_required && (
                                                <div className="mt-3">
                                                    <span className="font-medium text-gray-600">Acción Requerida:</span>
                                                    <p className="mt-1 text-sm text-gray-900">{selectedInteraction.context.action_required}</p>
                                                </div>
                                            )}
                                            
                                            {selectedInteraction.context.context && (
                                                <div className="mt-3">
                                                    <span className="font-medium text-gray-600">Contexto Adicional:</span>
                                                    <p className="mt-1 text-sm text-gray-900">{selectedInteraction.context.context}</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Respuesta del Sistema</label>
                                    <p className="mt-1 text-sm text-gray-900 bg-gray-50 p-3 rounded">
                                        {selectedInteraction.outputContent || 'N/A'}
                                    </p>
                                </div>
                                
                                {selectedInteraction.tags && selectedInteraction.tags.length > 0 && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Tags</label>
                                        <div className="mt-1 flex flex-wrap gap-2">
                                            {selectedInteraction.tags.map((tag, index) => (
                                                <span key={index} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                    <Tag className="w-3 h-3 mr-1" />
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Tiempo de Procesamiento</label>
                                        <p className="mt-1 text-sm text-gray-900">{formatDuration(selectedInteraction.processingTime)}</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Fecha</label>
                                        <p className="mt-1 text-sm text-gray-900">{formatDate(selectedInteraction.timestamp)}</p>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="mt-6 flex justify-end">
                                <button
                                    onClick={() => setShowDetails(false)}
                                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                                >
                                    Cerrar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MessageHistory;

import React, { useState, useEffect } from 'react';
import { 
    BarChart3, 
    TrendingUp, 
    Database, 
    Cpu, 
    Clock, 
    FileText,
    Mic,
    Image,
    Brain,
    Zap,
    ShoppingCart,
    Package,
    Truck,
    CreditCard,
    RefreshCw
} from 'lucide-react';

const EmbeddingStats = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/analyze/status');
            const data = await response.json();
            
            if (data.success) {
                setStats(data);
            } else {
                setError(data.error || 'Error cargando estadísticas');
            }
        } catch (err) {
            setError('Error de conexión: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="bg-white rounded-lg shadow-lg p-6 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Cargando estadísticas...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-700">Error: {error}</p>
            </div>
        );
    }

    if (!stats) return null;

    const serviceStatus = (status) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            status ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
            {status ? '✅ Activo' : '❌ Inactivo'}
        </span>
    );

    return (
        <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <BarChart3 className="w-5 h-5 mr-2 text-blue-600" />
                Estado del Servicio de Análisis
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="flex items-center">
                        <Database className="w-8 h-8 text-blue-500" />
                        <div className="ml-3">
                            <p className="text-sm font-medium text-blue-500">Estado General</p>
                            <p className="text-lg font-bold text-blue-900 capitalize">{stats.status}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-green-50 p-4 rounded-lg">
                    <div className="flex items-center">
                        <Cpu className="w-8 h-8 text-green-500" />
                        <div className="ml-3">
                            <p className="text-sm font-medium text-green-500">Servicios Activos</p>
                            <p className="text-lg font-bold text-green-900">
                                {Object.values(stats.services).filter(Boolean).length}/{Object.keys(stats.services).length}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-purple-50 p-4 rounded-lg">
                    <div className="flex items-center">
                        <FileText className="w-8 h-8 text-purple-500" />
                        <div className="ml-3">
                            <p className="text-sm font-medium text-purple-500">Tipos Soportados</p>
                            <p className="text-lg font-bold text-purple-900">{stats.supportedTypes.length}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-orange-50 p-4 rounded-lg">
                    <div className="flex items-center">
                        <Clock className="w-8 h-8 text-orange-500" />
                        <div className="ml-3">
                            <p className="text-sm font-medium text-orange-500">Tamaño Máximo</p>
                            <p className="text-lg font-bold text-orange-900">{stats.maxFileSize}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Estado de servicios */}
            <div className="mb-6">
                <h4 className="text-md font-medium text-gray-700 mb-3">Estado de Servicios</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center">
                            <Zap className="w-5 h-5 text-blue-500 mr-2" />
                            <span className="text-sm font-medium text-gray-700">OpenAI API</span>
                        </div>
                        {serviceStatus(stats.services.openai)}
                    </div>

                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center">
                            <Mic className="w-5 h-5 text-green-500 mr-2" />
                            <span className="text-sm font-medium text-gray-700">Whisper</span>
                        </div>
                        {serviceStatus(stats.services.whisper)}
                    </div>

                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center">
                            <Image className="w-5 h-5 text-purple-500 mr-2" />
                            <span className="text-sm font-medium text-gray-700">GPT-4 Vision</span>
                        </div>
                        {serviceStatus(stats.services.vision)}
                    </div>

                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center">
                            <Brain className="w-5 h-5 text-orange-500 mr-2" />
                            <span className="text-sm font-medium text-gray-700">Embeddings</span>
                        </div>
                        {serviceStatus(stats.services.embeddings)}
                    </div>
                </div>
            </div>

            {/* Tipos de archivo soportados */}
            <div>
                <h4 className="text-md font-medium text-gray-700 mb-3">Tipos de Archivo Soportados</h4>
                <div className="flex flex-wrap gap-2">
                    {stats.supportedTypes.map((type, index) => (
                        <span
                            key={index}
                            className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
                        >
                            {type === 'audio' && <Mic className="w-3 h-3 mr-1" />}
                            {type === 'image' && <Image className="w-3 h-3 mr-1" />}
                            {type === 'text' && <FileText className="w-3 h-3 mr-1" />}
                            {type === 'pdf' && <FileText className="w-3 h-3 mr-1" />}
                            {type}
                        </span>
                    ))}
                </div>
            </div>

            {/* Sistema de Enrutamiento Inteligente */}
            <div className="mt-6">
                <h4 className="text-md font-medium text-gray-700 mb-3 flex items-center">
                    <RefreshCw className="w-4 h-4 mr-2 text-green-600" />
                    Sistema de Enrutamiento Inteligente
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Enrutamiento MCP */}
                    <div className="bg-green-50 p-4 rounded-lg">
                        <h5 className="font-medium text-green-700 mb-2 flex items-center">
                            <ShoppingCart className="w-4 h-4 mr-2" />
                            Negocio Específico (MCP)
                        </h5>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-green-600">Compras:</span>
                                <span className="font-medium">✓ Activo</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-green-600">Consultas de Precio:</span>
                                <span className="font-medium">✓ Activo</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-green-600">Verificación de Stock:</span>
                                <span className="font-medium">✓ Activo</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-green-600">Estado de Pedidos:</span>
                                <span className="font-medium">✓ Activo</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-green-600">Información de Entrega:</span>
                                <span className="font-medium">✓ Activo</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-green-600">Devoluciones:</span>
                                <span className="font-medium">✓ Activo</span>
                            </div>
                        </div>
                    </div>

                    {/* Enrutamiento ChatGPT */}
                    <div className="bg-blue-50 p-4 rounded-lg">
                        <h5 className="font-medium text-blue-700 mb-2 flex items-center">
                            <Brain className="w-4 h-4 mr-2" />
                            Conversacional (ChatGPT)
                        </h5>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-blue-600">Saludos:</span>
                                <span className="font-medium">✓ Activo</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-blue-600">Información General:</span>
                                <span className="font-medium">✓ Activo</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-blue-600">Soporte Técnico:</span>
                                <span className="font-medium">✓ Activo</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-blue-600">Consultas Generales:</span>
                                <span className="font-medium">✓ Activo</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-blue-600">Felicitaciones:</span>
                                <span className="font-medium">✓ Activo</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-blue-600">Quejas:</span>
                                <span className="font-medium">✓ Activo</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Información del Sistema */}
                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600">
                        <strong>Lógica de Enrutamiento:</strong> El sistema analiza automáticamente cada mensaje y determina si debe ser procesado por el servidor MCP (negocio específico) o por ChatGPT (conversacional). Los mensajes que contienen palabras clave como "comprar", "precio", "stock", "pedido", etc., se enrutan al sistema MCP para crear pedidos o consultar información del negocio.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default EmbeddingStats;

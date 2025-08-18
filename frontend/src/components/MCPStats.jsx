import React, { useState, useEffect } from 'react';
import { 
    BarChart3, 
    TrendingUp, 
    Users, 
    Clock, 
    Activity,
    PieChart,
    Target,
    Zap,
    AlertTriangle,
    CheckCircle,
    XCircle,
    Mic,
    MessageSquare,
    Image,
    File,
    Search,
    ShoppingCart,
    HelpCircle,
    MessageCircle
} from 'lucide-react';

const MCPStats = () => {
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);
    const [timeRange, setTimeRange] = useState('7d'); // 7d, 30d, 90d, 1y

    useEffect(() => {
        loadStats();
    }, [timeRange]);

    const loadStats = async () => {
        try {
            setLoading(true);
            const response = await fetch(`/api/mcp/stats?range=${timeRange}`);
            const data = await response.json();
            setStats(data);
        } catch (error) {
            console.error('Error cargando estadísticas:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatNumber = (num) => {
        if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
        if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
        return num.toString();
    };

    const formatPercentage = (value, total) => {
        if (!total || total === 0) return '0%';
        return `${((value / total) * 100).toFixed(1)}%`;
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'success': return 'text-green-600';
            case 'error': return 'text-red-600';
            case 'pending': return 'text-yellow-600';
            default: return 'text-gray-600';
        }
    };

    const getStatusBgColor = (status) => {
        switch (status) {
            case 'success': return 'bg-green-100';
            case 'error': return 'bg-red-100';
            case 'pending': return 'bg-yellow-100';
            default: return 'bg-gray-100';
        }
    };

    if (loading) {
        return (
            <div className="p-6">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-center text-gray-600">Cargando estadísticas...</p>
            </div>
        );
    }

    return (
        <div className="p-6">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-3xl font-bold text-gray-900">
                    📊 Estadísticas del Sistema MCP
                </h1>
                
                <select
                    value={timeRange}
                    onChange={(e) => setTimeRange(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                    <option value="7d">Últimos 7 días</option>
                    <option value="30d">Últimos 30 días</option>
                    <option value="90d">Últimos 90 días</option>
                    <option value="1y">Último año</option>
                </select>
            </div>

            {/* Métricas principales */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-blue-500">
                    <div className="flex items-center">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <BarChart3 className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-600">Total Interacciones</p>
                            <p className="text-3xl font-bold text-gray-900">{formatNumber(stats.total || 0)}</p>
                        </div>
                    </div>
                    <div className="mt-4">
                        <div className="flex items-center text-sm text-gray-600">
                            <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                            <span>+12% desde el mes pasado</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-green-500">
                    <div className="flex items-center">
                        <div className="p-2 bg-green-100 rounded-lg">
                            <CheckCircle className="w-6 h-6 text-green-600" />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-600">Tasa de Éxito</p>
                            <p className="text-3xl font-bold text-gray-900">{stats.successRate || 0}%</p>
                        </div>
                    </div>
                    <div className="mt-4">
                        <div className="flex items-center text-sm text-gray-600">
                            <Target className="w-4 h-4 text-green-500 mr-1" />
                            <span>Meta: 95%</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-yellow-500">
                    <div className="flex items-center">
                        <div className="p-2 bg-yellow-100 rounded-lg">
                            <Zap className="w-6 h-6 text-yellow-600" />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-600">Tiempo Promedio</p>
                            <p className="text-3xl font-bold text-gray-900">
                                {stats.averageProcessingTime ? 
                                    `${(stats.averageProcessingTime / 1000).toFixed(1)}s` : 'N/A'
                                }
                            </p>
                        </div>
                    </div>
                    <div className="mt-4">
                        <div className="flex items-center text-sm text-gray-600">
                            <Clock className="w-4 h-4 text-yellow-500 mr-1" />
                            <span>Objetivo: &lt;2s</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-purple-500">
                    <div className="flex items-center">
                        <div className="p-2 bg-purple-100 rounded-lg">
                            <Users className="w-6 h-6 text-purple-600" />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-600">Usuarios Únicos</p>
                            <p className="text-3xl font-bold text-gray-900">
                                {formatNumber(stats.uniqueUsers || 0)}
                            </p>
                        </div>
                    </div>
                    <div className="mt-4">
                        <div className="flex items-center text-sm text-gray-600">
                            <Activity className="w-4 h-4 text-purple-500 mr-1" />
                            <span>+8% esta semana</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Gráficos y análisis */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                {/* Distribución por tipo de interacción */}
                <div className="bg-white p-6 rounded-xl shadow-lg">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                        <PieChart className="w-5 h-5 mr-2 text-blue-500" />
                        Distribución por Tipo
                    </h3>
                    <div className="space-y-4">
                        {stats.byType && Object.entries(stats.byType).map(([type, count]) => (
                            <div key={type} className="flex items-center justify-between">
                                <div className="flex items-center">
                                    {type === 'voice' && <Mic className="w-4 h-4 text-blue-500 mr-2" />}
                                    {type === 'text' && <MessageSquare className="w-4 h-4 text-green-500 mr-2" />}
                                    {type === 'image' && <Image className="w-4 h-4 text-purple-500 mr-2" />}
                                    {type === 'file' && <File className="w-4 h-4 text-orange-500 mr-2" />}
                                    <span className="text-sm font-medium text-gray-700 capitalize">{type}</span>
                                </div>
                                <div className="flex items-center">
                                    <span className="text-sm text-gray-900 mr-2">{count}</span>
                                    <span className="text-sm text-gray-500">
                                        ({formatPercentage(count, stats.total)})
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Distribución por proveedor AI */}
                <div className="bg-white p-6 rounded-xl shadow-lg">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                        <Zap className="w-5 h-5 mr-2 text-yellow-500" />
                        Proveedores AI
                    </h3>
                    <div className="space-y-4">
                        {stats.byProvider && Object.entries(stats.byProvider).map(([provider, count]) => (
                            <div key={provider} className="flex items-center justify-between">
                                <div className="flex items-center">
                                    <div className={`w-3 h-3 rounded-full mr-3 ${
                                        provider === 'openai' ? 'bg-blue-500' :
                                        provider === 'gemini' ? 'bg-purple-500' :
                                        'bg-green-500'
                                    }`}></div>
                                    <span className="text-sm font-medium text-gray-700 capitalize">{provider}</span>
                                </div>
                                <div className="flex items-center">
                                    <span className="text-sm text-gray-900 mr-2">{count}</span>
                                    <span className="text-sm text-gray-500">
                                        ({formatPercentage(count, stats.total)})
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Análisis de acciones del shop */}
            <div className="bg-white p-6 rounded-xl shadow-lg mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <ShoppingCart className="w-5 h-5 mr-2 text-green-500" />
                    Análisis de Acciones del Shop
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {stats.byAction && Object.entries(stats.byAction).map(([action, count]) => (
                        <div key={action} className="bg-gray-50 p-4 rounded-lg">
                            <div className="flex items-center mb-2">
                                {action === 'search' && <Search className="w-5 h-5 text-blue-500 mr-2" />}
                                {action === 'purchase' && <ShoppingCart className="w-5 h-5 text-green-500 mr-2" />}
                                {action === 'inquiry' && <HelpCircle className="w-5 h-5 text-yellow-500 mr-2" />}
                                {action === 'support' && <MessageCircle className="w-5 h-5 text-purple-500 mr-2" />}
                                <span className="text-sm font-medium text-gray-700 capitalize">{action}</span>
                            </div>
                            <p className="text-2xl font-bold text-gray-900">{count}</p>
                            <p className="text-sm text-gray-500">
                                {formatPercentage(count, stats.total)} del total
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Métricas de rendimiento */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Tiempo de respuesta */}
                <div className="bg-white p-6 rounded-xl shadow-lg">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                        <Clock className="w-5 h-5 mr-2 text-blue-500" />
                        Tiempo de Respuesta
                    </h3>
                    <div className="space-y-3">
                        <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Rápido (&lt;1s)</span>
                            <span className="text-sm font-medium text-green-600">
                                {stats.fastResponse || 0}%
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Normal (1-3s)</span>
                            <span className="text-sm font-medium text-yellow-600">
                                {stats.normalResponse || 0}%
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Lento (&gt;3s)</span>
                            <span className="text-sm font-medium text-red-600">
                                {stats.slowResponse || 0}%
                            </span>
                        </div>
                    </div>
                </div>

                {/* Estados de las interacciones */}
                <div className="bg-white p-6 rounded-xl shadow-lg">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                        <Activity className="w-5 h-5 mr-2 text-purple-500" />
                        Estados
                    </h3>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                                <span className="text-sm text-gray-600">Exitosas</span>
                            </div>
                            <span className="text-sm font-medium text-green-600">
                                {stats.successful || 0}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <XCircle className="w-4 h-4 text-red-500 mr-2" />
                                <span className="text-sm text-gray-600">Errores</span>
                            </div>
                            <span className="text-sm font-medium text-red-600">
                                {stats.errors || 0}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <Clock className="w-4 h-4 text-yellow-500 mr-2" />
                                <span className="text-sm text-gray-600">Pendientes</span>
                            </div>
                            <span className="text-sm font-medium text-yellow-600">
                                {stats.pending || 0}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Alertas y notificaciones */}
                <div className="bg-white p-6 rounded-xl shadow-lg">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                        <AlertTriangle className="w-5 h-5 mr-2 text-orange-500" />
                        Alertas
                    </h3>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Errores críticos</span>
                            <span className="text-sm font-medium text-red-600">
                                {stats.criticalErrors || 0}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Timeouts</span>
                            <span className="text-sm font-medium text-orange-600">
                                {stats.timeouts || 0}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Fallos de AI</span>
                            <span className="text-sm font-medium text-red-600">
                                {stats.aiFailures || 0}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Resumen ejecutivo */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-xl shadow-lg mt-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    📋 Resumen Ejecutivo
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
                    <div>
                        <p><strong>Total de interacciones:</strong> {formatNumber(stats.total || 0)}</p>
                        <p><strong>Tasa de éxito:</strong> {stats.successRate || 0}%</p>
                        <p><strong>Tiempo promedio de respuesta:</strong> {
                            stats.averageProcessingTime ? 
                            `${(stats.averageProcessingTime / 1000).toFixed(1)} segundos` : 'N/A'
                        }</p>
                    </div>
                    <div>
                        <p><strong>Proveedor AI más usado:</strong> {
                            stats.byProvider ? 
                            Object.entries(stats.byProvider).sort(([,a], [,b]) => b - a)[0]?.[0] || 'N/A' : 'N/A'
                        }</p>
                        <p><strong>Tipo de interacción más común:</strong> {
                            stats.byType ? 
                            Object.entries(stats.byType).sort(([,a], [,b]) => b - a)[0]?.[0] || 'N/A' : 'N/A'
                        }</p>
                        <p><strong>Acción más solicitada:</strong> {
                            stats.byAction ? 
                            Object.entries(stats.byAction).sort(([,a], [,b]) => b - a)[0]?.[0] || 'N/A' : 'N/A'
                        }</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MCPStats;

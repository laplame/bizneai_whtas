import React, { useState, useEffect } from 'react';
import { Phone, MessageCircle, Clock, User, Eye, MessageSquare } from 'lucide-react';

const ActiveChats = () => {
    const [chats, setChats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedChat, setSelectedChat] = useState(null);
    const [chatDetails, setChatDetails] = useState(null);
    const [showDetails, setShowDetails] = useState(false);

    // Función para formatear el número de teléfono
    const formatPhoneNumber = (phone) => {
        if (!phone) return 'N/A';
        // Remover el sufijo @c.us si existe
        const cleanPhone = phone.replace('@c.us', '');
        // Formatear como +XX XXX XXX XXXX
        if (cleanPhone.startsWith('52')) {
            return `+${cleanPhone.slice(0, 2)} ${cleanPhone.slice(2, 5)} ${cleanPhone.slice(5, 8)} ${cleanPhone.slice(8, 12)}`;
        }
        return cleanPhone;
    };

    // Función para formatear la fecha
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        const now = new Date();
        const diffInHours = (now - date) / (1000 * 60 * 60);
        
        if (diffInHours < 24) {
            return date.toLocaleTimeString('es-MX', { 
                hour: '2-digit', 
                minute: '2-digit' 
            });
        } else if (diffInHours < 48) {
            return 'Ayer';
        } else {
            return date.toLocaleDateString('es-MX', { 
                day: '2-digit', 
                month: '2-digit' 
            });
        }
    };

    // Función para obtener el tipo de interacción
    const getInteractionTypeIcon = (type) => {
        switch (type) {
            case 'voice':
                return '🎤';
            case 'text':
                return '💬';
            case 'image':
                return '🖼️';
            case 'file':
                return '📎';
            default:
                return '💬';
        }
    };

    // Cargar chats activos
    const loadActiveChats = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/chats/active');
            const data = await response.json();
            
            if (data.success) {
                setChats(data.data.chats);
            } else {
                setError('Error al cargar los chats');
            }
        } catch (err) {
            setError('Error de conexión');
            console.error('Error cargando chats:', err);
        } finally {
            setLoading(false);
        }
    };

    // Cargar detalles de un chat específico
    const loadChatDetails = async (phone) => {
        try {
            // Usar la ruta mejorada que incluye información del cliente
            const response = await fetch(`/api/chats/${encodeURIComponent(phone)}/enhanced`);
            const data = await response.json();
            
            if (data.success) {
                setChatDetails(data.data);
                setShowDetails(true);
            } else {
                setError('Error al cargar los detalles del chat');
            }
        } catch (err) {
            setError('Error de conexión');
            console.error('Error cargando detalles:', err);
        }
    };

    // Cerrar detalles del chat
    const closeChatDetails = () => {
        setShowDetails(false);
        setChatDetails(null);
        setSelectedChat(null);
    };

    useEffect(() => {
        loadActiveChats();
        
        // Recargar cada 30 segundos
        const interval = setInterval(loadActiveChats, 30000);
        return () => clearInterval(interval);
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-2 text-gray-600">Cargando chats...</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-600">{error}</p>
                <button 
                    onClick={loadActiveChats}
                    className="mt-2 text-sm text-red-500 hover:text-red-700 underline"
                >
                    Reintentar
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-800 flex items-center">
                    <MessageSquare className="w-5 h-5 mr-2 text-blue-600" />
                    Chats Activos ({chats.length})
                </h2>
                <button 
                    onClick={loadActiveChats}
                    className="text-sm text-blue-600 hover:text-blue-800 underline"
                >
                    Actualizar
                </button>
            </div>

            {/* Lista de Chats */}
            <div className="space-y-3">
                {chats.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        <MessageCircle className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                        <p>No hay chats activos</p>
                    </div>
                ) : (
                    chats.map((chat, index) => (
                        <div 
                            key={chat.phone || index}
                            className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                            onClick={() => {
                                setSelectedChat(chat);
                                loadChatDetails(chat.phone);
                            }}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                    <div className="flex-shrink-0">
                                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                            <User className="w-5 h-5 text-blue-600" />
                                        </div>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center space-x-2">
                                            <span className="text-sm font-medium text-gray-900">
                                                {chat.userName || 'Usuario'}
                                            </span>
                                            {chat.isBot && (
                                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                                                    Bot
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                                            <Phone className="w-4 h-4" />
                                            <span className="font-mono">
                                                {formatPhoneNumber(chat.phone)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="flex items-center space-x-4 text-right">
                                    <div className="text-right">
                                        <div className="flex items-center space-x-1 text-sm text-gray-500">
                                            <Clock className="w-4 h-4" />
                                            <span>{formatDate(chat.lastMessage)}</span>
                                        </div>
                                        <div className="text-xs text-gray-400">
                                            {chat.totalMessages} mensajes
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <span className="text-lg">
                                            {getInteractionTypeIcon(chat.lastInteractionType)}
                                        </span>
                                        <Eye className="w-4 h-4 text-gray-400" />
                                    </div>
                                </div>
                            </div>
                            
                            {/* Último mensaje */}
                            {chat.lastMessageContent && (
                                <div className="mt-3 pt-3 border-t border-gray-100">
                                    <p className="text-sm text-gray-600 truncate">
                                        {chat.lastMessageContent}
                                    </p>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>

            {/* Modal de Detalles del Chat */}
            {showDetails && chatDetails && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden">
                        {/* Header del Modal */}
                        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                        <User className="w-5 h-5 text-blue-600" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900">
                                            {chatDetails.phone}
                                        </h3>
                                        <p className="text-sm text-gray-500">
                                            {chatDetails.stats.totalMessages} mensajes
                                        </p>
                                        {chatDetails.customerInfo && (
                                            <div className="mt-1">
                                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                                                    Cliente Registrado
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <button 
                                    onClick={closeChatDetails}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        </div>

                        {/* Contenido del Modal */}
                        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                            {/* Información del Cliente (si está disponible) */}
                            {chatDetails.customerInfo && (
                                <div className="mb-6 bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-4">
                                    <h4 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                                        <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                                        Información del Cliente - Shot Cafe Especiales
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div>
                                            <p className="text-sm font-medium text-gray-600">Nombre</p>
                                            <p className="text-lg font-semibold text-gray-900">{chatDetails.customerInfo.name}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-600">Total Gastado</p>
                                            <p className="text-lg font-semibold text-green-600">${chatDetails.customerInfo.totalSpent.toFixed(2)}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-600">Visitas</p>
                                            <p className="text-lg font-semibold text-blue-600">{chatDetails.customerInfo.totalTransactions}</p>
                                        </div>
                                    </div>
                                    
                                    {chatDetails.customerInfo.favoriteProducts && chatDetails.customerInfo.favoriteProducts.length > 0 && (
                                        <div className="mt-4">
                                            <p className="text-sm font-medium text-gray-600 mb-2">Productos Favoritos</p>
                                            <div className="flex flex-wrap gap-2">
                                                {chatDetails.customerInfo.favoriteProducts.map((product, index) => (
                                                    <span key={index} className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-white text-gray-700 border border-green-200">
                                                        {product.name} ({product.count})
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    
                                    <div className="mt-4 text-xs text-gray-500">
                                        Última visita: {new Date(chatDetails.customerInfo.lastVisit).toLocaleDateString('es-MX')}
                                    </div>
                                </div>
                            )}

                            {/* Estadísticas */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                                <div className="bg-blue-50 p-4 rounded-lg">
                                    <div className="text-2xl font-bold text-blue-600">
                                        {chatDetails.stats.totalMessages || 0}
                                    </div>
                                    <div className="text-sm text-blue-600">Total Mensajes</div>
                                </div>
                                <div className="bg-green-50 p-4 rounded-lg">
                                    <div className="text-2xl font-bold text-green-600">
                                        {chatDetails.stats.totalVoiceMessages || 0}
                                    </div>
                                    <div className="text-sm text-green-600">Mensajes de Voz</div>
                                </div>
                                <div className="bg-purple-50 p-4 rounded-lg">
                                    <div className="text-2xl font-bold text-purple-600">
                                        {chatDetails.stats.successfulTranscriptions || 0}
                                    </div>
                                    <div className="text-sm text-purple-600">Transcripciones</div>
                                </div>
                                <div className="bg-orange-50 p-4 rounded-lg">
                                    <div className="text-2xl font-bold text-orange-600">
                                        {Math.round(chatDetails.stats.averageProcessingTime || 0)}ms
                                    </div>
                                    <div className="text-sm text-orange-600">Tiempo Promedio</div>
                                </div>
                            </div>

                            {/* Historial de Mensajes */}
                            <div>
                                <h4 className="text-lg font-semibold text-gray-800 mb-4">
                                    Historial de Mensajes
                                </h4>
                                <div className="space-y-3">
                                    {chatDetails.history.map((message, index) => (
                                        <div key={message._id || index} className="border border-gray-200 rounded-lg p-4">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center space-x-2">
                                                    <span className="text-lg">
                                                        {getInteractionTypeIcon(message.interactionType)}
                                                    </span>
                                                    <span className="text-sm font-medium text-gray-700">
                                                        {message.interactionType}
                                                    </span>
                                                </div>
                                                <span className="text-xs text-gray-500">
                                                    {formatDate(message.timestamp)}
                                                </span>
                                            </div>
                                            
                                            <div className="space-y-2">
                                                <div>
                                                    <span className="text-sm font-medium text-gray-600">Mensaje:</span>
                                                    <p className="text-sm text-gray-800 mt-1">
                                                        {message.messageContent}
                                                    </p>
                                                </div>
                                                
                                                {message.transcription && (
                                                    <div>
                                                        <span className="text-sm font-medium text-gray-600">Transcripción:</span>
                                                        <p className="text-sm text-gray-800 mt-1">
                                                            {message.transcription.text}
                                                        </p>
                                                    </div>
                                                )}
                                                
                                                {message.botResponse && (
                                                    <div>
                                                        <span className="text-sm font-medium text-gray-600">Respuesta del Bot:</span>
                                                        <p className="text-sm text-gray-800 mt-1">
                                                            {message.botResponse}
                                                        </p>
                                                    </div>
                                                )}
                                                
                                                <div className="text-xs text-gray-500">
                                                    ID: {message.messageId} | 
                                                    Tiempo: {message.processingTime}ms | 
                                                    Estado: {message.status}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ActiveChats;

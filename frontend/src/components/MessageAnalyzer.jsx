import React, { useState, useEffect } from 'react';
import { 
    MessageSquare, 
    Mic, 
    Image, 
    FileText, 
    Send, 
    Brain, 
    Download, 
    Copy,
    CheckCircle,
    XCircle,
    Loader,
    Eye,
    BarChart3,
    Sparkles,
    Zap
} from 'lucide-react';
import EmbeddingStats from './EmbeddingStats';

const MessageAnalyzer = () => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [fileType, setFileType] = useState(null);
    const [filePreview, setFilePreview] = useState(null);
    const [analysis, setAnalysis] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [embedding, setEmbedding] = useState(null);
    const [showEmbedding, setShowEmbedding] = useState(false);

    // Tipos de mensajes soportados
    const messageTypes = [
        { id: 'text', label: 'Texto', icon: FileText, color: 'text-blue-600', bgColor: 'bg-blue-100' },
        { id: 'voice', label: 'Audio', icon: Mic, color: 'text-green-600', bgColor: 'bg-green-100' },
        { id: 'image', label: 'Imagen', icon: Image, color: 'text-purple-600', bgColor: 'bg-purple-100' }
    ];

    // Manejar selección de archivo
    const handleFileSelect = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        setSelectedFile(file);
        setAnalysis(null);
        setEmbedding(null);
        setError(null);

        // Determinar tipo de archivo
        if (file.type.startsWith('audio/')) {
            setFileType('voice');
        } else if (file.type.startsWith('image/')) {
            setFileType('image');
        } else {
            setFileType('text');
        }

        // Crear preview
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (e) => setFilePreview(e.target.result);
            reader.readAsDataURL(file);
        } else {
            setFilePreview(null);
        }
    };

    // Analizar mensaje con ChatGPT
    const analyzeMessage = async () => {
        if (!selectedFile) return;

        setLoading(true);
        setError(null);

        try {
            const formData = new FormData();
            formData.append('file', selectedFile);
            formData.append('type', fileType);

            const response = await fetch('/api/analyze/message', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                setAnalysis(data.analysis);
                setEmbedding(data.embedding);
            } else {
                setError(data.error || 'Error en el análisis');
            }
        } catch (err) {
            setError('Error de conexión: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    // Copiar embedding al portapapeles
    const copyEmbedding = async () => {
        if (embedding) {
            try {
                await navigator.clipboard.writeText(JSON.stringify(embedding, null, 2));
                // Mostrar confirmación temporal
                const copyBtn = document.getElementById('copy-embedding');
                if (copyBtn) {
                    copyBtn.innerHTML = '<CheckCircle className="w-4 h-4" /> Copiado';
                    setTimeout(() => {
                        copyBtn.innerHTML = '<Copy className="w-4 h-4" /> Copiar Embedding';
                    }, 2000);
                }
            } catch (err) {
                console.error('Error copiando al portapapeles:', err);
            }
        }
    };

    // Descargar embedding como JSON
    const downloadEmbedding = () => {
        if (embedding) {
            const dataStr = JSON.stringify(embedding, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(dataBlob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `embedding-${fileType}-${Date.now()}.json`;
            link.click();
            URL.revokeObjectURL(url);
        }
    };

    // Renderizar preview del archivo
    const renderFilePreview = () => {
        if (!selectedFile) return null;

        switch (fileType) {
            case 'image':
                return (
                    <div className="text-center">
                        <img 
                            src={filePreview} 
                            alt="Preview" 
                            className="max-w-full h-64 object-contain rounded-lg border-2 border-gray-200"
                        />
                        <p className="text-sm text-gray-600 mt-2">
                            {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                        </p>
                    </div>
                );
            case 'voice':
                return (
                    <div className="text-center p-6 bg-gray-50 rounded-lg">
                        <Mic className="w-16 h-16 text-green-500 mx-auto mb-4" />
                        <p className="text-lg font-medium text-gray-700">{selectedFile.name}</p>
                        <p className="text-sm text-gray-600">
                            {(selectedFile.size / 1024).toFixed(1)} KB • Audio
                        </p>
                    </div>
                );
            case 'text':
                return (
                    <div className="text-center p-6 bg-gray-50 rounded-lg">
                        <FileText className="w-16 h-16 text-blue-500 mx-auto mb-4" />
                        <p className="text-lg font-medium text-gray-700">{selectedFile.name}</p>
                        <p className="text-sm text-gray-600">
                            {(selectedFile.size / 1024).toFixed(1)} KB • Texto
                        </p>
                    </div>
                );
            default:
                return null;
        }
    };

    // Renderizar visualización del embedding
    const renderEmbeddingVisualization = () => {
        if (!embedding || !showEmbedding) return null;

        return (
            <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                        <Brain className="w-5 h-5 mr-2 text-purple-600" />
                        Visualización del Embedding
                    </h3>
                    <button
                        onClick={() => setShowEmbedding(false)}
                        className="text-gray-400 hover:text-gray-600"
                    >
                        <XCircle className="w-5 h-5" />
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Gráfico de barras del embedding */}
                    <div>
                        <h4 className="text-md font-medium text-gray-700 mb-3">Distribución del Vector</h4>
                        <div className="h-64 bg-gray-50 rounded-lg p-4 overflow-hidden">
                            <div className="flex items-end justify-between h-full space-x-1">
                                {embedding.vector?.slice(0, 20).map((value, index) => (
                                    <div
                                        key={index}
                                        className="bg-gradient-to-t from-purple-500 to-blue-500 rounded-t"
                                        style={{
                                            height: `${Math.abs(value * 100)}%`,
                                            width: '8px',
                                            minHeight: '4px'
                                        }}
                                        title={`Dimensión ${index + 1}: ${value.toFixed(4)}`}
                                    />
                                ))}
                            </div>
                        </div>
                        <p className="text-xs text-gray-500 text-center mt-2">
                            Primeras 20 dimensiones del vector ({embedding.vector?.length || 0} total)
                        </p>
                    </div>

                    {/* Estadísticas del embedding */}
                    <div>
                        <h4 className="text-md font-medium text-gray-700 mb-3">Estadísticas</h4>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-sm text-gray-600">Dimensión:</span>
                                <span className="text-sm font-medium">{embedding.vector?.length || 0}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-sm text-gray-600">Valor máximo:</span>
                                <span className="text-sm font-medium">
                                    {Math.max(...(embedding.vector || [0])).toFixed(4)}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-sm text-gray-600">Valor mínimo:</span>
                                <span className="text-sm font-medium">
                                    {Math.min(...(embedding.vector || [0])).toFixed(4)}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-sm text-gray-600">Promedio:</span>
                                <span className="text-sm font-medium">
                                    {(embedding.vector?.reduce((a, b) => a + b, 0) / (embedding.vector?.length || 1)).toFixed(4)}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-sm text-gray-600">Modelo:</span>
                                <span className="text-sm font-medium">{embedding.model || 'N/A'}</span>
                            </div>
                        </div>

                        {/* Acciones */}
                        <div className="flex space-x-2 mt-4">
                            <button
                                id="copy-embedding"
                                onClick={copyEmbedding}
                                className="flex items-center px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                <Copy className="w-4 h-4 mr-2" />
                                Copiar Embedding
                            </button>
                            <button
                                onClick={downloadEmbedding}
                                className="flex items-center px-3 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors"
                            >
                                <Download className="w-4 h-4 mr-2" />
                                Descargar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="max-w-6xl mx-auto p-6 space-y-6">
            {/* Header */}
            <div className="text-center">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    🧠 Analizador de Mensajes con IA
                </h1>
                <p className="text-lg text-gray-600">
                    Analiza mensajes de WhatsApp con ChatGPT, Whisper y genera embeddings
                </p>
            </div>

            {/* Selector de tipo de mensaje */}
            <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                    <MessageSquare className="w-6 h-6 mr-2 text-blue-600" />
                    Tipo de Mensaje
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    {messageTypes.map((type) => (
                        <div
                            key={type.id}
                            className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                                fileType === type.id
                                    ? 'border-blue-500 bg-blue-50'
                                    : 'border-gray-200 hover:border-gray-300'
                            }`}
                            onClick={() => setFileType(type.id)}
                        >
                            <div className="text-center">
                                <type.icon className={`w-8 h-8 mx-auto mb-2 ${type.color}`} />
                                <p className="font-medium text-gray-900">{type.label}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Selector de archivo */}
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <input
                        type="file"
                        onChange={handleFileSelect}
                        accept="audio/*,image/*,.txt,.doc,.docx,.pdf"
                        className="hidden"
                        id="file-input"
                    />
                    <label
                        htmlFor="file-input"
                        className="cursor-pointer flex flex-col items-center"
                    >
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                            <MessageSquare className="w-8 h-8 text-gray-400" />
                        </div>
                        <p className="text-lg font-medium text-gray-900 mb-2">
                            Selecciona un archivo para analizar
                        </p>
                        <p className="text-sm text-gray-500">
                            Soporta audio, imágenes y documentos de texto
                        </p>
                    </label>
                </div>
            </div>

            {/* Preview del archivo */}
            {selectedFile && (
                <div className="bg-white rounded-lg shadow-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Vista Previa</h3>
                    {renderFilePreview()}
                </div>
            )}

            {/* Botón de análisis */}
            {selectedFile && (
                <div className="text-center">
                    <button
                        onClick={analyzeMessage}
                        disabled={loading}
                        className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium rounded-lg hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105"
                    >
                        {loading ? (
                            <>
                                <Loader className="w-5 h-5 mr-2 animate-spin" />
                                Analizando...
                            </>
                        ) : (
                            <>
                                <Sparkles className="w-5 h-5 mr-2" />
                                Analizar con ChatGPT & Whisper
                            </>
                        )}
                    </button>
                </div>
            )}

            {/* Estado de carga */}
            {loading && (
                <div className="bg-white rounded-lg shadow-lg p-6 text-center">
                    <Loader className="w-12 h-12 text-blue-600 mx-auto mb-4 animate-spin" />
                    <p className="text-lg text-gray-700">Analizando mensaje...</p>
                    <p className="text-sm text-gray-500 mt-2">
                        Esto puede tomar unos segundos dependiendo del tamaño del archivo
                    </p>
                </div>
            )}

            {/* Error */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-center">
                        <XCircle className="w-5 h-5 text-red-500 mr-2" />
                        <p className="text-red-700">{error}</p>
                    </div>
                </div>
            )}

            {/* Resultados del análisis */}
            {analysis && (
                <div className="bg-white rounded-lg shadow-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                        <Zap className="w-6 h-6 mr-2 text-yellow-600" />
                        Análisis de ChatGPT
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <h4 className="font-medium text-gray-700 mb-2">Contenido Analizado</h4>
                            <div className="bg-gray-50 p-4 rounded-lg">
                                <p className="text-gray-900">{analysis.content}</p>
                            </div>
                        </div>
                        
                        <div>
                            <h4 className="font-medium text-gray-700 mb-2">Análisis de IA</h4>
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-sm text-gray-600">Intención:</span>
                                    <span className="text-sm font-medium">{analysis.intent}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-sm text-gray-600">Sentimiento:</span>
                                    <span className="text-sm font-medium">{analysis.sentiment}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-sm text-gray-600">Urgencia:</span>
                                    <span className="text-sm font-medium">{analysis.urgency}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-sm text-gray-600">Confianza:</span>
                                    <span className="text-sm font-medium">{analysis.confidence}%</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Temas y entidades */}
                    {analysis.topics && analysis.topics.length > 0 && (
                        <div className="mt-4">
                            <h4 className="font-medium text-gray-700 mb-2">Temas Identificados</h4>
                            <div className="flex flex-wrap gap-2">
                                {analysis.topics.map((topic, index) => (
                                    <span
                                        key={index}
                                        className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                                    >
                                        {topic}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Botón para mostrar embedding */}
                    {embedding && (
                        <div className="mt-6 text-center">
                            <button
                                onClick={() => setShowEmbedding(!showEmbedding)}
                                className="inline-flex items-center px-4 py-2 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 transition-colors"
                            >
                                <Eye className="w-4 h-4 mr-2" />
                                {showEmbedding ? 'Ocultar' : 'Mostrar'} Embedding
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Visualización del embedding */}
            {renderEmbeddingVisualization()}

            {/* Estadísticas del servicio */}
            <EmbeddingStats />
        </div>
    );
};

export default MessageAnalyzer;

// Elementos del DOM
const qrCode = document.getElementById('qr-code');
const qrLoading = document.getElementById('qr-loading');
const statusText = document.getElementById('status-text');
const statusDot = document.getElementById('status-dot');
const lastConnection = document.getElementById('last-connection');

// Estado del bot
let botStatus = 'offline';
let qrGenerated = false;

// Función para actualizar el estado del bot
function updateBotStatus(status, message = '') {
    botStatus = status;
    
    // Remover clases anteriores
    statusDot.classList.remove('online', 'offline', 'connecting');
    
    switch (status) {
        case 'online':
            statusText.textContent = 'Conectado';
            statusDot.classList.add('online');
            break;
        case 'offline':
            statusText.textContent = 'Desconectado';
            statusDot.classList.add('offline');
            break;
        case 'connecting':
            statusText.textContent = 'Conectando...';
            statusDot.classList.add('connecting');
            break;
        case 'qr_ready':
            statusText.textContent = 'QR Generado';
            statusDot.classList.add('connecting');
            break;
    }
    
    if (message) {
        console.log(`Estado del bot: ${message}`);
    }
}

// Función para mostrar el código QR
function showQRCode(qrDataUrl) {
    try {
        if (!qrDataUrl || !qrDataUrl.startsWith('data:image/')) {
            console.error('Formato de QR inválido:', qrDataUrl);
            showNotification('Error: Formato de QR inválido', 'error');
            return;
        }
        
        qrCode.src = qrDataUrl;
        qrCode.style.display = 'block';
        qrLoading.style.display = 'none';
        qrGenerated = true;
        updateBotStatus('qr_ready', 'Código QR generado correctamente');
        
        // Agregar evento de error para la imagen
        qrCode.onerror = () => {
            console.error('Error al cargar la imagen QR');
            showNotification('Error al cargar el código QR', 'error');
            hideQRCode();
        };
        
        // Agregar evento de carga exitosa
        qrCode.onload = () => {
            console.log('✅ Código QR cargado correctamente');
            showNotification('Código QR listo para escanear', 'success');
        };
        
    } catch (error) {
        console.error('Error al mostrar QR:', error);
        showNotification('Error al mostrar el código QR', 'error');
    }
}

// Función para ocultar el código QR
function hideQRCode() {
    qrCode.style.display = 'none';
    qrLoading.style.display = 'flex';
    qrGenerated = false;
}

// Función para actualizar la última conexión
function updateLastConnection() {
    const now = new Date();
    const timeString = now.toLocaleString('es-ES', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    lastConnection.textContent = timeString;
}

// Función para verificar el estado del bot
async function checkBotStatus() {
    try {
        const response = await fetch('/api/status');
        if (response.ok) {
            const data = await response.json();
            
            if (data.status === 'connected') {
                updateBotStatus('online');
                hideQRCode();
                updateLastConnection();
            } else if (data.status === 'qr_ready' && data.hasQR) {
                // Si hay QR disponible, obtenerlo
                await fetchAndShowQR();
            } else if (data.status === 'connecting') {
                updateBotStatus('connecting');
            } else {
                updateBotStatus('offline');
            }
        }
    } catch (error) {
        console.error('Error al verificar el estado:', error);
        updateBotStatus('offline');
    }
}

// Función para obtener y mostrar el QR
async function fetchAndShowQR() {
    try {
        const response = await fetch('/api/qr');
        if (response.ok) {
            const data = await response.json();
            if (data.qr) {
                showQRCode(data.qr);
            }
        }
    } catch (error) {
        console.error('Error al obtener QR:', error);
    }
}

// Función para generar un nuevo código QR
async function generateNewQR() {
    try {
        const response = await fetch('/api/generate-qr', { method: 'POST' });
        if (response.ok) {
            const data = await response.json();
            if (data.qr) {
                showQRCode(data.qr);
            }
        }
    } catch (error) {
        console.error('Error al generar QR:', error);
    }
}

// Función para refrescar el QR
async function refreshQR() {
    try {
        showNotification('Actualizando código QR...', 'info');
        const response = await fetch('/api/generate-qr', { method: 'POST' });
        if (response.ok) {
            const data = await response.json();
            if (data.qr) {
                showQRCode(data.qr);
                showNotification('QR actualizado correctamente', 'success');
            }
        }
    } catch (error) {
        console.error('Error al refrescar QR:', error);
        showNotification('Error al actualizar QR', 'error');
    }
}

// Función para desconectar el bot
async function disconnectBot() {
    try {
        const response = await fetch('/api/disconnect', { method: 'POST' });
        if (response.ok) {
            updateBotStatus('offline');
            hideQRCode();
        }
    } catch (error) {
        console.error('Error al desconectar:', error);
    }
}

// Función para obtener estadísticas del bot
async function getBotStats() {
    try {
        const response = await fetch('/api/stats');
        if (response.ok) {
            const data = await response.json();
            // Aquí puedes actualizar la UI con las estadísticas
            console.log('Estadísticas del bot:', data);
        }
    } catch (error) {
        console.error('Error al obtener estadísticas:', error);
    }
}

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    console.log('Panel de control del bot cargado');
    
    // Verificar estado inicial
    checkBotStatus();
    
    // Verificar estado cada 5 segundos
    setInterval(checkBotStatus, 5000);
    
    // Verificar estado del QR cada 30 segundos
    setInterval(() => {
        if (qrGenerated) {
            checkBotStatus();
        }
    }, 30000);
    
    // Debug: Log del estado inicial
    console.log('🔍 Estado inicial del bot:', botStatus);
    console.log('🔍 QR generado:', qrGenerated);
});

// Función para mostrar notificaciones
function showNotification(message, type = 'info') {
    // Crear elemento de notificación
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    // Estilos de la notificación
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 600;
        z-index: 1000;
        animation: slideIn 0.3s ease;
        max-width: 300px;
    `;
    
    // Colores según el tipo
    switch (type) {
        case 'success':
            notification.style.backgroundColor = '#25d366';
            break;
        case 'error':
            notification.style.backgroundColor = '#ff6b6b';
            break;
        case 'warning':
            notification.style.backgroundColor = '#feca57';
            break;
        default:
            notification.style.backgroundColor = '#667eea';
    }
    
    // Agregar al DOM
    document.body.appendChild(notification);
    
    // Remover después de 5 segundos
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 5000);
}

// Animaciones CSS para notificaciones
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Función para manejar errores de conexión
function handleConnectionError(error) {
    console.error('Error de conexión:', error);
    showNotification('Error de conexión con el servidor', 'error');
    updateBotStatus('offline');
}

// Función para manejar reconexión automática
function handleReconnection() {
    if (botStatus === 'offline') {
        showNotification('Intentando reconectar...', 'warning');
        setTimeout(checkBotStatus, 5000);
    }
}

// Exportar funciones para uso global (opcional)
window.botControl = {
    generateNewQR,
    disconnectBot,
    getBotStats,
    checkBotStatus
};

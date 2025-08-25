// Script para probar el inicio del servidor
console.log('🚀 Probando inicio del servidor...');

// Capturar warnings de deprecación
const originalWarn = process.emitWarning;
let deprecationWarnings = [];

process.emitWarning = function(warning, ...args) {
    if (warning.includes('DEP0060') || warning.includes('util._extend')) {
        deprecationWarnings.push(warning);
    }
    return originalWarn.call(this, warning, ...args);
};

try {
    // Intentar cargar el servidor
    require('./server.js');
    
    console.log('✅ Servidor cargado exitosamente');
    
    if (deprecationWarnings.length > 0) {
        console.log('⚠️ Warnings de deprecación encontrados:');
        deprecationWarnings.forEach(warning => console.log('   ', warning));
    } else {
        console.log('✅ No se encontraron warnings de deprecación');
    }
    
} catch (error) {
    console.error('❌ Error cargando servidor:', error.message);
}

// Salir después de 5 segundos
setTimeout(() => {
    console.log('🔚 Finalizando prueba...');
    process.exit(0);
}, 5000);

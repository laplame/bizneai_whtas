const qrcode = require('qrcode');
const jsqr = require('jsqr');

// Función para probar la generación y lectura de QR
async function testQR() {
    try {
        console.log('🧪 Probando generación de QR...');
        
        // Simular el QR que genera Baileys
        const testQRString = '2@abc123def456ghi789jkl012mno345pqr678stu901vwx234yz';
        
        console.log('📱 String QR generado:', testQRString);
        
        // Generar QR como imagen base64
        const qrImage = await qrcode.toDataURL(testQRString);
        console.log('✅ QR convertido a imagen base64');
        console.log('📏 Longitud del QR:', qrImage.length);
        console.log('🔗 Prefijo del QR:', qrImage.substring(0, 50) + '...');
        
        // Verificar que el QR comience correctamente
        if (qrImage.startsWith('data:image/png;base64,')) {
            console.log('✅ Formato del QR es correcto');
        } else {
            console.log('❌ Formato del QR es incorrecto');
        }
        
        // Probar con diferentes tamaños de QR
        console.log('\n🔍 Probando diferentes tamaños de QR...');
        
        const qrSmall = await qrcode.toDataURL(testQRString, { 
            width: 200,
            margin: 1,
            color: { dark: '#000000', light: '#FFFFFF' }
        });
        console.log('✅ QR pequeño generado (200x200)');
        
        const qrLarge = await qrcode.toDataURL(testQRString, { 
            width: 400,
            margin: 2,
            color: { dark: '#000000', light: '#FFFFFF' }
        });
        console.log('✅ QR grande generado (400x400)');
        
        console.log('\n🎯 Test de generación completado!');
        console.log('📱 El QR generado debería ser válido para WhatsApp');
        
    } catch (error) {
        console.error('❌ Error en el test:', error);
    }
}

// Ejecutar el test
testQR();

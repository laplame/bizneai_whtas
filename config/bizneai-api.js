const axios = require('axios');

class BizneAIService {
    constructor() {
        this.baseURL = 'https://www.bizneai.com/api/mcp';
        this.shopId = '688a83b458e5b457505e70ae'; // Shot Cafe Especiales
    }

    // Obtener información completa del shop
    async getShopInfo() {
        try {
            const response = await axios.get(`${this.baseURL}/${this.shopId}`);
            
            if (response.data.success) {
                return {
                    success: true,
                    data: response.data.data
                };
            } else {
                throw new Error('Error en la respuesta de la API');
            }
        } catch (error) {
            console.error('❌ Error obteniendo información del shop:', error.message);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Buscar cliente por número de teléfono
    async findCustomerByPhone(phoneNumber) {
        try {
            const shopInfo = await this.getShopInfo();
            
            if (!shopInfo.success) {
                throw new Error('No se pudo obtener información del shop');
            }

            // Limpiar el número de teléfono para comparación
            const cleanPhone = this.cleanPhoneNumber(phoneNumber);
            
            // Buscar en transacciones
            const transactions = shopInfo.data.transactions || [];
            const customerTransactions = transactions.filter(transaction => {
                if (transaction.customerPhone) {
                    const transactionPhone = this.cleanPhoneNumber(transaction.customerPhone);
                    return transactionPhone === cleanPhone;
                }
                return false;
            });

            if (customerTransactions.length > 0) {
                const customer = {
                    phone: phoneNumber,
                    name: customerTransactions[0].customerName || 'Cliente',
                    email: customerTransactions[0].customerEmail || null,
                    totalTransactions: customerTransactions.length,
                    totalSpent: customerTransactions.reduce((sum, t) => sum + t.total, 0),
                    lastVisit: customerTransactions[0].createdAt,
                    favoriteProducts: this.getFavoriteProducts(customerTransactions),
                    transactionHistory: customerTransactions
                };

                return {
                    success: true,
                    data: customer
                };
            }

            return {
                success: false,
                error: 'Cliente no encontrado',
                data: null
            };

        } catch (error) {
            console.error('❌ Error buscando cliente:', error.message);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Obtener productos del shop
    async getShopProducts() {
        try {
            const shopInfo = await this.getShopInfo();
            
            if (!shopInfo.success) {
                throw new Error('No se pudo obtener información del shop');
            }

            return {
                success: true,
                data: shopInfo.data.products || []
            };

        } catch (error) {
            console.error('❌ Error obteniendo productos:', error.message);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Obtener estadísticas del shop
    async getShopStats() {
        try {
            const shopInfo = await this.getShopInfo();
            
            if (!shopInfo.success) {
                throw new Error('No se pudo obtener información del shop');
            }

            return {
                success: true,
                data: shopInfo.data.analytics || {}
            };

        } catch (error) {
            console.error('❌ Error obteniendo estadísticas:', error.message);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Limpiar número de teléfono para comparación
    cleanPhoneNumber(phone) {
        if (!phone) return '';
        
        // Remover caracteres no numéricos
        let clean = phone.replace(/\D/g, '');
        
        // Si empieza con 52 (México), removerlo para comparación local
        if (clean.startsWith('52') && clean.length > 10) {
            clean = clean.substring(2);
        }
        
        // Si empieza con 1 (código de país), removerlo
        if (clean.startsWith('1') && clean.length > 10) {
            clean = clean.substring(1);
        }
        
        return clean;
    }

    // Obtener productos favoritos del cliente
    getFavoriteProducts(transactions) {
        const productCount = {};
        
        transactions.forEach(transaction => {
            transaction.items.forEach(item => {
                const productName = item.productName;
                productCount[productName] = (productCount[productName] || 0) + item.quantity;
            });
        });

        // Ordenar por cantidad y tomar los top 5
        return Object.entries(productCount)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 5)
            .map(([name, count]) => ({ name, count }));
    }

    // Verificar si un número está en el formato correcto
    isValidPhoneNumber(phone) {
        const clean = this.cleanPhoneNumber(phone);
        return clean.length >= 10 && clean.length <= 15;
    }
}

module.exports = new BizneAIService();

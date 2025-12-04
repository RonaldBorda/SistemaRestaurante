const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');

// RF1: Crear pedido (mesero)
router.post('/', auth, roles('mesero', 'admin'), orderController.createOrder);

// RF2: Cerrar cuenta (mesero, cajero)
router.post('/close', auth, roles('mesero', 'cajero', 'admin'), orderController.closeOrder);

// Obtener pedidos
router.get('/', auth, orderController.getOrders);

// Actualizar estado del pedido
router.patch('/:orderId/status', auth, roles('mesero', 'admin'), orderController.updateOrderStatus);

module.exports = router;
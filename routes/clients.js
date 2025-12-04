const express = require('express');
const router = express.Router();
const clientController = require('../controllers/clientController');
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');

// RF5: Crear cliente (admin)
router.post('/', auth, roles('admin'), clientController.createClient);

// Obtener clientes
router.get('/', auth, clientController.getClients);

// Actualizar cliente
router.put('/:id', auth, roles('admin'), clientController.updateClient);

// Registrar venta a crédito
router.post('/credit-sale', auth, roles('mesero', 'admin'), clientController.registerCreditSale);

// Registrar pago de cliente
router.post('/payment', auth, roles('cajero', 'admin'), clientController.registerClientPayment);

module.exports = router;
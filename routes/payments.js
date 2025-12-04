const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');

// RF3: Registrar pago (cajero)
router.post('/', auth, roles('cajero', 'admin'), paymentController.createPayment);

// Obtener pagos
router.get('/', auth, roles('cajero', 'admin'), paymentController.getPayments);

module.exports = router;
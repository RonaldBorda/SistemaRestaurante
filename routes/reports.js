const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');

// RF4: Reporte del día (admin, cajero)
router.get('/daily', auth, roles('admin', 'cajero'), reportController.generateDailyReport);

// RF7: Productos más vendidos (admin)
router.get('/top-products', auth, roles('admin'), reportController.getTopProducts);

// Obtener reportes anteriores
router.get('/', auth, roles('admin'), reportController.getReports);

module.exports = router;
const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');

// Crear producto (admin)
router.post('/', auth, roles('admin'), productController.createProduct);

// Obtener productos (todos los roles)
router.get('/', auth, productController.getProducts);

// Actualizar producto (admin)
router.put('/:id', auth, roles('admin'), productController.updateProduct);

// Desactivar producto (admin)
router.delete('/:id', auth, roles('admin'), productController.deleteProduct);

module.exports = router;
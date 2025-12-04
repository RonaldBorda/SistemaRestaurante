const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');

// RF6: Crear usuario (solo admin)
router.post('/users', auth, roles('admin'), adminController.createUser);

// Obtener usuarios (solo admin)
router.get('/users', auth, roles('admin'), adminController.getUsers);

// Actualizar usuario (solo admin)
router.put('/users/:id', auth, roles('admin'), adminController.updateUser);

// Bloquear/desbloquear usuario (solo admin)
router.patch('/users/:id/status', auth, roles('admin'), adminController.toggleUserStatus);

module.exports = router;
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');

// Crear usuario inicial (SOLO PARA DESARROLLO)
router.post('/init', authController.createInitialUser);

// Login
router.post('/login', authController.login);

// Verificar token
router.get('/verify', auth, authController.verifyToken);

// Logout
router.post('/logout', auth, authController.logout);

// Cambiar contraseña
router.post('/change-password', auth, authController.changePassword);

module.exports = router;
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Crear usuario inicial (solo para desarrollo)
exports.createInitialUser = async (req, res) => {
  try {
    // Verificar si ya existe admin
    const existingAdmin = await User.findOne({ username: 'admin' });
    if (existingAdmin) {
      return res.json({ 
        message: 'Usuario admin ya existe',
        usuario: 'admin',
        contraseña: 'admin123'
      });
    }

    // Crear usuarios por defecto
    const defaultUsers = [
      { username: 'admin', password: 'admin123', role: 'admin', fullName: 'Administrador Principal' },
      { username: 'mesero1', password: 'mesero123', role: 'mesero', fullName: 'Carlos Martínez' },
      { username: 'cajero1', password: 'cajero123', role: 'cajero', fullName: 'Ana López' }
    ];

    const createdUsers = [];
    
    for (const userData of defaultUsers) {
      try {
        const user = await User.createUser(userData);
        createdUsers.push({
          username: user.username,
          role: user.role,
          fullName: user.fullName
        });
      } catch (error) {
        console.log(`Usuario ${userData.username} ya existe: ${error.message}`);
      }
    }

    res.json({ 
      message: 'Usuarios iniciales creados',
      usuarios: createdUsers,
      nota: 'En producción, cambia las contraseñas por defecto'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Login con sistema de bloqueo
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validar entrada
    if (!username || !password) {
      return res.status(400).json({ 
        error: 'Usuario y contraseña son requeridos' 
      });
    }

    // Buscar usuario usando el método estático
    let user;
    try {
      user = await User.findByUsername(username);
    } catch (error) {
      // Si el error es de cuenta bloqueada
      if (error.message.includes('bloqueada')) {
        return res.status(423).json({ 
          error: error.message 
        });
      }
      // Si no encuentra el usuario
      return res.status(401).json({ 
        error: 'Usuario no encontrado' 
      });
    }

    if (!user) {
      return res.status(401).json({ error: 'Usuario no encontrado' });
    }

    // Verificar si el usuario está activo
    if (!user.isActive) {
      return res.status(401).json({ 
        error: 'Cuenta desactivada. Contacte al administrador' 
      });
    }

    // Verificar contraseña
    const isMatch = await user.comparePassword(password);
    
    if (!isMatch) {
      // Incrementar intentos fallidos
      await user.incrementLoginAttempts();
      
      const attemptsLeft = user.attemptsRemaining;
      
      return res.status(401).json({ 
        error: 'Contraseña incorrecta',
        intentosFallidos: user.loginAttempts,
        intentosRestantes: attemptsLeft,
        advertencia: attemptsLeft === 0 ? 'Cuenta bloqueada por 30 minutos' : undefined
      });
    }

    // Login exitoso - resetear intentos
    await user.resetLoginAttempts();

    // Crear token JWT
    const token = jwt.sign(
      { 
        userId: user._id, 
        username: user.username,
        role: user.role,
        fullName: user.fullName 
      },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    // Respuesta exitosa
    res.json({
      message: 'Login exitoso',
      token,
      user: {
        id: user._id,
        username: user.username,
        role: user.role,
        fullName: user.fullName,
        email: user.email,
        lastLogin: user.lastLogin,
        isActive: user.isActive
      }
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      detalles: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Verificar token
exports.verifyToken = (req, res) => {
  res.json({ 
    valid: true, 
    user: req.user,
    timestamp: new Date().toISOString()
  });
};

// Logout (solo en cliente, el token se elimina del lado del cliente)
exports.logout = (req, res) => {
  res.json({ 
    message: 'Logout exitoso. Elimine el token del cliente.',
    timestamp: new Date().toISOString()
  });
};

// Cambiar contraseña
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.userId;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    // Verificar contraseña actual
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ error: 'Contraseña actual incorrecta' });
    }

    // Actualizar contraseña
    user.password = newPassword;
    await user.save();

    res.json({ 
      message: 'Contraseña cambiada exitosamente',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
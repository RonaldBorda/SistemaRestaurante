const User = require('../models/User');

// RF6: Crear usuario
exports.createUser = async (req, res) => {
  try {
    const { username, password, role } = req.body;

    // Verificar que el usuario autenticado es admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Solo administradores pueden crear usuarios' });
    }

    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ error: 'Usuario ya existe' });
    }

    const user = new User({
      username,
      password,
      role: role || 'mesero'
    });

    await user.save();

    res.status(201).json({
      message: 'Usuario creado exitosamente',
      user: {
        id: user._id,
        username: user.username,
        role: user.role,
        isActive: user.isActive
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener todos los usuarios
exports.getUsers = async (req, res) => {
  try {
    // Solo admin puede ver todos los usuarios
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'No autorizado' });
    }

    const users = await User.find({}, { password: 0 }).sort({ role: 1, username: 1 });

    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Actualizar usuario
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Solo admin puede actualizar usuarios
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'No autorizado' });
    }

    // No permitir cambiar la contraseña directamente aquí
    if (updates.password) {
      delete updates.password;
    }

    const user = await User.findByIdAndUpdate(
      id,
      updates,
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.json({
      message: 'Usuario actualizado',
      user
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Bloquear/desbloquear usuario
exports.toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    // Solo admin puede bloquear usuarios
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'No autorizado' });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { isActive },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.json({
      message: `Usuario ${isActive ? 'activado' : 'bloqueado'}`,
      user
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
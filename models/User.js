const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['mesero', 'cajero', 'admin'],
    default: 'mesero'
  },
  loginAttempts: {
    type: Number,
    default: 0
  },
  lockUntil: {
    type: Date
  },
  isActive: {
    type: Boolean,
    default: true
  },
  fullName: {
    type: String,
    trim: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true
  },
  lastLogin: {
    type: Date
  }
}, {
  timestamps: true
});

// ====== MIDDLEWARE PARA ENCRIPTAR CONTRASEÑA ======
userSchema.pre('save', async function(next) {
  // Solo encriptar si la contraseña fue modificada
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// ====== MÉTODOS DEL MODELO ======

// Método para comparar contraseña
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Método para verificar si la cuenta está bloqueada
userSchema.methods.isLocked = function() {
  return this.lockUntil && this.lockUntil > Date.now();
};

// Método para obtener tiempo restante de bloqueo (en minutos)
userSchema.methods.getLockTimeRemaining = function() {
  if (!this.isLocked()) return 0;
  
  const now = Date.now();
  const lockTime = this.lockUntil.getTime();
  return Math.ceil((lockTime - now) / (1000 * 60)); // minutos
};

// Método para incrementar intentos fallidos
userSchema.methods.incrementLoginAttempts = async function() {
  // Si ya está bloqueado, no hacer nada
  if (this.isLocked()) return this;
  
  this.loginAttempts += 1;
  
  // Bloquear después de 3 intentos fallidos por 30 minutos
  if (this.loginAttempts >= 3) {
    this.lockUntil = Date.now() + (30 * 60 * 1000); // 30 minutos
    console.log(`🔒 Usuario ${this.username} bloqueado por 30 minutos`);
  }
  
  return await this.save();
};

// Método para resetear intentos (login exitoso)
userSchema.methods.resetLoginAttempts = async function() {
  this.loginAttempts = 0;
  this.lockUntil = null;
  this.lastLogin = new Date();
  return await this.save();
};

// Método para bloquear manualmente
userSchema.methods.lockAccount = async function(minutes = 30) {
  this.lockUntil = Date.now() + (minutes * 60 * 1000);
  this.loginAttempts = 3; // Marcar como máximo de intentos
  return await this.save();
};

// Método para desbloquear manualmente
userSchema.methods.unlockAccount = async function() {
  this.lockUntil = null;
  this.loginAttempts = 0;
  return await this.save();
};

// ====== MÉTODOS ESTÁTICOS ======

// Buscar por username y verificar bloqueo
userSchema.statics.findByUsername = async function(username) {
  const user = await this.findOne({ username: username.toLowerCase() });
  
  if (user && user.isLocked()) {
    const minutesLeft = user.getLockTimeRemaining();
    throw new Error(`Cuenta bloqueada. Intente nuevamente en ${minutesLeft} minutos`);
  }
  
  return user;
};

// Crear usuario con verificación
userSchema.statics.createUser = async function(userData) {
  const existingUser = await this.findOne({ 
    username: userData.username.toLowerCase() 
  });
  
  if (existingUser) {
    throw new Error('El usuario ya existe');
  }
  
  const user = new this(userData);
  return await user.save();
};

// ====== VIRTUALES ======

// Estado de la cuenta (virtual)
userSchema.virtual('accountStatus').get(function() {
  if (!this.isActive) return 'inactiva';
  if (this.isLocked()) return 'bloqueada';
  return 'activa';
});

// Intentos restantes antes de bloqueo (virtual)
userSchema.virtual('attemptsRemaining').get(function() {
  return Math.max(0, 3 - this.loginAttempts);
});

// ====== TO JSON ======
// Para no enviar la contraseña en las respuestas
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  delete user.__v;
  return user;
};

module.exports = mongoose.model('User', userSchema);
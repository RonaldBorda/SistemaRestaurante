const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    trim: true
  },
  address: String,
  creditLimit: {
    type: Number,
    default: 0
  },
  currentBalance: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['activo', 'moroso', 'bloqueado'],
    default: 'activo'
  },
  lastPaymentDate: Date
}, {
  timestamps: true
});

module.exports = mongoose.model('Client', clientSchema);
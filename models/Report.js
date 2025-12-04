const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['ventas_diarias', 'productos_mas_vendidos', 'cobranzas'],
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  data: mongoose.Schema.Types.Mixed, // Datos del reporte
  generatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Report', reportSchema);
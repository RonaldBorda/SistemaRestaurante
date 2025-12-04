const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  price: {
    type: Number,
    required: true
  },
  subtotal: {
    type: Number,
    required: true
  }
});

const orderSchema = new mongoose.Schema({
  tableNumber: {
    type: Number,
    required: true
  },
  waiter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [orderItemSchema],
  status: {
    type: String,
    enum: ['pendiente', 'preparando', 'listo', 'entregado', 'pagado', 'cancelado'],
    default: 'pendiente'
  },
  subtotal: {
    type: Number,
    default: 0
  },
  discount: {
    type: Number,
    default: 0
  },
  tax: {
    type: Number,
    default: 0
  },
  total: {
    type: Number,
    default: 0
  },
  invoiceNumber: {
    type: String,
    unique: true
  },
  notes: String,
  closedAt: Date
}, {
  timestamps: true
});

// Generar número de factura automático
orderSchema.pre('save', function(next) {
  if (this.isNew && !this.invoiceNumber) {
    const date = new Date();
    const random = Math.floor(Math.random() * 1000);
    this.invoiceNumber = `FACT-${date.getFullYear()}${(date.getMonth()+1).toString().padStart(2,'0')}${date.getDate().toString().padStart(2,'0')}-${random.toString().padStart(4,'0')}`;
  }
  next();
});

// Calcular totales antes de guardar
orderSchema.pre('save', function(next) {
  // Calcular subtotal
  this.subtotal = this.items.reduce((sum, item) => sum + item.subtotal, 0);
  
  // Calcular impuesto (19% por defecto)
  this.tax = this.subtotal * 0.19;
  
  // Calcular total
  this.total = this.subtotal + this.tax - this.discount;
  
  next();
});

module.exports = mongoose.model('Order', orderSchema);
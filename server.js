require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

// Importar rutas
const authRoutes = require('./routes/auth');
const orderRoutes = require('./routes/orders');
const paymentRoutes = require('./routes/payments');
const clientRoutes = require('./routes/clients');
const reportRoutes = require('./routes/reports');
const productRoutes = require('./routes/products');
const adminRoutes = require('./routes/admin');

// Importar middleware
const auth = require('./middleware/auth');
const roles = require('./middleware/roles');

const app = express();

// Middleware básico
app.use(cors());
app.use(express.json());

// SERVIR ARCHIVOS ESTÁTICOS (FRONTEND)
app.use(express.static(path.join(__dirname, 'public')));

// Conectar a MongoDB Atlas
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Conectado a MongoDB Atlas'))
  .catch(err => {
    console.error('❌ Error conectando a MongoDB:', err);
    process.exit(1);
  });

// Rutas API
app.use('/api/auth', authRoutes);
app.use('/api/orders', auth, orderRoutes);
app.use('/api/payments', auth, paymentRoutes);
app.use('/api/clients', auth, clientRoutes);
app.use('/api/reports', auth, reportRoutes);
app.use('/api/products', auth, productRoutes);
app.use('/api/admin', auth, adminRoutes);

// Ruta para servir el frontend (SPA)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
  console.log(`🌐 Frontend disponible en: http://localhost:${PORT}`);
  console.log('🔐 Usuarios de prueba:');
  console.log('   admin / admin123');
  console.log('   mesero1 / mesero123');
  console.log('   cajero1 / cajero123');
});
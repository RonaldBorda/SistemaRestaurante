require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Conectar a MongoDB
mongoose.connect(process.env.MONGODB_URI);

// Modelos (importar después de conectar)
const User = require('./models/User');
const Product = require('./models/Product');
const Client = require('./models/Client');

async function seedDatabase() {
  try {
    console.log('🌱 Sembrando base de datos...');
    
    // Limpiar colecciones
    await User.deleteMany({});
    await Product.deleteMany({});
    await Client.deleteMany({});
    
    console.log('✅ Colecciones limpiadas');
    
    // 1. Crear usuarios
    const users = [
      { username: 'admin', password: 'admin123', role: 'admin' },
      { username: 'mesero1', password: 'mesero123', role: 'mesero' },
      { username: 'mesero2', password: 'mesero123', role: 'mesero' },
      { username: 'cajero1', password: 'cajero123', role: 'cajero' }
    ];
    
    for (const userData of users) {
      const user = new User(userData);
      await user.save();
    }
    
    console.log(`✅ ${users.length} usuarios creados`);
    
    // 2. Crear productos
    const products = [
      { name: 'Hamburguesa Clásica', price: 8.99, category: 'comida', stock: 50 },
      { name: 'Pizza Margarita', price: 12.99, category: 'comida', stock: 30 },
      { name: 'Ensalada César', price: 6.99, category: 'comida', stock: 25 },
      { name: 'Coca-Cola', price: 2.50, category: 'bebida', stock: 100 },
      { name: 'Jugo de Naranja', price: 3.50, category: 'bebida', stock: 50 },
      { name: 'Cerveza', price: 4.00, category: 'bebida', stock: 80 },
      { name: 'Tiramisú', price: 5.99, category: 'postre', stock: 20 },
      { name: 'Helado', price: 3.99, category: 'postre', stock: 40 }
    ];
    
    for (const productData of products) {
      const product = new Product(productData);
      await product.save();
    }
    
    console.log(`✅ ${products.length} productos creados`);
    
    // 3. Crear clientes
    const clients = [
      { name: 'Juan Pérez', email: 'juan@email.com', phone: '555-0101', creditLimit: 500 },
      { name: 'María García', email: 'maria@email.com', phone: '555-0102', creditLimit: 300 },
      { name: 'Empresa ABC', email: 'contacto@abc.com', phone: '555-0103', creditLimit: 1000 }
    ];
    
    for (const clientData of clients) {
      const client = new Client(clientData);
      await client.save();
    }
    
    console.log(`✅ ${clients.length} clientes creados`);
    
    console.log('\n🎉 Base de datos sembrada exitosamente!');
    console.log('\n🔑 Credenciales de prueba:');
    console.log('Admin: admin / admin123');
    console.log('Mesero: mesero1 / mesero123');
    console.log('Cajero: cajero1 / cajero123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error sembrando base de datos:', error);
    process.exit(1);
  }
}

seedDatabase();
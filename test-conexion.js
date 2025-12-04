require('dotenv').config();
const mongoose = require('mongoose');

async function probarConexion() {
  console.log('🔍 Probando conexión a MongoDB Atlas...');
  
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conexión exitosa!');
    
    // Ver información básica
    console.log('📊 Información:');
    console.log('- Base de datos:', mongoose.connection.db.databaseName);
    console.log('- Host:', mongoose.connection.host);
    
    // Crear una colección de prueba
    const testDB = mongoose.connection.db;
    await testDB.collection('prueba_conexion').insertOne({
      test: 'ok',
      fecha: new Date()
    });
    
    console.log('✅ Colección de prueba creada');
    
    // Contar
    const count = await testDB.collection('prueba_conexion').countDocuments();
    console.log(`📄 Documentos: ${count}`);
    
    // Limpiar
    await testDB.collection('prueba_conexion').deleteMany({});
    console.log('🧹 Prueba limpiada');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    
    if (error.message.includes('bad auth')) {
      console.log('🔐 Error: Verifica usuario y contraseña en MONGODB_URI');
    }
    if (error.message.includes('ENOTFOUND')) {
      console.log('🌐 Error: Verifica el host en la URI');
    }
    
    process.exit(1);
  }
}

probarConexion();
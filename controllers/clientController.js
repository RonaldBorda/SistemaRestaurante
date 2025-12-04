const Client = require('../models/Client');
const Order = require('../models/Order');

// RF5: Crear cliente (cuenta corriente)
exports.createClient = async (req, res) => {
  try {
    const { name, email, phone, address, creditLimit } = req.body;

    const client = new Client({
      name,
      email,
      phone,
      address,
      creditLimit: creditLimit || 0
    });

    await client.save();

    res.status(201).json({
      message: 'Cliente creado exitosamente',
      client
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener todos los clientes
exports.getClients = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (status) {
      filter.status = status;
    }

    const clients = await Client.find(filter).sort({ name: 1 });

    res.json(clients);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Actualizar cliente
exports.updateClient = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const client = await Client.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    );

    if (!client) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    res.json({
      message: 'Cliente actualizado',
      client
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Registrar venta a crédito
exports.registerCreditSale = async (req, res) => {
  try {
    const { clientId, orderId, amount } = req.body;

    const client = await Client.findById(clientId);
    if (!client) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    // Verificar límite de crédito
    if (client.creditLimit > 0 && (client.currentBalance + amount) > client.creditLimit) {
      return res.status(400).json({ 
        error: 'Límite de crédito excedido',
        limite: client.creditLimit,
        saldoActual: client.currentBalance,
        ventaSolicitada: amount
      });
    }

    // Actualizar saldo
    client.currentBalance += amount;
    
    // Cambiar estado a moroso si pasa 30 días sin pago
    if (client.currentBalance > 0) {
      client.lastPaymentDate = new Date();
    }

    await client.save();

    res.json({
      message: 'Venta a crédito registrada',
      cliente: client.name,
      saldoAnterior: client.currentBalance - amount,
      saldoNuevo: client.currentBalance,
      limite: client.creditLimit
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Registrar pago de cliente
exports.registerClientPayment = async (req, res) => {
  try {
    const { clientId, amount } = req.body;

    const client = await Client.findById(clientId);
    if (!client) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    if (client.currentBalance < amount) {
      return res.status(400).json({ 
        error: 'Pago excede el saldo pendiente',
        saldoPendiente: client.currentBalance,
        pagoIntentado: amount
      });
    }

    client.currentBalance -= amount;
    client.lastPaymentDate = new Date();

    // Actualizar estado si saldo es 0
    if (client.currentBalance === 0) {
      client.status = 'activo';
    }

    await client.save();

    res.json({
      message: 'Pago registrado',
      cliente: client.name,
      montoPagado: amount,
      saldoRestante: client.currentBalance
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
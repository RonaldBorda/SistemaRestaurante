const Payment = require('../models/Payment');
const Order = require('../models/Order');

// RF3: Registrar pago
exports.createPayment = async (req, res) => {
  try {
    const { orderId, amount, method, reference } = req.body;
    const cashier = req.user.userId;

    // Verificar pedido
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ error: 'Pedido no encontrado' });
    }

    if (order.status === 'pagado') {
      return res.status(400).json({ error: 'Pedido ya está pagado' });
    }

    // Calcular cambio si es pago en efectivo
    let change = 0;
    if (method === 'efectivo' && amount > order.total) {
      change = amount - order.total;
    }

    // Crear pago
    const payment = new Payment({
      order: orderId,
      amount,
      method,
      reference,
      change,
      cashier
    });

    await payment.save();

    // Actualizar estado del pedido
    order.status = 'pagado';
    order.closedAt = new Date();
    await order.save();

    res.status(201).json({
      message: 'Pago registrado exitosamente',
      payment,
      cambio: change
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener pagos por fecha
exports.getPayments = async (req, res) => {
  try {
    const { date } = req.query;
    const filter = {};

    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      
      filter.createdAt = { $gte: startDate, $lte: endDate };
    }

    const payments = await Payment.find(filter)
      .populate('order', 'invoiceNumber tableNumber total')
      .populate('cashier', 'username')
      .sort({ createdAt: -1 });

    res.json(payments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
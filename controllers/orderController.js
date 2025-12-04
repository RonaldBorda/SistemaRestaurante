const Order = require('../models/Order');
const Product = require('../models/Product');

// RF1: Crear nuevo pedido
exports.createOrder = async (req, res) => {
  try {
    const { tableNumber, items, notes } = req.body;
    const waiter = req.user.userId;

    // Verificar productos y calcular precios
    const orderItems = [];
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ error: `Producto ${item.productId} no encontrado` });
      }
      
      if (!product.isAvailable) {
        return res.status(400).json({ error: `Producto ${product.name} no disponible` });
      }

      orderItems.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price,
        subtotal: product.price * item.quantity
      });
    }

    // Crear pedido
    const order = new Order({
      tableNumber,
      waiter,
      items: orderItems,
      notes,
      discount: req.body.discount || 0
    });

    await order.save();

    res.status(201).json({
      message: 'Pedido creado exitosamente',
      order
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// RF2: Cerrar cuenta y generar factura
exports.closeOrder = async (req, res) => {
  try {
    const { orderId, discount } = req.body;
    
    const order = await Order.findById(orderId)
      .populate('waiter', 'username')
      .populate('items.product', 'name');

    if (!order) {
      return res.status(404).json({ error: 'Pedido no encontrado' });
    }

    if (order.status === 'pagado') {
      return res.status(400).json({ error: 'Pedido ya está pagado' });
    }

    // Aplicar descuento si se proporciona
    if (discount !== undefined) {
      order.discount = discount;
    }

    order.status = 'pagado';
    order.closedAt = new Date();
    
    await order.save();

    // Respuesta con factura
    res.json({
      message: 'Cuenta cerrada y factura generada',
      factura: {
        numero: order.invoiceNumber,
        fecha: order.createdAt,
        mesa: order.tableNumber,
        mesero: order.waiter.username,
        items: order.items.map(item => ({
          producto: item.product.name,
          cantidad: item.quantity,
          precio: item.price,
          subtotal: item.subtotal
        })),
        subtotal: order.subtotal,
        descuento: order.discount,
        impuesto: order.tax,
        total: order.total
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener todos los pedidos
exports.getOrders = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    
    if (status) {
      filter.status = status;
    }
    
    const orders = await Order.find(filter)
      .populate('waiter', 'username')
      .populate('items.product', 'name price')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Actualizar estado del pedido
exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    const validStatus = ['pendiente', 'preparando', 'listo', 'entregado', 'pagado', 'cancelado'];
    if (!validStatus.includes(status)) {
      return res.status(400).json({ error: 'Estado inválido' });
    }

    const order = await Order.findByIdAndUpdate(
      orderId,
      { status },
      { new: true }
    ).populate('waiter', 'username');

    if (!order) {
      return res.status(404).json({ error: 'Pedido no encontrado' });
    }

    res.json({
      message: 'Estado actualizado',
      order
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
const Report = require('../models/Report');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const Product = require('../models/Product');

// RF4: Generar reporte del día
exports.generateDailyReport = async (req, res) => {
  try {
    const { date } = req.query;
    const reportDate = date ? new Date(date) : new Date();
    
    // Ajustar fecha para inicio y fin del día
    const startDate = new Date(reportDate);
    startDate.setHours(0, 0, 0, 0);
    
    const endDate = new Date(reportDate);
    endDate.setHours(23, 59, 59, 999);

    // Obtener pedidos del día
    const orders = await Order.find({
      createdAt: { $gte: startDate, $lte: endDate },
      status: 'pagado'
    }).populate('waiter', 'username');

    // Obtener pagos del día
    const payments = await Payment.find({
      createdAt: { $gte: startDate, $lte: endDate }
    });

    // Calcular totales
    const totalVentas = orders.reduce((sum, order) => sum + order.total, 0);
    const totalDescuentos = orders.reduce((sum, order) => sum + order.discount, 0);
    
    // Agrupar por método de pago
    const pagosPorMetodo = {};
    payments.forEach(payment => {
      if (!pagosPorMetodo[payment.method]) {
        pagosPorMetodo[payment.method] = 0;
      }
      pagosPorMetodo[payment.method] += payment.amount;
    });

    // Agrupar por mesero
    const ventasPorMesero = {};
    orders.forEach(order => {
      const mesero = order.waiter.username;
      if (!ventasPorMesero[mesero]) {
        ventasPorMesero[mesero] = 0;
      }
      ventasPorMesero[mesero] += order.total;
    });

    // Crear reporte
    const report = new Report({
      type: 'ventas_diarias',
      date: reportDate,
      data: {
        fecha: reportDate.toISOString().split('T')[0],
        totalVentas,
        totalDescuentos,
        numeroPedidos: orders.length,
        pagosPorMetodo,
        ventasPorMesero,
        detalles: orders.map(order => ({
          factura: order.invoiceNumber,
          mesa: order.tableNumber,
          mesero: order.waiter.username,
          total: order.total,
          fecha: order.createdAt
        }))
      },
      generatedBy: req.user.userId
    });

    await report.save();

    res.json({
      message: 'Reporte diario generado',
      reporte: report.data
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// RF7: Reporte productos más vendidos
exports.getTopProducts = async (req, res) => {
  try {
    const { startDate, endDate, limit = 10 } = req.query;
    
    const filter = { status: 'pagado' };
    
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        filter.createdAt.$gte = start;
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    // Obtener pedidos en el rango
    const orders = await Order.find(filter)
      .populate('items.product', 'name category price');

    // Contar productos vendidos
    const productSales = {};
    
    orders.forEach(order => {
      order.items.forEach(item => {
        if (item.product) {
          const productId = item.product._id.toString();
          const productName = item.product.name;
          
          if (!productSales[productId]) {
            productSales[productId] = {
              id: productId,
              name: productName,
              category: item.product.category,
              cantidad: 0,
              totalVendido: 0
            };
          }
          
          productSales[productId].cantidad += item.quantity;
          productSales[productId].totalVendido += item.subtotal;
        }
      });
    });

    // Convertir a array y ordenar
    const topProducts = Object.values(productSales)
      .sort((a, b) => b.cantidad - a.cantidad)
      .slice(0, parseInt(limit));

    // Opcional: guardar reporte
    const report = new Report({
      type: 'productos_mas_vendidos',
      date: new Date(),
      data: {
        fechaGeneracion: new Date(),
        rangoFechas: { startDate, endDate },
        productos: topProducts,
        totalProductosVendidos: Object.values(productSales).length
      },
      generatedBy: req.user.userId
    });

    await report.save();

    res.json({
      message: 'Reporte de productos más vendidos',
      totalProductos: Object.values(productSales).length,
      topProducts
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener reportes anteriores
exports.getReports = async (req, res) => {
  try {
    const { type } = req.query;
    const filter = {};
    
    if (type) {
      filter.type = type;
    }
    
    const reports = await Report.find(filter)
      .populate('generatedBy', 'username')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(reports);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
const Payment = require('../models/Payment');
const Order = require('../models/Order');

// Create payment
exports.createPayment = async (req, res) => {
  try {
    const { orderId, amount, method, transactionId } = req.body;
    
    // Check if order exists
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    
    // Check if payment already exists
    const existingPayment = await Payment.findOne({ orderId });
    if (existingPayment) {
      return res.status(400).json({ 
        success: false, 
        message: 'Payment already processed for this order' 
      });
    }
    
    // Create payment
    const payment = await Payment.create({
      orderId,
      amount,
      method,
      transactionId: transactionId || `TXN${Date.now()}`,
      status: 'Completed',
    });
    
    // Update order payment status
    order.paymentStatus = 'Paid';
    order.status = 'Completed';
    order.updatedAt = Date.now();
    await order.save();
    
    // Emit socket event
    if (req.app.get('io')) {
      req.app.get('io').emit('paymentCompleted', { payment, order });
    }
    
    res.status(201).json({ 
      success: true, 
      data: payment,
      order: order 
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Get all payments
exports.getAllPayments = async (req, res) => {
  try {
    const { method, status } = req.query;
    let filter = {};
    
    if (method) filter.method = method;
    if (status) filter.status = status;
    
    const payments = await Payment.find(filter)
      .populate({
        path: 'orderId',
        populate: { path: 'items.menuItem' }
      })
      .sort({ createdAt: -1 });
      
    res.status(200).json({ success: true, data: payments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get single payment
exports.getPayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate({
        path: 'orderId',
        populate: { path: 'items.menuItem' }
      });
      
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found' });
    }
    
    res.status(200).json({ success: true, data: payment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get payment by order ID
exports.getPaymentByOrder = async (req, res) => {
  try {
    const payment = await Payment.findOne({ orderId: req.params.orderId })
      .populate({
        path: 'orderId',
        populate: { path: 'items.menuItem' }
      });
      
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found' });
    }
    
    res.status(200).json({ success: true, data: payment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get today's payments
exports.getTodayPayments = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const payments = await Payment.find({
      createdAt: { $gte: today },
      status: 'Completed'
    }).populate('orderId');
    
    const stats = {
      totalPayments: payments.length,
      totalAmount: payments.reduce((sum, payment) => sum + payment.amount, 0),
      byMethod: {
        Cash: payments.filter(p => p.method === 'Cash').reduce((sum, p) => sum + p.amount, 0),
        Card: payments.filter(p => p.method === 'Card').reduce((sum, p) => sum + p.amount, 0),
        UPI: payments.filter(p => p.method === 'UPI').reduce((sum, p) => sum + p.amount, 0),
      },
    };
    
    res.status(200).json({ success: true, data: stats, payments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

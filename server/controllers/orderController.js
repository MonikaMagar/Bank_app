const Order = require('../models/Order');
const KOT = require('../models/KOT');
const MenuItem = require('../models/MenuItem');

// Create new order
exports.createOrder = async (req, res) => {
  try {
    const { tableNo, items } = req.body;
    
    // Calculate totals
    let subtotal = 0;
    const orderItems = [];
    
    for (let item of items) {
      const menuItem = await MenuItem.findById(item.menuItem);
      if (!menuItem) {
        return res.status(404).json({ 
          success: false, 
          message: `Menu item not found: ${item.menuItem}` 
        });
      }
      
      if (!menuItem.availability) {
        return res.status(400).json({ 
          success: false, 
          message: `${menuItem.name} is currently unavailable` 
        });
      }
      
      const itemTotal = menuItem.price * item.quantity;
      subtotal += itemTotal;
      
      orderItems.push({
        menuItem: menuItem._id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: item.quantity,
      });
    }
    
    const tax = subtotal * 0.05; // 5% tax
    const total = subtotal + tax;
    
    const order = await Order.create({
      tableNo,
      items: orderItems,
      subtotal,
      tax,
      total,
      createdBy: req.user ? req.user.id : null,
    });
    
    // Create KOT
    const kotItems = orderItems.map(item => ({
      menuItem: item.menuItem,
      name: item.name,
      quantity: item.quantity,
      status: 'Pending',
    }));
    
    const kot = await KOT.create({
      orderId: order._id,
      tableNo,
      items: kotItems,
    });
    
    // Emit socket event for new KOT
    if (req.app.get('io')) {
      req.app.get('io').emit('newKOT', kot);
    }
    
    res.status(201).json({ 
      success: true, 
      data: order,
      kot: kot 
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Get all orders
exports.getAllOrders = async (req, res) => {
  try {
    const { status, tableNo, paymentStatus } = req.query;
    let filter = {};
    
    if (status) filter.status = status;
    if (tableNo) filter.tableNo = tableNo;
    if (paymentStatus) filter.paymentStatus = paymentStatus;
    
    const orders = await Order.find(filter)
      .populate('items.menuItem')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });
      
    res.status(200).json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get single order
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.menuItem')
      .populate('createdBy', 'name email');
      
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    
    res.status(200).json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update order status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    
    // Emit socket event
    if (req.app.get('io')) {
      req.app.get('io').emit('orderStatusUpdate', order);
    }
    
    res.status(200).json({ success: true, data: order });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Get today's orders for dashboard
exports.getTodayOrders = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const orders = await Order.find({
      createdAt: { $gte: today }
    }).populate('items.menuItem');
    
    const stats = {
      totalOrders: orders.length,
      totalRevenue: orders.reduce((sum, order) => sum + order.total, 0),
      pendingOrders: orders.filter(o => o.status === 'Pending').length,
      completedOrders: orders.filter(o => o.status === 'Completed').length,
    };
    
    res.status(200).json({ success: true, data: stats, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get sales report
exports.getSalesReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let filter = {};
    if (startDate && endDate) {
      filter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    const orders = await Order.find(filter);
    
    const report = {
      totalOrders: orders.length,
      totalRevenue: orders.reduce((sum, order) => sum + order.total, 0),
      totalTax: orders.reduce((sum, order) => sum + order.tax, 0),
      averageOrderValue: orders.length > 0 
        ? orders.reduce((sum, order) => sum + order.total, 0) / orders.length 
        : 0,
      paymentMethods: {
        cash: 0,
        card: 0,
        upi: 0,
      },
    };
    
    res.status(200).json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

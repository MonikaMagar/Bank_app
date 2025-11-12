const KOT = require('../models/KOT');
const Order = require('../models/Order');

// Get all KOTs
exports.getAllKOTs = async (req, res) => {
  try {
    const { status } = req.query;
    let filter = {};
    
    if (status) filter.overallStatus = status;
    
    const kots = await KOT.find(filter)
      .populate('orderId')
      .populate('items.menuItem')
      .sort({ createdAt: -1 });
      
    res.status(200).json({ success: true, data: kots });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get active KOTs (not served)
exports.getActiveKOTs = async (req, res) => {
  try {
    const kots = await KOT.find({
      overallStatus: { $ne: 'Served' }
    })
      .populate('orderId')
      .populate('items.menuItem')
      .sort({ createdAt: 1 });
      
    res.status(200).json({ success: true, data: kots });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get single KOT
exports.getKOT = async (req, res) => {
  try {
    const kot = await KOT.findById(req.params.id)
      .populate('orderId')
      .populate('items.menuItem');
      
    if (!kot) {
      return res.status(404).json({ success: false, message: 'KOT not found' });
    }
    
    res.status(200).json({ success: true, data: kot });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update KOT item status
exports.updateKOTItemStatus = async (req, res) => {
  try {
    const { itemId, status } = req.body;
    
    const kot = await KOT.findById(req.params.id);
    
    if (!kot) {
      return res.status(404).json({ success: false, message: 'KOT not found' });
    }
    
    const item = kot.items.id(itemId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found in KOT' });
    }
    
    item.status = status;
    
    // Check if all items are ready
    const allReady = kot.items.every(item => item.status === 'Ready');
    if (allReady) {
      kot.overallStatus = 'Ready';
      
      // Update order status
      await Order.findByIdAndUpdate(kot.orderId, { 
        status: 'Ready',
        updatedAt: Date.now() 
      });
    } else if (kot.items.some(item => item.status === 'Preparing')) {
      kot.overallStatus = 'Preparing';
      
      await Order.findByIdAndUpdate(kot.orderId, { 
        status: 'Preparing',
        updatedAt: Date.now() 
      });
    }
    
    kot.updatedAt = Date.now();
    await kot.save();
    
    // Emit socket event
    if (req.app.get('io')) {
      req.app.get('io').emit('kotUpdate', kot);
    }
    
    res.status(200).json({ success: true, data: kot });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Update overall KOT status
exports.updateKOTStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const kot = await KOT.findByIdAndUpdate(
      req.params.id,
      { overallStatus: status, updatedAt: Date.now() },
      { new: true, runValidators: true }
    ).populate('orderId');
    
    if (!kot) {
      return res.status(404).json({ success: false, message: 'KOT not found' });
    }
    
    // Update order status
    if (status === 'Served') {
      await Order.findByIdAndUpdate(kot.orderId, { 
        status: 'Served',
        updatedAt: Date.now() 
      });
    }
    
    // Emit socket event
    if (req.app.get('io')) {
      req.app.get('io').emit('kotUpdate', kot);
    }
    
    res.status(200).json({ success: true, data: kot });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

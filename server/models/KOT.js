const mongoose = require('mongoose');

const kotSchema = new mongoose.Schema({
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true,
  },
  tableNo: {
    type: String,
    required: true,
  },
  items: [{
    menuItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MenuItem',
    },
    name: String,
    quantity: Number,
    status: {
      type: String,
      enum: ['Pending', 'Preparing', 'Ready'],
      default: 'Pending',
    },
  }],
  overallStatus: {
    type: String,
    enum: ['Pending', 'Preparing', 'Ready', 'Served'],
    default: 'Pending',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

const KOT = mongoose.model('KOT', kotSchema);
module.exports = KOT;

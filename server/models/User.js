const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['Admin', 'Waiter', 'Kitchen', 'Customer'],
    default: 'Customer',
  },
  otp: {
    type: String,
  },
  otpExpires: {
    type: Date,
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  balance: {
    type: Number,
    default: 0,
  },
  transactionPin: { 
    type: String, 
    required: false 
  },
  notificationsEnabled: {
    type: Boolean,
    default: true, // Notifications are enabled by default
  },
  resetPasswordToken: String,
  resetPasswordExpires: { // Added this field
    type: Date,
  },
});

const User = mongoose.model('User', userSchema);
module.exports = User;
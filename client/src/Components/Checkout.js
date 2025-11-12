import React, { useState } from 'react';
import { motion } from 'framer-motion';
import jsPDF from 'jspdf';
import { orderAPI, paymentAPI } from '../services/api';
import './Checkout.css';

const Checkout = ({ cart, subtotal, tax, total, onBack, onClose, clearCart }) => {
  const [tableNo, setTableNo] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [loading, setLoading] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderData, setOrderData] = useState(null);

  const handlePayment = async () => {
    if (!tableNo || !paymentMethod) {
      alert('Please enter table number and select payment method');
      return;
    }

    try {
      setLoading(true);

      // Create order
      const orderItems = cart.map(item => ({
        menuItem: item._id,
        quantity: item.quantity,
      }));

      const orderResponse = await orderAPI.create({
        tableNo,
        items: orderItems,
      });

      const order = orderResponse.data.data;

      // Create payment
      const paymentResponse = await paymentAPI.create({
        orderId: order._id,
        amount: total,
        method: paymentMethod,
      });

      setOrderData({
        order,
        payment: paymentResponse.data.data,
      });

      setOrderComplete(true);
      
      // Generate PDF receipt
      generatePDFReceipt(order, paymentResponse.data.data);

    } catch (error) {
      console.error('Payment error:', error);
      alert('Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const generatePDFReceipt = (order, payment) => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(20);
    doc.setTextColor(255, 122, 0);
    doc.text('Restaurant POS', 105, 20, { align: 'center' });
    
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text('Payment Receipt', 105, 30, { align: 'center' });
    
    // Order Details
    doc.setFontSize(10);
    doc.text(`Order ID: ${order._id}`, 20, 45);
    doc.text(`Table No: ${order.tableNo}`, 20, 52);
    doc.text(`Date: ${new Date(order.createdAt).toLocaleString()}`, 20, 59);
    doc.text(`Payment Method: ${payment.method}`, 20, 66);
    doc.text(`Transaction ID: ${payment.transactionId}`, 20, 73);
    
    // Line separator
    doc.line(20, 78, 190, 78);
    
    // Items
    doc.setFontSize(11);
    doc.text('Items:', 20, 88);
    
    let yPos = 98;
    cart.forEach((item, index) => {
      doc.setFontSize(10);
      doc.text(`${index + 1}. ${item.name}`, 25, yPos);
      doc.text(`${item.quantity} x ₹${item.price}`, 120, yPos);
      doc.text(`₹${(item.quantity * item.price).toFixed(2)}`, 170, yPos, { align: 'right' });
      yPos += 7;
    });
    
    // Line separator
    doc.line(20, yPos + 5, 190, yPos + 5);
    
    // Totals
    yPos += 15;
    doc.text('Subtotal:', 120, yPos);
    doc.text(`₹${subtotal.toFixed(2)}`, 170, yPos, { align: 'right' });
    
    yPos += 7;
    doc.text('Tax (5%):', 120, yPos);
    doc.text(`₹${tax.toFixed(2)}`, 170, yPos, { align: 'right' });
    
    yPos += 10;
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('Total:', 120, yPos);
    doc.text(`₹${total.toFixed(2)}`, 170, yPos, { align: 'right' });
    
    // Footer
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text('Thank you for dining with us!', 105, yPos + 20, { align: 'center' });
    
    // Save PDF
    doc.save(`receipt-${order._id}.pdf`);
  };

  const handleComplete = () => {
    clearCart();
    onClose();
  };

  if (orderComplete) {
    return (
      <motion.div
        className="checkout-container"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="success-animation">
          <motion.div
            className="success-checkmark"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', duration: 0.6 }}
          >
            ✓
          </motion.div>
          <h2>Payment Successful!</h2>
          <p>Your order has been placed successfully</p>
          <div className="order-info">
            <p><strong>Order ID:</strong> {orderData?.order._id}</p>
            <p><strong>Table No:</strong> {orderData?.order.tableNo}</p>
            <p><strong>Total Amount:</strong> ₹{total.toFixed(2)}</p>
          </div>
          <button className="btn-primary" onClick={handleComplete}>
            Done
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="checkout-container"
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      transition={{ type: 'spring', damping: 25 }}
    >
      <div className="checkout-header">
        <button className="back-btn" onClick={onBack}>← Back</button>
        <h2>Checkout</h2>
        <button className="close-btn" onClick={onClose}>✕</button>
      </div>

      <div className="checkout-content">
        {/* Order Summary */}
        <div className="order-summary-section">
          <h3>Order Summary</h3>
          <div className="summary-items">
            {cart.map((item) => (
              <div key={item._id} className="summary-item">
                <span>{item.name} x {item.quantity}</span>
                <span>₹{(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="summary-totals">
            <div className="summary-row">
              <span>Subtotal:</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Tax (5%):</span>
              <span>₹{tax.toFixed(2)}</span>
            </div>
            <div className="summary-row total">
              <span>Total:</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Table Number */}
        <div className="form-section">
          <label>Table Number</label>
          <input
            type="text"
            placeholder="Enter table number"
            value={tableNo}
            onChange={(e) => setTableNo(e.target.value)}
          />
        </div>

        {/* Payment Method */}
        <div className="form-section">
          <label>Payment Method</label>
          <div className="payment-methods">
            <motion.button
              className={`payment-method-btn ${paymentMethod === 'Cash' ? 'active' : ''}`}
              onClick={() => setPaymentMethod('Cash')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="payment-icon">💵</span>
              <span>Cash</span>
            </motion.button>
            <motion.button
              className={`payment-method-btn ${paymentMethod === 'Card' ? 'active' : ''}`}
              onClick={() => setPaymentMethod('Card')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="payment-icon">💳</span>
              <span>Card</span>
            </motion.button>
            <motion.button
              className={`payment-method-btn ${paymentMethod === 'UPI' ? 'active' : ''}`}
              onClick={() => setPaymentMethod('UPI')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="payment-icon">📱</span>
              <span>UPI</span>
            </motion.button>
          </div>
        </div>

        {/* Pay Button */}
        <button
          className="btn-primary pay-btn"
          onClick={handlePayment}
          disabled={loading || !tableNo || !paymentMethod}
        >
          {loading ? (
            <>
              <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div>
              Processing...
            </>
          ) : (
            `Pay ₹${total.toFixed(2)}`
          )}
        </button>
      </div>
    </motion.div>
  );
};

export default Checkout;

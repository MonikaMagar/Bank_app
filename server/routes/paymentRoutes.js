const express = require('express');
const router = express.Router();
const {
  createPayment,
  getAllPayments,
  getPayment,
  getPaymentByOrder,
  getTodayPayments,
} = require('../controllers/paymentController');

router.post('/', createPayment);
router.get('/', getAllPayments);
router.get('/today', getTodayPayments);
router.get('/order/:orderId', getPaymentByOrder);
router.get('/:id', getPayment);

module.exports = router;

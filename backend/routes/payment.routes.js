const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const { protect, restrictTo } = require('../middlewares/auth');

// Protected routes
router.use(protect);

// Customer routes (allow customer, vendor, and admin to make purchases)
router.post('/create-order', restrictTo('customer', 'vendor', 'admin'), paymentController.createPaymentOrder);
router.post('/verify', restrictTo('customer', 'vendor', 'admin'), paymentController.verifyPayment);

// Get payment details (customer and vendor)
router.get('/order/:orderId', paymentController.getPaymentDetails);

// Admin routes
router.get('/', restrictTo('admin'), paymentController.getAllPayments);

module.exports = router;

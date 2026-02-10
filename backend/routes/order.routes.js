const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const { protect, restrictTo } = require('../middlewares/auth');

// Protected routes
router.use(protect);

// Customer routes (matching frontend expectations) - allow all roles to shop
router.get('/', orderController.getUserOrders);
router.get('/:id', orderController.getOrderById);
router.post('/', orderController.createOrder);
router.patch('/:id/cancel', orderController.cancelOrder);

module.exports = router;

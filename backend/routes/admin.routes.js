const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { protect, restrictTo } = require('../middlewares/auth');

// All admin routes require ADMIN role
router.use(protect, restrictTo('admin'));

// Statistics
router.get('/stats', adminController.getPlatformStats);
router.get('/analytics/revenue', adminController.getRevenueAnalytics);

// User management
router.get('/users', adminController.getAllUsers);
router.patch('/users/:id/toggle-status', adminController.toggleUserStatus);
router.delete('/users/:id', adminController.deleteUser);

// Vendor management
router.get('/vendors', adminController.getAllVendors);
router.patch('/vendors/:id/status', adminController.updateVendorStatus);

// Order management
router.get('/orders', adminController.getAllOrders);

module.exports = router;

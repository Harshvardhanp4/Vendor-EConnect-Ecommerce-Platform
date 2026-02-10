const express = require('express');
const router = express.Router();
const vendorController = require('../controllers/vendor.controller');
const productController = require('../controllers/product.controller');
const variantController = require('../controllers/variant.controller');
const orderController = require('../controllers/order.controller');
const { protect, restrictTo, checkVendorApproval } = require('../middlewares/auth');
const { uploadMultiple, uploadSingle } = require('../middlewares/upload');

// All vendor routes require authentication and VENDOR role
router.use(protect, restrictTo('vendor'));

// Vendor profile routes
router.post('/', vendorController.createVendorProfile);
router.get('/me/profile', vendorController.getMyVendorProfile);
router.put('/profile', checkVendorApproval, uploadSingle('logo'), vendorController.updateVendorProfile);
router.post('/bank-details', checkVendorApproval, vendorController.updateBankDetails);
router.get('/me/stats', checkVendorApproval, vendorController.getVendorStats);

// Vendor product routes (matching frontend expectations)
router.get('/products', checkVendorApproval, productController.getVendorProducts);
router.get('/products/:id', checkVendorApproval, productController.getProductById);
router.post('/products', checkVendorApproval, uploadMultiple('images', 5), productController.createProduct);
router.put('/products/:id', checkVendorApproval, uploadMultiple('images', 5), productController.updateProduct);
router.delete('/products/:id', checkVendorApproval, productController.deleteProduct);

// Vendor product variant routes
router.post('/products/:productId/variants', checkVendorApproval, variantController.createVariant);
router.put('/products/:productId/variants/:variantId', checkVendorApproval, variantController.updateVariant);
router.delete('/products/:productId/variants/:variantId', checkVendorApproval, variantController.deleteVariant);

// Vendor order routes (matching frontend expectations)
router.get('/orders', checkVendorApproval, orderController.getVendorOrders);
router.patch('/orders/:id/status', checkVendorApproval, orderController.updateOrderStatus);

// Public vendor routes (accessible without auth)
router.get('/all', vendorController.getAllVendors);
router.get('/:id', vendorController.getVendorById);

module.exports = router;

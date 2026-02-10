const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const variantController = require('../controllers/variant.controller');
const { protect, restrictTo, checkVendorApproval } = require('../middlewares/auth');

// Public routes
router.get('/', productController.getAllProducts);
router.get('/category/:category', productController.getAllProducts); // For category filtering
router.get('/:id', productController.getProductById);
router.get('/:productId/variants', variantController.getProductVariants);

module.exports = router;

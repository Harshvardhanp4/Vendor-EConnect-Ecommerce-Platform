const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cart.controller');
const { protect, restrictTo } = require('../middlewares/auth');

// All cart routes require authentication (any role can shop)
router.use(protect);

router.get('/', cartController.getCart);
router.post('/items', cartController.addToCart);
router.patch('/items/:productId', cartController.updateCartItem);
router.delete('/items/:productId', cartController.removeFromCart);
router.delete('/', cartController.clearCart);

module.exports = router;

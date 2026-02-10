const cartService = require('../services/cart.service');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse } = require('../utils/response');

// @desc    Get user's cart
// @route   GET /api/cart
// @access  Private
const getCart = asyncHandler(async (req, res) => {
  const cart = await cartService.getOrCreateCart(req.user.id);

  successResponse(res, 200, 'Cart fetched successfully', cart);
});

// @desc    Add item to cart
// @route   POST /api/cart/items
// @access  Private
const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity, variantId } = req.body;
  const cart = await cartService.addToCart(req.user.id, productId, quantity, variantId);

  successResponse(res, 200, 'Item added to cart', cart);
});

// @desc    Update cart item quantity
// @route   PATCH /api/cart/items/:productId
// @access  Private
const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const cart = await cartService.updateCartItemByProductId(req.user.id, req.params.productId, quantity);

  successResponse(res, 200, 'Cart item updated', cart);
});

// @desc    Remove item from cart
// @route   DELETE /api/cart/items/:productId
// @access  Private
const removeFromCart = asyncHandler(async (req, res) => {
  const cart = await cartService.removeFromCartByProductId(req.user.id, req.params.productId);

  successResponse(res, 200, 'Item removed from cart', cart);
});

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = asyncHandler(async (req, res) => {
  const cart = await cartService.clearCart(req.user.id);

  successResponse(res, 200, 'Cart cleared successfully', cart);
});

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
};

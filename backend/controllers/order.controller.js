const orderService = require('../services/order.service');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, paginatedResponse } = require('../utils/response');

// @desc    Create order from cart
// @route   POST /api/orders
// @access  Private (CUSTOMER)
const createOrder = asyncHandler(async (req, res) => {
  const orders = await orderService.createOrder(req.user.id, req.body);

  successResponse(res, 201, 'Order(s) placed successfully', orders);
});

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = asyncHandler(async (req, res) => {
  const vendorId = req.user.vendor ? req.user.vendor.id : null;
  const order = await orderService.getOrderById(
    req.params.id,
    req.user.role === 'vendor' ? vendorId : req.user.id,
    req.user.role
  );

  successResponse(res, 200, 'Order fetched successfully', order);
});

// @desc    Get user's orders
// @route   GET /api/orders/my-orders
// @access  Private (CUSTOMER)
const getUserOrders = asyncHandler(async (req, res) => {
  const result = await orderService.getUserOrders(req.user.id, req.query);

  paginatedResponse(
    res,
    200,
    'Orders fetched successfully',
    result.orders,
    result.pagination
  );
});

// @desc    Get vendor's orders
// @route   GET /api/orders/vendor/orders
// @access  Private (VENDOR)
const getVendorOrders = asyncHandler(async (req, res) => {
  const result = await orderService.getVendorOrders(req.user.vendor.id, req.query);

  paginatedResponse(
    res,
    200,
    'Orders fetched successfully',
    result.orders,
    result.pagination
  );
});

// @desc    Update order status
// @route   PATCH /api/orders/:id/status
// @access  Private (VENDOR)
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, trackingNumber } = req.body;
  const order = await orderService.updateOrderStatus(
    req.params.id,
    req.user.vendor.id,
    status,
    trackingNumber
  );

  successResponse(res, 200, 'Order status updated successfully', order);
});

// @desc    Cancel order
// @route   PATCH /api/orders/:id/cancel
// @access  Private (CUSTOMER)
const cancelOrder = asyncHandler(async (req, res) => {
  const { cancellationReason } = req.body;
  const order = await orderService.cancelOrder(
    req.params.id,
    req.user.id,
    cancellationReason
  );

  successResponse(res, 200, 'Order cancelled successfully', order);
});

module.exports = {
  createOrder,
  getOrderById,
  getUserOrders,
  getVendorOrders,
  updateOrderStatus,
  cancelOrder,
};

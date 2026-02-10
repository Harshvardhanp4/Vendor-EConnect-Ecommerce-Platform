const paymentService = require('../services/payment.service');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, paginatedResponse } = require('../utils/response');

// @desc    Create Razorpay order for payment
// @route   POST /api/payments/create-order
// @access  Private (CUSTOMER)
const createPaymentOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.body;
  const result = await paymentService.createPaymentOrder(req.user.id, orderId);

  successResponse(res, 200, 'Payment order created successfully', result);
});

// @desc    Verify Razorpay payment
// @route   POST /api/payments/verify
// @access  Private (CUSTOMER)
const verifyPayment = asyncHandler(async (req, res) => {
  const result = await paymentService.verifyPayment(req.body);

  successResponse(res, 200, 'Payment verified successfully', result);
});

// @desc    Get payment details for an order
// @route   GET /api/payments/order/:orderId
// @access  Private
const getPaymentDetails = asyncHandler(async (req, res) => {
  const vendorId = req.user.vendor ? req.user.vendor.id : null;
  const payment = await paymentService.getPaymentDetails(
    req.params.orderId,
    req.user.role === 'vendor' ? vendorId : req.user.id,
    req.user.role
  );

  successResponse(res, 200, 'Payment details fetched successfully', payment);
});

// @desc    Get all payments (admin only)
// @route   GET /api/payments
// @access  Private (ADMIN)
const getAllPayments = asyncHandler(async (req, res) => {
  const result = await paymentService.getAllPayments(req.query);

  paginatedResponse(
    res,
    200,
    'Payments fetched successfully',
    result.payments,
    result.pagination
  );
});

module.exports = {
  createPaymentOrder,
  verifyPayment,
  getPaymentDetails,
  getAllPayments,
};

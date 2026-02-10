const adminService = require('../services/admin.service');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, paginatedResponse } = require('../utils/response');

// @desc    Get platform statistics
// @route   GET /api/admin/stats
// @access  Private (ADMIN)
const getPlatformStats = asyncHandler(async (req, res) => {
  const stats = await adminService.getPlatformStats();

  successResponse(res, 200, 'Platform statistics fetched successfully', stats);
});

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (ADMIN)
const getAllUsers = asyncHandler(async (req, res) => {
  const result = await adminService.getAllUsers(req.query);

  paginatedResponse(
    res,
    200,
    'Users fetched successfully',
    result.users,
    result.pagination
  );
});

// @desc    Get all vendors
// @route   GET /api/admin/vendors
// @access  Private (ADMIN)
const getAllVendors = asyncHandler(async (req, res) => {
  const result = await adminService.getAllVendors(req.query);

  paginatedResponse(
    res,
    200,
    'Vendors fetched successfully',
    result.vendors,
    result.pagination
  );
});

// @desc    Update vendor status
// @route   PATCH /api/admin/vendors/:id/status
// @access  Private (ADMIN)
const updateVendorStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const vendor = await adminService.updateVendorStatus(req.params.id, status);

  successResponse(res, 200, 'Vendor status updated successfully', vendor);
});

// @desc    Get all orders
// @route   GET /api/admin/orders
// @access  Private (ADMIN)
const getAllOrders = asyncHandler(async (req, res) => {
  const result = await adminService.getAllOrders(req.query);

  paginatedResponse(
    res,
    200,
    'Orders fetched successfully',
    result.orders,
    result.pagination
  );
});

// @desc    Toggle user active status
// @route   PATCH /api/admin/users/:id/toggle-status
// @access  Private (ADMIN)
const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await adminService.toggleUserStatus(req.params.id);

  successResponse(res, 200, 'User status updated successfully', user);
});

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private (ADMIN)
const deleteUser = asyncHandler(async (req, res) => {
  await adminService.deleteUser(req.params.id);

  successResponse(res, 200, 'User deleted successfully');
});

// @desc    Get revenue analytics
// @route   GET /api/admin/analytics/revenue
// @access  Private (ADMIN)
const getRevenueAnalytics = asyncHandler(async (req, res) => {
  const { period } = req.query;
  const analytics = await adminService.getRevenueAnalytics(period);

  successResponse(res, 200, 'Revenue analytics fetched successfully', analytics);
});

module.exports = {
  getPlatformStats,
  getAllUsers,
  getAllVendors,
  updateVendorStatus,
  getAllOrders,
  toggleUserStatus,
  deleteUser,
  getRevenueAnalytics,
};

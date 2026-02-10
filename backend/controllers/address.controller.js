const addressService = require('../services/address.service');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse } = require('../utils/response');

// @desc    Create new address
// @route   POST /api/users/addresses
// @access  Private
const createAddress = asyncHandler(async (req, res) => {
  const address = await addressService.createAddress(req.user.id, req.body);

  successResponse(res, 201, 'Address created successfully', address);
});

// @desc    Get all user addresses
// @route   GET /api/users/addresses
// @access  Private
const getUserAddresses = asyncHandler(async (req, res) => {
  const addresses = await addressService.getUserAddresses(req.user.id);

  successResponse(res, 200, 'Addresses fetched successfully', addresses);
});

// @desc    Get address by ID
// @route   GET /api/users/addresses/:id
// @access  Private
const getAddressById = asyncHandler(async (req, res) => {
  const address = await addressService.getAddressById(req.params.id, req.user.id);

  successResponse(res, 200, 'Address fetched successfully', address);
});

// @desc    Update address
// @route   PUT /api/users/addresses/:id
// @access  Private
const updateAddress = asyncHandler(async (req, res) => {
  const address = await addressService.updateAddress(req.params.id, req.user.id, req.body);

  successResponse(res, 200, 'Address updated successfully', address);
});

// @desc    Delete address
// @route   DELETE /api/users/addresses/:id
// @access  Private
const deleteAddress = asyncHandler(async (req, res) => {
  await addressService.deleteAddress(req.params.id, req.user.id);

  successResponse(res, 200, 'Address deleted successfully');
});

// @desc    Set default address
// @route   PATCH /api/users/addresses/:id/default
// @access  Private
const setDefaultAddress = asyncHandler(async (req, res) => {
  const address = await addressService.setDefaultAddress(req.params.id, req.user.id);

  successResponse(res, 200, 'Default address set successfully', address);
});

module.exports = {
  createAddress,
  getUserAddresses,
  getAddressById,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
};

const vendorService = require('../services/vendor.service');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, paginatedResponse } = require('../utils/response');
const { uploadImage } = require('../utils/cloudinary');

// @desc    Create vendor profile
// @route   POST /api/vendors
// @access  Private (VENDOR role)
const createVendorProfile = asyncHandler(async (req, res) => {
  const vendor = await vendorService.createVendorProfile(req.user.id, req.body);

  successResponse(res, 201, 'Vendor profile created successfully. Awaiting admin approval.', vendor);
});

// @desc    Update vendor profile
// @route   PUT /api/vendors/profile
// @access  Private (VENDOR role)
const updateVendorProfile = asyncHandler(async (req, res) => {
  let updateData = { ...req.body };

  // Handle logo upload
  if (req.file) {
    const logoUrl = await uploadImage(req.file.buffer, 'vendors');
    updateData.logo = logoUrl.secure_url;
  }

  const vendor = await vendorService.updateVendorProfile(req.user.vendor.id, updateData);

  successResponse(res, 200, 'Vendor profile updated successfully', vendor);
});

// @desc    Get my vendor profile
// @route   GET /api/vendors/me
// @access  Private (VENDOR role)
const getMyVendorProfile = asyncHandler(async (req, res) => {
  const vendor = await vendorService.getMyVendorProfile(req.user.id);

  successResponse(res, 200, 'Vendor profile fetched successfully', vendor);
});

// @desc    Get vendor by ID
// @route   GET /api/vendors/:id
// @access  Public
const getVendorById = asyncHandler(async (req, res) => {
  const vendor = await vendorService.getVendorById(req.params.id);

  successResponse(res, 200, 'Vendor fetched successfully', vendor);
});

// @desc    Get all vendors
// @route   GET /api/vendors
// @access  Public
const getAllVendors = asyncHandler(async (req, res) => {
  const result = await vendorService.getAllVendors(req.query);

  paginatedResponse(
    res,
    200,
    'Vendors fetched successfully',
    result.vendors,
    result.pagination
  );
});

// @desc    Update bank details
// @route   POST /api/vendors/bank-details
// @access  Private (VENDOR role)
const updateBankDetails = asyncHandler(async (req, res) => {
  const bankDetails = await vendorService.updateBankDetails(
    req.user.vendor.id,
    req.body
  );

  successResponse(res, 200, 'Bank details updated successfully', bankDetails);
});

// @desc    Get vendor statistics
// @route   GET /api/vendors/stats
// @access  Private (VENDOR role)
const getVendorStats = asyncHandler(async (req, res) => {
  const stats = await vendorService.getVendorStats(req.user.vendor.id);

  successResponse(res, 200, 'Vendor statistics fetched successfully', stats);
});

module.exports = {
  createVendorProfile,
  updateVendorProfile,
  getMyVendorProfile,
  getVendorById,
  getAllVendors,
  updateBankDetails,
  getVendorStats,
};

const productService = require('../services/product.service');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, paginatedResponse } = require('../utils/response');
const { uploadMultipleImages } = require('../utils/cloudinary');
const AppError = require('../utils/AppError');

// @desc    Create product
// @route   POST /api/vendor/products
// @access  Private (VENDOR)
const createProduct = asyncHandler(async (req, res) => {
  let imageUrls = [];

  // Handle image uploads
  if (req.files && req.files.length > 0) {
    const imageBuffers = req.files.map((file) => file.buffer);
    imageUrls = await uploadMultipleImages(imageBuffers, 'products');
  }

  // Add images to product data
  const productData = {
    ...req.body,
    images: imageUrls,
  };

  const product = await productService.createProduct(req.user.vendor.id, productData);

  successResponse(res, 201, 'Product created successfully', product);
});

// @desc    Get all products
// @route   GET /api/products
// @access  Public
const getAllProducts = asyncHandler(async (req, res) => {
  const result = await productService.getAllProducts(req.query);

  paginatedResponse(
    res,
    200,
    'Products fetched successfully',
    result.products,
    result.pagination
  );
});

// @desc    Get product by ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = asyncHandler(async (req, res) => {
  const product = await productService.getProductById(req.params.id);

  successResponse(res, 200, 'Product fetched successfully', product);
});

// @desc    Get product by slug
// @route   GET /api/products/slug/:slug
// @access  Public
const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await productService.getProductBySlug(req.params.slug);

  successResponse(res, 200, 'Product fetched successfully', product);
});

// @desc    Update product
// @route   PUT /api/vendor/products/:id
// @access  Private (VENDOR)
const updateProduct = asyncHandler(async (req, res) => {
  let updateData = { ...req.body };

  // Handle new image uploads
  if (req.files && req.files.length > 0) {
    const imageBuffers = req.files.map((file) => file.buffer);
    const newImageUrls = await uploadMultipleImages(imageBuffers, 'products');

    // If there are existing images in the request body, append new ones
    const existingImages = req.body.existingImages
      ? JSON.parse(req.body.existingImages)
      : [];
    updateData.images = [...existingImages, ...newImageUrls];
  }

  const product = await productService.updateProduct(
    req.params.id,
    req.user.vendor.id,
    updateData
  );

  successResponse(res, 200, 'Product updated successfully', product);
});

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private (VENDOR)
const deleteProduct = asyncHandler(async (req, res) => {
  await productService.deleteProduct(req.params.id, req.user.vendor.id);

  successResponse(res, 200, 'Product deleted successfully');
});

// @desc    Get vendor's products
// @route   GET /api/products/vendor/my-products
// @access  Private (VENDOR)
const getVendorProducts = asyncHandler(async (req, res) => {
  const result = await productService.getVendorProducts(
    req.user.vendor.id,
    req.query
  );

  paginatedResponse(
    res,
    200,
    'Vendor products fetched successfully',
    result.products,
    result.pagination
  );
});

// @desc    Update product stock
// @route   PATCH /api/products/:id/stock
// @access  Private (VENDOR)
const updateStock = asyncHandler(async (req, res) => {
  const { stock } = req.body;
  const product = await productService.updateStock(
    req.params.id,
    req.user.vendor.id,
    stock
  );

  successResponse(res, 200, 'Product stock updated successfully', product);
});

// @desc    Toggle product status
// @route   PATCH /api/products/:id/toggle-status
// @access  Private (VENDOR)
const toggleProductStatus = asyncHandler(async (req, res) => {
  const product = await productService.toggleProductStatus(
    req.params.id,
    req.user.vendor.id
  );

  successResponse(res, 200, 'Product status updated successfully', product);
});

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  getProductBySlug,
  updateProduct,
  deleteProduct,
  getVendorProducts,
  updateStock,
  toggleProductStatus,
};

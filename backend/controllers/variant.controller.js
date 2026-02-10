const prisma = require('../config/database');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse } = require('../utils/response');
const AppError = require('../utils/AppError');

// @desc    Get product variants
// @route   GET /api/products/:productId/variants
// @access  Public
const getProductVariants = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  const variants = await prisma.productVariant.findMany({
    where: {
      productId,
      isActive: true,
    },
    orderBy: {
      createdAt: 'asc',
    },
  });

  successResponse(res, 200, 'Product variants fetched successfully', variants);
});

// @desc    Create product variant
// @route   POST /api/vendors/products/:productId/variants
// @access  Private (VENDOR)
const createVariant = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { name, type, price, stock, sku } = req.body;

  // Verify product belongs to vendor
  const product = await prisma.product.findFirst({
    where: {
      id: productId,
      vendorId: req.user.vendor.id,
    },
  });

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const variant = await prisma.productVariant.create({
    data: {
      productId,
      name,
      type,
      price: price || null,
      stock: stock || 0,
      sku: sku || null,
    },
  });

  // Update product hasVariants flag
  await prisma.product.update({
    where: { id: productId },
    data: { hasVariants: true },
  });

  successResponse(res, 201, 'Product variant created successfully', variant);
});

// @desc    Update product variant
// @route   PUT /api/vendors/products/:productId/variants/:variantId
// @access  Private (VENDOR)
const updateVariant = asyncHandler(async (req, res) => {
  const { productId, variantId } = req.params;
  const { name, type, price, stock, sku, isActive } = req.body;

  // Verify product belongs to vendor
  const product = await prisma.product.findFirst({
    where: {
      id: productId,
      vendorId: req.user.vendor.id,
    },
  });

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const variant = await prisma.productVariant.update({
    where: { id: variantId },
    data: {
      ...(name && { name }),
      ...(type && { type }),
      ...(price !== undefined && { price }),
      ...(stock !== undefined && { stock }),
      ...(sku && { sku }),
      ...(isActive !== undefined && { isActive }),
    },
  });

  successResponse(res, 200, 'Product variant updated successfully', variant);
});

// @desc    Delete product variant
// @route   DELETE /api/vendors/products/:productId/variants/:variantId
// @access  Private (VENDOR)
const deleteVariant = asyncHandler(async (req, res) => {
  const { productId, variantId } = req.params;

  // Verify product belongs to vendor
  const product = await prisma.product.findFirst({
    where: {
      id: productId,
      vendorId: req.user.vendor.id,
    },
  });

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  await prisma.productVariant.delete({
    where: { id: variantId },
  });

  // Check if product still has variants
  const remainingVariants = await prisma.productVariant.count({
    where: { productId },
  });

  if (remainingVariants === 0) {
    await prisma.product.update({
      where: { id: productId },
      data: { hasVariants: false },
    });
  }

  successResponse(res, 200, 'Product variant deleted successfully', null);
});

module.exports = {
  getProductVariants,
  createVariant,
  updateVariant,
  deleteVariant,
};

const categoryService = require('../services/category.service');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse } = require('../utils/response');

// @desc    Create category
// @route   POST /api/categories
// @access  Private (ADMIN)
const createCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.createCategory(req.body);

  successResponse(res, 201, 'Category created successfully', category);
});

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
const getAllCategories = asyncHandler(async (req, res) => {
  const categories = await categoryService.getAllCategories(req.query);

  successResponse(res, 200, 'Categories fetched successfully', categories);
});

// @desc    Get category by ID
// @route   GET /api/categories/:id
// @access  Public
const getCategoryById = asyncHandler(async (req, res) => {
  const category = await categoryService.getCategoryById(req.params.id);

  successResponse(res, 200, 'Category fetched successfully', category);
});

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private (ADMIN)
const updateCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.updateCategory(req.params.id, req.body);

  successResponse(res, 200, 'Category updated successfully', category);
});

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private (ADMIN)
const deleteCategory = asyncHandler(async (req, res) => {
  await categoryService.deleteCategory(req.params.id);

  successResponse(res, 200, 'Category deleted successfully');
});

module.exports = {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
};

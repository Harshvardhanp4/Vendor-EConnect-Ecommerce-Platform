const prisma = require('../config/database');
const AppError = require('../utils/AppError');

class CategoryService {
  // Create category (admin only)
  async createCategory(categoryData) {
    const { name, slug, description, image } = categoryData;

    // Check if category exists
    const existingCategory = await prisma.category.findFirst({
      where: {
        OR: [
          { name: { equals: name, mode: 'insensitive' } },
          { slug },
        ],
      },
    });

    if (existingCategory) {
      throw new AppError('Category with this name or slug already exists', 400);
    }

    const category = await prisma.category.create({
      data: {
        name,
        slug: slug || name.toLowerCase().replace(/\s+/g, '-'),
        description,
        image,
      },
    });

    return category;
  }

  // Get all categories
  async getAllCategories(filters = {}) {
    const { isActive } = filters;

    const where = {
      ...(isActive !== undefined && { isActive: isActive === 'true' }),
    };

    const categories = await prisma.category.findMany({
      where,
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },
    });

    return categories;
  }

  // Get category by ID
  async getCategoryById(categoryId) {
    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },
    });

    if (!category) {
      throw new AppError('Category not found', 404);
    }

    return category;
  }

  // Update category
  async updateCategory(categoryId, updateData) {
    const category = await prisma.category.update({
      where: { id: categoryId },
      data: updateData,
    });

    return category;
  }

  // Delete category
  async deleteCategory(categoryId) {
    // Check if category has products
    const productCount = await prisma.product.count({
      where: { categoryId },
    });

    if (productCount > 0) {
      throw new AppError('Cannot delete category with existing products', 400);
    }

    await prisma.category.delete({
      where: { id: categoryId },
    });

    return true;
  }
}

module.exports = new CategoryService();

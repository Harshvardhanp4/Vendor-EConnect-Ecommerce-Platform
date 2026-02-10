const prisma = require('../config/database');
const AppError = require('../utils/AppError');

class ProductService {
  // Create product (vendor only)
  async createProduct(vendorId, productData) {
    const {
      categoryId,
      name,
      slug,
      description,
      price,
      sellingPrice,
      comparePrice,
      costPrice,
      sku,
      barcode,
      stock,
      lowStockAlert,
      images,
      weight,
      dimensions,
      tags,
      isFeatured,
    } = productData;

    // Verify category exists
    const category = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!category) {
      throw new AppError('Category not found', 404);
    }

    // Generate unique slug if not provided
    const productSlug = slug || `${name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`;

    // Check if slug is unique
    const existingProduct = await prisma.product.findUnique({
      where: { slug: productSlug },
    });

    if (existingProduct) {
      throw new AppError('Product with this slug already exists', 400);
    }

    // Create product
    const product = await prisma.product.create({
      data: {
        vendorId,
        categoryId,
        name,
        slug: productSlug,
        description,
        price: parseFloat(price),
        sellingPrice: sellingPrice ? parseFloat(sellingPrice) : null,
        comparePrice: comparePrice ? parseFloat(comparePrice) : null,
        costPrice: costPrice ? parseFloat(costPrice) : null,
        sku,
        barcode,
        stock: parseInt(stock) || 0,
        lowStockAlert: parseInt(lowStockAlert) || 10,
        images: images || [],
        weight: weight ? parseFloat(weight) : null,
        dimensions,
        tags: tags || [],
        isFeatured: isFeatured || false,
      },
      include: {
        category: true,
        vendor: {
          select: {
            id: true,
            businessName: true,
            rating: true,
          },
        },
      },
    });

    return product;
  }

  // Get all products with filters
  async getAllProducts(filters = {}) {
    const {
      page = 1,
      limit = 12,
      search = '',
      categoryId = '',
      vendorId = '',
      minPrice = 0,
      maxPrice = 999999,
      sortBy = 'createdAt',
      order = 'desc',
      isActive = '',
      isFeatured = '',
    } = filters;

    const skip = (page - 1) * limit;

    // Build where clause - only show products from approved vendors
    const where = {
      ...(categoryId && { categoryId }),
      ...(vendorId && { vendorId }),
      vendor: {
        status: 'APPROVED',
      },
      price: {
        gte: parseFloat(minPrice),
        ...(maxPrice && { lte: parseFloat(maxPrice) }),
      },
      ...(isActive !== '' && { isActive: isActive === 'true' }),
      ...(isFeatured !== '' && { isFeatured: isFeatured === 'true' }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
          { tags: { has: search } },
        ],
      }),
    };

    // Get products
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { [sortBy]: order },
        include: {
          category: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          vendor: {
            select: {
              id: true,
              businessName: true,
              rating: true,
              logo: true,
            },
          },
          variants: {
            where: { isActive: true },
            select: {
              id: true,
              name: true,
              type: true,
              price: true,
              stock: true,
            },
          },
        },
      }),
      prisma.product.count({ where }),
    ]);

    return {
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
      },
    };
  }

  // Get product by ID
  async getProductById(productId) {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        category: true,
        vendor: {
          select: {
            id: true,
            businessName: true,
            businessEmail: true,
            businessPhone: true,
            description: true,
            logo: true,
            rating: true,
            isVerified: true,
          },
        },
        variants: {
          where: { isActive: true },
          orderBy: { createdAt: 'asc' },
        },
        reviews: {
          take: 5,
          orderBy: { createdAt: 'desc' },
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    return product;
  }

  // Get product by slug
  async getProductBySlug(slug) {
    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        vendor: {
          select: {
            id: true,
            businessName: true,
            businessEmail: true,
            businessPhone: true,
            description: true,
            logo: true,
            rating: true,
            isVerified: true,
          },
        },
        variants: {
          where: { isActive: true },
          orderBy: { createdAt: 'asc' },
        },
        reviews: {
          take: 5,
          orderBy: { createdAt: 'desc' },
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    return product;
  }

  // Update product (vendor only - their own products)
  async updateProduct(productId, vendorId, updateData) {
    // Verify product belongs to vendor
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    if (product.vendorId !== vendorId) {
      throw new AppError('You are not authorized to update this product', 403);
    }

    // Transform data types
    const transformedData = { ...updateData };

    // Convert numeric fields from strings to floats
    if (transformedData.price !== undefined) {
      transformedData.price = parseFloat(transformedData.price);
    }
    if (transformedData.sellingPrice !== undefined) {
      transformedData.sellingPrice = transformedData.sellingPrice ? parseFloat(transformedData.sellingPrice) : null;
    }
    if (transformedData.costPrice !== undefined) {
      transformedData.costPrice = transformedData.costPrice ? parseFloat(transformedData.costPrice) : null;
    }
    if (transformedData.comparePrice !== undefined) {
      transformedData.comparePrice = transformedData.comparePrice ? parseFloat(transformedData.comparePrice) : null;
    }
    if (transformedData.stock !== undefined) {
      transformedData.stock = parseInt(transformedData.stock) || 0;
    }
    if (transformedData.lowStockAlert !== undefined) {
      transformedData.lowStockAlert = parseInt(transformedData.lowStockAlert) || 10;
    }
    if (transformedData.weight !== undefined) {
      transformedData.weight = transformedData.weight ? parseFloat(transformedData.weight) : null;
    }

    // Update product
    const updatedProduct = await prisma.product.update({
      where: { id: productId },
      data: transformedData,
      include: {
        category: true,
        vendor: {
          select: {
            id: true,
            businessName: true,
          },
        },
      },
    });

    return updatedProduct;
  }

  // Delete product (vendor only - their own products)
  async deleteProduct(productId, vendorId) {
    // Verify product belongs to vendor
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    if (product.vendorId !== vendorId) {
      throw new AppError('You are not authorized to delete this product', 403);
    }

    await prisma.product.delete({
      where: { id: productId },
    });

    return true;
  }

  // Get vendor's products
  async getVendorProducts(vendorId, filters = {}) {
    const { page = 1, limit = 10, isActive = '' } = filters;
    const skip = (page - 1) * limit;

    const where = {
      vendorId,
      ...(isActive !== '' && { isActive: isActive === 'true' }),
    };

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          category: {
            select: {
              name: true,
            },
          },
        },
      }),
      prisma.product.count({ where }),
    ]);

    return {
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
      },
    };
  }

  // Update product stock
  async updateStock(productId, vendorId, stock) {
    const product = await this.updateProduct(productId, vendorId, {
      stock: parseInt(stock),
    });

    return product;
  }

  // Toggle product active status
  async toggleProductStatus(productId, vendorId) {
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    if (product.vendorId !== vendorId) {
      throw new AppError('You are not authorized to modify this product', 403);
    }

    const updatedProduct = await prisma.product.update({
      where: { id: productId },
      data: {
        isActive: !product.isActive,
      },
    });

    return updatedProduct;
  }
}

module.exports = new ProductService();

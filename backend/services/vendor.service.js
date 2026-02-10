const prisma = require('../config/database');
const AppError = require('../utils/AppError');

class VendorService {
  // Create vendor profile (during registration or after)
  async createVendorProfile(userId, vendorData) {
    const {
      businessName,
      businessEmail,
      businessPhone,
      description,
      gstNumber,
      panNumber,
    } = vendorData;

    // Check if vendor profile already exists
    const existingVendor = await prisma.vendor.findUnique({
      where: { userId },
    });

    if (existingVendor) {
      throw new AppError('Vendor profile already exists', 400);
    }

    // Check if business email is unique
    if (businessEmail) {
      const emailExists = await prisma.vendor.findUnique({
        where: { businessEmail },
      });

      if (emailExists) {
        throw new AppError('Business email already in use', 400);
      }
    }

    // Create vendor profile
    const vendor = await prisma.vendor.create({
      data: {
        userId,
        businessName,
        businessEmail,
        businessPhone,
        description,
        gstNumber,
        panNumber,
        status: 'PENDING', // Requires admin approval
      },
      include: {
        user: {
          select: {
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return vendor;
  }

  // Update vendor profile
  async updateVendorProfile(vendorId, updateData) {
    const vendor = await prisma.vendor.update({
      where: { id: vendorId },
      data: updateData,
      include: {
        user: {
          select: {
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return vendor;
  }

  // Get vendor by ID
  async getVendorById(vendorId) {
    const vendor = await prisma.vendor.findUnique({
      where: { id: vendorId },
      include: {
        user: {
          select: {
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
        bankDetails: true,
        _count: {
          select: {
            products: true,
            orders: true,
          },
        },
      },
    });

    if (!vendor) {
      throw new AppError('Vendor not found', 404);
    }

    return vendor;
  }

  // Get all vendors with pagination and filters
  async getAllVendors(filters = {}) {
    const {
      page = 1,
      limit = 10,
      search = '',
      status = '',
      sortBy = 'createdAt',
      order = 'desc',
    } = filters;

    const skip = (page - 1) * limit;

    // Build where clause
    const where = {
      ...(status && { status }),
      ...(search && {
        OR: [
          { businessName: { contains: search, mode: 'insensitive' } },
          { businessEmail: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    // Get vendors
    const [vendors, total] = await Promise.all([
      prisma.vendor.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { [sortBy]: order },
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          _count: {
            select: {
              products: true,
            },
          },
        },
      }),
      prisma.vendor.count({ where }),
    ]);

    return {
      vendors,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
      },
    };
  }

  // Get vendor's own profile
  async getMyVendorProfile(userId) {
    const vendor = await prisma.vendor.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
        bankDetails: true,
        _count: {
          select: {
            products: true,
            orders: true,
          },
        },
      },
    });

    if (!vendor) {
      throw new AppError('Vendor profile not found', 404);
    }

    return vendor;
  }

  // Add or update bank details
  async updateBankDetails(vendorId, bankData) {
    const { accountName, accountNumber, ifscCode, bankName, branch } = bankData;

    // Check if bank details exist
    const existingBankDetails = await prisma.bankDetails.findUnique({
      where: { vendorId },
    });

    let bankDetails;

    if (existingBankDetails) {
      // Update existing bank details
      bankDetails = await prisma.bankDetails.update({
        where: { vendorId },
        data: {
          accountName,
          accountNumber,
          ifscCode,
          bankName,
          branch,
        },
      });
    } else {
      // Create new bank details
      bankDetails = await prisma.bankDetails.create({
        data: {
          vendorId,
          accountName,
          accountNumber,
          ifscCode,
          bankName,
          branch,
        },
      });
    }

    return bankDetails;
  }

  // Get vendor statistics
  async getVendorStats(vendorId) {
    const [
      totalProducts,
      activeProducts,
      totalOrders,
      pendingOrders,
      totalRevenue,
    ] = await Promise.all([
      prisma.product.count({
        where: { vendorId },
      }),
      prisma.product.count({
        where: { vendorId, isActive: true },
      }),
      prisma.order.count({
        where: { vendorId },
      }),
      prisma.order.count({
        where: { vendorId, status: { in: ['PLACED', 'CONFIRMED'] } },
      }),
      prisma.order.aggregate({
        where: {
          vendorId,
          status: { notIn: ['CANCELLED'] },
        },
        _sum: {
          totalAmount: true,
        },
      }),
    ]);

    return {
      totalProducts,
      activeProducts,
      totalOrders,
      pendingOrders,
      totalRevenue: totalRevenue._sum.totalAmount || 0,
    };
  }
}

module.exports = new VendorService();

const prisma = require('../config/database');
const AppError = require('../utils/AppError');

class AdminService {
  // Get platform statistics
  async getPlatformStats() {
    const [
      totalUsers,
      totalVendors,
      pendingVendors,
      approvedVendors,
      totalProducts,
      totalOrders,
      totalRevenue,
      todayOrders,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.vendor.count(),
      prisma.vendor.count({ where: { status: 'PENDING' } }),
      prisma.vendor.count({ where: { status: 'APPROVED' } }),
      prisma.product.count(),
      prisma.order.count(),
      prisma.order.aggregate({
        where: { status: { notIn: ['CANCELLED'] } },
        _sum: { totalAmount: true },
      }),
      prisma.order.count({
        where: {
          createdAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      }),
    ]);

    return {
      totalUsers,
      totalVendors,
      pendingVendors,
      approvedVendors,
      totalProducts,
      totalOrders,
      totalRevenue: totalRevenue._sum.totalAmount || 0,
      todayOrders,
    };
  }

  // Get all users
  async getAllUsers(filters = {}) {
    const { page = 1, limit = 10, role = '', search = '' } = filters;
    const skip = (page - 1) * limit;

    const where = {
      ...(role && { role }),
      ...(search && {
        OR: [
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          role: true,
          isActive: true,
          emailVerified: true,
          createdAt: true,
        },
      }),
      prisma.user.count({ where }),
    ]);

    return {
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
      },
    };
  }

  // Get all vendors with filters
  async getAllVendors(filters = {}) {
    const { page = 1, limit = 10, status = '', search = '' } = filters;
    const skip = (page - 1) * limit;

    const where = {
      ...(status && { status }),
      ...(search && {
        OR: [
          { businessName: { contains: search, mode: 'insensitive' } },
          { businessEmail: { contains: search, mode: 'insensitive' } },
          {
            user: {
              OR: [
                { firstName: { contains: search, mode: 'insensitive' } },
                { lastName: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
              ],
            }
          },
        ],
      }),
    };

    const [vendors, total] = await Promise.all([
      prisma.vendor.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
          _count: {
            select: { products: true },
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

  // Manage vendor approval
  async updateVendorStatus(vendorId, status, adminNote = null) {
    const validStatuses = ['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'];

    if (!validStatuses.includes(status)) {
      throw new AppError('Invalid status', 400);
    }

    // First get the vendor to access userId
    const existingVendor = await prisma.vendor.findUnique({
      where: { id: vendorId },
      select: { userId: true },
    });

    if (!existingVendor) {
      throw new AppError('Vendor not found', 404);
    }

    // Update vendor status using a transaction to ensure both updates succeed or fail together
    const vendor = await prisma.$transaction(async (tx) => {
      // Update vendor status
      const updatedVendor = await tx.vendor.update({
        where: { id: vendorId },
        data: {
          status,
          ...(status === 'APPROVED' && { isVerified: true }),
        },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              role: true,
            },
          },
        },
      });

      // If approved, update user role to VENDOR
      if (status === 'APPROVED') {
        await tx.user.update({
          where: { id: existingVendor.userId },
          data: { role: 'VENDOR' },
        });
        // Update the returned vendor object to reflect the role change
        updatedVendor.user.role = 'VENDOR';
      }

      // If rejected or suspended, change user role back to customer if it was vendor
      if ((status === 'REJECTED' || status === 'SUSPENDED') && updatedVendor.user.role === 'vendor') {
        await prisma.user.update({
          where: { id: updatedVendor.userId },
          data: { role: 'customer' },
        });
        updatedVendor.user.role = 'customer';
      }

      return updatedVendor;
    });

    // TODO: Send email notification to vendor

    return vendor;
  }

  // Get all orders (admin view)
  async getAllOrders(filters = {}) {
    const { page = 1, limit = 10, status = '' } = filters;
    const skip = (page - 1) * limit;

    const where = {
      ...(status && { status }),
    };

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          vendor: {
            select: {
              businessName: true,
            },
          },
          payment: {
            select: {
              status: true,
              amount: true,
            },
          },
        },
      }),
      prisma.order.count({ where }),
    ]);

    return {
      orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
      },
    };
  }

  // Toggle user active status
  async toggleUserStatus(userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    if (user.role === 'admin') {
      throw new AppError('Cannot deactivate admin users', 403);
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        isActive: !user.isActive,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
      },
    });

    return updatedUser;
  }

  // Delete user (soft delete - deactivate)
  async deleteUser(userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    if (user.role === 'admin') {
      throw new AppError('Cannot delete admin users', 403);
    }

    await prisma.user.update({
      where: { id: userId },
      data: {
        isActive: false,
      },
    });

    return true;
  }

  // Get revenue analytics
  async getRevenueAnalytics(period = 'month') {
    const now = new Date();
    let startDate;

    switch (period) {
      case 'week':
        startDate = new Date(now.setDate(now.getDate() - 7));
        break;
      case 'month':
        startDate = new Date(now.setMonth(now.getMonth() - 1));
        break;
      case 'year':
        startDate = new Date(now.setFullYear(now.getFullYear() - 1));
        break;
      default:
        startDate = new Date(now.setMonth(now.getMonth() - 1));
    }

    const orders = await prisma.order.findMany({
      where: {
        createdAt: {
          gte: startDate,
        },
        status: {
          notIn: ['CANCELLED'],
        },
      },
      select: {
        totalAmount: true,
        createdAt: true,
      },
    });

    // Group by date
    const revenueByDate = {};
    orders.forEach((order) => {
      const date = order.createdAt.toISOString().split('T')[0];
      if (!revenueByDate[date]) {
        revenueByDate[date] = 0;
      }
      revenueByDate[date] += order.totalAmount;
    });

    return revenueByDate;
  }
}

module.exports = new AdminService();

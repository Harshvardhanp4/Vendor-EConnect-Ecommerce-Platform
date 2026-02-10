const { verifyToken } = require('../utils/jwt');
const prisma = require('../config/database');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// Protect routes - verify JWT token
const protect = asyncHandler(async (req, res, next) => {
  let token;

  // Get token from header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  // Check if token exists
  if (!token) {
    return next(new AppError('Not authorized to access this route', 401));
  }

  // Verify token
  const decoded = verifyToken(token);

  if (!decoded) {
    return next(new AppError('Invalid or expired token', 401));
  }

  // Get user from database
  const user = await prisma.user.findUnique({
    where: { id: decoded.userId },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      isActive: true,
      vendor: {
        select: {
          id: true,
          status: true,
        },
      },
    },
  });

  console.log('👤 User authenticated:', user.email, '| Role from DB:', user.role);

  if (!user) {
    return next(new AppError('User no longer exists', 401));
  }

  if (!user.isActive) {
    return next(new AppError('User account is deactivated', 401));
  }

  // Attach user to request
  req.user = user;
  next();
});

// Restrict routes to specific roles
const restrictTo = (...roles) => {
  return (req, res, next) => {
    console.log('🔍 RestrictTo Check - User Role:', req.user.role, '| Allowed Roles:', roles);
    if (!roles.includes(req.user.role)) {
      console.log('❌ Access Denied - Role mismatch');
      return next(
        new AppError('You do not have permission to perform this action', 403)
      );
    }
    console.log('✅ Access Granted');
    next();
  };
};

// Check if vendor is approved
const checkVendorApproval = asyncHandler(async (req, res, next) => {
  if (req.user.role !== 'vendor') {
    return next();
  }

  if (!req.user.vendor) {
    return next(new AppError('Vendor profile not found', 404));
  }

  if (req.user.vendor.status !== 'APPROVED') {
    return next(
      new AppError(
        `Vendor account is ${req.user.vendor.status.toLowerCase()}. Please wait for admin approval.`,
        403
      )
    );
  }

  next();
});

module.exports = {
  protect,
  restrictTo,
  checkVendorApproval,
};

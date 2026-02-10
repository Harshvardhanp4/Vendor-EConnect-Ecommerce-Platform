const Razorpay = require('razorpay');
const crypto = require('crypto');
const prisma = require('../config/database');
const AppError = require('../utils/AppError');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

class PaymentService {
  // Create Razorpay order for payment
  async createPaymentOrder(userId, orderId) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        payment: true,
        user: true,
      },
    });

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    if (order.userId !== userId) {
      throw new AppError('Unauthorized', 403);
    }

    if (order.payment && order.payment.status === 'SUCCESS') {
      throw new AppError('Order already paid', 400);
    }

    // Create Razorpay order
    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(order.totalAmount * 100), // Convert to paise
      currency: 'INR',
      receipt: order.orderNumber,
      notes: {
        orderId: order.id,
        orderNumber: order.orderNumber,
        userId: order.userId,
      },
    });

    // Create or update payment record
    let payment;

    if (order.payment) {
      payment = await prisma.payment.update({
        where: { id: order.payment.id },
        data: {
          transactionId: razorpayOrder.id,
          paymentDetails: razorpayOrder,
        },
      });
    } else {
      payment = await prisma.payment.create({
        data: {
          orderId: order.id,
          paymentMethod: 'CARD',
          paymentGateway: 'RAZORPAY',
          transactionId: razorpayOrder.id,
          amount: order.totalAmount,
          currency: 'INR',
          status: 'PENDING',
          paymentDetails: razorpayOrder,
        },
      });
    }

    return {
      razorpayOrderId: razorpayOrder.id,
      amount: order.totalAmount,
      currency: 'INR',
      keyId: process.env.RAZORPAY_KEY_ID,
      payment,
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
      },
    };
  }

  // Verify Razorpay payment signature
  async verifyPayment(paymentData) {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = paymentData;

    // Verify signature
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    const isValid = expectedSignature === razorpay_signature;

    if (!isValid) {
      // Update payment as failed
      await prisma.payment.updateMany({
        where: { transactionId: razorpay_order_id },
        data: {
          status: 'FAILED',
          failedAt: new Date(),
          failureReason: 'Invalid signature',
        },
      });
      throw new AppError('Payment verification failed', 400);
    }

    // Fetch payment details from Razorpay
    const razorpayPayment = await razorpay.payments.fetch(razorpay_payment_id);

    // Update payment and order status
    await prisma.$transaction([
      // Update payment status
      prisma.payment.updateMany({
        where: { transactionId: razorpay_order_id },
        data: {
          status: 'SUCCESS',
          paidAt: new Date(),
          paymentDetails: razorpayPayment,
        },
      }),

      // Update order status
      prisma.order.update({
        where: { id: orderId },
        data: {
          status: 'CONFIRMED',
        },
      }),
    ]);

    console.log(`✅ Payment successful for order: ${orderId}`);

    return {
      success: true,
      message: 'Payment verified successfully',
      paymentId: razorpay_payment_id,
    };
  }

  // Get payment details
  async getPaymentDetails(orderId, userId, userRole) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        payment: true,
      },
    });

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    // Check authorization
    if (userRole === 'customer' && order.userId !== userId) {
      throw new AppError('Unauthorized', 403);
    }

    if (userRole === 'vendor' && order.vendorId !== userId) {
      throw new AppError('Unauthorized', 403);
    }

    if (!order.payment) {
      throw new AppError('Payment not found', 404);
    }

    return order.payment;
  }

  // Get all payments for admin
  async getAllPayments(filters = {}) {
    const { page = 1, limit = 10, status = '' } = filters;
    const skip = (page - 1) * limit;

    const where = {
      ...(status && { status }),
    };

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          order: {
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
            },
          },
        },
      }),
      prisma.payment.count({ where }),
    ]);

    return {
      payments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
      },
    };
  }
}

module.exports = new PaymentService();

const prisma = require('../config/database');
const AppError = require('../utils/AppError');

class OrderService {
  // Generate unique order number
  generateOrderNumber() {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    return `ORD-${timestamp}-${random}`;
  }

  // Create order from cart (with vendor-wise splitting)
  async createOrder(userId, orderData) {
    const { addressId, notes } = orderData;

    // Verify address belongs to user
    const address = await prisma.address.findUnique({
      where: { id: addressId },
    });

    if (!address || address.userId !== userId) {
      throw new AppError('Invalid address', 400);
    }

    // Get user's cart
    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              include: {
                vendor: true,
              },
            },
            variant: true,
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      throw new AppError('Cart is empty', 400);
    }

    // Group cart items by vendor
    const vendorGroups = {};

    cart.items.forEach((item) => {
      const vendorId = item.product.vendorId;

      if (!vendorGroups[vendorId]) {
        vendorGroups[vendorId] = {
          vendor: item.product.vendor,
          items: [],
        };
      }

      vendorGroups[vendorId].items.push(item);
    });

    // Create orders using transaction
    const orders = await prisma.$transaction(async (tx) => {
      const createdOrders = [];

      // Create separate order for each vendor
      for (const [vendorId, group] of Object.entries(vendorGroups)) {
        // Calculate order totals
        let subtotal = 0;
        const orderItems = [];

        for (const item of group.items) {
          const { product, quantity, variant } = item;

          // Check if product has variants
          const stockToCheck = variant ? variant.stock : product.stock;
          const priceToUse = variant ? (variant.price || product.price) : product.price;

          // Verify stock availability
          if (stockToCheck < quantity) {
            const productName = variant
              ? `${product.name} (${variant.name})`
              : product.name;
            throw new AppError(`Insufficient stock for ${productName}`, 400);
          }

          if (!product.isActive) {
            throw new AppError(`Product ${product.name} is not available`, 400);
          }

          const itemTotal = priceToUse * quantity;
          subtotal += itemTotal;

          orderItems.push({
            productId: product.id,
            variantId: variant ? variant.id : null,
            variantName: variant ? `${variant.type}: ${variant.name}` : null,
            quantity,
            price: priceToUse,
            total: itemTotal,
          });

          // Reduce stock
          if (variant) {
            await tx.productVariant.update({
              where: { id: variant.id },
              data: {
                stock: {
                  decrement: quantity,
                },
              },
            });
          } else {
            await tx.product.update({
              where: { id: product.id },
              data: {
                stock: {
                  decrement: quantity,
                },
              },
            });
          }
        }

        // Calculate tax and delivery fee
        const tax = subtotal * 0.05; // 5% tax
        const deliveryFee = 50; // Flat delivery fee
        const totalAmount = subtotal + tax + deliveryFee;

        // Create order
        const order = await tx.order.create({
          data: {
            userId,
            vendorId,
            addressId,
            orderNumber: this.generateOrderNumber(),
            subtotal,
            tax,
            deliveryFee,
            totalAmount,
            notes,
            status: 'PLACED',
            items: {
              create: orderItems,
            },
          },
          include: {
            items: {
              include: {
                product: {
                  select: {
                    id: true,
                    name: true,
                    images: true,
                    price: true,
                  },
                },
              },
            },
            vendor: {
              select: {
                id: true,
                businessName: true,
                businessEmail: true,
                businessPhone: true,
              },
            },
            address: true,
          },
        });

        createdOrders.push(order);
      }

      // Clear cart after successful order creation
      await tx.cartItem.deleteMany({
        where: { cartId: cart.id },
      });

      return createdOrders;
    });

    return orders;
  }

  // Get order by ID
  async getOrderById(orderId, userId, userRole) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                images: true,
                price: true,
              },
            },
            variant: {
              select: {
                id: true,
                name: true,
                price: true,
              },
            },
          },
        },
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
          },
        },
        vendor: {
          select: {
            id: true,
            businessName: true,
            businessEmail: true,
            businessPhone: true,
          },
        },
        address: true,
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

    return order;
  }

  // Get user's orders
  async getUserOrders(userId, filters = {}) {
    const { page = 1, limit = 10, status = '' } = filters;
    const skip = (page - 1) * limit;

    const where = {
      userId,
      ...(status && { status }),
    };

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          items: {
            include: {
              product: {
                select: {
                  name: true,
                  images: true,
                },
              },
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
              paymentMethod: true,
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

  // Get vendor's orders
  async getVendorOrders(vendorId, filters = {}) {
    const { page = 1, limit = 10, status = '' } = filters;
    const skip = (page - 1) * limit;

    const where = {
      vendorId,
      ...(status && { status }),
    };

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          items: {
            include: {
              product: {
                select: {
                  name: true,
                  images: true,
                },
              },
            },
          },
          user: {
            select: {
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
          address: true,
          payment: {
            select: {
              status: true,
              paymentMethod: true,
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

  // Update order status (vendor only)
  async updateOrderStatus(orderId, vendorId, status, trackingNumber = null) {
    const validStatuses = ['PLACED', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

    if (!validStatuses.includes(status)) {
      throw new AppError('Invalid order status', 400);
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    if (order.vendorId !== vendorId) {
      throw new AppError('Unauthorized', 403);
    }

    const updateData = {
      status,
      ...(trackingNumber && { trackingNumber }),
      ...(status === 'DELIVERED' && { deliveredAt: new Date() }),
      ...(status === 'CANCELLED' && { cancelledAt: new Date() }),
    };

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: updateData,
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    // If order is cancelled, restore product stock
    if (status === 'CANCELLED') {
      await prisma.$transaction(
        updatedOrder.items.map((item) =>
          prisma.product.update({
            where: { id: item.productId },
            data: {
              stock: {
                increment: item.quantity,
              },
            },
          })
        )
      );
    }

    return updatedOrder;
  }

  // Cancel order (customer only - if order is PLACED)
  async cancelOrder(orderId, userId, cancellationReason) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    if (order.userId !== userId) {
      throw new AppError('Unauthorized', 403);
    }

    if (order.status !== 'PLACED') {
      throw new AppError('Order cannot be cancelled at this stage', 400);
    }

    // Update order status and restore stock
    const updatedOrder = await prisma.$transaction(async (tx) => {
      // Restore product stock
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              increment: item.quantity,
            },
          },
        });
      }

      // Update order
      return await tx.order.update({
        where: { id: orderId },
        data: {
          status: 'CANCELLED',
          cancelledAt: new Date(),
          cancellationReason,
        },
      });
    });

    return updatedOrder;
  }
}

module.exports = new OrderService();

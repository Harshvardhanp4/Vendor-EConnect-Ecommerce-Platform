const prisma = require('../config/database');
const AppError = require('../utils/AppError');

class CartService {
  // Get or create cart for user
  async getOrCreateCart(userId) {
    let cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              include: {
                vendor: {
                  select: {
                    id: true,
                    businessName: true,
                  },
                },
                category: {
                  select: {
                    name: true,
                  },
                },
              },
            },
            variant: true,
          },
        },
      },
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId },
        include: {
          items: {
            include: {
              product: {
                include: {
                  vendor: {
                    select: {
                      id: true,
                      businessName: true,
                    },
                  },
                },
              },
              variant: true,
            },
          },
        },
      });
    }

    // Calculate cart totals
    const subtotal = cart.items.reduce((total, item) => {
      const itemPrice = item.variant ? (item.variant.price || item.product.price) : item.product.price;
      return total + itemPrice * item.quantity;
    }, 0);

    const totalItems = cart.items.reduce((total, item) => total + item.quantity, 0);

    return {
      ...cart,
      subtotal,
      totalItems,
    };
  }

  // Add item to cart
  async addToCart(userId, productId, quantity = 1, variantId = null) {
    // Verify product exists and is available
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    if (!product.isActive) {
      throw new AppError('Product is not available', 400);
    }

    // If product has variants, check variant availability
    let variant = null;
    if (product.hasVariants) {
      if (!variantId) {
        throw new AppError('Please select a product variant', 400);
      }

      variant = await prisma.productVariant.findFirst({
        where: {
          id: variantId,
          productId,
          isActive: true,
        },
      });

      if (!variant) {
        throw new AppError('Product variant not found', 404);
      }

      if (variant.stock < quantity) {
        throw new AppError('Insufficient stock for selected variant', 400);
      }
    } else {
      if (product.stock < quantity) {
        throw new AppError('Insufficient stock', 400);
      }
    }

    // Get or create cart
    let cart = await prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId },
      });
    }

    // Check if item already exists in cart
    const existingItem = await prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        productId,
        variantId: variantId || null,
      },
    });

    if (existingItem) {
      // Update quantity
      const newQuantity = existingItem.quantity + quantity;

      const stockToCheck = variant ? variant.stock : product.stock;
      if (stockToCheck < newQuantity) {
        throw new AppError('Insufficient stock', 400);
      }

      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQuantity },
      });
    } else {
      // Add new item
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId,
          variantId: variantId || null,
          quantity,
        },
      });
    }

    // Return updated cart
    return await this.getOrCreateCart(userId);
  }

  // Update cart item quantity
  async updateCartItem(userId, cartItemId, quantity) {
    if (quantity < 1) {
      throw new AppError('Quantity must be at least 1', 400);
    }

    // Get cart item
    const cartItem = await prisma.cartItem.findUnique({
      where: { id: cartItemId },
      include: {
        cart: true,
        product: true,
      },
    });

    if (!cartItem) {
      throw new AppError('Cart item not found', 404);
    }

    if (cartItem.cart.userId !== userId) {
      throw new AppError('Unauthorized', 403);
    }

    if (cartItem.product.stock < quantity) {
      throw new AppError('Insufficient stock', 400);
    }

    // Update quantity
    await prisma.cartItem.update({
      where: { id: cartItemId },
      data: { quantity },
    });

    // Return updated cart
    return await this.getOrCreateCart(userId);
  }

  // Update cart item quantity by product ID (for frontend compatibility)
  async updateCartItemByProductId(userId, productId, quantity) {
    if (quantity < 1) {
      throw new AppError('Quantity must be at least 1', 400);
    }

    // Get cart
    const cart = await prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) {
      throw new AppError('Cart not found', 404);
    }

    // Find cart item
    const cartItem = await prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId,
        },
      },
      include: {
        product: true,
      },
    });

    if (!cartItem) {
      throw new AppError('Cart item not found', 404);
    }

    if (cartItem.product.stock < quantity) {
      throw new AppError('Insufficient stock', 400);
    }

    // Update quantity
    await prisma.cartItem.update({
      where: { id: cartItem.id },
      data: { quantity },
    });

    // Return updated cart
    return await this.getOrCreateCart(userId);
  }

  // Remove item from cart
  async removeFromCart(userId, cartItemId) {
    const cartItem = await prisma.cartItem.findUnique({
      where: { id: cartItemId },
      include: {
        cart: true,
      },
    });

    if (!cartItem) {
      throw new AppError('Cart item not found', 404);
    }

    if (cartItem.cart.userId !== userId) {
      throw new AppError('Unauthorized', 403);
    }

    await prisma.cartItem.delete({
      where: { id: cartItemId },
    });

    // Return updated cart
    return await this.getOrCreateCart(userId);
  }

  // Remove item from cart by product ID (for frontend compatibility)
  async removeFromCartByProductId(userId, productId) {
    // Get cart
    const cart = await prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) {
      throw new AppError('Cart not found', 404);
    }

    // Find cart item
    const cartItem = await prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId,
        },
      },
    });

    if (!cartItem) {
      throw new AppError('Cart item not found', 404);
    }

    await prisma.cartItem.delete({
      where: { id: cartItem.id },
    });

    // Return updated cart
    return await this.getOrCreateCart(userId);
  }

  // Clear cart
  async clearCart(userId) {
    const cart = await prisma.cart.findUnique({
      where: { userId },
    });

    if (cart) {
      await prisma.cartItem.deleteMany({
        where: { cartId: cart.id },
      });
    }

    return await this.getOrCreateCart(userId);
  }
}

module.exports = new CartService();

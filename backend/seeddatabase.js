const { PrismaClient } = require('@prisma/client');
const { hashPassword } = require('./utils/password');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...\n');

  try {
    // Clear existing data (optional - comment out if you want to keep existing data)
    console.log('Cleaning up existing data...');
    await prisma.review.deleteMany();
    await prisma.orderItem.deleteMany();
    await prisma.order.deleteMany();
    await prisma.cartItem.deleteMany();
    await prisma.cart.deleteMany();
    await prisma.productVariant.deleteMany();
    await prisma.product.deleteMany();
    await prisma.category.deleteMany();
    await prisma.bankDetails.deleteMany();
    await prisma.vendor.deleteMany();
    await prisma.address.deleteMany();
    await prisma.user.deleteMany();
    console.log('✓ Cleanup completed\n');

    // Create Admin User
    console.log('Creating admin user...');
    const adminPassword = await hashPassword('admin123');
    const admin = await prisma.user.create({
      data: {
        email: 'admin@marketplace.com',
        password: adminPassword,
        firstName: 'Admin',
        lastName: 'User',
        phone: '+1234567890',
        role: 'admin',
        isActive: true,
        emailVerified: true,
      },
    });
    console.log(`✓ Admin created: ${admin.email} (Password: admin123)\n`);

    // Create Approved Vendor
    console.log('Creating approved vendor...');
    const vendorPassword = await hashPassword('vendor123');
    const vendor1User = await prisma.user.create({
      data: {
        email: 'vendor1@marketplace.com',
        password: vendorPassword,
        firstName: 'John',
        lastName: 'Smith',
        phone: '+1234567891',
        role: 'vendor',
        isActive: true,
        emailVerified: true,
      },
    });

    const vendor1 = await prisma.vendor.create({
      data: {
        userId: vendor1User.id,
        businessName: 'Tech Electronics Store',
        businessEmail: 'contact@techelectronics.com',
        businessPhone: '+1234567891',
        description: 'Your one-stop shop for all electronic devices and accessories. We provide quality products with excellent customer service.',
        gstNumber: 'GST123456789',
        panNumber: 'ABCDE1234F',
        status: 'APPROVED',
        isVerified: true,
        rating: 4.5,
        totalRatings: 128,
      },
    });

    await prisma.bankDetails.create({
      data: {
        vendorId: vendor1.id,
        accountName: 'Tech Electronics Store',
        accountNumber: '1234567890123',
        ifscCode: 'BANK0001234',
        bankName: 'Test Bank',
        branch: 'Main Branch',
      },
    });

    console.log(`✓ Approved vendor created: ${vendor1User.email} (Password: vendor123)`);
    console.log(`  Business: ${vendor1.businessName}\n`);

    // Create Pending Vendor
    console.log('Creating pending vendor...');
    const vendor2User = await prisma.user.create({
      data: {
        email: 'vendor2@marketplace.com',
        password: vendorPassword,
        firstName: 'Sarah',
        lastName: 'Johnson',
        phone: '+1234567892',
        role: 'vendor',
        isActive: true,
        emailVerified: true,
      },
    });

    const vendor2 = await prisma.vendor.create({
      data: {
        userId: vendor2User.id,
        businessName: 'Fashion Boutique',
        businessEmail: 'contact@fashionboutique.com',
        businessPhone: '+1234567892',
        description: 'Trendy fashion and accessories for men and women. Latest styles and affordable prices.',
        gstNumber: 'GST987654321',
        panNumber: 'XYZAB5678C',
        status: 'PENDING',
        isVerified: false,
      },
    });

    console.log(`✓ Pending vendor created: ${vendor2User.email} (Password: vendor123)`);
    console.log(`  Business: ${vendor2.businessName}\n`);

    // Create Customer Users
    console.log('Creating customer users...');
    const customerPassword = await hashPassword('customer123');

    const customer1 = await prisma.user.create({
      data: {
        email: 'customer1@example.com',
        password: customerPassword,
        firstName: 'Alice',
        lastName: 'Williams',
        phone: '+1234567893',
        role: 'customer',
        isActive: true,
        emailVerified: true,
      },
    });

    const customer2 = await prisma.user.create({
      data: {
        email: 'customer2@example.com',
        password: customerPassword,
        firstName: 'Bob',
        lastName: 'Brown',
        phone: '+1234567894',
        role: 'customer',
        isActive: true,
        emailVerified: true,
      },
    });

    console.log(`✓ Customer 1 created: ${customer1.email} (Password: customer123)`);
    console.log(`✓ Customer 2 created: ${customer2.email} (Password: customer123)\n`);

    // Create Categories
    console.log('Creating categories...');
    const categories = [];
    categories.push(await prisma.category.create({
      data: {
        name: 'Electronics',
        slug: 'electronics',
        description: 'Electronic devices and accessories',
        image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800&auto=format&fit=crop',
        isActive: true,
      },
    }));
    categories.push(await prisma.category.create({
      data: {
        name: 'Fashion',
        slug: 'fashion',
        description: 'Clothing and fashion accessories',
        image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&auto=format&fit=crop',
        isActive: true,
      },
    }));
    categories.push(await prisma.category.create({
      data: {
        name: 'Home & Kitchen',
        slug: 'home-kitchen',
        description: 'Home appliances and kitchen essentials',
        image: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=800&auto=format&fit=crop',
        isActive: true,
      },
    }));
    categories.push(await prisma.category.create({
      data: {
        name: 'Sports',
        slug: 'sports',
        description: 'Sports equipment and fitness gear',
        image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&auto=format&fit=crop',
        isActive: true,
      },
    }));
    categories.push(await prisma.category.create({
      data: {
        name: 'Books',
        slug: 'books',
        description: 'Books and educational materials',
        image: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=800&auto=format&fit=crop',
        isActive: true,
      },
    }));
    console.log(`✓ Created ${categories.length} categories\n`);

    // Create Products for Approved Vendor with Variants
    console.log('Creating products with variants...');

    // ============ ELECTRONICS (4 products) ============
    const wirelessHeadphones = await prisma.product.create({
      data: {
        vendorId: vendor1.id,
        categoryId: categories[0].id,
        name: 'Wireless Bluetooth Headphones',
        slug: 'wireless-bluetooth-headphones',
        description: 'Premium wireless headphones with active noise cancellation, 40-hour battery life, and superior sound quality. Comfortable over-ear design with memory foam cushions.',
        price: 4999.99,
        sellingPrice: 3999.99,
        comparePrice: 5999.99,
        costPrice: 3000.00,
        sku: 'WBH-001',
        stock: 0,
        lowStockAlert: 10,
        hasVariants: true,
        images: [
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
          'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800',
          'https://images.unsplash.com/photo-1577174881658-0f30157f72c4?w=800',
          'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800'
        ],
        weight: 250,
        dimensions: '20x18x8',
        isActive: true,
        isFeatured: true,
      },
    });

    await prisma.productVariant.createMany({
      data: [
        {
          productId: wirelessHeadphones.id,
          name: 'Black',
          type: 'Color',
          price: 3999.99,
          stock: 25,
          sku: 'WBH-001-BLK',
          isActive: true,
        },
        {
          productId: wirelessHeadphones.id,
          name: 'Silver',
          type: 'Color',
          price: 3999.99,
          stock: 20,
          sku: 'WBH-001-SLV',
          isActive: true,
        },
        {
          productId: wirelessHeadphones.id,
          name: 'Rose Gold',
          type: 'Color',
          price: 4199.99,
          stock: 15,
          sku: 'WBH-001-RSG',
          isActive: true,
        },
      ],
    });

    const smartphone = await prisma.product.create({
      data: {
        vendorId: vendor1.id,
        categoryId: categories[0].id,
        name: 'Pro Smartphone 5G',
        slug: 'pro-smartphone-5g',
        description: '6.7" AMOLED display, 108MP triple camera, 5000mAh battery with fast charging. Flagship performance with latest processor.',
        price: 54999.99,
        sellingPrice: 49999.99,
        comparePrice: 59999.99,
        costPrice: 42000.00,
        sku: 'PHN-001',
        stock: 0,
        lowStockAlert: 5,
        hasVariants: true,
        images: [
          'https://images.unsplash.com/photo-1592286927505-4fd45ba8c20c?w=800',
          'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800',
          'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=800',
          'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800'
        ],
        weight: 200,
        dimensions: '16x7.5x0.8',
        isActive: true,
        isFeatured: true,
      },
    });

    await prisma.productVariant.createMany({
      data: [
        {
          productId: smartphone.id,
          name: '128GB Midnight Black',
          type: 'Storage',
          price: 49999.99,
          stock: 15,
          sku: 'PHN-001-128-BLK',
          isActive: true,
        },
        {
          productId: smartphone.id,
          name: '256GB Midnight Black',
          type: 'Storage',
          price: 54999.99,
          stock: 12,
          sku: 'PHN-001-256-BLK',
          isActive: true,
        },
        {
          productId: smartphone.id,
          name: '256GB Ocean Blue',
          type: 'Storage',
          price: 54999.99,
          stock: 10,
          sku: 'PHN-001-256-BLU',
          isActive: true,
        },
        {
          productId: smartphone.id,
          name: '512GB Alpine White',
          type: 'Storage',
          price: 59999.99,
          stock: 8,
          sku: 'PHN-001-512-WHT',
          isActive: true,
        },
      ],
    });

    const smartWatch = await prisma.product.create({
      data: {
        vendorId: vendor1.id,
        categoryId: categories[0].id,
        name: 'Smart Watch Fitness Pro',
        slug: 'smart-watch-fitness-pro',
        description: 'Advanced fitness tracking, heart rate monitoring, GPS, blood oxygen monitoring, and smartphone notifications. Water-resistant up to 50m.',
        price: 12999.99,
        sellingPrice: 9999.99,
        comparePrice: 14999.99,
        costPrice: 7500.00,
        sku: 'SW-005',
        stock: 0,
        lowStockAlert: 5,
        hasVariants: true,
        images: [
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
          'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800',
          'https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?w=800',
          'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800'
        ],
        weight: 45,
        dimensions: '4.5x4x1.2',
        isActive: true,
        isFeatured: true,
      },
    });

    await prisma.productVariant.createMany({
      data: [
        {
          productId: smartWatch.id,
          name: '42mm Black Sport Band',
          type: 'Size',
          price: 9999.99,
          stock: 20,
          sku: 'SW-005-42-BLK',
          isActive: true,
        },
        {
          productId: smartWatch.id,
          name: '42mm White Sport Band',
          type: 'Size',
          price: 9999.99,
          stock: 18,
          sku: 'SW-005-42-WHT',
          isActive: true,
        },
        {
          productId: smartWatch.id,
          name: '46mm Black Leather',
          type: 'Size',
          price: 11999.99,
          stock: 12,
          sku: 'SW-005-46-LTHR',
          isActive: true,
        },
      ],
    });

    const laptop = await prisma.product.create({
      data: {
        vendorId: vendor1.id,
        categoryId: categories[0].id,
        name: 'UltraBook Pro Laptop',
        slug: 'ultrabook-pro-laptop',
        description: '15.6" 4K display, Intel i7 processor, 16GB RAM, dedicated graphics. Perfect for professionals and creators. Ultra-thin design with all-day battery.',
        price: 84999.99,
        sellingPrice: 79999.99,
        comparePrice: 94999.99,
        costPrice: 68000.00,
        sku: 'LPT-001',
        stock: 0,
        lowStockAlert: 3,
        hasVariants: true,
        images: [
          'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800',
          'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=800',
          'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800',
          'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800'
        ],
        weight: 1800,
        dimensions: '35x24x1.8',
        isActive: true,
        isFeatured: true,
      },
    });

    await prisma.productVariant.createMany({
      data: [
        {
          productId: laptop.id,
          name: '512GB SSD Silver',
          type: 'Storage',
          price: 79999.99,
          stock: 8,
          sku: 'LPT-001-512-SLV',
          isActive: true,
        },
        {
          productId: laptop.id,
          name: '1TB SSD Silver',
          type: 'Storage',
          price: 89999.99,
          stock: 6,
          sku: 'LPT-001-1TB-SLV',
          isActive: true,
        },
        {
          productId: laptop.id,
          name: '1TB SSD Space Gray',
          type: 'Storage',
          price: 89999.99,
          stock: 5,
          sku: 'LPT-001-1TB-GRY',
          isActive: true,
        },
      ],
    });

    // ============ FASHION (4 products) ============
    const premiumTshirt = await prisma.product.create({
      data: {
        vendorId: vendor1.id,
        categoryId: categories[1].id,
        name: 'Premium Cotton T-Shirt',
        slug: 'premium-cotton-t-shirt',
        description: 'High-quality 100% organic cotton t-shirt. Comfortable, breathable, and eco-friendly. Pre-shrunk fabric for perfect fit.',
        price: 899.99,
        sellingPrice: 699.99,
        comparePrice: 1099.99,
        costPrice: 400.00,
        sku: 'TSH-001',
        stock: 0,
        lowStockAlert: 20,
        hasVariants: true,
        images: [
          'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800',
          'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800',
          'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800',
          'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=800'
        ],
        weight: 200,
        dimensions: '30x40x2',
        isActive: true,
        isFeatured: true,
      },
    });

    await prisma.productVariant.createMany({
      data: [
        { productId: premiumTshirt.id, name: 'Small - Black', type: 'Size', price: 699.99, stock: 30, sku: 'TSH-001-S-BLK', isActive: true },
        { productId: premiumTshirt.id, name: 'Small - White', type: 'Size', price: 699.99, stock: 28, sku: 'TSH-001-S-WHT', isActive: true },
        { productId: premiumTshirt.id, name: 'Medium - Black', type: 'Size', price: 699.99, stock: 35, sku: 'TSH-001-M-BLK', isActive: true },
        { productId: premiumTshirt.id, name: 'Medium - White', type: 'Size', price: 699.99, stock: 33, sku: 'TSH-001-M-WHT', isActive: true },
        { productId: premiumTshirt.id, name: 'Medium - Navy', type: 'Size', price: 699.99, stock: 25, sku: 'TSH-001-M-NVY', isActive: true },
        { productId: premiumTshirt.id, name: 'Large - Black', type: 'Size', price: 699.99, stock: 32, sku: 'TSH-001-L-BLK', isActive: true },
        { productId: premiumTshirt.id, name: 'Large - White', type: 'Size', price: 699.99, stock: 30, sku: 'TSH-001-L-WHT', isActive: true },
        { productId: premiumTshirt.id, name: 'XL - Black', type: 'Size', price: 749.99, stock: 20, sku: 'TSH-001-XL-BLK', isActive: true },
      ],
    });

    const denimJeans = await prisma.product.create({
      data: {
        vendorId: vendor1.id,
        categoryId: categories[1].id,
        name: 'Slim Fit Denim Jeans',
        slug: 'slim-fit-denim-jeans',
        description: 'Premium denim jeans with slim fit. Stretchable fabric for comfort. Classic 5-pocket design with durable stitching.',
        price: 2499.99,
        sellingPrice: 1999.99,
        comparePrice: 2999.99,
        costPrice: 1400.00,
        sku: 'JNS-002',
        stock: 0,
        lowStockAlert: 15,
        hasVariants: true,
        images: [
          'https://images.unsplash.com/photo-1542272604-787c3835535d?w=800',
          'https://images.unsplash.com/photo-1475178626620-a4d074967452?w=800',
          'https://images.unsplash.com/photo-1548126032-079d914e2b1e?w=800',
          'https://images.unsplash.com/photo-1604176354204-9268737828e4?w=800'
        ],
        weight: 600,
        dimensions: '35x45x3',
        isActive: true,
        isFeatured: true,
      },
    });

    await prisma.productVariant.createMany({
      data: [
        { productId: denimJeans.id, name: '30 - Dark Blue', type: 'Waist', price: 1999.99, stock: 15, sku: 'JNS-002-30-DBL', isActive: true },
        { productId: denimJeans.id, name: '30 - Light Blue', type: 'Waist', price: 1999.99, stock: 12, sku: 'JNS-002-30-LBL', isActive: true },
        { productId: denimJeans.id, name: '32 - Dark Blue', type: 'Waist', price: 1999.99, stock: 20, sku: 'JNS-002-32-DBL', isActive: true },
        { productId: denimJeans.id, name: '32 - Light Blue', type: 'Waist', price: 1999.99, stock: 18, sku: 'JNS-002-32-LBL', isActive: true },
        { productId: denimJeans.id, name: '32 - Black', type: 'Waist', price: 2099.99, stock: 15, sku: 'JNS-002-32-BLK', isActive: true },
        { productId: denimJeans.id, name: '34 - Dark Blue', type: 'Waist', price: 1999.99, stock: 18, sku: 'JNS-002-34-DBL', isActive: true },
        { productId: denimJeans.id, name: '34 - Black', type: 'Waist', price: 2099.99, stock: 14, sku: 'JNS-002-34-BLK', isActive: true },
        { productId: denimJeans.id, name: '36 - Dark Blue', type: 'Waist', price: 1999.99, stock: 12, sku: 'JNS-002-36-DBL', isActive: true },
      ],
    });

    const sneakers = await prisma.product.create({
      data: {
        vendorId: vendor1.id,
        categoryId: categories[1].id,
        name: 'Running Sneakers Pro',
        slug: 'running-sneakers-pro',
        description: 'Lightweight running sneakers with air cushioning. Breathable mesh upper and anti-slip outsole. Perfect for running and gym.',
        price: 3999.99,
        sellingPrice: 3299.99,
        comparePrice: 4499.99,
        costPrice: 2500.00,
        sku: 'SHO-001',
        stock: 0,
        lowStockAlert: 20,
        hasVariants: true,
        images: [
          'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800',
          'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=800',
          'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800',
          'https://images.unsplash.com/photo-1512374382149-233c42b6a83b?w=800'
        ],
        weight: 350,
        dimensions: '30x20x12',
        isActive: true,
        isFeatured: true,
      },
    });

    await prisma.productVariant.createMany({
      data: [
        { productId: sneakers.id, name: 'UK 7 - White', type: 'Size', price: 3299.99, stock: 12, sku: 'SHO-001-7-WHT', isActive: true },
        { productId: sneakers.id, name: 'UK 8 - White', type: 'Size', price: 3299.99, stock: 15, sku: 'SHO-001-8-WHT', isActive: true },
        { productId: sneakers.id, name: 'UK 8 - Black', type: 'Size', price: 3299.99, stock: 14, sku: 'SHO-001-8-BLK', isActive: true },
        { productId: sneakers.id, name: 'UK 9 - White', type: 'Size', price: 3299.99, stock: 18, sku: 'SHO-001-9-WHT', isActive: true },
        { productId: sneakers.id, name: 'UK 9 - Black', type: 'Size', price: 3299.99, stock: 16, sku: 'SHO-001-9-BLK', isActive: true },
        { productId: sneakers.id, name: 'UK 9 - Navy Blue', type: 'Size', price: 3299.99, stock: 12, sku: 'SHO-001-9-NVY', isActive: true },
        { productId: sneakers.id, name: 'UK 10 - White', type: 'Size', price: 3299.99, stock: 15, sku: 'SHO-001-10-WHT', isActive: true },
        { productId: sneakers.id, name: 'UK 10 - Black', type: 'Size', price: 3299.99, stock: 13, sku: 'SHO-001-10-BLK', isActive: true },
      ],
    });

    const winterJacket = await prisma.product.create({
      data: {
        vendorId: vendor1.id,
        categoryId: categories[1].id,
        name: 'Winter Jacket Waterproof',
        slug: 'winter-jacket-waterproof',
        description: 'Premium waterproof winter jacket with thermal insulation. Windproof and water-resistant. Multiple pockets and adjustable hood.',
        price: 4999.99,
        sellingPrice: 3999.99,
        comparePrice: 5999.99,
        costPrice: 2800.00,
        sku: 'JKT-001',
        stock: 0,
        lowStockAlert: 10,
        hasVariants: true,
        images: [
          'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800',
          'https://images.unsplash.com/photo-1544923246-77f933646f7b?w=800',
          'https://images.unsplash.com/photo-1525450824786-227cbef0ed0b?w=800',
          'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800'
        ],
        weight: 800,
        dimensions: '60x50x8',
        isActive: true,
        isFeatured: true,
      },
    });

    await prisma.productVariant.createMany({
      data: [
        { productId: winterJacket.id, name: 'S - Black', type: 'Size', price: 3999.99, stock: 10, sku: 'JKT-001-S-BLK', isActive: true },
        { productId: winterJacket.id, name: 'M - Black', type: 'Size', price: 3999.99, stock: 15, sku: 'JKT-001-M-BLK', isActive: true },
        { productId: winterJacket.id, name: 'M - Navy', type: 'Size', price: 3999.99, stock: 12, sku: 'JKT-001-M-NVY', isActive: true },
        { productId: winterJacket.id, name: 'L - Black', type: 'Size', price: 3999.99, stock: 14, sku: 'JKT-001-L-BLK', isActive: true },
        { productId: winterJacket.id, name: 'L - Navy', type: 'Size', price: 3999.99, stock: 11, sku: 'JKT-001-L-NVY', isActive: true },
        { productId: winterJacket.id, name: 'XL - Black', type: 'Size', price: 4199.99, stock: 8, sku: 'JKT-001-XL-BLK', isActive: true },
      ],
    });

    console.log('✓ Created 8 products with variants\n');

    // Create some addresses for customers
    console.log('Creating customer addresses...');
    await prisma.address.create({
      data: {
        userId: customer1.id,
        type: 'HOME',
        fullName: 'Alice Williams',
        phone: '+1234567893',
        addressLine1: '123 Main Street',
        addressLine2: 'Apt 4B',
        city: 'New York',
        state: 'NY',
        pincode: '10001',
        landmark: 'Near Central Park',
        isDefault: true,
      },
    });

    await prisma.address.create({
      data: {
        userId: customer2.id,
        type: 'HOME',
        fullName: 'Bob Brown',
        phone: '+1234567894',
        addressLine1: '456 Oak Avenue',
        city: 'Los Angeles',
        state: 'CA',
        pincode: '90001',
        landmark: 'Corner of Oak and Main',
        isDefault: true,
      },
    });
    console.log('✓ Created customer addresses\n');

    console.log('✅ Database seeding completed successfully!\n');
    console.log('═══════════════════════════════════════════════════════');
    console.log('📧 LOGIN CREDENTIALS:');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');
    console.log('👨‍💼 ADMIN:');
    console.log('   Email: admin@marketplace.com');
    console.log('   Password: admin123');
    console.log('');
    console.log('🏪 APPROVED VENDOR:');
    console.log('   Email: vendor1@marketplace.com');
    console.log('   Password: vendor123');
    console.log('   Business: Tech Electronics Store');
    console.log('');
    console.log('🏪 PENDING VENDOR (for testing approval):');
    console.log('   Email: vendor2@marketplace.com');
    console.log('   Password: vendor123');
    console.log('   Business: Fashion Boutique');
    console.log('');
    console.log('👤 CUSTOMERS:');
    console.log('   Email: customer1@example.com');
    console.log('   Password: customer123');
    console.log('');
    console.log('   Email: customer2@example.com');
    console.log('   Password: customer123');
    console.log('');
    console.log('═══════════════════════════════════════════════════════');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

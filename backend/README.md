# LocalMart - Vendor E-Commerce Platform Backend

A robust, scalable backend for a multi-vendor e-commerce platform built with Node.js, Express, PostgreSQL, and Prisma ORM.

## 🚀 Features

### Core Modules

1. **User Authentication & Authorization**
   - JWT-based authentication
   - Role-based access control (CUSTOMER, VENDOR, ADMIN)
   - Secure password hashing with bcrypt
   - Profile management

2. **Vendor Management**
   - Vendor registration and profile management
   - Admin approval workflow (PENDING → APPROVED/REJECTED/SUSPENDED)
   - Bank details management
   - Vendor statistics and analytics

3. **Product Management**
   - CRUD operations for products
   - Category management
   - Product filtering, pagination, and search
   - Stock management
   - Multi-image support
   - Product reviews and ratings

4. **Shopping Cart**
   - Add/remove/update cart items
   - Real-time stock validation
   - Cart persistence

5. **Order Management**
   - Vendor-wise order splitting (single cart → multiple orders)
   - Order status flow: PLACED → CONFIRMED → SHIPPED → DELIVERED → CANCELLED
   - Order tracking
   - Order history with pagination
   - Cancellation with automatic stock restoration

6. **Payment Integration**
   - Stripe payment gateway integration
   - Secure payment intent creation
   - Webhook for payment verification
   - Payment status tracking

7. **Admin Dashboard**
   - Platform-wide statistics
   - User and vendor management
   - Order oversight
   - Revenue analytics
   - Vendor approval system

## 📋 Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v13 or higher)
- npm or yarn
- Stripe account (for payments)

## 🛠️ Installation

### 1. Clone the repository
```bash
cd backend
```

### 2. Install dependencies
```bash
npm install
```

### 3. Setup environment variables
Create a `.env` file in the backend directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
DATABASE_URL="postgresql://username:password@localhost:5432/localmart?schema=public"

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

# Stripe Payment Gateway
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Cloudinary (for image uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173
```

### 4. Initialize Prisma
```bash
# Generate Prisma Client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# (Optional) Open Prisma Studio to view database
npm run prisma:studio
```

### 5. Start the server

**Development mode:**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:5000`

## 📁 Project Structure

```
backend/
├── config/
│   └── database.js          # Prisma client configuration
├── controllers/             # Request handlers
│   ├── admin.controller.js
│   ├── address.controller.js
│   ├── auth.controller.js
│   ├── cart.controller.js
│   ├── category.controller.js
│   ├── order.controller.js
│   ├── payment.controller.js
│   ├── product.controller.js
│   └── vendor.controller.js
├── middlewares/             # Custom middleware
│   ├── auth.js             # JWT authentication & authorization
│   ├── errorHandler.js     # Global error handler
│   └── validate.js         # Input validation
├── prisma/
│   └── schema.prisma       # Database schema
├── routes/                 # API routes
│   ├── admin.routes.js
│   ├── auth.routes.js
│   ├── cart.routes.js
│   ├── category.routes.js
│   ├── order.routes.js
│   ├── payment.routes.js
│   ├── product.routes.js
│   ├── review.routes.js
│   ├── user.routes.js
│   └── vendor.routes.js
├── services/               # Business logic layer
│   ├── admin.service.js
│   ├── address.service.js
│   ├── auth.service.js
│   ├── cart.service.js
│   ├── category.service.js
│   ├── order.service.js
│   ├── payment.service.js
│   ├── product.service.js
│   └── vendor.service.js
├── utils/                  # Helper functions
│   ├── AppError.js        # Custom error class
│   ├── asyncHandler.js    # Async wrapper
│   ├── jwt.js            # JWT utilities
│   ├── password.js       # Password hashing
│   └── response.js       # Response formatters
├── validators/            # Input validation schemas
│   └── auth.validator.js
├── .env.example          # Environment variables template
├── .gitignore
├── package.json
├── README.md
└── server.js             # Application entry point
```

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user profile
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password

### Vendors
- `POST /api/vendors` - Create vendor profile (VENDOR)
- `GET /api/vendors` - Get all vendors (Public)
- `GET /api/vendors/:id` - Get vendor by ID (Public)
- `GET /api/vendors/me/profile` - Get my vendor profile (VENDOR)
- `PUT /api/vendors/profile` - Update vendor profile (VENDOR)
- `POST /api/vendors/bank-details` - Update bank details (VENDOR)
- `GET /api/vendors/me/stats` - Get vendor statistics (VENDOR)

### Products
- `POST /api/products` - Create product (VENDOR)
- `GET /api/products` - Get all products with filters (Public)
- `GET /api/products/:id` - Get product by ID (Public)
- `GET /api/products/slug/:slug` - Get product by slug (Public)
- `GET /api/products/vendor/my-products` - Get vendor's products (VENDOR)
- `PUT /api/products/:id` - Update product (VENDOR)
- `DELETE /api/products/:id` - Delete product (VENDOR)
- `PATCH /api/products/:id/stock` - Update stock (VENDOR)
- `PATCH /api/products/:id/toggle-status` - Toggle product status (VENDOR)

### Categories
- `GET /api/categories` - Get all categories (Public)
- `GET /api/categories/:id` - Get category by ID (Public)
- `POST /api/categories` - Create category (ADMIN)
- `PUT /api/categories/:id` - Update category (ADMIN)
- `DELETE /api/categories/:id` - Delete category (ADMIN)

### Cart
- `GET /api/cart` - Get user's cart (CUSTOMER)
- `POST /api/cart/items` - Add item to cart (CUSTOMER)
- `PUT /api/cart/items/:id` - Update cart item quantity (CUSTOMER)
- `DELETE /api/cart/items/:id` - Remove item from cart (CUSTOMER)
- `DELETE /api/cart` - Clear cart (CUSTOMER)

### Orders
- `POST /api/orders` - Create order from cart (CUSTOMER)
- `GET /api/orders/:id` - Get order by ID (CUSTOMER/VENDOR)
- `GET /api/orders/my-orders` - Get user's orders (CUSTOMER)
- `GET /api/orders/vendor/orders` - Get vendor's orders (VENDOR)
- `PATCH /api/orders/:id/status` - Update order status (VENDOR)
- `PATCH /api/orders/:id/cancel` - Cancel order (CUSTOMER)

### Payments
- `POST /api/payments/create-intent` - Create payment intent (CUSTOMER)
- `POST /api/payments/webhook` - Stripe webhook handler (Public)
- `GET /api/payments/order/:orderId` - Get payment details (CUSTOMER/VENDOR)
- `GET /api/payments` - Get all payments (ADMIN)

### Addresses
- `POST /api/users/addresses` - Create address
- `GET /api/users/addresses` - Get all addresses
- `GET /api/users/addresses/:id` - Get address by ID
- `PUT /api/users/addresses/:id` - Update address
- `DELETE /api/users/addresses/:id` - Delete address
- `PATCH /api/users/addresses/:id/default` - Set default address

### Admin
- `GET /api/admin/stats` - Get platform statistics (ADMIN)
- `GET /api/admin/analytics/revenue` - Get revenue analytics (ADMIN)
- `GET /api/admin/users` - Get all users (ADMIN)
- `PATCH /api/admin/users/:id/toggle-status` - Toggle user status (ADMIN)
- `DELETE /api/admin/users/:id` - Delete user (ADMIN)
- `PATCH /api/admin/vendors/:id/status` - Update vendor status (ADMIN)
- `GET /api/admin/orders` - Get all orders (ADMIN)

## 🔐 Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

## 📊 Database Schema

The application uses PostgreSQL with Prisma ORM. Key entities:

- **User** - System users (Customer, Vendor, Admin)
- **Vendor** - Vendor profiles with business details
- **Product** - Products listed by vendors
- **Category** - Product categories
- **Cart** - Shopping carts
- **Order** - Customer orders (split by vendor)
- **Payment** - Payment records
- **Address** - User delivery addresses
- **Review** - Product reviews

## 🔄 Order Flow

1. **Customer adds items to cart**
2. **Customer places order** → System splits cart by vendor → Creates multiple orders
3. **Customer makes payment** → Stripe processes payment
4. **Payment webhook** → Order status updated to CONFIRMED
5. **Vendor updates status** → CONFIRMED → SHIPPED → DELIVERED

## 💳 Payment Integration

### Stripe Setup

1. Create a Stripe account at [stripe.com](https://stripe.com)
2. Get your API keys from the Stripe Dashboard
3. Add keys to `.env` file
4. Configure webhook endpoint: `https://yourdomain.com/api/payments/webhook`
5. Add webhook signing secret to `.env`

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input validation with express-validator
- Role-based access control
- Rate limiting
- Helmet.js for security headers
- CORS configuration
- SQL injection protection (Prisma)
- XSS protection

## 🧪 Testing

The API can be tested using:
- Postman
- Thunder Client
- Insomnia
- cURL

Import the collection from the `docs/` folder (if available).

## 📝 Best Practices Implemented

1. **Separation of Concerns** - Routes → Controllers → Services → Database
2. **Error Handling** - Centralized error handler
3. **Input Validation** - Express-validator middleware
4. **Security** - Multiple security layers
5. **Database Transactions** - For critical operations (orders, payments)
6. **Code Reusability** - Service layer pattern
7. **Clean Code** - Consistent naming and formatting
8. **Environment Configuration** - Environment-based settings

## 🚀 Deployment

### Environment Setup
1. Set `NODE_ENV=production`
2. Update `DATABASE_URL` with production database
3. Update `FRONTEND_URL` with production URL
4. Use production Stripe keys

### Database Migration
```bash
npm run prisma:migrate
```

### Start Production Server
```bash
npm start
```

## 🤝 Integration with Lovable Frontend

The backend is designed to work seamlessly with Lovable-generated frontends:

1. **CORS configured** for frontend URL
2. **RESTful API** structure
3. **Consistent response format**
4. **Detailed error messages**
5. **Pagination support**
6. **Filter and search capabilities**

## 📚 Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs/)
- [Express.js Guide](https://expressjs.com/)
- [Stripe API Reference](https://stripe.com/docs/api)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

## 🐛 Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running
- Check DATABASE_URL format
- Ensure database exists

### Prisma Issues
```bash
npm run prisma:generate
npm run prisma:migrate
```

### Port Already in Use
Change PORT in `.env` file

## 📧 Support

For issues and questions, please create an issue in the repository.

## 📄 License

ISC

---

**Built with ❤️ for LocalMart**

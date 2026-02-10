# 🚀 Quick Start Guide - LocalMart Backend

## ✅ Step-by-Step Setup

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Environment Variables (Already Configured!)
Your `.env` file has been created with your Neon PostgreSQL database connection.
The database is ready to use!

### Step 3: Initialize Prisma & Create Database Tables

**Option A: Local PostgreSQL**
1. Install PostgreSQL from [postgresql.org](https://www.postgresql.org/download/)
2. Create database:
```sql
CREATE DATABASE localmart;
```

**Option B: Docker**
```bash
docker run --name localmart-postgres -e POSTGRES_PASSWORD=yourpassword -e POSTGRES_DB=localmart -p 5432:5432 -d postgres:15
```

**Option C: Cloud (Recommended for Production)**
- [Railway](https://railway.app/)
- [Supabase](https://supabase.com/)
- [Neon](https://neon.tech/)
- [ElephantSQL](https://www.elephantsql.com/)

### Step 4: Initialize Database with Prisma

```bash
# Generate Prisma Client
npm run prisma:generate

# Create database tables
npm run prisma:migrate

# View your database (optional)
npm run prisma:studio
```

### Step 5: Start the Server

**Development:**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

Server will be running at: `http://localhost:5000`

### Step 6: Verify Installation

Check health endpoint:
```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2026-02-05T..."
}
```

## 🎯 Testing the API

### 1. Register a Customer
```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "email": "customer@test.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "CUSTOMER",
  "phone": "9876543210"
}
```

### 2. Register a Vendor
```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "email": "vendor@test.com",
  "password": "password123",
  "firstName": "Jane",
  "lastName": "Smith",
  "role": "VENDOR"
}
```

### 3. Create Admin (Manual - via Prisma Studio or SQL)
```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'your@email.com';
```

## 🔑 Environment Variables Explained

| Variable | Description | Required | Example |
|----------|-------------|----------|---------|
| `PORT` | Server port | No | 5000 |
| `NODE_ENV` | Environment | No | development |
| `DATABASE_URL` | PostgreSQL connection | Yes | postgresql://user:pass@localhost:5432/db |
| `JWT_SECRET` | Secret for JWT tokens | Yes | your-super-secret-key |
| `JWT_EXPIRE` | Token expiration | No | 7d |
| `STRIPE_SECRET_KEY` | Stripe API key | Yes | sk_test_... |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook secret | No | whsec_... |
| `FRONTEND_URL` | Frontend URL for CORS | No | http://localhost:5173 |

## 🎨 Frontend Integration (Lovable)

When integrating with Lovable frontend:

1. **Update CORS:**
   - Set `FRONTEND_URL` in `.env` to your Lovable app URL

2. **API Base URL:**
   - In Lovable, set API base URL to `http://localhost:5000/api`

3. **Authentication:**
   - Store JWT token in localStorage/sessionStorage
   - Include in all requests: `Authorization: Bearer <token>`

## 📊 Database Management

### View Database
```bash
npm run prisma:studio
```
Opens at: `http://localhost:5555`

### Reset Database
```bash
npx prisma migrate reset
```

### Create New Migration
```bash
npx prisma migrate dev --name your_migration_name
```

## 🔐 Create First Admin User

After registration, promote user to admin:

**Using Prisma Studio:**
1. Run `npm run prisma:studio`
2. Navigate to Users table
3. Find your user
4. Change `role` to `ADMIN`

**Using SQL:**
```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'your@email.com';
```

## 🛠️ Common Issues & Solutions

### Issue: "Error: P1001: Can't reach database server"
**Solution:** Verify PostgreSQL is running and DATABASE_URL is correct

### Issue: "Error: Environment variable not found: DATABASE_URL"
**Solution:** Create `.env` file with DATABASE_URL

### Issue: "Port 5000 already in use"
**Solution:** Change PORT in `.env` or kill process:
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:5000 | xargs kill -9
```

### Issue: Prisma Client not generated
**Solution:**
```bash
npm run prisma:generate
```

## 📱 Stripe Webhook Setup (Production)

1. Get webhook URL: `https://yourdomain.com/api/payments/webhook`
2. Go to Stripe Dashboard → Developers → Webhooks
3. Add endpoint with events:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
4. Copy webhook signing secret to `.env`

## 🚀 Deployment Checklist

- [ ] Set NODE_ENV=production
- [ ] Use production database
- [ ] Update FRONTEND_URL
- [ ] Use production Stripe keys
- [ ] Setup webhook endpoint
- [ ] Enable HTTPS
- [ ] Setup environment variables on hosting
- [ ] Run migrations
- [ ] Test all endpoints

## 🎓 Next Steps

1. ✅ Setup complete
2. 📖 Read [API Documentation](README.md#-api-endpoints)
3. 🧪 Test endpoints with Postman
4. 🎨 Connect to Lovable frontend
5. 🚀 Deploy to production

---

**Need Help?** Create an issue or check the main README.md

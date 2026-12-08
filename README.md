# 🛍️ Shopora — Full-Stack Next.js E-Commerce Application

A modern, production-ready, full-stack **E-Commerce Web Application** built with **Next.js 15, TypeScript, Tailwind CSS, MongoDB, Mongoose, Auth.js, Zustand, React Hook Form, and Zod**.

Shopora provides a complete online shopping experience with a modern storefront, secure authentication, database-synchronized shopping cart, Cash on Delivery (COD) checkout, order management, verified customer reviews, revenue tracking, and a dedicated Admin Management Console.

Designed with a focus on **scalability, security, performance, maintainability, and real-world business workflows**.

---

## ✨ Features

### 🛒 Storefront & Customer Experience

- 🏠 **Home Page (ISR):** Hero section, popular categories, featured products, and new arrivals.
- 🛍️ **Product Catalog (ISR):** Live search, advanced filters, sorting, and server-side pagination.
- 🔎 **Advanced Filtering:** Filter products by category, subcategory, brand, and price range.
- ↕️ **Product Sorting:** Sort by newest, price (low to high / high to low), and rating.
- 📦 **Product Details (SSG + ISR):** Static generation for popular products, dynamic product pages, image gallery, and related products.
- 🎨 **Product Variants:** Variant selection with individual pricing and stock availability.
- 📊 **Live Stock Indicators:** Real-time product availability indicators.
- ❤️ **Wishlist:** Save and manage favorite products with database synchronization.
- 🗂️ **Categories:** Dedicated category directory and category detail pages.
- 📄 **Static Pages:** About, Contact, and Terms & Conditions.
- 📱 **Responsive Design:** Optimized shopping experience across desktop, tablet, and mobile devices.

### 🔐 Authentication & Authorization

- 📝 Customer registration and login.
- 🔑 Separate Customer and Admin login portals.
- 🔒 Secure password hashing using `bcryptjs`.
- 🔐 Authentication powered by Auth.js / NextAuth v5.
- 🎫 JWT-based sessions containing user ID and role.
- 🛡️ Role-based access control (`USER` and `ADMIN`).
- 🚧 Protected routes using Next.js Middleware and server-side authentication helpers.

### 🛒 Cart Management & Synchronization

- 👤 Persistent guest shopping cart using Zustand and `localStorage`.
- ☁️ MongoDB-backed cart for authenticated users.
- 🔄 Automatic guest cart synchronization after login.
- ➕ Automatic merging of duplicate product and variant combinations.
- 📦 Quantity validation against available stock.
- ⚡ Optimistic cart updates with server synchronization.
- 🚪 Clear local cart on logout while preserving the database cart.
- 💰 Server-authoritative product pricing.

### 💳 Checkout & Order Management

- 🛍️ Complete checkout experience.
- 💵 Cash on Delivery (COD) payment method.
- ✅ Form validation using React Hook Form and Zod.
- 🔍 Server-side price and stock verification.
- 🔒 Atomic stock deduction to prevent overselling.
- 🎉 Order confirmation page.
- 📋 Customer order history.
- 📦 Detailed order information and status timeline.
- ❌ Customer order cancellation for eligible orders.
- 🔁 Return requests within 7 days of delivery.

### ⭐ Verified Purchase Reviews

- 🛒 Only customers with delivered orders can review products.
- ✍️ Create, edit, and delete product reviews.
- 🔐 One review per customer per product.
- ⭐ Automatic average rating calculation.
- 📊 Automatic review count updates.
- ✅ Verified purchase review validation.

---

## 🛡️ Admin Management Console

A dedicated admin dashboard with server-side role enforcement and centralized store management.

### 📊 Dashboard & Analytics

- 💰 Today's revenue.
- 📅 Yesterday's revenue.
- 📈 This week's revenue.
- 📉 Last week's revenue.
- 🧾 Net total revenue.
- 📦 Order status breakdown.
- ⚠️ Low-stock product alerts.
- 🕒 Recent orders overview.
- 📊 MongoDB aggregation-based analytics.

### 📦 Product Management

- ➕ Create new products.
- ✏️ Update existing products.
- 🗑️ Delete products.
- 🔍 Search and filter products.
- 📄 Server-side pagination.
- 🖼️ Dynamic product image management.
- 🎨 Product variant management.
- 🔄 Activate or deactivate products.
- 📦 Manage product stock and pricing.

### 🚚 Order Management

- 🔎 Search orders by order number or customer email.
- 🏷️ Filter orders by status.
- 📋 View complete order information.
- 📍 Inspect customer shipping addresses.
- 🕒 View order status timelines.
- 🔄 Update order statuses through validated transitions.
- 📝 Require decision reasons for applicable status changes.
- 🔒 Prevent invalid order transitions.

---

## 🧰 Technology Stack

| Technology | Purpose |
|---|---|
| ⚛️ Next.js 15 | Full-stack React framework |
| 🔷 TypeScript | Type-safe development |
| 🎨 Tailwind CSS v4 | Utility-first styling |
| 🍃 MongoDB | NoSQL database |
| 📚 Mongoose | MongoDB ODM |
| 🔐 Auth.js / NextAuth v5 | Authentication |
| 🔑 bcryptjs | Password hashing |
| 🐻 Zustand | State management |
| 📝 React Hook Form | Form management |
| ✅ Zod | Schema validation |
| 🎯 Lucide React | Icons |
| 🚀 Vercel | Deployment platform |
| ☁️ MongoDB Atlas | Cloud database hosting |

---

## 📁 Project Structure

```text
Shopora-E_Commerce/
│
├── src/
│   ├── app/
│   │   ├── (store)/             # Storefront pages
│   │   ├── (auth)/              # Login & Register
│   │   ├── (account)/           # Customer account pages
│   │   ├── admin/               # Admin management console
│   │   ├── api/                 # REST API route handlers
│   │   ├── layout.tsx           # Root layout
│   │   └── globals.css          # Global styles
│   │
│   ├── actions/                 # Server Actions
│   │
│   ├── components/
│   │   ├── ui/                  # Reusable UI components
│   │   ├── store/               # Storefront components
│   │   ├── admin/               # Admin components
│   │   ├── auth/                # Authentication components
│   │   ├── orders/              # Checkout & order components
│   │   └── providers/           # Context providers
│   │
│   ├── hooks/                   # Custom React hooks
│   │
│   ├── lib/
│   │   ├── mongodb.ts           # MongoDB connection
│   │   ├── auth-helpers.ts      # Authentication helpers
│   │   ├── order-status.ts      # Order state machine
│   │   ├── date-ranges.ts       # Revenue date calculations
│   │   ├── utils.ts             # Utility functions
│   │   ├── services/            # Business logic
│   │   ├── validations/         # Zod validation schemas
│   │   └── stores/              # Zustand stores
│   │
│   ├── models/                  # Mongoose models
│   ├── types/                   # TypeScript types
│   │
│   ├── auth.ts                  # Auth.js configuration
│   ├── auth.config.ts           # Edge-safe auth configuration
│   └── middleware.ts            # Route protection
│
├── scripts/
│   └── seed.ts                  # Database seeding script
│
├── product.json                 # Initial product dataset
├── .env.example                 # Environment variables example
├── package.json
├── tsconfig.json
└── README.md
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate to the project directory:

```bash
cd Shopora-E_Commerce
```

### 2️⃣ Install Dependencies

```bash
npm install
```

### 3️⃣ Configure MongoDB

Shopora supports two MongoDB configurations:

**Option A: Local MongoDB**

Make sure MongoDB Community Server is installed and running.

```text
mongodb://127.0.0.1:27017/nextjs-ecommerce
```

**Option B: MongoDB Atlas**

1. Create an account at [MongoDB Atlas](https://www.mongodb.com/products/platform/atlas-database).
2. Create a new cluster.
3. Configure database access.
4. Add your IP address to the network access list.
5. Copy your MongoDB connection string.

### 4️⃣ Configure Environment Variables

Create a `.env.local` file in the project root.

Copy the following configuration:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/nextjs-ecommerce

AUTH_SECRET=your-long-random-secret-here

NEXTAUTH_URL=http://localhost:3000

ADMIN_EMAIL=admin@shopora.com

ADMIN_PASSWORD=YourStrongAdminPassword
```

**🔒 Important Security Notes:**

- Never commit `.env.local` to GitHub.
- Use a strong and unique `AUTH_SECRET`.
- Never expose database credentials in client-side code.
- Normal customer registration always assigns the `USER` role.
- Admin privileges must only be granted through trusted server-side logic.

### 5️⃣ Seed the Database

Populate MongoDB with the initial administrator account and product catalog.

```bash
npm run seed
```

The seed script uses:

- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `MONGODB_URI`
- `product.json`

### 6️⃣ Start the Development Server

```bash
npm run dev
```

Open your browser:

```text
http://localhost:3000
```

🎉 **Shopora is now running locally!**

---

## 👨‍💻 Admin Account Setup

Follow these steps to access the Admin Management Console.

1. Configure `ADMIN_EMAIL` and `ADMIN_PASSWORD` inside `.env.local`.
2. Run the database seed command:

   ```bash
   npm run seed
   ```

3. Open the Admin Login page:

   ```text
   http://localhost:3000/admin/login
   ```

4. Sign in using your configured admin credentials.
5. Access the Admin Dashboard:

   ```text
   http://localhost:3000/admin
   ```

**Note:** Customer registration always creates accounts with the `USER` role. Never rely on client-side role selection for administrator privileges.

---

## 🔄 Order Status Workflow

Shopora implements a strict order lifecycle using a centralized state machine in:

```text
src/lib/order-status.ts
```

### 📋 Order Transition Table

| Current Status | Allowed Next Statuses | Who Can Perform |
|---|---|---|
| `PENDING` | `CONFIRMED`, `REJECTED`, `CANCELLED` | Admin / Customer |
| `CONFIRMED` | `SHIPPED`, `REJECTED`, `CANCELLED` | Admin / Customer |
| `SHIPPED` | `DELIVERED` | Admin |
| `DELIVERED` | `RETURN_REQUESTED` | Customer (within 7 days) |
| `RETURN_REQUESTED` | `RETURNED`, `RETURN_REJECTED` | Admin |

### 🛡️ Order Management Rules

- ❌ Rejected orders cannot continue through the fulfillment process.
- 🚫 Cancelled orders cannot be reopened.
- 📝 Rejection and cancellation require a reason.
- 📝 Return requests require a reason.
- 🔄 Returned orders restore product stock.
- 📦 Cancelled and rejected orders restore product stock.
- 🚚 Only administrators can mark orders as shipped or delivered.
- ⏳ Return requests are accepted within 7 days of delivery.

### 🔒 Race Condition Protection

Conditional MongoDB updates prevent duplicate stock restoration and invalid concurrent status changes.

Examples:

```ts
{ _id: orderId, status: currentStatus }
```

```ts
{ _id: orderId, stockRestored: false }
```

These conditions help ensure that stock restoration happens only once.

---

## 💰 Revenue Tracking System

Shopora uses an immutable `RevenueEntry` ledger to track actual order revenue.

### Revenue Calculation Rules

| Order Event | Revenue Entry | Amount |
|---|---|---|
| Order Delivered | `SALE` | `+order.totalAmount` |
| Order Returned | `REFUND` | `-order.totalAmount` |
| Order Cancelled | No Entry | No Change |
| Order Rejected | No Entry | No Change |
| Order Pending | No Entry | No Change |
| Order Confirmed | No Entry | No Change |
| Order Shipped | No Entry | No Change |

### 📊 Revenue Analytics

The Admin Dashboard calculates:

- Today's Revenue
- Yesterday's Revenue
- This Week's Revenue
- Last Week's Revenue
- Net Total Revenue

### 🔐 Ledger Integrity

- Revenue entries are stored separately from orders.
- Unique compound index on `{ orderId, type }`.
- Prevents duplicate sale and refund entries.
- Revenue is calculated using MongoDB aggregation.
- Returns are recorded as negative revenue entries.

---

## 🛒 Cart Synchronization Flow

Shopora uses Zustand with persistent storage to provide a seamless shopping cart experience.

### 1. 👤 Guest Shopping

- Cart items are stored in browser `localStorage`.
- Zustand `persist` middleware maintains cart state.
- Storage key: `shopora-cart`.
- Duplicate product and variant combinations are merged.
- Quantities are capped according to available stock.

### 2. 🔐 After Login

- Guest cart is sent to `PUT /api/cart`.
- Request uses `mode: "merge"`.
- Server merges guest items with the existing MongoDB cart.
- Matching product and variant quantities are combined.
- Inactive and deleted products are removed.
- Server-authoritative prices and stock are synchronized.

### 3. ☁️ While Authenticated

- Add, remove, and quantity changes update Zustand optimistically.
- Updated cart data is synchronized with MongoDB.
- Server validates quantities, products, and prices.

### 4. 🚪 After Logout

- Local browser cart is cleared.
- Existing MongoDB cart remains preserved.
- Customers can retrieve their saved cart after their next login.

---

## 🧪 Verification & Quality Checks

Run the following commands to verify the project.

### TypeScript Validation

```bash
npx tsc --noEmit
```

### ESLint

```bash
npm run lint
```

### Production Build

```bash
npm run build
```

All commands should complete successfully before deploying the application.

---

## 🚀 Deployment Guide (Vercel + MongoDB Atlas)

Shopora can be deployed using **Vercel** for hosting and **MongoDB Atlas** for database management.

### 1️⃣ Push Code to GitHub

Create a GitHub repository and push your project.

```bash
git init
git add .
git commit -m "Initial commit - Shopora E-Commerce"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

### 2️⃣ Configure MongoDB Atlas

- Create a MongoDB Atlas cluster.
- Create a database user.
- Configure network access.
- Copy the MongoDB connection string.

### 3️⃣ Import Project into Vercel

1. Visit [Vercel](https://vercel.com/).
2. Sign in using GitHub.
3. Import your Shopora repository.
4. Configure the project settings.
5. Deploy the application.

### 4️⃣ Configure Environment Variables

Add the following environment variables in:

**Vercel → Project Settings → Environment Variables**

```env
MONGODB_URI=your_mongodb_atlas_connection_string

AUTH_SECRET=your_production_secret

NEXTAUTH_URL=https://your-domain.com

ADMIN_EMAIL=admin@shopora.com

ADMIN_PASSWORD=your_strong_admin_password
```

Use your actual production domain and secure credentials.

### 5️⃣ Seed the Production Database

Run the seed script once using the production MongoDB connection string.

```bash
npm run seed
```

Ensure the production database is correctly configured before running the script.

### 6️⃣ Deploy 🎉

Once deployment completes, open your Vercel deployment URL and test:

- Customer registration and login.
- Admin authentication.
- Product browsing and filtering.
- Cart synchronization.
- COD checkout.
- Order management.
- Product reviews.
- Admin dashboard and revenue analytics.

---

## 🔒 Security & Reliability

Shopora follows important security and reliability practices:

- 🔐 Password hashing with `bcryptjs`.
- 🛡️ Server-side authentication and role verification.
- ✅ Shared Zod validation schemas.
- 🔍 Server-side product price verification.
- 📦 Stock validation and atomic stock updates.
- 🔄 Conditional MongoDB updates for race condition protection.
- 🚫 Protected admin and customer routes.
- 🧾 Immutable revenue ledger entries.
- 🔑 Environment-based secrets and database credentials.

---

## 🎯 Project Goals

Shopora was developed to demonstrate practical full-stack development concepts, including:

- Modern Next.js App Router architecture.
- Server Components and Server Actions.
- REST API development.
- MongoDB schema design and aggregation.
- Authentication and role-based authorization.
- Zustand state management.
- Guest-to-authenticated cart synchronization.
- E-Commerce checkout and order workflows.
- Database consistency and race condition handling.
- Admin dashboard and business analytics.
- Production deployment with Vercel and MongoDB Atlas.

---

## 👨‍💻 Author

**Shopora — Full-Stack E-Commerce Application**

Built with ❤️ using Next.js, TypeScript, MongoDB, and modern web technologies.

---

## 📄 License

This project is available for learning, development, and portfolio purposes.

Add a `LICENSE` file to the repository if you intend to distribute it under a specific open-source license.

---

⭐ **If you like this project, consider giving it a star on GitHub!**

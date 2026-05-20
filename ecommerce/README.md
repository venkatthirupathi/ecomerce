# ShopNow — Full-Stack E-Commerce Store

> A complete, income-generating e-commerce website built with **Next.js 16**, **Tailwind CSS**, **Prisma** (SQLite), **Stripe**, and **Razorpay**. Supports both **digital downloads** and **physical products**.

---

## Table of Contents

1. [What Is This Project?](#1-what-is-this-project)
2. [Live Features](#2-live-features)
3. [Tech Stack — What Each Tool Does](#3-tech-stack--what-each-tool-does)
4. [Project Folder Structure](#4-project-folder-structure)
5. [Prerequisites — What You Need Before Starting](#5-prerequisites--what-you-need-before-starting)
6. [Step-by-Step Setup (First Time)](#6-step-by-step-setup-first-time)
7. [Environment Variables Explained](#7-environment-variables-explained)
8. [How to Get Payment Keys](#8-how-to-get-payment-keys)
9. [Running the Project](#9-running-the-project)
10. [All Pages & What They Do](#10-all-pages--what-they-do)
11. [API Endpoints Reference](#11-api-endpoints-reference)
12. [How Payments Work](#12-how-payments-work)
13. [Managing Products (Admin Panel)](#13-managing-products-admin-panel)
14. [Database — How It Works](#14-database--how-it-works)
15. [How to Add Your Own Products](#15-how-to-add-your-own-products)
16. [Deploying to Production (Go Live)](#16-deploying-to-production-go-live)
17. [How to Generate Income](#17-how-to-generate-income)
18. [Troubleshooting Common Errors](#18-troubleshooting-common-errors)
19. [Glossary for Beginners](#19-glossary-for-beginners)

---

## 1. What Is This Project?

**ShopNow** is a ready-to-use online store where you can:

- Sell **digital products** (e-books, templates, software, courses) — customers pay and get an instant download link.
- Sell **physical products** (gadgets, clothes, accessories) — customers pay and you ship the item.
- Accept payments from **anywhere in India** using **Razorpay** (UPI, cards, net banking, wallets).
- Accept **international card payments** using **Stripe**.
- Manage all your products and view orders from a built-in **Admin Dashboard**.

Think of it like building your own mini-Amazon or Gumroad — but you own 100% of it.

---

## 2. Live Features

### Storefront (Customer-Facing)
- Beautiful homepage with hero banner and featured products
- Product listing page with filters (All / Digital / Physical / by Category)
- Individual product detail page with images, description, stock info
- Shopping cart (persists even after browser refresh)
- Full checkout flow with customer details + shipping address
- Payment via **Razorpay** (UPI, cards, net banking) or **Stripe** (international cards)
- Order confirmation / success page

### Admin Panel (You / Store Owner)
- Dashboard showing total products, orders, revenue, and paid orders
- Add new products (name, description, price, images, category, type, stock)
- Edit or delete existing products
- View all customer orders with status (pending / paid / shipped / cancelled)

### Under the Hood
- Payments verified securely using cryptographic signatures
- Stripe webhook listener to auto-update order status after payment
- SQLite database (easy, no external server needed)
- Fully typed with TypeScript
- Mobile-responsive design

---

## 3. Tech Stack — What Each Tool Does

| Tool | What It Does | Why We Use It |
|------|-------------|---------------|
| **Next.js 16** | The main framework — handles pages, routing, server logic, and APIs all in one project | Industry standard for full-stack React apps |
| **React 19** | Powers all the interactive UI (buttons, forms, cart counter) | Component-based UI library |
| **TypeScript** | JavaScript with types — catches bugs before they happen | Safer code, better editor suggestions |
| **Tailwind CSS** | Utility-first CSS framework — style components using class names | No separate CSS files needed, very fast to write |
| **Prisma** | Talks to the database — lets you write JavaScript instead of SQL | Easy database management, type-safe queries |
| **SQLite** | A simple file-based database (stored as `prisma/dev.db`) | No external database server needed |
| **Stripe** | International payment gateway — accepts cards globally | Most popular payment processor worldwide |
| **Razorpay** | Indian payment gateway — accepts UPI, cards, wallets, net banking | Best for Indian customers |
| **Zustand** | Lightweight state management — powers the shopping cart | Cart items persist across pages |
| **Lucide React** | Icon library — all the icons you see in the UI | Clean, consistent SVG icons |
| **better-sqlite3** | SQLite driver for Node.js | Fast, synchronous SQLite access |

---

## 4. Project Folder Structure

```
ecommerce/
│
├── app/                          ← All pages and API routes (Next.js App Router)
│   │
│   ├── page.tsx                  ← Homepage (/)
│   ├── layout.tsx                ← Root layout wrapping every page (Navbar + Footer)
│   ├── globals.css               ← Global CSS + Tailwind import
│   │
│   ├── products/
│   │   ├── page.tsx              ← Products listing page (/products)
│   │   └── [id]/
│   │       └── page.tsx          ← Single product detail page (/products/abc123)
│   │
│   ├── cart/
│   │   └── page.tsx              ← Shopping cart page (/cart)
│   │
│   ├── checkout/
│   │   ├── page.tsx              ← Checkout form + payment buttons (/checkout)
│   │   └── success/
│   │       └── page.tsx          ← Order confirmation page (/checkout/success)
│   │
│   ├── admin/
│   │   ├── page.tsx              ← Admin dashboard (/admin)
│   │   ├── products/
│   │   │   ├── page.tsx          ← List all products (/admin/products)
│   │   │   └── new/
│   │   │       └── page.tsx      ← Add new product form (/admin/products/new)
│   │   └── orders/
│   │       └── page.tsx          ← View all orders (/admin/orders)
│   │
│   └── api/                      ← Backend API routes (like mini server endpoints)
│       ├── products/
│       │   ├── route.ts          ← GET all products, POST create product
│       │   └── [id]/
│       │       └── route.ts      ← GET/PUT/DELETE a single product
│       ├── payment/
│       │   ├── razorpay/
│       │   │   ├── route.ts      ← Create a Razorpay order
│       │   │   └── verify/
│       │   │       └── route.ts  ← Verify Razorpay payment signature
│       │   └── stripe/
│       │       └── route.ts      ← Create a Stripe checkout session
│       └── webhooks/
│           └── stripe/
│               └── route.ts      ← Stripe webhook (auto-marks orders as paid)
│
├── components/                   ← Reusable UI pieces
│   ├── Navbar.tsx                ← Top navigation bar with cart counter
│   ├── ProductCard.tsx           ← A single product card used in listings
│   └── ProductForm.tsx           ← Form for adding/editing products (used in admin)
│
├── lib/                          ← Shared utilities and configurations
│   ├── db.ts                     ← Prisma client (database connection)
│   ├── stripe.ts                 ← Stripe client (initialized with your API key)
│   ├── razorpay.ts               ← Razorpay client (initialized with your API keys)
│   └── cart-store.ts             ← Zustand cart store (global cart state)
│
├── prisma/
│   ├── schema.prisma             ← Database schema (defines tables and columns)
│   ├── seed.ts                   ← Script to populate the DB with sample products
│   └── dev.db                    ← The actual SQLite database file (auto-created)
│
├── public/                       ← Static files (images, icons) served directly
│
├── .env                          ← Environment variables (API keys, secrets) ← KEEP PRIVATE
├── next.config.ts                ← Next.js configuration
├── prisma.config.ts              ← Prisma configuration (database URL)
├── tailwind.config (auto)        ← Tailwind CSS configuration
├── tsconfig.json                 ← TypeScript configuration
└── package.json                  ← Project dependencies and scripts
```

### Key Concept: What is `app/api/`?

In Next.js, any file named `route.ts` inside `app/api/` becomes a **backend API endpoint** — just like you would build in Express.js, but without a separate server. For example:

- `app/api/products/route.ts` → `GET /api/products` (returns all products)
- `app/api/payment/razorpay/route.ts` → `POST /api/payment/razorpay` (creates a payment order)

---

## 5. Prerequisites — What You Need Before Starting

Before you run this project, make sure you have these installed on your computer:

### 1. Node.js (version 18 or higher)
Node.js lets you run JavaScript on your computer (outside a browser).

- Download: https://nodejs.org → Click "LTS" (Long Term Support) version
- After installing, open a terminal and check: `node --version` → should show `v18.x.x` or higher

### 2. npm (comes with Node.js)
npm is the package manager for Node.js — it downloads libraries your project needs.

- Check: `npm --version` → should show `9.x.x` or higher

### 3. Git (optional but recommended)
For version control and downloading the project.

- Download: https://git-scm.com

### 4. A Code Editor
- Recommended: **VS Code** → https://code.visualstudio.com
- Install the **Prisma** and **Tailwind CSS IntelliSense** extensions for a better experience

### 5. Payment Gateway Accounts (for real payments)
- **Razorpay account** (free): https://razorpay.com → Sign up as a business
- **Stripe account** (free): https://stripe.com → Sign up

> For testing/development, you can use test keys — no real money is charged.

---

## 6. Step-by-Step Setup (First Time)

Follow these steps exactly in order.

### Step 1 — Open the project folder

Open your terminal (Command Prompt / PowerShell on Windows, Terminal on Mac/Linux) and navigate to the project:

```bash
cd path/to/Project1/ecommerce
```

### Step 2 — Install all dependencies

This downloads all the libraries listed in `package.json`:

```bash
npm install
```

> This may take 1–3 minutes. You will see a `node_modules/` folder appear.

### Step 3 — Set up environment variables

The `.env` file holds your secret API keys. **Never share this file publicly.**

Copy the example and open it:

```bash
# The .env file already exists — just open it and fill in your keys
```

Open `.env` in your code editor and fill in your keys (see [Section 7](#7-environment-variables-explained) and [Section 8](#8-how-to-get-payment-keys)).

### Step 4 — Set up the database

This creates all the database tables based on the schema:

```bash
npx prisma db push
```

You should see: `The database is already in sync with the Prisma schema.`

### Step 5 — Generate the Prisma client

This generates TypeScript types for your database models so the code editor can autocomplete them:

```bash
npx prisma generate
```

### Step 6 — Seed the database with sample products

This adds 8 sample products (4 digital, 4 physical) so you can see the store in action:

```bash
npx tsx prisma/seed.ts
```

You should see: `Seeding database... Created 8 products.`

### Step 7 — Start the development server

```bash
npm run dev
```

You should see:
```
▲ Next.js 16.2.6
- Local: http://localhost:3000
✓ Ready in 1.4s
```

### Step 8 — Open in browser

Go to: **http://localhost:3000**

You will see the ShopNow homepage with featured products!

---

## 7. Environment Variables Explained

The `.env` file is in the `ecommerce/` folder. Here is what each variable means:

```env
# ─── DATABASE ────────────────────────────────────────────────────────────────
DATABASE_URL="file:./dev.db"
# This tells Prisma where the database file is.
# "file:./dev.db" means a file called dev.db in the prisma/ folder.
# You do NOT need to change this for local development.

# ─── STRIPE ──────────────────────────────────────────────────────────────────
STRIPE_SECRET_KEY="sk_test_..."
# Your Stripe SECRET key — used on the server to create payment sessions.
# NEVER expose this in frontend code.
# Test key starts with: sk_test_
# Live key starts with: sk_live_

NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
# Your Stripe PUBLISHABLE key — safe to use in the browser.
# Test key starts with: pk_test_
# Live key starts with: pk_live_

STRIPE_WEBHOOK_SECRET="whsec_..."
# A secret Stripe gives you to verify that webhook events are genuine.
# Get this when you set up a webhook in the Stripe dashboard.

# ─── RAZORPAY ────────────────────────────────────────────────────────────────
RAZORPAY_KEY_ID="rzp_test_..."
# Your Razorpay Key ID — used on the server.
# Test key starts with: rzp_test_
# Live key starts with: rzp_live_

RAZORPAY_KEY_SECRET="your_secret_here"
# Your Razorpay Key Secret — used to sign and verify payments.
# NEVER expose this publicly.

NEXT_PUBLIC_RAZORPAY_KEY_ID="rzp_test_..."
# Same as RAZORPAY_KEY_ID — also needed in the browser to open the payment popup.

# ─── NEXTAUTH ────────────────────────────────────────────────────────────────
NEXTAUTH_SECRET="your-32-char-random-secret"
# A random string used to encrypt sessions.
# Generate one with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

NEXTAUTH_URL="http://localhost:3000"
# The URL your app runs on.
# Change to your real domain in production: https://yourdomain.com
```

> **Important:** Variables starting with `NEXT_PUBLIC_` are accessible in the browser. All others are server-only (kept secret).

---

## 8. How to Get Payment Keys

### Getting Razorpay Keys (for Indian payments — UPI, cards, wallets)

1. Go to https://razorpay.com and sign up (free)
2. Log in to your Razorpay Dashboard
3. Click on **Settings** → **API Keys**
4. Click **"Generate Test Key"** (for testing, no real money)
5. You will see:
   - **Key ID** → paste into `RAZORPAY_KEY_ID` and `NEXT_PUBLIC_RAZORPAY_KEY_ID`
   - **Key Secret** → paste into `RAZORPAY_KEY_SECRET`
6. For live payments: complete KYC on Razorpay, then generate **Live Keys** the same way

### Getting Stripe Keys (for international card payments)

1. Go to https://stripe.com and sign up (free)
2. Log in to your Stripe Dashboard
3. In the top bar, toggle **"Test mode"** ON (for testing)
4. Click **Developers** → **API Keys**
5. You will see:
   - **Publishable key** (`pk_test_...`) → paste into `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - **Secret key** (`sk_test_...`) → click "Reveal" → paste into `STRIPE_SECRET_KEY`
6. For the webhook secret:
   - Click **Developers** → **Webhooks** → **Add endpoint**
   - URL: `https://yourdomain.com/api/webhooks/stripe`
   - Event: `checkout.session.completed`
   - Copy the **Signing secret** (`whsec_...`) → paste into `STRIPE_WEBHOOK_SECRET`
7. For live payments: disable Test mode and repeat steps 4-6 with live keys

### Testing Payments Without Real Money

**Razorpay Test Cards:**
| Card Number | CVV | Expiry | Result |
|-------------|-----|--------|--------|
| 4111 1111 1111 1111 | Any 3 digits | Any future date | Success |
| 5267 3181 8797 5449 | Any 3 digits | Any future date | Success |

**UPI Test ID:** `success@razorpay`

**Stripe Test Cards:**
| Card Number | CVV | Expiry | Result |
|-------------|-----|--------|--------|
| 4242 4242 4242 4242 | Any 3 digits | Any future date | Success |
| 4000 0000 0000 9995 | Any 3 digits | Any future date | Declined |

---

## 9. Running the Project

### Development Mode (for building and testing)

```bash
npm run dev
```

- Hot reload: the browser auto-refreshes when you save a file
- Shows helpful error messages
- Runs at: http://localhost:3000

### Production Mode (for going live)

```bash
# Step 1: Build the optimized version
npm run build

# Step 2: Start the production server
npm start
```

- Faster than development mode
- Minified code, optimized images
- No hot reload

### Useful Commands

```bash
# View all products in the database (opens a visual browser UI)
npx prisma studio

# Reset the database and re-run the schema (WARNING: deletes all data)
npx prisma db push --force-reset

# Re-seed with sample products after a reset
npx tsx prisma/seed.ts

# Check for TypeScript errors
npx tsc --noEmit

# Run the linter (checks code quality)
npm run lint
```

---

## 10. All Pages & What They Do

| URL | What the User Sees | File Location |
|-----|--------------------|---------------|
| `/` | Homepage with hero banner, features strip, and featured products | `app/page.tsx` |
| `/products` | All products with sidebar filters (type + category) | `app/products/page.tsx` |
| `/products?type=digital` | Only digital products | Same file, filtered |
| `/products?type=physical` | Only physical products | Same file, filtered |
| `/products?category=Electronics` | Products in a category | Same file, filtered |
| `/products/[id]` | Individual product page with image, description, price, Add to Cart + Buy Now | `app/products/[id]/page.tsx` |
| `/cart` | Shopping cart — view items, change quantities, remove items, proceed to checkout | `app/cart/page.tsx` |
| `/checkout` | Checkout form — customer details, shipping address, choose Stripe or Razorpay | `app/checkout/page.tsx` |
| `/checkout/success` | Order confirmed page shown after successful payment | `app/checkout/success/page.tsx` |
| `/admin` | Admin dashboard — stats overview + recent orders | `app/admin/page.tsx` |
| `/admin/products` | List of all products with edit/delete | `app/admin/products/page.tsx` |
| `/admin/products/new` | Form to add a brand new product | `app/admin/products/new/page.tsx` |
| `/admin/orders` | All customer orders with items, amounts, status | `app/admin/orders/page.tsx` |

---

## 11. API Endpoints Reference

These are the backend endpoints the frontend calls. You can also test them with tools like Postman or curl.

### Products

| Method | Endpoint | What It Does | Request Body |
|--------|----------|-------------|-------------|
| `GET` | `/api/products` | Get all products (supports `?type=`, `?category=`, `?featured=true`) | None |
| `POST` | `/api/products` | Create a new product | `{ name, description, price, category, type, stock, images, downloadUrl, featured }` |
| `GET` | `/api/products/[id]` | Get a single product by ID | None |
| `PUT` | `/api/products/[id]` | Update a product | Any product fields to change |
| `DELETE` | `/api/products/[id]` | Delete a product | None |

### Payments

| Method | Endpoint | What It Does | Request Body |
|--------|----------|-------------|-------------|
| `POST` | `/api/payment/razorpay` | Create a Razorpay order & DB order record | `{ amount, items, customer }` |
| `POST` | `/api/payment/razorpay/verify` | Verify the Razorpay payment signature | `{ razorpay_payment_id, razorpay_order_id, razorpay_signature, orderId }` |
| `POST` | `/api/payment/stripe` | Create a Stripe checkout session | `{ items, customer }` |
| `POST` | `/api/webhooks/stripe` | Stripe webhook — marks order as paid | Stripe event body (sent by Stripe automatically) |

---

## 12. How Payments Work

### Razorpay Payment Flow (step by step)

```
Customer fills checkout form
        ↓
Clicks "Pay ₹X" button
        ↓
Browser calls POST /api/payment/razorpay
        ↓
Server creates a Razorpay order + a DB order (status: "pending")
        ↓
Razorpay popup opens in browser (UPI / card / wallet)
        ↓
Customer completes payment in popup
        ↓
Browser calls POST /api/payment/razorpay/verify
        ↓
Server verifies the cryptographic signature (ensures payment is real)
        ↓
DB order updated to status: "paid"
        ↓
Customer redirected to /checkout/success
```

### Stripe Payment Flow (step by step)

```
Customer fills checkout form
        ↓
Clicks "Pay ₹X" button
        ↓
Browser calls POST /api/payment/stripe
        ↓
Server creates a Stripe checkout session + a DB order (status: "pending")
        ↓
Customer is redirected to Stripe's hosted payment page
        ↓
Customer enters card details on Stripe's page
        ↓
Stripe redirects customer back to /checkout/success
        ↓
Stripe sends a webhook event to POST /api/webhooks/stripe
        ↓
Server verifies the webhook signature and updates DB order to "paid"
```

---

## 13. Managing Products (Admin Panel)

Go to: **http://localhost:3000/admin**

### Adding a Product

1. Click **"Add Product"** button (top right of admin dashboard)
2. Fill in the form:
   - **Name**: Product title (e.g., "React Course Bundle")
   - **Description**: What the product does/includes
   - **Price**: In Indian Rupees (e.g., `999`)
   - **Category**: Any label (e.g., "Courses", "Electronics", "E-Books")
   - **Type**: Choose `digital` or `physical`
   - **Stock**: For physical products, enter quantity (e.g., `50`). For digital, leave as `0`
   - **Image URL**: A direct link to a product image (or use a placeholder)
   - **Download URL**: For digital products, the link customers get after purchase
   - **Featured**: Tick this to show the product on the homepage
3. Click **"Save Product"**

### Editing or Deleting

- Go to `/admin/products`
- Click the ✏️ pencil icon to edit a product
- Click the 🗑️ trash icon to delete it (will ask for confirmation)

---

## 14. Database — How It Works

This project uses **SQLite** — a simple file-based database stored at `prisma/dev.db`.

### Database Tables (Models)

**Product** — stores all product info
```
id           → Unique ID (auto-generated)
name         → Product name
description  → Product description  
price        → Price in rupees (Float)
images       → JSON string of image URLs (e.g., '["https://..."]')
category     → Category label (e.g., "Electronics")
type         → "digital" or "physical"
stock        → Number available (0 for digital = unlimited)
downloadUrl  → Link for digital product downloads
featured     → Show on homepage? (true/false)
createdAt    → When it was added
```

**Order** — stores every customer order
```
id              → Unique order ID
customerName    → Customer's full name
customerEmail   → Customer's email
total           → Total amount paid
status          → "pending" | "paid" | "shipped" | "cancelled"
paymentMethod   → "stripe" or "razorpay"
paymentId       → ID from the payment gateway
shippingAddress → Full address string
createdAt       → When the order was placed
```

**OrderItem** — links orders to products (one order can have many items)
```
id        → Unique ID
orderId   → Which order this belongs to
productId → Which product was ordered
quantity  → How many units
price     → Price at time of purchase (snapshot)
```

### Viewing the Database Visually

Run this command to open a web UI to browse your database:

```bash
npx prisma studio
```

It opens at http://localhost:5555 — you can see all tables, rows, and even edit data!

---

## 15. How to Add Your Own Products

### Option A: Through the Admin Panel (Recommended for beginners)

1. Start the app: `npm run dev`
2. Go to http://localhost:3000/admin/products/new
3. Fill in the form and save

### Option B: Through Prisma Studio (Visual database browser)

1. Run: `npx prisma studio`
2. Click on the **Product** table
3. Click **"Add record"**
4. Fill in all fields and save

### Option C: Edit the Seed File (For bulk adding)

1. Open `prisma/seed.ts`
2. Add more objects to the `products` array following the same format:
```typescript
{
  name: "Your Product Name",
  description: "What this product does",
  price: 999,                          // In rupees
  images: JSON.stringify(["https://your-image-url.com/image.jpg"]),
  category: "Your Category",
  type: "digital",                     // or "physical"
  stock: 0,                            // 0 for digital (unlimited)
  downloadUrl: "https://your-download-link.com/file.zip",  // for digital only
  featured: true,                      // show on homepage?
},
```
3. Run: `npx tsx prisma/seed.ts`

### Tips for Product Images
- Use a real image URL (hosted on Imgur, Cloudinary, etc.)
- Or use placeholder images: `https://placehold.co/400x400/e0e7ff/4f46e5?text=Your+Text`
- For production, consider uploading to **Cloudinary** (free tier available): https://cloudinary.com

---

## 16. Deploying to Production (Go Live)

### Option A: Deploy to Vercel (Easiest — Recommended)

Vercel is made by the creators of Next.js and offers free hosting.

1. Push your code to a GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/yourusername/shopnow.git
   git push -u origin main
   ```

2. Go to https://vercel.com → Sign in with GitHub

3. Click **"New Project"** → Select your repository

4. In **"Environment Variables"**, add all variables from your `.env` file:
   - `STRIPE_SECRET_KEY`
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - `STRIPE_WEBHOOK_SECRET`
   - `RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET`
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID`
   - `NEXTAUTH_SECRET`
   - `NEXTAUTH_URL` → set to `https://your-vercel-url.vercel.app`

5. Click **"Deploy"** — Vercel builds and deploys automatically

> **Note for Vercel:** SQLite (`dev.db`) is a local file and doesn't work on Vercel's serverless infrastructure. For production, switch to a hosted database like **Neon** (free PostgreSQL): https://neon.tech

### Switching to PostgreSQL for Production

1. Create a free database on https://neon.tech

2. Copy the connection string (looks like `postgresql://user:pass@host/dbname`)

3. Update `prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```

4. Update `.env`:
   ```
   DATABASE_URL="postgresql://user:pass@host/dbname"
   ```

5. Run migrations:
   ```bash
   npx prisma db push
   npx tsx prisma/seed.ts
   ```

### Option B: Deploy to a VPS (DigitalOcean, Railway, Render)

1. Provision a server (Ubuntu 22.04 recommended)
2. Install Node.js 20
3. Clone your repo onto the server
4. Set up environment variables
5. Run `npm install && npm run build`
6. Use **PM2** to keep the server running:
   ```bash
   npm install -g pm2
   pm2 start npm --name "shopnow" -- start
   pm2 save
   pm2 startup
   ```
7. Set up **Nginx** as a reverse proxy to forward port 80 → 3000

---

## 17. How to Generate Income

Here are practical ways to make money with this store:

### Sell Digital Products (Highest Margin)
- **E-books / PDFs** — Write a guide on any topic you know well. Sell for ₹199–₹999.
- **Templates** — Notion templates, Excel sheets, Canva designs, Figma UI kits.
- **Online Courses** — Record video lessons. Upload to Google Drive / YouTube (unlisted) and put the link as `downloadUrl`.
- **Software / Scripts** — Small tools, automation scripts, WordPress plugins.
- **Stock photos / icons** — Photography, digital art, icon packs.

### Sell Physical Products
- Source products from **Meesho**, **IndiaMART**, or **Alibaba** and resell with a markup.
- Create handmade products and list them here.
- Drop-shipping: list products without holding inventory.

### Pricing Tips
- Research competitors on Gumroad, Amazon, and Flipkart.
- Digital products: price between ₹199 and ₹4,999.
- Physical products: add 30–50% markup over your cost price.

### Payment Gateway Fees
- **Razorpay**: ~2% per transaction (varies by method)
- **Stripe**: 2.9% + ₹2 per transaction

---

## 18. Troubleshooting Common Errors

### "Port 3000 is already in use"
Another app is running on port 3000. Either stop that app, or start on a different port:
```bash
npm run dev -- --port 3001
```

### "Cannot find module '@prisma/client'"
The Prisma client hasn't been generated. Run:
```bash
npx prisma generate
```

### "The database is not in sync with the schema"
Run:
```bash
npx prisma db push
```

### "RAZORPAY_KEY_ID is not defined" or "STRIPE_SECRET_KEY is not defined"
Your `.env` file is missing or the variable name is wrong. Check `.env` and make sure there are no spaces around the `=` sign.

### Cart is Empty After Refresh
This is expected during development if you clear browser storage. The cart uses `localStorage` — it persists across normal page navigations but is cleared if you clear browser data.

### Images Not Showing
If product images don't load:
- Check that the image URL is a valid, publicly accessible HTTPS link
- The app uses a fallback placeholder if an image fails to load

### "Invalid signature" on Razorpay payment
Your `RAZORPAY_KEY_SECRET` in `.env` doesn't match the key in your Razorpay dashboard. Copy it again carefully.

### Stripe Webhook Not Working Locally
Stripe webhooks need a public URL. For local testing, use the **Stripe CLI**:
```bash
# Install Stripe CLI, then:
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```
This gives you a `whsec_...` key to use as `STRIPE_WEBHOOK_SECRET` during local testing.

---

## 19. Glossary for Beginners

| Term | Plain English Meaning |
|------|-----------------------|
| **Next.js** | A React framework that handles both the website (frontend) and the server (backend) in one project |
| **App Router** | Next.js's folder-based system — each folder in `app/` becomes a URL path |
| **API Route** | A server endpoint — a URL that returns data or performs actions, not a web page |
| **TypeScript** | JavaScript with rules — you declare what type of data a variable holds |
| **Prisma** | A tool that lets you work with databases using JavaScript instead of SQL |
| **SQLite** | A database stored as a single file on your computer — no installation needed |
| **Webhook** | A URL that a service (like Stripe) calls to notify your app when something happens |
| **Environment Variable** | A secret configuration value stored outside your code (in `.env`) |
| **Zustand** | A tiny library that lets different parts of your app share the same data (like the cart) |
| **Tailwind CSS** | A CSS framework where you style things by adding class names like `text-red-500` or `p-4` |
| **Middleware** | Code that runs before a request reaches its destination (used for auth, logging, etc.) |
| **Hot Reload** | When you save a file and the browser automatically shows the change — no manual refresh needed |
| **Build** | The process of compiling and optimizing your code for production |
| **Deployment** | Putting your app on a server so people on the internet can access it |
| **KYC** | "Know Your Customer" — ID verification required by Razorpay/Stripe before accepting real payments |
| **Webhook Secret** | A password used to verify that a webhook request is genuinely from Stripe/Razorpay |
| **LST (Long Term Support)** | A stable version of Node.js that receives bug fixes for a longer time — safest choice |

---

## Quick Reference Card

```
# Install & Setup (run once)
cd ecommerce
npm install
npx prisma db push
npx tsx prisma/seed.ts

# Start development
npm run dev                    → http://localhost:3000

# View database visually
npx prisma studio              → http://localhost:5555

# Build for production
npm run build && npm start

# Key pages
/ ......................... Homepage
/products ................. All products
/cart ..................... Shopping cart
/checkout ................. Place order
/admin .................... Admin dashboard
/admin/products/new ....... Add product
/admin/orders ............. View orders
```

---

*Built with Next.js 16, Tailwind CSS, Prisma, Stripe, and Razorpay.*

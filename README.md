# Retail Individual ShopEZ — AI-Powered E-Commerce Platform

Retail Individual **ShopEZ** is your one-stop destination for effortless online shopping. Designed and implemented with clean **MERN Stack architecture** (MongoDB, Express, React Vite, Node.js) and modern **Glassmorphism UI** visual design aesthetics.

---

## 🔗 DEMO AND GITHUB REPOSITORY LINKS

> [!IMPORTANT]
> - ⚡ **Live Vercel Web App**: [https://nasscom-1.vercel.app](https://nasscom-1.vercel.app)
> - 📁 **Project Documentation (Google Drive)**: [https://drive.google.com/drive/folders/1sy6qGj7lw74Z26mDkWOnlLnitH2kcfow?usp=sharing](https://drive.google.com/drive/folders/1sy6qGj7lw74Z26mDkWOnlLnitH2kcfow?usp=sharing)
> - 📦 **GitHub Repository**: [https://github.com/muthurasan/Nasscom-1](https://github.com/muthurasan/Nasscom-1)
> - 🔑 **Pre-configured Accounts**:
>   - **Shopper Email**: `shopper@shopez.com` | **OTP / Password**: `123456`
>   - **Admin Email**: `admin@shopez.com` | **OTP / Password**: `123456`

---

## 🔗 1. PROJECT ARCHITECTURE

### 📐 TECHNICAL ARCHITECTURE

The application follows a decoupled client-server architecture:

```
+-----------------------------------------------------------------------+
|                             FRONTEND LAYER                            |
| - React 18 (Vite)                                                     |
| - Glassmorphism Design Tokens & Tailwind CSS System                   |
| - Context API (ShopContext: Catalog, Cart, Wishlist, Auth, Tracker)   |
| - Pages & Modals: Catalog, Product Detail, Cart, Payment, AI Assistant|
+-----------------------------------------------------------------------+
                                    |
                                    | REST API (HTTP / JSON / Gemini AI)
                                    v
+-----------------------------------------------------------------------+
|                             BACKEND LAYER                             |
| - Node.js & Express.js REST API Server                                |
| - Google Gemini AI Shopping Assistant Engine                          |
| - Controllers & Endpoints: Product, Order, Coupon, AI Assistant       |
+-----------------------------------------------------------------------+
                                    |
                                    | Mongoose ORM / In-Memory Fallback
                                    v
+-----------------------------------------------------------------------+
|                             DATABASE LAYER                            |
| - MongoDB Atlas / Local DB (Users, Products, Orders, Coupons)         |
+-----------------------------------------------------------------------+
```

---

### 📊 ER DIAGRAM

```mermaid
erDiagram
    USER ||--o{ ORDER : places
    PRODUCT ||--o{ REVIEW : contains
    ORDER ||--|{ ORDER_ITEM : contains
    ORDER_ITEM }|--|| PRODUCT : references
    ORDER }o--o| COUPON : applies

    USER {
        string id PK
        string email UK
        string name
        string password
        string role "shopper | admin"
        string avatar
    }

    PRODUCT {
        string id PK
        string name
        string category
        number price
        number originalPrice
        number rating
        number reviewCount
        boolean inStock
        number stockCount
        string description
        string[] features
        string imageUrl
        string[] tags
    }

    REVIEW {
        string id PK
        string userName
        number rating
        string date
        string comment
    }

    ORDER {
        string id PK
        string date
        object user
        number subtotal
        number discount
        number tax
        number shipping
        number total
        string couponCode
        string status "Processing | Dispatched | Delivered"
        object deliveryAddress
        string paymentMethod "card | upi | netbanking | cod"
        array pipelineSteps
    }

    ORDER_ITEM {
        string productId FK
        number quantity
        number price
    }

    COUPON {
        string code PK
        string description
        string discountType
        number discountValue
        number minSubtotal
    }
```

---

### ✨ FEATURES

1. **Comprehensive Product Catalog**: Extensive listing of products across categories (Electronics, Fashion, Home & Living, Books, Sports, Beauty) with real-time category filtering, search keyword matching, gender/tags matching, and price sorting.
2. **Shop Now / Direct Checkout Flow**: Each product listing features a quick detail modal and direct "Add to Cart" / checkout flow that immediately adds items to order queue.
3. **Cart & Order Details Form**: Review items, adjust quantities, select product variations, enter recipient shipping address, pincode, apply promo coupons (`SHOPEZ20`, `WELCOME10`, `FREESHIP`), and pick preferred payment method (COD, Card, UPI, NetBanking).
4. **User Profile & Order Tracking**: Interactive live order tracker page showing saved shipping information alongside live status updates on placed orders ("Order Placed", "Processing", "Dispatched", "Out for Delivery", "Delivered").
5. **Unified Admin Console** (`admin@shopez.com` / `123456`):
   - Total sales metrics & revenue tracking.
   - Product Management: Add new store items, edit pricing/stock, and delete products.
6. **Google Gemini AI Assistant ("ShopGenie")**: Real-time conversational AI shopping assistant that recommends products based on live catalog data.

---

### 🔄 USER FLOW

```
[ Visitor / Customer ]
          |
          v
[ Browse Home / Product Catalog ]
          |
          +---> Click "Product Details" ---> Select Options & Qty ---> Add to Cart
          |
          +---> Click "Shop Now" / Cart Drawer ------------------------> Apply Coupon
                                                                            |
                                                                            v
                                                                   [ Select Payment ]
                                                                            |
                                                                            v
                                                                   [ Place Order ]
                                                                            |
                                                                            v
                                                                   [ Track Order Pipeline ]
```

---

### 🧠 MVC PATTERN EXPLANATION

- **Model Layer** (`src/db/models.js`): Mongoose models defining schemas for `User`, `Product`, `Order`, `Coupon`, and `Review`.
- **View Layer** (`src/`): Dynamic React components rendered with glassmorphism CSS backdrop filters, responsive grid structures, lucide icons, and interactive states.
- **Controller Layer** (`server.js`): Business logic processing API requests, performing database CRUD operations, executing Gemini AI queries, and returning structured JSON responses.

---

## ⚙️ 2. PROJECT SETUP AND CONFIGURATION

### 📁 Folder Structure

```
Nasscom-main/
├── src/
│   ├── components/       # UI Modals, Drawers, Grids, Headers
│   ├── context/          # ShopContext State Management
│   ├── db/               # Mongoose Schema Definitions
│   └── data/             # Initial Catalog & Coupon Seed Data
├── server.js             # Express API Backend & Gemini AI Engine
├── package.json          # Node.js Scripts & Dependencies
└── README.md             # Project Documentation
```

### 💻 Installation Steps

1. **Setup Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   Create a `.env` file in the root directory:
   ```env
   PORT=5000
   CLIENT_URL=http://localhost:3000
   MONGODB_URI=mongodb://localhost:27017/shopez
   JWT_SECRET=shopez_jwt_secret_key_987654321_secure
   GEMINI_API_KEY=your_gemini_api_key_optional
   ```

---

## 🖥️ 3. BACKEND DEVELOPMENT

### ⚡ Backend Server Configuration (`server.js`)

- **Express app mounting routes**: `/api/products`, `/api/orders`, `/api/coupons/apply`, `/api/ai/assistant`.
- **Middleware**: CORS enabled, JSON parsing, MongoDB Mongoose ORM connection with in-memory fallback.

### 🌱 Database Seeding

Populates default admin account (`admin@shopez.com` / `123456`) and sample 100-product inventory on initial database startup.

---

## 💾 4. DATABASE DEVELOPMENT (MongoDB)

- **MongoDB URI**: `mongodb://localhost:27017/shopez` (or MongoDB Atlas connection string in `.env`).
- **Database connector**: `src/db/models.js` using Mongoose ORM with automatic fallback to in-memory data store when offline.

---

## 🎨 5. FRONTEND DEVELOPMENT

Built with **React 18, Vite, Lucide Icons, and Tailwind CSS** styled with **Glassmorphism Design System** (`slate-950` dark backdrop, glass panels, backdrop blurs, glow borders, and responsive flex/grid layouts).

---

## 🚀 6. PROJECT EXECUTION

### Step 1: Start Full-Stack App (Concurrent Client & Server)

```bash
npm run dev
```
- **Frontend Client**: Runs on [http://localhost:3000](http://localhost:3000)
- **Backend API**: Runs on [http://localhost:5000](http://localhost:5000)

---

## 📋 DEMO & EVALUATION LINKS SUMMARY

- **Live Vercel Web App**: [https://nasscom-1.vercel.app](https://nasscom-1.vercel.app)
- **Project Documentation (Google Drive)**: [https://drive.google.com/drive/folders/1sy6qGj7lw74Z26mDkWOnlLnitH2kcfow?usp=sharing](https://drive.google.com/drive/folders/1sy6qGj7lw74Z26mDkWOnlLnitH2kcfow?usp=sharing)
- **GitHub Repository**: [https://github.com/muthurasan/Nasscom-1](https://github.com/muthurasan/Nasscom-1)
- **Shopper Email**: `shopper@shopez.com` | **Password / OTP**: `123456`
- **Admin Email**: `admin@shopez.com` | **Password / OTP**: `123456`

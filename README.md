# 🛒 ShopEz — Next-Gen Full-Stack AI E-Commerce Platform

[![Live Demo](https://img.shields.io/badge/🚀%20Live%20Demo-nasscom--1.vercel.app-000000.svg?style=for-the-badge&logo=vercel)](https://nasscom-1.vercel.app/)
[![Project Docs](https://img.shields.io/badge/📁%20Project%20Docs-Google%20Drive-4285F4.svg?style=for-the-badge&logo=googledrive&logoColor=white)](https://drive.google.com/drive/folders/1sy6qGj7lw74Z26mDkWOnlLnitH2kcfow?usp=sharing)
[![GitHub Repo](https://img.shields.io/badge/🐙%20GitHub-muthurasan%2FNasscom--1-181717.svg?style=for-the-badge&logo=github)](https://github.com/muthurasan/Nasscom-1)

[![React](https://img.shields.io/badge/React-18.3.1-blue.svg?logo=react)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-4.19.2-lightgrey.svg?logo=express)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%209.9-green.svg?logo=mongodb)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4.4-38B2AC.svg?logo=tailwind-css)](https://tailwindcss.com/)
[![Google Gemini AI](https://img.shields.io/badge/AI-Google%20Gemini%20Flash-orange.svg?logo=google-gemini)](https://ai.google.dev/)
[![License](https://img.shields.io/badge/License-MIT-purple.svg)](#license)

**ShopEz** is an end-to-end, high-performance e-commerce platform built with React, Vite, Express.js, and MongoDB, featuring a **Google Gemini AI Assistant** ("ShopGenie") for real-time shopping guidance, smart product recommendations, review summarization, interactive order tracking pipelines, dynamic coupon application, multi-method payment checkout, and an integrated Admin Management Dashboard.

> 🌐 **Live Web Application**: [https://nasscom-1.vercel.app/](https://nasscom-1.vercel.app/)  
> 📁 **Project Documentation**: [Google Drive Folder](https://drive.google.com/drive/folders/1sy6qGj7lw74Z26mDkWOnlLnitH2kcfow?usp=sharing)  
> 🐙 **GitHub Repository**: [muthurasan/Nasscom-1](https://github.com/muthurasan/Nasscom-1)

---

## 📋 Table of Contents
- [✨ Key Features](#-key-features)
- [📊 Entity-Relationship (ER) Diagram](#-entity-relationship-er-diagram)
- [🔄 User Flow Diagrams](#-user-flow-diagrams)
  - [1. Shopper Purchasing Flow](#1-shopper-purchasing-flow)
  - [2. AI Shopping Assistant Flow](#2-ai-shopping-assistant-flow)
  - [3. Admin Management Flow](#3-admin-management-flow)
- [🛠️ Tech Stack & Architecture](#️-tech-stack--architecture)
- [🚀 Quick Start & Installation](#-quick-start--installation)
- [🔐 Environment Variables](#-environment-variables)
- [🔌 API Endpoints Reference](#-api-endpoints-reference)
- [🔑 Demo Credentials & Coupon Codes](#-demo-credentials--coupon-codes)

---

## ✨ Key Features

### 🛍️ Shopper Experience
* **Interactive Product Catalog**: Instant search, category filters (Electronics, Fashion, Home & Living, Books, Sports, Beauty), price range slider, star rating filter, and sorting.
* **Product Detail Modal & Reviews**: Gallery views, stock indicators, feature highlights, and customer reviews with rating distributions.
* **Smart Shopping Cart & Wishlist**: Dynamic cart drawer with quantity adjustments, wishlist management, and live subtotal/tax calculation.
* **Coupon & Discount Validation**: Instant coupon codes application (`SHOPEZ20`, `WELCOME10`, `FREESHIP`).
* **Multi-Method Simulated Checkout**: Support for Credit/Debit Cards, UPI QR payments, Net Banking, and Cash on Delivery (COD) with mock OTP & 3D Secure validation.
* **Live 5-Stage Order Tracking Pipeline**: Visual progress tracker (`Order Placed` ➔ `Processing` ➔ `Dispatched` ➔ `Out for Delivery` ➔ `Delivered`) complete with estimated delivery dates, itemized receipts, and address details.

### 🤖 Gemini AI Shopping Assistant ("ShopGenie")
* **Conversational Product Recommendations**: AI parses live store catalog data to recommend ideal products based on user preferences.
* **Natural Language Queries**: Ask queries like *"Find me wireless headphones under ₹5,000"* or *"Compare laptop deals"*.
* **One-Click Prompt Suggestions**: Preset prompts for instant gift ideas, tech recommendations, and discount spotters.

### ⚙️ Admin Management Dashboard
* **Real-Time Store Metrics**: Overview of total revenue, total orders, active catalog count, and customer satisfaction metrics.
* **Product Management (CRUD)**: Add new items with image URLs, edit pricing/stock counts, toggle featured/trending status, and delete products.
* **Order Monitoring**: Track recent store orders and update order dispatch stages in real-time.
* **Dual Database Engine**: MongoDB Atlas/Local persistence with automatic fallback to an in-memory database store for seamless zero-setup demoing.

---

## 📊 Entity-Relationship (ER) Diagram

The diagram below outlines the database schema entities and their structural relationships within the MongoDB database:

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
        datetime createdAt
        datetime updatedAt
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
        boolean isFeatured
        boolean isTrending
        datetime createdAt
    }

    REVIEW {
        string id PK
        string userName
        number rating
        string date
        string comment
        number helpfulCount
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
        string estimatedDeliveryDate
        object deliveryAddress
        string paymentMethod "card | upi | netbanking | cod"
        array pipelineSteps
        datetime createdAt
    }

    ORDER_ITEM {
        string productId FK
        number quantity
        number price
    }

    COUPON {
        string code PK
        string description
        string discountType "percentage | fixed | shipping"
        number discountValue
        number minSubtotal
    }
```

---

## 🔄 User Flow Diagrams

### 1. Shopper Purchasing Flow

This diagram illustrates the complete customer journey from catalog exploration to checkout and order tracking:

```mermaid
flowchart TD
    A[Landing Page / Catalog] --> B{Action}
    B -->|Search / Filter| C[Filtered Catalog View]
    B -->|Click Product| D[Product Detail Modal]
    
    C --> D
    D -->|Add to Wishlist| E[Wishlist Drawer]
    D -->|Add to Cart| F[Shopping Cart Drawer]
    E -->|Move to Cart| F
    
    F --> G[Apply Coupon Code]
    G -->|Valid Coupon| H[Discount Applied to Subtotal]
    G -->|Invalid Coupon| I[Show Error Alert]
    I --> F
    
    H --> J[Proceed to Checkout]
    J --> K[Payment Modal]
    K -->|Select Method| L{Payment Type}
    
    L -->|Card / UPI / NetBanking| M[Enter Details & OTP]
    L -->|Cash on Delivery| N[Confirm COD Order]
    
    M --> O{Payment Success?}
    O -->|Yes| P[Trigger Confetti Animation]
    O -->|No| Q[Show Payment Error] --> K
    
    N --> P
    P --> R[Generate New Order Record]
    R --> S[Open Order Tracker Modal]
    S --> T[View 5-Stage Order Pipeline Status]
```

---

### 2. AI Shopping Assistant Flow

This diagram illustrates how user requests are processed by the Google Gemini AI engine:

```mermaid
flowchart TD
    A[Shopper Opens AI Drawer] --> B{User Input}
    B -->|Click Quick Prompt| C[Selected Preset Prompt]
    B -->|Type Custom Query| C[User Message String]
    
    C --> D[Send Request to Express Backend /api/ai/assistant]
    D --> E[Retrieve Live Catalog Products Context]
    E --> F[Inject System Instruction + Products Schema to Gemini API]
    
    F --> G{Gemini API Configured?}
    G -->|Yes| H[Generate Intelligent AI Recommendation Response]
    G -->|No| I[Return Fallback Intelligent Catalog Search Engine Response]
    
    H --> J[Format AI Message + Recommendation Badges]
    I --> J
    J --> K[Render Interactive Message in Drawer]
    K -->|Click Recommended Product| L[Open Product Detail Modal / Add to Cart]
```

---

### 3. Admin Management Flow

This diagram describes the store administration and inventory management workflow:

```mermaid
flowchart TD
    A[User Clicks Sign In] --> B[Auth Modal]
    B -->|Select Admin Demo Preset| C[Authenticate as Admin Role]
    C --> D[Admin Dashboard Button Appears in Header]
    
    D --> E[Open Admin Dashboard Modal]
    E --> F{Select Admin Action}
    
    F -->|View Dashboard| G[Inspect Revenue, Total Orders & Metrics Cards]
    F -->|Manage Catalog| H[View Master Product Table]
    F -->|Add Product| I[Fill New Product Form -> Save to MongoDB]
    F -->|Edit Product| J[Update Price / Stock Count / Details]
    F -->|Delete Product| K[Remove Product from Store Database]
    
    I --> L[BroadCast Updated Catalog to ShopContext Store]
    J --> L
    K --> L
    L --> M[Live Storefront Catalog Updated Instantly]
```

---

## 🛠️ Tech Stack & Architecture

### Frontend Architecture
* **Framework**: React 18 with Vite build tool
* **Styling**: Tailwind CSS with custom color system (`brand-500`, slate dark theme)
* **Icons**: Lucide React
* **State Management**: React Context API (`ShopContext`) managing Cart, Wishlist, User Auth, Coupons, Active Orders, and Modals
* **Animations**: Canvas Confetti for order celebration

### Backend Architecture
* **Server Runtime**: Node.js with ES Modules & `tsx` live watcher
* **Web Framework**: Express.js
* **Database ORM**: Mongoose (MongoDB Atlas / Local instance with robust in-memory fallback)
* **AI Model Integration**: Google Generative AI (`@google/generative-ai`) utilizing `gemini-1.5-flash` model

---

## 🚀 Quick Start & Installation

### Prerequisites
* **Node.js** v18.0.0 or higher
* **npm** v9.0.0 or higher
* **MongoDB** (Optional: local server or MongoDB Atlas URI; an in-memory fallback runs automatically if offline)

### Step-by-Step Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/shopez-ecommerce.git
   cd shopez-ecommerce
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Create or edit the `.env` file in the root directory:
   ```env
   PORT=5000
   CLIENT_URL=http://localhost:3000
   MONGODB_URI=mongodb://localhost:27017/shopez
   JWT_SECRET=shopez_jwt_secret_key_987654321_secure
   GEMINI_API_KEY=your_google_gemini_api_key_here
   ```

4. **Launch Development Server**
   Run the combined client and server concurrently:
   ```bash
   npm run dev
   ```
   * **Client App**: [http://localhost:3000](http://localhost:3000)
   * **Backend API**: [http://localhost:5000](http://localhost:5000)

---

## 🔌 API Endpoints Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/products` | Fetch catalog products with filtering, search & sorting |
| `GET` | `/api/products/:id` | Get details for a specific product |
| `POST` | `/api/products` | Add a new product (Admin) |
| `PUT` | `/api/products/:id` | Update product details or stock (Admin) |
| `DELETE` | `/api/products/:id` | Remove a product from database (Admin) |
| `POST` | `/api/products/:id/reviews` | Add a new review to a product |
| `GET` | `/api/orders` | Fetch orders list |
| `POST` | `/api/orders` | Create a new order after checkout |
| `GET` | `/api/orders/:id` | Retrieve detailed tracking info for an order |
| `POST` | `/api/coupons/apply` | Validate promo discount coupon code |
| `POST` | `/api/ai/assistant` | Query Gemini AI shopping assistant with live catalog |

---

## 🔑 Demo Credentials & Coupon Codes

### Preset Logins
* **Shopper Account**: `shopper@shopez.com` (OTP: `123456`)
* **Admin Account**: `admin@shopez.com` (OTP: `123456`)

### Active Coupon Codes
* **`SHOPEZ20`**: 20% discount on entire cart
* **`WELCOME10`**: Flat ₹500 discount on cart total
* **`FREESHIP`**: Free express shipping waiver

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).

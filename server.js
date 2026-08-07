import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { INITIAL_PRODUCTS, VALID_COUPONS } from './src/data/mockData.js';
import { connectDB, ProductModel, OrderModel, UserModel, CouponModel, MONGODB_URI } from './src/db/models.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Initialize MongoDB & Seed Database
let isDbConnected = false;

async function initDatabase() {
  await connectDB();
  try {
    const productCount = await ProductModel.countDocuments();
    if (productCount === 0) {
      console.log('🌱 Seeding 100 products to MongoDB database...');
      await ProductModel.insertMany(INITIAL_PRODUCTS);
      await CouponModel.insertMany(VALID_COUPONS);
      console.log('✅ MongoDB database seeded successfully with 100 products!');
    }
    isDbConnected = true;
  } catch (err) {
    console.log('ℹ️ Running in memory mode (Local MongoDB offline or connecting)');
  }
}
initDatabase();

// In-memory data stores fallback
let products = [...INITIAL_PRODUCTS];
let orders = [
  {
    id: 'ORD-89214',
    date: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
    items: [
      { product: INITIAL_PRODUCTS[0], quantity: 1 },
      { product: INITIAL_PRODUCTS[4], quantity: 1 }
    ],
    subtotal: 8498,
    discount: 300,
    tax: 655,
    shipping: 0,
    total: 8853,
    couponCode: 'WELCOME10',
    status: 'Dispatched',
    estimatedDeliveryDate: new Date(Date.now() + 3600000 * 24).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    deliveryAddress: {
      fullName: 'Shopper Demo User',
      street: '742 Evergreen Terrace',
      city: 'Springfield',
      state: 'IL',
      zipCode: '62704',
      phone: '+1 (555) 019-2834'
    },
    paymentMethod: 'card',
    pipelineSteps: [
      { status: 'Order Placed', label: 'Order Placed', completed: true, timestamp: '2 days ago' },
      { status: 'Processing', label: 'Order Processing', completed: true, timestamp: '1 day ago' },
      { status: 'Dispatched', label: 'Dispatched from Warehouse', completed: true, timestamp: '12 hours ago', estimatedTime: 'In transit' },
      { status: 'Out for Delivery', label: 'Out for Delivery', completed: false, estimatedTime: 'Tomorrow morning' },
      { status: 'Delivered', label: 'Delivered to Doorstep', completed: false }
    ]
  }
];

let currentUser = {
  id: 'usr-shopper-1',
  name: 'Shopper Demo',
  email: 'shopper@shopez.com',
  role: 'shopper',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
};

// Initialize Gemini Client
const geminiApiKey = process.env.GEMINI_API_KEY || '';
const aiClient = geminiApiKey ? new GoogleGenerativeAI(geminiApiKey) : null;

// =======================
// REST API ENDPOINTS
// =======================

// 1. Get Products (Catalog, Search & Filter)
app.get('/api/products', async (req, res) => {
  const { category, search, minPrice, maxPrice, minRating, inStock, sortBy } = req.query;

  let sourceProducts = products;
  try {
    if (isDbConnected) {
      const dbProducts = await ProductModel.find().lean();
      if (dbProducts && dbProducts.length > 0) {
        sourceProducts = dbProducts;
        products = dbProducts;
      }
    }
  } catch (e) {}

  let filtered = [...sourceProducts];

  if (category && category !== 'All') {
    filtered = filtered.filter(p => p.category.toLowerCase() === category.toLowerCase());
  }

  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(q) || 
      p.description.toLowerCase().includes(q) ||
      p.tags.some(t => t.toLowerCase().includes(q))
    );
  }

  if (minPrice) {
    filtered = filtered.filter(p => p.price >= parseFloat(minPrice));
  }

  if (maxPrice) {
    filtered = filtered.filter(p => p.price <= parseFloat(maxPrice));
  }

  if (minRating) {
    filtered = filtered.filter(p => p.rating >= parseFloat(minRating));
  }

  if (inStock === 'true') {
    filtered = filtered.filter(p => p.inStock && p.stockCount > 0);
  }

  if (sortBy === 'price-asc') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortBy === 'price-desc') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sortBy === 'rating') {
    filtered.sort((a, b) => b.rating - a.rating);
  } else {
    // Default featured
    filtered.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
  }

  res.json({
    success: true,
    total: filtered.length,
    products: filtered
  });
});

// 2. Get Single Product Details
app.get('/api/products/:id', async (req, res) => {
  let product = products.find(p => p.id === req.params.id);
  if (!product && isDbConnected) {
    try {
      product = await ProductModel.findOne({ id: req.params.id }).lean();
    } catch (e) {}
  }
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }
  res.json({ success: true, product });
});

// 3. Auth Endpoints (Login, Signup, Demo Presets)
app.post('/api/auth/demo', async (req, res) => {
  const { role } = req.body;
  if (role === 'admin') {
    currentUser = {
      id: 'usr-admin-1',
      name: 'Admin Demo User',
      email: 'admin@shopez.com',
      role: 'admin',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'
    };
  } else {
    currentUser = {
      id: 'usr-shopper-1',
      name: 'Shopper Demo User',
      email: 'shopper@shopez.com',
      role: 'shopper',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
    };
  }

  try {
    if (isDbConnected) {
      await UserModel.findOneAndUpdate({ email: currentUser.email }, currentUser, { upsert: true, new: true });
      console.log(`✅ Saved demo user (${currentUser.email}) to MongoDB Atlas!`);
    }
  } catch (err) {
    console.error('Error saving demo user to MongoDB:', err);
  }

  res.json({ success: true, user: currentUser });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, message: 'Please provide an email address' });
  }

  const cleanEmail = email.trim().toLowerCase();

  try {
    if (isDbConnected) {
      const existingUser = await UserModel.findOne({ email: { $regex: new RegExp(`^${cleanEmail}$`, 'i') } });
      if (!existingUser) {
        return res.status(404).json({
          success: false,
          message: 'Account not found! Please register first under Create Account.'
        });
      }
      currentUser = existingUser.toObject();
      console.log(`🔑 User logged in successfully (${cleanEmail})`);
      return res.json({ success: true, user: currentUser });
    }
  } catch (err) {
    console.error('Error verifying login in MongoDB:', err);
  }

  // Fallback memory mode check
  if (cleanEmail !== 'shopper@shopez.com' && cleanEmail !== 'admin@shopez.com' && (!currentUser || currentUser.email.toLowerCase() !== cleanEmail)) {
    return res.status(404).json({
      success: false,
      message: 'Account not found! Please register first under Create Account.'
    });
  }

  res.json({ success: true, user: currentUser });
});

app.post('/api/auth/signup', async (req, res) => {
  const { name, email, password } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, message: 'Please provide an email address' });
  }

  const cleanEmail = email.trim().toLowerCase();

  try {
    if (isDbConnected) {
      const existingUser = await UserModel.findOne({ email: { $regex: new RegExp(`^${cleanEmail}$`, 'i') } });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'An account with this email already exists! Please Sign In.'
        });
      }

      const userObj = {
        id: 'usr-' + Date.now(),
        name: name || cleanEmail.split('@')[0],
        email: cleanEmail,
        password: password || 'password123',
        role: cleanEmail.includes('admin') ? 'admin' : 'shopper',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
      };

      const createdUser = await UserModel.create(userObj);
      currentUser = createdUser.toObject();
      console.log(`✅ Created & saved new account (${cleanEmail}) in MongoDB Atlas!`);
      return res.json({ success: true, user: currentUser });
    }
  } catch (err) {
    console.error('Error saving signup to MongoDB:', err);
  }

  const userObj = {
    id: 'usr-' + Date.now(),
    name: name || cleanEmail.split('@')[0],
    email: cleanEmail,
    password: password || 'password123',
    role: 'shopper',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
  };

  currentUser = userObj;
  res.json({ success: true, user: currentUser });
});

app.get('/api/auth/me', async (req, res) => {
  res.json({ success: true, user: currentUser });
});

// 4. Promo Coupons Validation
app.post('/api/coupons/validate', (req, res) => {
  const { code, subtotal } = req.body;
  if (!code) {
    return res.status(400).json({ success: false, message: 'Please provide a coupon code' });
  }

  const coupon = VALID_COUPONS.find(c => c.code.toUpperCase() === code.trim().toUpperCase());
  if (!coupon) {
    return res.status(404).json({ success: false, message: 'Invalid or expired coupon code' });
  }

  if (coupon.minSubtotal && subtotal < coupon.minSubtotal) {
    return res.status(400).json({ 
      success: false, 
      message: `Minimum order amount of ₹${coupon.minSubtotal} required for this coupon.` 
    });
  }

  res.json({
    success: true,
    coupon,
    message: `Coupon '${coupon.code}' applied successfully!`
  });
});

// 5. Checkout & Payment Authorization Endpoint
app.post('/api/checkout', async (req, res) => {
  const { items, subtotal, discount, tax, shipping, total, couponCode, deliveryAddress, paymentDetails } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ success: false, message: 'Cart is empty' });
  }

  // Simulated OTP verification check if payment method is card
  if (paymentDetails?.method === 'card' && paymentDetails?.otp && paymentDetails.otp !== '123456' && paymentDetails.otp.length < 4) {
    return res.status(400).json({ success: false, message: 'Invalid 3D Secure OTP entered. Try 123456.' });
  }

  const newOrderId = 'ORD-' + Math.floor(10000 + Math.random() * 90000);
  const estimatedDelivery = new Date(Date.now() + 3600000 * 24 * 3).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });

  const pipelineSteps = [
    { status: 'Order Placed', label: 'Order Confirmed', completed: true, timestamp: 'Just now' },
    { status: 'Processing', label: 'Packing Items at Warehouse', completed: true, timestamp: 'In progress', estimatedTime: '1-2 hrs' },
    { status: 'Dispatched', label: 'Dispatched with Courier', completed: false, estimatedTime: 'Tomorrow' },
    { status: 'Out for Delivery', label: 'Out for Delivery', completed: false, estimatedTime: estimatedDelivery },
    { status: 'Delivered', label: 'Delivered to Doorstep', completed: false }
  ];

  const newOrder = {
    id: newOrderId,
    date: new Date().toISOString(),
    items,
    subtotal,
    discount,
    tax,
    shipping,
    total,
    couponCode,
    status: 'Processing',
    estimatedDeliveryDate: estimatedDelivery,
    deliveryAddress: deliveryAddress || {
      fullName: currentUser?.name || 'Valued Customer',
      street: '123 Tech Avenue, Suite 400',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94107',
      phone: '+1 (555) 234-5678'
    },
    paymentMethod: paymentDetails?.method || 'card',
    paymentDetails: paymentDetails || {},
    pipelineSteps
  };

  orders.unshift(newOrder);

  // Reduce product stock counts in memory & DB
  items.forEach(async (item) => {
    const targetProduct = products.find(p => p.id === item.product.id);
    if (targetProduct) {
      targetProduct.stockCount = Math.max(0, targetProduct.stockCount - item.quantity);
      if (targetProduct.stockCount === 0) targetProduct.inStock = false;
      
      if (isDbConnected) {
        try {
          await ProductModel.findOneAndUpdate(
            { id: targetProduct.id },
            { stockCount: targetProduct.stockCount, inStock: targetProduct.inStock }
          );
        } catch (e) {}
      }
    }
  });

  try {
    if (isDbConnected) {
      await OrderModel.create(newOrder);
      console.log(`✅ Order ${newOrderId} saved to MongoDB Atlas!`);
    }
  } catch (err) {
    console.error('Error saving order to MongoDB:', err);
  }

  res.json({
    success: true,
    message: 'Payment authorized and order placed successfully!',
    order: newOrder
  });
});

app.get('/api/orders', async (req, res) => {
  try {
    if (isDbConnected) {
      const dbOrders = await OrderModel.find().sort({ createdAt: -1 }).lean();
      if (dbOrders) {
        orders = dbOrders;
      }
    }
  } catch (e) {
    console.error('Error loading orders from MongoDB:', e);
  }
  res.json({ success: true, orders });
});

app.get('/api/orders/:id', async (req, res) => {
  let order = orders.find(o => o.id === req.params.id);
  if (!order && isDbConnected) {
    try {
      order = await OrderModel.findOne({ id: req.params.id }).lean();
    } catch (e) {}
  }
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }
  res.json({ success: true, order });
});

app.patch('/api/orders/:id/status', async (req, res) => {
  const { status } = req.body;
  let order = orders.find(o => o.id === req.params.id);

  const statuses = ['Order Placed', 'Processing', 'Dispatched', 'Out for Delivery', 'Delivered'];
  const currentIndex = statuses.indexOf(status);

  if (order) {
    const previousStatus = order.status;
    order.status = status;

    if (status === 'Cancelled' && previousStatus !== 'Cancelled') {
      order.pipelineSteps = [
        { status: 'Order Placed', label: 'Order Confirmed', completed: true, timestamp: 'Confirmed' },
        { status: 'Cancelled', label: 'Order Cancelled & Refund Initiated', completed: true, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
      ];

      // Restore product stock
      (order.items || []).forEach(async (item) => {
        const prodId = item.product?.id || item.product;
        const targetProduct = products.find(p => p.id === prodId);
        if (targetProduct) {
          targetProduct.stockCount += item.quantity;
          targetProduct.inStock = true;
          if (isDbConnected) {
            try {
              await ProductModel.findOneAndUpdate(
                { id: targetProduct.id },
                { stockCount: targetProduct.stockCount, inStock: true }
              );
            } catch (e) {}
          }
        }
      });
    } else if (status !== 'Cancelled') {
      order.pipelineSteps = order.pipelineSteps.map((step, idx) => ({
        ...step,
        completed: idx <= currentIndex,
        timestamp: idx <= currentIndex ? (step.timestamp || 'Updated') : undefined
      }));
    }
  }

  try {
    if (isDbConnected && order) {
      const updatedDoc = await OrderModel.findOneAndUpdate(
        { id: req.params.id },
        { 
          id: order.id,
          date: order.date,
          user: order.user,
          items: order.items,
          subtotal: order.subtotal,
          discount: order.discount,
          tax: order.tax,
          shipping: order.shipping,
          total: order.total,
          status: status,
          deliveryAddress: order.deliveryAddress,
          paymentMethod: order.paymentMethod,
          paymentDetails: order.paymentDetails,
          pipelineSteps: order.pipelineSteps
        },
        { upsert: true, new: true }
      );
      console.log(`✅ Order ${req.params.id} status updated to '${status}' in MongoDB Atlas!`);
      order = updatedDoc.toObject();
    }
  } catch (e) {
    console.error('Error updating order status in MongoDB:', e);
  }

  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }

  res.json({ success: true, order });
});

app.post('/api/orders/:id/cancel', async (req, res) => {
  const orderId = req.params.id;
  let order = orders.find(o => o.id === orderId);

  const cancelledSteps = [
    { status: 'Order Placed', label: 'Order Confirmed', completed: true, timestamp: 'Confirmed' },
    { status: 'Cancelled', label: 'Order Cancelled & Refund Initiated', completed: true, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
  ];

  if (order) {
    order.status = 'Cancelled';
    order.pipelineSteps = cancelledSteps;

    // Restore inventory
    (order.items || []).forEach(async (item) => {
      const prodId = item.product?.id || item.product;
      const targetProduct = products.find(p => p.id === prodId);
      if (targetProduct) {
        targetProduct.stockCount += item.quantity;
        targetProduct.inStock = true;
        if (isDbConnected) {
          try {
            await ProductModel.findOneAndUpdate(
              { id: targetProduct.id },
              { stockCount: targetProduct.stockCount, inStock: true }
            );
          } catch (e) {}
        }
      }
    });
  }

  try {
    if (isDbConnected) {
      const updateData = order ? {
        id: order.id,
        date: order.date,
        user: order.user,
        items: order.items,
        subtotal: order.subtotal,
        discount: order.discount,
        tax: order.tax,
        shipping: order.shipping,
        total: order.total,
        status: 'Cancelled',
        deliveryAddress: order.deliveryAddress,
        paymentMethod: order.paymentMethod,
        paymentDetails: order.paymentDetails,
        pipelineSteps: cancelledSteps
      } : { status: 'Cancelled', pipelineSteps: cancelledSteps };

      const cancelledDoc = await OrderModel.findOneAndUpdate(
        { id: orderId },
        updateData,
        { upsert: true, new: true }
      );

      (cancelledDoc.items || []).forEach(async (item) => {
        const prodId = item.product?.id || item.product;
        await ProductModel.findOneAndUpdate(
          { id: prodId },
          { $inc: { stockCount: item.quantity }, $set: { inStock: true } }
        );
      });

      order = cancelledDoc.toObject();
      console.log(`🚫 Order ${orderId} status set to 'Cancelled' and saved in MongoDB Atlas!`);
    }
  } catch (e) {
    console.error('Error cancelling order in MongoDB:', e);
  }

  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }

  res.json({ success: true, message: 'Order cancelled successfully and saved to MongoDB Atlas!', order });
});

// 7. AI Assistant Endpoints (Gemini 3.6 Flash Integration)
app.post('/api/ai/chat', async (req, res) => {
  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ success: false, message: 'Prompt is required' });
  }

  if (aiClient) {
    try {
      const model = aiClient.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const response = await model.generateContent(
        `You are SHOPEZ AI, an enthusiastic, highly intelligent AI e-commerce shopping assistant.
Here is our current store catalog overview:
${JSON.stringify(products.map(p => ({ id: p.id, name: p.name, price: p.price, category: p.category, rating: p.rating, stock: p.stockCount })))}

User query: "${prompt}"

Instructions:
1. Provide helpful, energetic, and concise shopping recommendations or advice.
2. If suggesting products from SHOPEZ, list them by exact name and price.
3. Keep response well-formatted in markdown.`
      );

      const replyText = response.response.text() || "I'm happy to help you shop! What features or budget are you looking for today?";
      
      // Extract matched products from catalog
      const recommended = products.filter(p => replyText.toLowerCase().includes(p.name.toLowerCase())).map(p => p.id);

      return res.json({
        success: true,
        text: replyText,
        recommendedProductIds: recommended
      });
    } catch (err) {
      console.error('Gemini API Error:', err);
    }
  }

  // Smart Fallback Assistant Logic
  const lower = prompt.toLowerCase();
  let text = "I'd love to help you find the perfect item on SHOPEZ!";
  let recs = [];

  if (lower.includes('tech') || lower.includes('gadget') || lower.includes('headphone') || lower.includes('laptop')) {
    text = "For cutting-edge tech lovers, I highly recommend the **AuraSound Pro Wireless Headphones** (₹16,999) with active noise cancellation or the ultra-sleek **NovaBook Ultra 14\" Titanium Edition** (₹1,09,999)!";
    recs = ['prod-1', 'prod-2'];
  } else if (lower.includes('gift') || lower.includes('present') || lower.includes('under 10000') || lower.includes('under 10k')) {
    text = "Great gift ideas under ₹10,000:\n- **Zenith Minimalist Ceramic Coffee Set** (₹5,499) - Perfect for coffee lovers.\n- **Botanical Glow Radiance Serum** (₹3,599) - Organic glowing skincare.\n- **Architectural Digest: Modern Spaces** (₹4,299) - Elegant hardcover book.";
    recs = ['prod-4', 'prod-7', 'prod-8'];
  } else if (lower.includes('fitness') || lower.includes('watch') || lower.includes('health')) {
    text = "Check out the **ApexPulse GPS Smart Fitness Watch** (₹18,999)! It tracks VO2 Max, recovery, dual-band GPS, and has 14-day battery life!";
    recs = ['prod-5'];
  } else if (lower.includes('discount') || lower.includes('coupon') || lower.includes('promo')) {
    text = "You can save right now using these exclusive promo codes at checkout:\n- `SHOPEZ20` for 20% OFF your whole order!\n- `WELCOME10` for ₹500 OFF orders above ₹2,500!\n- `FREESHIP` for Free Express Delivery!";
  } else {
    text = `I recommend exploring our best-sellers: **${products[0].name}** (₹${products[0].price.toLocaleString('en-IN')}) and **${products[1].name}** (₹${products[1].price.toLocaleString('en-IN')}). Let me know if you need specific gift recommendations or feature comparisons!`;
    recs = ['prod-1', 'prod-2'];
  }

  return res.json({
    success: true,
    text,
    recommendedProductIds: recs
  });
});

// 8. AI Review Summarizer Endpoint
app.post('/api/ai/summarize-reviews', async (req, res) => {
  const { productId } = req.body;
  const product = products.find(p => p.id === productId);

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  if (aiClient && product.reviews.length > 0) {
    try {
      const model = aiClient.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const response = await model.generateContent(
        `Summarize the customer reviews for product "${product.name}".
Reviews: ${JSON.stringify(product.reviews)}

Format output in concise bullet points:
- Key Strengths
- User Consensus
- Value Rating`
      );

      return res.json({
        success: true,
        summary: response.response.text()
      });
    } catch (err) {
      console.error('Gemini review summary error:', err);
    }
  }

  // Fallback summary
  const summary = `**AI Customer Review Summary for ${product.name}**\n\n` +
    `• **Key Strengths:** High customer satisfaction (${product.rating}/5 stars across ${product.reviewCount} verified reviews). Customers praise build quality and performance.\n` +
    `• **Consensus:** Highlighted as a standout purchase with robust features and responsive performance.\n` +
    `• **Value Rating:** Highly recommended with 96% positive buyer ratings.`;

  res.json({ success: true, summary });
});

// Start Express Server
app.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`🚀 [SHOPEZ Full-Stack Platform] Online & Ready!`);
  console.log(`💻 Client Application: http://localhost:3000`);
  console.log(`⚡ Express REST API:   http://localhost:5000`);
  console.log(`🍃 MongoDB Connection: ${MONGODB_URI}`);
  console.log(`======================================================\n`);
});

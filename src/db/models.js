import mongoose from 'mongoose';
import dns from 'dns';

try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {}

// MongoDB Connection URI (Environment variable or local MongoDB instance)
export const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/shopez';

// Product Schema
const ReviewSchema = new mongoose.Schema({
  id: { type: String, required: true },
  userName: { type: String, required: true },
  rating: { type: Number, required: true },
  date: { type: String, required: true },
  comment: { type: String, required: true },
  helpfulCount: { type: Number, default: 0 }
});

const ProductSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true },
  originalPrice: { type: Number },
  rating: { type: Number, default: 4.5 },
  reviewCount: { type: Number, default: 0 },
  inStock: { type: Boolean, default: true },
  stockCount: { type: Number, default: 10 },
  description: { type: String, required: true },
  features: [{ type: String }],
  imageUrl: { type: String, required: true },
  tags: [{ type: String }],
  isFeatured: { type: Boolean, default: false },
  isTrending: { type: Boolean, default: false },
  reviews: [ReviewSchema]
}, { timestamps: true });

// Order Schema
const OrderSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  date: { type: String, required: true },
  user: { type: Object },
  items: { type: Array, default: [] },
  subtotal: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  tax: { type: Number, default: 0 },
  shipping: { type: Number, default: 0 },
  total: { type: Number, required: true },
  couponCode: { type: String },
  status: { type: String, default: 'Processing' },
  estimatedDeliveryDate: { type: String },
  deliveryAddress: { type: Object },
  paymentMethod: { type: String },
  paymentDetails: { type: Object },
  pipelineSteps: { type: Array, default: [] }
}, { timestamps: true });

// User Schema
const UserSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  password: { type: String },
  role: { type: String, enum: ['shopper', 'admin'], default: 'shopper' },
  avatar: { type: String }
}, { timestamps: true });

// Coupon Schema
const CouponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  discountType: { type: String, required: true },
  discountValue: { type: Number, required: true },
  minSubtotal: { type: Number }
});

export const ProductModel = mongoose.models.Product || mongoose.model('Product', ProductSchema);
export const OrderModel = mongoose.models.Order || mongoose.model('Order', OrderSchema);
export const UserModel = mongoose.models.User || mongoose.model('User', UserSchema);
export const CouponModel = mongoose.models.Coupon || mongoose.model('Coupon', CouponSchema);

// Connection Helper
export async function connectDB() {
  if (mongoose.connection.readyState >= 1) return;
  const targetUri = process.env.MONGODB_URI || MONGODB_URI || 'mongodb://localhost:27017/shopez';
  try {
    await mongoose.connect(targetUri, {
      serverSelectionTimeoutMS: 5000
    });
    console.log('⚡ Connected to MongoDB successfully at:', targetUri);
  } catch (err) {
    console.warn('⚠️ MongoDB connection error, using in-memory store fallback. (Connection Error:', err instanceof Error ? err.message : String(err), ')');
  }
}

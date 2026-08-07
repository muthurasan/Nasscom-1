import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_PRODUCTS, VALID_COUPONS } from '../data/mockData.js';

const initialFilters = {
  searchQuery: '',
  category: 'All',
  priceRange: [0, 75000],
  minRating: 0,
  inStockOnly: false,
  sortBy: 'featured'
};

const ShopContext = createContext(undefined);

export const ShopProvider = ({ children }) => {
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [filters, setFilters] = useState(initialFilters);
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('shopez_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState(null);
  const [wishlist, setWishlist] = useState(() => {
    const saved = localStorage.getItem('shopez_wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  // User state defaults to null (Guest Mode requiring login for dashboard/cart/checkout/wishlist)
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('shopez_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [orders, setOrders] = useState([]);
  const [activeOrder, setActiveOrder] = useState(null);

  // Modals
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [isOrderTrackerOpen, setIsOrderTrackerOpen] = useState(false);
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem('shopez_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('shopez_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('shopez_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('shopez_user');
    }
  }, [user]);

  // Auth Guard Helper: Prompt Auth Modal if user is guest
  const requireAuth = (actionCallback) => {
    if (!user) {
      setIsAuthOpen(true);
      return false;
    }
    if (actionCallback) actionCallback();
    return true;
  };

  // Guarded Modal Setters
  const handleSetIsCartOpen = (open) => {
    if (open && !user) {
      setIsAuthOpen(true);
      return;
    }
    setIsCartOpen(open);
  };

  const handleSetIsWishlistOpen = (open) => {
    if (open && !user) {
      setIsAuthOpen(true);
      return;
    }
    setIsWishlistOpen(open);
  };

  const handleSetIsOrderTrackerOpen = (open) => {
    if (open && !user) {
      setIsAuthOpen(true);
      return;
    }
    setIsOrderTrackerOpen(open);
  };

  const handleSetIsAIAssistantOpen = (open) => {
    if (open && !user) {
      setIsAuthOpen(true);
      return;
    }
    setIsAIAssistantOpen(open);
  };

  const handleSetIsAdminOpen = (open) => {
    if (open && !user) {
      setIsAuthOpen(true);
      return;
    }
    setIsAdminOpen(open);
  };

  const handleSetIsPaymentOpen = (open) => {
    if (open && !user) {
      setIsAuthOpen(true);
      return;
    }
    setIsPaymentOpen(open);
  };

  // Fetch products & orders from backend or fallback
  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.products) {
          setProducts(data.products);
        }
      })
      .catch(() => {});

    fetch('/api/orders')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.orders) {
          setOrders(data.orders);
          if (data.orders.length > 0 && !activeOrder) {
            setActiveOrder(data.orders[0]);
          }
        }
      })
      .catch(() => {});
  }, []);

  // Filter products locally
  const filteredProducts = products.filter(p => {
    if (filters.category !== 'All' && p.category !== filters.category) return false;
    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      const matches = p.name.toLowerCase().includes(q) || 
                      p.description.toLowerCase().includes(q) || 
                      p.tags.some(t => t.toLowerCase().includes(q));
      if (!matches) return false;
    }
    if (p.price < filters.priceRange[0] || p.price > filters.priceRange[1]) return false;
    if (p.rating < filters.minRating) return false;
    if (filters.inStockOnly && (!p.inStock || p.stockCount <= 0)) return false;
    return true;
  }).sort((a, b) => {
    if (filters.sortBy === 'price-asc') return a.price - b.price;
    if (filters.sortBy === 'price-desc') return b.price - a.price;
    if (filters.sortBy === 'rating') return b.rating - a.rating;
    return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
  });

  // Cart helper actions (Requires Login)
  const addToCart = (product, quantity = 1) => {
    if (!user) {
      setIsAuthOpen(true);
      return;
    }
    setCart(prev => {
      const existingIndex = prev.findIndex(item => item.product.id === product.id);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
      }
      return [...prev, { product, quantity }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const updateQuantity = (productId, delta) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.product.id === productId) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      }).filter(Boolean);
    });
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  };

  // Pricing calculations
  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  let discountAmount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discountType === 'percentage') {
      discountAmount = (subtotal * appliedCoupon.discountValue) / 100;
    } else if (appliedCoupon.discountType === 'fixed') {
      discountAmount = appliedCoupon.discountValue;
    }
  }

  const taxAmount = (subtotal - discountAmount) * 0.08; // 8% tax
  
  let shippingAmount = subtotal > 1500 || (appliedCoupon && appliedCoupon.discountType === 'shipping') ? 0 : 100;
  if (cart.length === 0) shippingAmount = 0;

  const finalTotal = Math.max(0, subtotal - discountAmount + taxAmount + shippingAmount);

  // Coupon validation
  const applyCoupon = async (code) => {
    setCouponError(null);
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, subtotal })
      });
      const data = await res.json();
      if (data.success) {
        setAppliedCoupon(data.coupon);
        return true;
      } else {
        setCouponError(data.message || 'Invalid coupon');
        return false;
      }
    } catch {
      const localCoupon = VALID_COUPONS.find(c => c.code.toUpperCase() === code.trim().toUpperCase());
      if (localCoupon) {
        if (localCoupon.minSubtotal && subtotal < localCoupon.minSubtotal) {
          setCouponError(`Minimum subtotal of ₹${localCoupon.minSubtotal.toLocaleString('en-IN')} required.`);
          return false;
        }
        setAppliedCoupon(localCoupon);
        return true;
      }
      setCouponError('Invalid coupon code');
      return false;
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponError(null);
  };

  // Wishlist toggle (Requires Login)
  const toggleWishlist = (productId) => {
    if (!user) {
      setIsAuthOpen(true);
      return;
    }
    setWishlist(prev => 
      prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
    );
  };

  // Auth Operations
  const loginDemoUser = async (role) => {
    try {
      const res = await fetch('/api/auth/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role })
      });
      const data = await res.json();
      if (data.success && data.user) {
        setUser(data.user);
      }
    } catch {
      setUser(role === 'admin' ? {
        id: 'usr-admin-1',
        name: 'Admin Demo User',
        email: 'admin@shopez.com',
        role: 'admin'
      } : {
        id: 'usr-shopper-1',
        name: 'Shopper Demo User',
        email: 'shopper@shopez.com',
        role: 'shopper'
      });
    }
    setIsAuthOpen(false);
  };

  const loginUser = async (email, password) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.success && data.user) {
        setUser(data.user);
        setIsAuthOpen(false);
        return { success: true, user: data.user };
      }
      return { success: false, message: data.message || 'Login failed' };
    } catch (err) {
      const fallbackUser = {
        id: 'usr-' + Date.now(),
        name: email.split('@')[0] || 'Valued Shopper',
        email,
        role: email.includes('admin') ? 'admin' : 'shopper'
      };
      setUser(fallbackUser);
      setIsAuthOpen(false);
      return { success: true, user: fallbackUser };
    }
  };

  const signupUser = async (name, email, password) => {
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      const data = await res.json();
      if (data.success && data.user) {
        setUser(data.user);
        setIsAuthOpen(false);
        return { success: true, user: data.user };
      }
      return { success: false, message: data.message || 'Signup failed' };
    } catch (err) {
      const fallbackUser = {
        id: 'usr-' + Date.now(),
        name: name || 'New Shopper',
        email,
        role: 'shopper'
      };
      setUser(fallbackUser);
      setIsAuthOpen(false);
      return { success: true, user: fallbackUser };
    }
  };

  const logoutUser = () => {
    setUser(null);
    localStorage.removeItem('shopez_user');
  };

  const processCheckout = async (paymentDetails, deliveryAddress) => {
    if (!user) {
      setIsAuthOpen(true);
      return { success: false, message: 'Must be logged in to checkout' };
    }
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart,
          subtotal,
          discount: discountAmount,
          tax: taxAmount,
          shipping: shippingAmount,
          total: finalTotal,
          couponCode: appliedCoupon?.code,
          deliveryAddress,
          paymentDetails
        })
      });
      const data = await res.json();
      if (data.success) {
        setOrders(prev => [data.order, ...prev]);
        setActiveOrder(data.order);
        clearCart();
        setIsPaymentOpen(false);
        setIsOrderTrackerOpen(true);
        return { success: true, order: data.order, message: data.message };
      } else {
        return { success: false, message: data.message };
      }
    } catch (err) {
      const mockOrder = {
        id: 'ORD-' + Math.floor(10000 + Math.random() * 90000),
        date: new Date().toISOString(),
        items: [...cart],
        subtotal,
        discount: discountAmount,
        tax: taxAmount,
        shipping: shippingAmount,
        total: finalTotal,
        couponCode: appliedCoupon?.code,
        status: 'Processing',
        estimatedDeliveryDate: new Date(Date.now() + 3600000 * 24 * 3).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        deliveryAddress: deliveryAddress || {
          fullName: user?.name || 'Valued Shopper',
          street: '123 Innovation Way',
          city: 'Tech City',
          state: 'CA',
          zipCode: '94016',
          phone: '+1 (555) 987-6543'
        },
        paymentMethod: paymentDetails.method,
        pipelineSteps: [
          { status: 'Order Placed', label: 'Order Confirmed', completed: true, timestamp: 'Just now' },
          { status: 'Processing', label: 'Warehouse Preparation', completed: true, timestamp: 'In progress' },
          { status: 'Dispatched', label: 'Dispatched with Courier', completed: false },
          { status: 'Out for Delivery', label: 'Out for Delivery', completed: false },
          { status: 'Delivered', label: 'Delivered to Doorstep', completed: false }
        ]
      };
      setOrders(prev => [mockOrder, ...prev]);
      setActiveOrder(mockOrder);
      clearCart();
      setIsPaymentOpen(false);
      setIsOrderTrackerOpen(true);
      return { success: true, order: mockOrder, message: 'Checkout successful!' };
    }
  };

  const buyNow = (product, quantity = 1) => {
    if (!user) {
      setIsAuthOpen(true);
      return;
    }
    setCart([{ product, quantity }]);
    setIsPaymentOpen(true);
  };

  const cancelOrder = async (orderId) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (data.success && data.order) {
        setOrders(prev => prev.map(o => o.id === orderId ? data.order : o));
        if (activeOrder?.id === orderId) {
          setActiveOrder(data.order);
        }
        return { success: true, message: data.message };
      }
    } catch {
      setOrders(prev => prev.map(o => {
        if (o.id === orderId) {
          return { ...o, status: 'Cancelled' };
        }
        return o;
      }));
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (data.success && data.order) {
        setOrders(prev => prev.map(o => o.id === orderId ? data.order : o));
        if (activeOrder?.id === orderId) {
          setActiveOrder(data.order);
        }
      }
    } catch {
      setOrders(prev => prev.map(o => {
        if (o.id === orderId) {
          return { ...o, status };
        }
        return o;
      }));
    }
  };

  return (
    <ShopContext.Provider value={{
      products,
      filteredProducts,
      filters,
      setFilters,
      cart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      appliedCoupon,
      couponError,
      applyCoupon,
      removeCoupon,
      wishlist,
      toggleWishlist,
      user,
      loginDemoUser,
      loginUser,
      signupUser,
      logoutUser,
      orders,
      activeOrder,
      setActiveOrder,
      processCheckout,
      buyNow,
      cancelOrder,
      requireAuth,
      isCartOpen,
      setIsCartOpen: handleSetIsCartOpen,
      isWishlistOpen,
      setIsWishlistOpen: handleSetIsWishlistOpen,
      isAuthOpen,
      setIsAuthOpen,
      isPaymentOpen,
      setIsPaymentOpen: handleSetIsPaymentOpen,
      isOrderTrackerOpen,
      setIsOrderTrackerOpen: handleSetIsOrderTrackerOpen,
      isAIAssistantOpen,
      setIsAIAssistantOpen: handleSetIsAIAssistantOpen,
      isAdminOpen,
      setIsAdminOpen: handleSetIsAdminOpen,
      selectedProduct,
      setSelectedProduct,
      subtotal,
      discountAmount,
      taxAmount,
      shippingAmount,
      finalTotal,
      updateOrderStatus
    }}>
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return context;
};

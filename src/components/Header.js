import React, { useState, useRef, useEffect } from 'react';
import { 
  ShoppingBag, Search, Heart, User as UserIcon, Sparkles, 
  Package, ShieldCheck, LogOut, ChevronDown, SlidersHorizontal
} from 'lucide-react';
import { useShop } from '../context/ShopContext.js';

const CATEGORIES = [
  'All',
  'Electronics',
  'Fashion',
  'Home & Living',
  'Fitness & Outdoors',
  'Books & Media',
  'Beauty & Care'
];

export const Header = () => {
  const { 
    filters, setFilters, cart, wishlist, user, logoutUser,
    setIsCartOpen, setIsWishlistOpen, setIsAuthOpen, setIsOrderTrackerOpen, 
    setIsAIAssistantOpen, setIsAdminOpen, setSelectedProduct,
    products, activeOrder
  } = useShop();

  const [searchFocused, setSearchFocused] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const searchRef = useRef(null);

  const cartItemCount = cart.reduce((count, item) => count + item.quantity, 0);

  // Search autocomplete logic
  useEffect(() => {
    if (filters.searchQuery.trim().length > 0) {
      const matches = products.filter(p => 
        p.name.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
        p.tags.some(t => t.toLowerCase().includes(filters.searchQuery.toLowerCase()))
      ).slice(0, 5);
      setSuggestions(matches);
    } else {
      setSuggestions([]);
    }
  }, [filters.searchQuery, products]);

  // Click outside search listener
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-brand-700 via-brand-600 to-indigo-700 text-white text-xs py-1.5 px-4 text-center font-medium flex items-center justify-center gap-3">
        <span className="bg-white/20 px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider text-[10px]">Promo</span>
        <span>Use code <strong className="underline decoration-white/50 underline-offset-2">SHOPEZ20</strong> for 20% off your entire cart!</span>
        <button 
          onClick={() => setIsAIAssistantOpen(true)}
          className="hidden sm:inline-flex items-center gap-1 bg-white text-brand-700 hover:bg-slate-100 font-semibold px-2.5 py-0.5 rounded-full text-xs shadow-sm transition"
        >
          <Sparkles className="w-3 h-3 text-amber-500" /> Ask AI Assistant
        </button>
      </div>

      {/* Main Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <div className="flex items-center gap-6">
          <a href="#" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 via-indigo-600 to-brand-400 p-0.5 shadow-lg shadow-brand-500/20 group-hover:scale-105 transition duration-300">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 text-brand-400" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="font-heading text-2xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-brand-300 bg-clip-text text-transparent">
                SHOPEZ
              </span>
              <span className="text-[10px] tracking-widest text-slate-400 uppercase font-semibold -mt-1">
                AI E-Commerce
              </span>
            </div>
          </a>
        </div>

        {/* Live Search Input with Autocomplete */}
        <div ref={searchRef} className="relative flex-1 max-w-lg hidden md:block">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search products, brands, tech, gifts..."
              value={filters.searchQuery}
              onChange={(e) => setFilters(prev => ({ ...prev, searchQuery: e.target.value }))}
              onFocus={() => setSearchFocused(true)}
              className="w-full pl-10 pr-10 py-2 bg-slate-800/80 border border-slate-700/80 rounded-full text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition"
            />
            {filters.searchQuery && (
              <button 
                onClick={() => setFilters(prev => ({ ...prev, searchQuery: '' }))}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs bg-slate-700 hover:bg-slate-600 w-4 h-4 rounded-full flex items-center justify-center"
              >
                ✕
              </button>
            )}
          </div>

          {/* Autocomplete Suggestions Dropdown */}
          {searchFocused && suggestions.length > 0 && (
            <div className="absolute top-full mt-2 left-0 right-0 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden z-50 divide-y divide-slate-800">
              <div className="p-2 text-xs font-semibold text-slate-400 uppercase tracking-wider px-3">
                Matching Suggestions ({suggestions.length})
              </div>
              {suggestions.map(product => (
                <div
                  key={product.id}
                  onClick={() => {
                    setSelectedProduct(product);
                    setSearchFocused(false);
                  }}
                  className="flex items-center gap-3 p-2.5 hover:bg-slate-800/80 cursor-pointer transition"
                >
                  <img src={product.imageUrl} alt={product.name} className="w-10 h-10 rounded-lg object-cover bg-slate-800" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-200 truncate">{product.name}</div>
                    <div className="text-xs text-slate-400">{product.category} • ₹{product.price.toLocaleString('en-IN')}</div>
                  </div>
                  <span className="text-xs font-semibold text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded">View</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          {/* AI Shopping Assistant Button */}
          <button
            onClick={() => setIsAIAssistantOpen(true)}
            className="relative flex items-center gap-2 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white px-3.5 py-2 rounded-xl text-sm font-medium shadow-md shadow-brand-600/20 transition group"
          >
            <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
            <span className="hidden sm:inline">AI Assistant</span>
          </button>

          {/* Order Tracker Button */}
          <button
            onClick={() => setIsOrderTrackerOpen(true)}
            className="relative flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700/80 text-slate-200 px-3 py-2 rounded-xl text-sm font-medium border border-slate-700/80 transition"
            title="Track Orders"
          >
            <Package className="w-4 h-4 text-emerald-400" />
            <span className="hidden lg:inline">Orders</span>
            {activeOrder && (
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            )}
          </button>

          {/* Wishlist Button */}
          <button
            onClick={() => setIsWishlistOpen(true)}
            className="relative p-2 text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700/80 rounded-xl border border-slate-700/80 transition"
            title="View Liked / Wishlisted Products"
          >
            <Heart className={`w-5 h-5 ${wishlist.length > 0 ? 'text-rose-500 fill-rose-500' : ''}`} />
            {wishlist.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-md">
                {wishlist.length}
              </span>
            )}
          </button>

          {/* Cart Drawer Toggle */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="relative p-2 text-slate-100 bg-slate-800 hover:bg-slate-700/80 rounded-xl border border-slate-700/80 transition"
            title="Shopping Cart"
          >
            <ShoppingBag className="w-5 h-5 text-brand-400" />
            {cartItemCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-brand-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-lg shadow-brand-500/50">
                {cartItemCount}
              </span>
            )}
          </button>

          {/* User Account / Auth */}
          {user ? (
            <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
              <button
                onClick={() => user.role === 'admin' ? setIsAdminOpen(true) : setIsAuthOpen(true)}
                className="flex items-center gap-2 p-1.5 bg-slate-800/80 hover:bg-slate-700 rounded-xl border border-slate-700/80 transition text-left"
              >
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-7 h-7 rounded-lg object-cover" />
                ) : (
                  <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center text-xs font-bold">
                    {user.name.charAt(0)}
                  </div>
                )}
                <div className="hidden xl:flex flex-col">
                  <span className="text-xs font-semibold text-slate-200 truncate max-w-[100px]">{user.name}</span>
                  <span className="text-[10px] text-brand-400 capitalize">{user.role}</span>
                </div>
              </button>

              {user.role === 'admin' && (
                <button
                  onClick={() => setIsAdminOpen(true)}
                  className="hidden sm:flex items-center gap-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs px-2.5 py-1.5 rounded-xl font-semibold hover:bg-amber-500/30 transition"
                >
                  <ShieldCheck className="w-3.5 h-3.5" /> Admin
                </button>
              )}

              <button
                onClick={logoutUser}
                className="p-2 text-slate-400 hover:text-rose-400 rounded-xl hover:bg-slate-800 transition"
                title="Log Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsAuthOpen(true)}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3.5 py-2 rounded-xl text-sm font-semibold border border-slate-700 transition"
            >
              <UserIcon className="w-4 h-4 text-slate-400" /> Sign In
            </button>
          )}
        </div>
      </div>

      {/* Category Pills Bar */}
      <div className="border-t border-slate-800/80 bg-slate-950/60 overflow-x-auto no-scrollbar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider pr-2 hidden sm:inline-flex items-center gap-1">
            <SlidersHorizontal className="w-3 h-3" /> Categories:
          </span>
          {CATEGORIES.map(cat => {
            const isActive = filters.category === cat;
            return (
              <button
                key={cat}
                onClick={() => setFilters(prev => ({ ...prev, category: cat }))}
                className={`px-3.5 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-200 ${
                  isActive
                    ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30 font-semibold'
                    : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-700/50'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};

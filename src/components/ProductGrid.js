import React, { useState } from 'react';
import { SlidersHorizontal, Star, RotateCcw, Sparkles, AlertCircle } from 'lucide-react';
import { ProductCard } from './ProductCard.js';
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

export const ProductGrid = () => {
  const { filteredProducts, filters, setFilters, setIsAIAssistantOpen } = useShop();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const resetFilters = () => {
    setFilters({
      searchQuery: '',
      category: 'All',
      priceRange: [0, 75000],
      minRating: 0,
      inStockOnly: false,
      sortBy: 'featured'
    });
  };

  const hasActiveFilters = 
    filters.category !== 'All' || 
    filters.searchQuery !== '' || 
    filters.priceRange[1] < 75000 || 
    filters.minRating > 0 || 
    filters.inStockOnly;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Catalog Title & Sort Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Explore Collection 
            <span className="text-sm font-normal text-slate-400 bg-slate-800 px-2.5 py-0.5 rounded-full border border-slate-700">
              {filteredProducts.length} Products
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Discover premium items with live checkout, promo discounts, and instant AI shopping recommendations.
          </p>
        </div>

        {/* Controls Bar */}
        <div className="flex items-center gap-3 self-end md:self-auto">
          {/* Mobile Filter Toggle */}
          <button
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
            className="md:hidden flex items-center gap-1.5 bg-slate-800 text-slate-200 px-3.5 py-2 rounded-xl text-sm font-semibold border border-slate-700"
          >
            <SlidersHorizontal className="w-4 h-4 text-brand-400" /> Filters
          </button>

          {/* Sort Selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium hidden sm:inline">Sort:</span>
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters(prev => ({ ...prev, sortBy: e.target.value }))}
              className="bg-slate-800/90 border border-slate-700/80 rounded-xl px-3 py-2 text-xs font-semibold text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
            >
              <option value="featured">Featured Items</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className={`md:w-64 flex-shrink-0 ${mobileFilterOpen ? 'block' : 'hidden md:block'}`}>
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 sticky top-24 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-semibold text-white flex items-center gap-2 text-sm">
                <SlidersHorizontal className="w-4 h-4 text-brand-400" /> Filter Catalog
              </h3>
              {hasActiveFilters && (
                <button
                  onClick={resetFilters}
                  className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1 font-medium transition"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              )}
            </div>

            {/* Category Filter */}
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                Category
              </label>
              <div className="space-y-1">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setFilters(prev => ({ ...prev, category: cat }))}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center justify-between ${
                      filters.category === cat
                        ? 'bg-brand-600/20 text-brand-300 border border-brand-500/30 font-semibold'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                    }`}
                  >
                    <span>{cat}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range Slider */}
            <div className="pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                <span>Max Price</span>
                <span className="text-brand-400 font-bold">₹{filters.priceRange[1].toLocaleString('en-IN')}</span>
              </div>
              <input
                type="range"
                min="500"
                max="75000"
                step="500"
                value={filters.priceRange[1]}
                onChange={(e) => setFilters(prev => ({ ...prev, priceRange: [0, parseInt(e.target.value)] }))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
                <span>₹0</span>
                <span>₹75,000</span>
              </div>
            </div>

            {/* Rating Filter */}
            <div className="pt-2 border-t border-slate-800">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                Minimum Rating
              </label>
              <div className="flex items-center gap-1.5">
                {[0, 3, 4, 4.5].map(rating => (
                  <button
                    key={rating}
                    onClick={() => setFilters(prev => ({ ...prev, minRating: rating }))}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition border flex items-center justify-center gap-1 ${
                      filters.minRating === rating
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                        : 'bg-slate-800/50 text-slate-400 border-slate-700/60 hover:text-white'
                    }`}
                  >
                    {rating === 0 ? 'All' : `${rating}★`}
                  </button>
                ))}
              </div>
            </div>

            {/* In Stock Toggle */}
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300">In Stock Only</span>
              <button
                onClick={() => setFilters(prev => ({ ...prev, inStockOnly: !prev.inStockOnly }))}
                className={`w-10 h-5 flex items-center rounded-full p-0.5 transition ${
                  filters.inStockOnly ? 'bg-brand-600 justify-end' : 'bg-slate-800 justify-start border border-slate-700'
                }`}
              >
                <div className="w-4 h-4 rounded-full bg-white shadow-md"></div>
              </button>
            </div>

            {/* AI Assistant Banner */}
            <div className="pt-4 border-t border-slate-800">
              <div className="p-3 bg-gradient-to-br from-brand-900/40 to-indigo-900/40 rounded-xl border border-brand-500/30">
                <div className="flex items-center gap-1.5 text-xs font-bold text-brand-300 mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Need Help Choosing?
                </div>
                <p className="text-[11px] text-slate-300 leading-snug mb-2">
                  Ask our Gemini AI Assistant for personal gift guides or spec comparisons.
                </p>
                <button
                  onClick={() => setIsAIAssistantOpen(true)}
                  className="w-full py-1.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs rounded-lg transition text-center"
                >
                  Start AI Shopping Chat
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Product Grid Area */}
        <main className="flex-1">
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="bg-slate-900/60 rounded-3xl border border-slate-800 p-12 text-center flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 mb-4">
                <AlertCircle className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">No Matching Products Found</h3>
              <p className="text-sm text-slate-400 max-w-md mb-6">
                Try adjusting your search query, price range, or clearing active category filters to see more results.
              </p>
              <button
                onClick={resetFilters}
                className="bg-brand-600 hover:bg-brand-500 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition shadow-lg shadow-brand-600/30"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

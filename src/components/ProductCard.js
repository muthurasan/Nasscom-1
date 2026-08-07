import React from 'react';
import { Star, Heart, ShoppingBag, Eye, Sparkles, Check } from 'lucide-react';
import { useShop } from '../context/ShopContext.js';

export const ProductCard = ({ product }) => {
  const { addToCart, wishlist, toggleWishlist, setSelectedProduct } = useShop();
  const [imageLoaded, setImageLoaded] = React.useState(false);
  const [imageError, setImageError] = React.useState(false);

  const isWishlisted = wishlist.includes(product.id);
  const discountPercent = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) 
    : 0;

  const fallbackImage = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80';

  return (
    <div className="group relative bg-slate-900/80 rounded-2xl border border-slate-800 hover:border-brand-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-brand-500/10 flex flex-col overflow-hidden">
      {/* Image & Badge Container */}
      <div className="relative aspect-square overflow-hidden bg-slate-950">
        {/* Loading Skeleton */}
        {!imageLoaded && (
          <div className="absolute inset-0 bg-slate-800/60 animate-pulse flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        <img
          src={imageError ? fallbackImage : product.imageUrl}
          alt={product.name}
          loading="lazy"
          onLoad={() => setImageLoaded(true)}
          onError={() => {
            setImageError(true);
            setImageLoaded(true);
          }}
          className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Discount Badge */}
        {discountPercent > 0 && (
          <div className="absolute top-3 left-3 bg-gradient-to-r from-rose-600 to-amber-600 text-white font-bold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full shadow-lg">
            {discountPercent}% OFF
          </div>
        )}

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md border transition ${
            isWishlisted
              ? 'bg-rose-500/90 text-white border-rose-400 shadow-lg shadow-rose-500/30'
              : 'bg-slate-900/60 text-slate-300 hover:text-white border-slate-700 hover:bg-slate-800'
          }`}
          title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Quick Overlay Action Buttons */}
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button
            onClick={() => setSelectedProduct(product)}
            className="flex-1 flex items-center justify-center gap-1.5 bg-slate-900/90 hover:bg-slate-800 text-slate-100 text-xs font-semibold py-2 px-3 rounded-xl border border-slate-700 backdrop-blur-md transition"
          >
            <Eye className="w-3.5 h-3.5 text-brand-400" /> Quick View
          </button>
          <button
            onClick={() => addToCart(product)}
            className="flex items-center justify-center p-2 bg-brand-600 hover:bg-brand-500 text-white rounded-xl shadow-lg shadow-brand-600/30 transition"
            title="Add to Cart"
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Category & Stock Status */}
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
            <span className="uppercase tracking-wider font-semibold text-[11px] text-brand-400">{product.category}</span>
            {product.stockCount <= 5 ? (
              <span className="text-amber-400 font-medium">Only {product.stockCount} left</span>
            ) : (
              <span className="text-emerald-400 font-medium flex items-center gap-1">
                <Check className="w-3 h-3" /> In Stock
              </span>
            )}
          </div>

          {/* Product Title */}
          <h3 
            onClick={() => setSelectedProduct(product)}
            className="font-semibold text-slate-100 group-hover:text-brand-300 transition cursor-pointer line-clamp-2 text-base leading-snug"
          >
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-1.5 mt-2">
            <div className="flex items-center text-amber-400">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span className="text-xs font-bold ml-1 text-slate-200">{product.rating}</span>
            </div>
            <span className="text-xs text-slate-500">({product.reviewCount} reviews)</span>
          </div>
        </div>

        {/* Price & Action */}
        <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-extrabold text-white">₹{product.price.toLocaleString('en-IN')}</span>
              {product.originalPrice && (
                <span className="text-xs text-slate-400 line-through font-medium">₹{product.originalPrice.toLocaleString('en-IN')}</span>
              )}
            </div>
            {product.originalPrice && (
              <span className="text-[10px] text-emerald-400 font-bold">
                Save ₹{(product.originalPrice - product.price).toLocaleString('en-IN')}
              </span>
            )}
          </div>

          <button
            onClick={() => addToCart(product)}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-brand-600 text-slate-200 hover:text-white px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-700 hover:border-brand-500 transition"
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Add
          </button>
        </div>
      </div>
    </div>
  );
};

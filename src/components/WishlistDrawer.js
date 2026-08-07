import React from 'react';
import { X, Heart, ShoppingBag, Trash2, ArrowRight, Star } from 'lucide-react';
import { useShop } from '../context/ShopContext.js';

export const WishlistDrawer = () => {
  const { 
    isWishlistOpen, setIsWishlistOpen, wishlist, toggleWishlist, 
    products, addToCart, setSelectedProduct 
  } = useShop();

  if (!isWishlistOpen) return null;

  const wishlistedProducts = products.filter(p => wishlist.includes(p.id));

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/80 backdrop-blur-sm">
      <div className="absolute inset-0" onClick={() => setIsWishlistOpen(false)} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col justify-between">
          
          {/* Header */}
          <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400">
                <Heart className="w-5 h-5 fill-rose-500" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Your Liked Products</h2>
                <p className="text-xs text-slate-400">{wishlistedProducts.length} items saved in your wishlist</p>
              </div>
            </div>
            <button
              onClick={() => setIsWishlistOpen(false)}
              className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Wishlist Products List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {wishlistedProducts.length > 0 ? (
              wishlistedProducts.map(product => (
                <div key={product.id} className="flex gap-4 p-3 bg-slate-950/60 rounded-2xl border border-slate-800/80 items-center group">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80';
                    }}
                    className="w-16 h-16 rounded-xl object-cover bg-slate-900 border border-slate-800 cursor-pointer flex-shrink-0"
                    onClick={() => {
                      setSelectedProduct(product);
                      setIsWishlistOpen(false);
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold text-brand-400 uppercase tracking-wider">{product.category}</span>
                    <h4 
                      onClick={() => {
                        setSelectedProduct(product);
                        setIsWishlistOpen(false);
                      }}
                      className="text-sm font-semibold text-white truncate cursor-pointer hover:text-brand-300 transition"
                    >
                      {product.name}
                    </h4>

                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-extrabold text-white">₹{product.price.toLocaleString('en-IN')}</span>
                      <div className="flex items-center text-amber-400 text-[11px] font-bold">
                        <Star className="w-3 h-3 fill-current mr-0.5" />
                        <span>{product.rating}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        addToCart(product);
                        setIsWishlistOpen(false);
                      }}
                      className="p-2 bg-brand-600 hover:bg-brand-500 text-white rounded-xl shadow-md transition"
                      title="Add to Shopping Cart"
                    >
                      <ShoppingBag className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => toggleWishlist(product.id)}
                      className="p-2 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded-xl transition"
                      title="Remove from Wishlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-16">
                <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-rose-500 mx-auto mb-4">
                  <Heart className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-white mb-1">Your Wishlist is Empty</h3>
                <p className="text-xs text-slate-400 mb-6">Click the heart icon on any product to save your liked items here.</p>
                <button
                  onClick={() => setIsWishlistOpen(false)}
                  className="px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-brand-600/30 transition"
                >
                  Explore Products
                </button>
              </div>
            )}
          </div>

          {/* Footer */}
          {wishlistedProducts.length > 0 && (
            <div className="p-6 border-t border-slate-800 bg-slate-950/80">
              <button
                onClick={() => {
                  wishlistedProducts.forEach(p => addToCart(p));
                  setIsWishlistOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-bold py-3.5 px-4 rounded-xl shadow-xl shadow-brand-600/30 transition text-xs uppercase tracking-wider"
              >
                <ShoppingBag className="w-4 h-4" /> Add All Liked Items to Cart
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

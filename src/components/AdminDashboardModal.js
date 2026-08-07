import React from 'react';
import { X, ShieldCheck, Package, TrendingUp, AlertTriangle, CheckCircle2, Clock, Ban, ShoppingBag, ExternalLink } from 'lucide-react';
import { useShop } from '../context/ShopContext.js';

const STATUS_OPTIONS = [
  'Order Placed',
  'Processing',
  'Dispatched',
  'Out for Delivery',
  'Delivered',
  'Cancelled'
];

export const AdminDashboardModal = () => {
  const { isAdminOpen, setIsAdminOpen, products, orders, updateOrderStatus, cancelOrder, setSelectedProduct } = useShop();

  if (!isAdminOpen) return null;

  const totalSales = orders.filter(o => o.status !== 'Cancelled').reduce((sum, o) => sum + o.total, 0);
  const lowStockCount = products.filter(p => p.stockCount <= 10).length;

  const handleProductClick = (prod) => {
    if (!prod) return;
    const fullProd = products.find(p => p.id === prod.id) || prod;
    setSelectedProduct(fullProd);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div 
        className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Admin Management Control</h2>
              <p className="text-xs text-slate-400">Inventory alerts, order pipeline controls & sales stats</p>
            </div>
          </div>

          <button
            onClick={() => setIsAdminOpen(false)}
            className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dashboard Body */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800 flex items-center gap-3">
              <div className="p-3 bg-brand-600/20 text-brand-400 rounded-xl">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase">Total Revenue</span>
                <div className="text-xl font-extrabold text-white">₹{totalSales.toLocaleString('en-IN')}</div>
              </div>
            </div>

            <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800 flex items-center gap-3">
              <div className="p-3 bg-emerald-600/20 text-emerald-400 rounded-xl">
                <Package className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase">Total Orders</span>
                <div className="text-xl font-extrabold text-white">{orders.length}</div>
              </div>
            </div>

            <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800 flex items-center gap-3">
              <div className="p-3 bg-amber-600/20 text-amber-400 rounded-xl">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-slate-400 font-semibold uppercase">Low Stock Warning</span>
                <div className="text-xl font-extrabold text-amber-400">{lowStockCount} Products</div>
              </div>
            </div>
          </div>

          {/* Section 1: Order Pipeline Control & Detailed Ordered Items */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">
              Manage Order Pipeline & Ordered Products (Click item to inspect)
            </h3>
            <div className="space-y-3">
              {orders.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500 border border-slate-800 rounded-2xl">
                  No orders placed yet.
                </div>
              ) : (
                orders.map(order => (
                  <div key={order.id} className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800 space-y-3">
                    {/* Order Top Bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs border-b border-slate-800/80 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-brand-400 text-sm">{order.id}</span>
                          <span className="text-slate-400">• {new Date(order.date).toLocaleDateString()}</span>
                          <span className="text-slate-200 font-bold text-sm">₹{order.total.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="text-slate-400 mt-1">
                          Customer: <span className="text-slate-200 font-medium">{order.deliveryAddress?.fullName || 'Valued Customer'}</span> ({order.deliveryAddress?.city || 'India'})
                        </div>
                      </div>

                      {/* Controls */}
                      <div className="flex items-center gap-2">
                        <span className="text-slate-400 font-medium">Status:</span>
                        <select
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                          className={`border rounded-xl px-3 py-1.5 text-xs font-bold focus:outline-none ${
                            order.status === 'Cancelled'
                              ? 'bg-red-950/80 border-red-500/50 text-red-400'
                              : 'bg-slate-900 border-slate-700 text-emerald-400'
                          }`}
                        >
                          {STATUS_OPTIONS.map(st => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>

                        {order.status !== 'Cancelled' && (
                          <button
                            onClick={() => cancelOrder(order.id)}
                            className="flex items-center gap-1 bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 font-bold px-2.5 py-1.5 rounded-xl transition text-[11px]"
                          >
                            <Ban className="w-3.5 h-3.5" /> Cancel Order
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Ordered Products List Breakdown */}
                    <div className="space-y-2 pt-1">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                        <ShoppingBag className="w-3.5 h-3.5 text-brand-400" />
                        Ordered Items ({order.items?.length || 0}):
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {(order.items || []).map((item, idx) => {
                          const prod = item.product || {};
                          return (
                            <div 
                              key={idx} 
                              onClick={() => handleProductClick(prod)}
                              className="flex items-center gap-3 p-2.5 bg-slate-900/80 hover:bg-slate-800 rounded-xl border border-slate-800 hover:border-brand-500/50 transition cursor-pointer group"
                              title="Click to view product details"
                            >
                              <img 
                                src={prod.imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=150&q=80'} 
                                alt={prod.name} 
                                className="w-10 h-10 rounded-lg object-cover bg-slate-800 flex-shrink-0 group-hover:scale-105 transition"
                              />
                              <div className="min-w-0 flex-1 text-xs">
                                <div className="font-semibold text-white group-hover:text-brand-300 transition truncate flex items-center gap-1">
                                  <span>{prod.name || 'Product'}</span>
                                  <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-brand-400 flex-shrink-0" />
                                </div>
                                <div className="text-slate-400 text-[11px]">
                                  Qty: <span className="text-brand-300 font-bold">{item.quantity}</span> • ₹{(prod.price || 0).toLocaleString('en-IN')} each
                                </div>
                              </div>
                              <div className="font-bold text-xs text-white">
                                ₹{((prod.price || 0) * (item.quantity || 1)).toLocaleString('en-IN')}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Section 2: Catalog Inventory Table */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">
              Product Inventory Overview (Click row to inspect)
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950/40">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900 text-slate-400 font-semibold border-b border-slate-800 uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="p-3">Product</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Price</th>
                    <th className="p-3">Stock Remaining</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {products.map(p => (
                    <tr 
                      key={p.id} 
                      onClick={() => handleProductClick(p)}
                      className="hover:bg-slate-800/60 cursor-pointer group transition"
                      title="Click to view product details modal"
                    >
                      <td className="p-3 flex items-center gap-2 font-semibold text-white group-hover:text-brand-300 transition">
                        <img src={p.imageUrl} alt={p.name} className="w-8 h-8 rounded-lg object-cover bg-slate-800 group-hover:scale-105 transition" />
                        <span className="truncate max-w-[200px]">{p.name}</span>
                        <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-brand-400 flex-shrink-0" />
                      </td>
                      <td className="p-3 text-slate-400">{p.category}</td>
                      <td className="p-3 font-mono font-bold">₹{p.price.toLocaleString('en-IN')}</td>
                      <td className="p-3 font-mono font-bold">{p.stockCount} units</td>
                      <td className="p-3">
                        {p.stockCount <= 5 ? (
                          <span className="text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded font-semibold">Low Stock</span>
                        ) : (
                          <span className="text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded font-semibold">In Stock</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

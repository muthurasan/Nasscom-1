import React from 'react';
import { 
  X, Package, CheckCircle2, Clock, MapPin, Printer, 
  Truck, ArrowRight, ShieldCheck, ChevronRight, Ban, AlertOctagon 
} from 'lucide-react';
import { useShop } from '../context/ShopContext.js';

export const OrderTrackerModal = () => {
  const { isOrderTrackerOpen, setIsOrderTrackerOpen, activeOrder, orders, setActiveOrder, cancelOrder, products, setSelectedProduct } = useShop();

  if (!isOrderTrackerOpen) return null;

  const currentOrder = activeOrder || (orders.length > 0 ? orders[0] : null);

  const handlePrintInvoice = () => {
    window.print();
  };

  const PIPELINE_STATUSES = [
    { status: 'Order Placed', label: 'Order Confirmed', desc: 'Order details verified & system recorded' },
    { status: 'Processing', label: 'Warehouse Packing', desc: 'Items packed in eco-friendly protective box' },
    { status: 'Dispatched', label: 'Dispatched with Courier', desc: 'Package scanned at main distribution hub' },
    { status: 'Out for Delivery', label: 'Out for Delivery', desc: 'Courier agent carrying parcel on local route' },
    { status: 'Delivered', label: 'Delivered', desc: 'Parcel safely handed over or placed at doorstep' }
  ];

  const getStatusIndex = (st) => {
    return PIPELINE_STATUSES.findIndex(s => s.status === st);
  };

  const isCancelled = currentOrder?.status === 'Cancelled';
  const currentIdx = currentOrder ? getStatusIndex(currentOrder.status) : 0;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div 
        className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${
              isCancelled 
                ? 'bg-red-500/20 border-red-500/30 text-red-400' 
                : 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
            }`}>
              <Package className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white">Live Order Tracker</h2>
                {currentOrder && (
                  <span className="text-xs font-mono font-bold text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded border border-brand-500/20">
                    {currentOrder.id}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">Real-time status pipeline & printable invoice</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {currentOrder && !isCancelled && currentOrder.status !== 'Delivered' && (
              <button
                onClick={() => cancelOrder(currentOrder.id)}
                className="flex items-center gap-1 bg-red-600/20 hover:bg-red-600/30 text-red-400 px-3 py-1.5 rounded-xl text-xs font-bold border border-red-500/30 transition"
              >
                <Ban className="w-4 h-4" /> Cancel Order
              </button>
            )}

            {currentOrder && (
              <button
                onClick={handlePrintInvoice}
                className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-700 transition"
                title="Print Receipt / Export PDF"
              >
                <Printer className="w-4 h-4 text-brand-400" /> Print Invoice
              </button>
            )}
            <button
              onClick={() => setIsOrderTrackerOpen(false)}
              className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        {currentOrder ? (
          <div className="p-6 space-y-8 max-h-[80vh] overflow-y-auto" id="printable-invoice">
            {/* Orders Selector Bar if multiple orders exist */}
            {orders.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-800/60 no-scrollbar">
                <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider pr-1">Your Orders:</span>
                {orders.map(ord => (
                  <button
                    key={ord.id}
                    onClick={() => setActiveOrder(ord)}
                    className={`px-3 py-1 rounded-xl text-xs font-mono font-bold transition whitespace-nowrap ${
                      currentOrder.id === ord.id
                        ? ord.status === 'Cancelled' ? 'bg-red-600 text-white' : 'bg-brand-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
                    }`}
                  >
                    {ord.id} ({ord.status})
                  </button>
                ))}
              </div>
            )}

            {/* Cancelled Banner or Delivery Countdown Card */}
            {isCancelled ? (
              <div className="p-4 bg-red-950/40 border border-red-500/40 rounded-2xl flex items-center gap-3 text-xs text-red-300 font-semibold">
                <AlertOctagon className="w-6 h-6 text-red-400 flex-shrink-0" />
                <div>
                  <div className="font-extrabold text-sm text-red-400">Order Cancelled</div>
                  <div>This order was cancelled. Any authorized charges have been automatically refunded to your payment method and inventory stock has been restored.</div>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-brand-600/20 border border-brand-500/30 flex items-center justify-center text-brand-400">
                    <Truck className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Estimated Delivery</span>
                    <div className="text-lg font-extrabold text-white">{currentOrder.estimatedDeliveryDate}</div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs text-slate-400">Status</span>
                  <div className="text-sm font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 inline-block ml-2">
                    {currentOrder.status}
                  </div>
                </div>
              </div>
            )}

            {/* Pipeline Visual Stepper */}
            {!isCancelled && (
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
                  Tracking Pipeline
                </h3>
                <div className="relative space-y-6">
                  {PIPELINE_STATUSES.map((step, idx) => {
                    const isCompleted = idx <= currentIdx;
                    const isCurrent = idx === currentIdx;

                    return (
                      <div key={step.status} className="flex items-start gap-4 relative z-10">
                        {/* Connecting Line */}
                        {idx < PIPELINE_STATUSES.length - 1 && (
                          <div 
                            className={`absolute left-4 top-8 w-0.5 h-10 -ml-[1px] transition-colors duration-500 ${
                              idx < currentIdx ? 'bg-emerald-500' : 'bg-slate-800'
                            }`} 
                          />
                        )}

                        {/* Icon Indicator */}
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                          isCompleted 
                            ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/30' 
                            : 'bg-slate-800 text-slate-500 border border-slate-700'
                        }`}>
                          {isCompleted ? <CheckCircle2 className="w-5 h-5 stroke-[2.5]" /> : idx + 1}
                        </div>

                        {/* Step Details */}
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h4 className={`text-sm font-bold ${isCurrent ? 'text-brand-300' : isCompleted ? 'text-white' : 'text-slate-500'}`}>
                              {step.label}
                            </h4>
                            {isCurrent && (
                              <span className="text-[10px] bg-brand-500/20 text-brand-300 px-2 py-0.5 rounded-full font-bold animate-pulse">
                                Active Phase
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">{step.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Delivery Address & Itemized Receipt */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-800">
              {/* Address */}
              <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800/80 space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-rose-400" /> Delivery Address
                </span>
                <div className="text-xs text-slate-300 leading-relaxed font-medium">
                  <div className="font-bold text-white">{currentOrder.deliveryAddress.fullName}</div>
                  <div>{currentOrder.deliveryAddress.street}</div>
                  <div>{currentOrder.deliveryAddress.city}, {currentOrder.deliveryAddress.state} {currentOrder.deliveryAddress.zipCode}</div>
                  <div className="text-slate-400 mt-1">{currentOrder.deliveryAddress.phone}</div>
                </div>
              </div>

              {/* Summary */}
              <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800/80 space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Receipt Summary</span>
                <div className="space-y-1 text-xs text-slate-300">
                  <div className="flex justify-between">
                    <span>Items Subtotal:</span>
                    <span className="font-mono">₹{currentOrder.subtotal.toLocaleString('en-IN')}</span>
                  </div>
                  {currentOrder.discount > 0 && (
                    <div className="flex justify-between text-emerald-400 font-semibold">
                      <span>Discount ({currentOrder.couponCode || 'Promo'}):</span>
                      <span className="font-mono">-₹{currentOrder.discount.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Tax (8%):</span>
                    <span className="font-mono">₹{currentOrder.tax.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping:</span>
                    <span className="font-mono">{currentOrder.shipping === 0 ? 'FREE' : `₹${currentOrder.shipping.toLocaleString('en-IN')}`}</span>
                  </div>
                  <div className="flex justify-between text-sm font-extrabold text-white pt-2 border-t border-slate-800">
                    <span>Total Paid:</span>
                    <span className="text-brand-400 font-mono">₹{currentOrder.total.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Items Purchased List */}
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Itemized Order Receipt (Click item to inspect)</h4>
              <div className="space-y-2">
                {currentOrder.items.map(({ product, quantity }) => {
                  const targetProd = products.find(p => p.id === product.id) || product;
                  return (
                    <div 
                      key={product.id} 
                      onClick={() => setSelectedProduct(targetProd)}
                      className="flex items-center justify-between p-3 bg-slate-950/40 hover:bg-slate-800/80 rounded-xl border border-slate-800/60 hover:border-brand-500/50 text-xs cursor-pointer group transition"
                      title="Click to view product details"
                    >
                      <div className="flex items-center gap-3">
                        <img src={product.imageUrl} alt={product.name} className="w-10 h-10 rounded-lg object-cover bg-slate-800 group-hover:scale-105 transition" />
                        <div>
                          <div className="font-semibold text-white group-hover:text-brand-300 transition">{product.name}</div>
                          <div className="text-slate-400">Qty: {quantity} × ₹{product.price.toLocaleString('en-IN')}</div>
                        </div>
                      </div>
                      <div className="font-mono font-bold text-slate-200">
                        ₹{(product.price * quantity).toLocaleString('en-IN')}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="p-12 text-center text-slate-400">
            No active orders found. Place an order through checkout to track it live!
          </div>
        )}
      </div>
    </div>
  );
};

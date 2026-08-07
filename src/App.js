import React from 'react';
import { ShopProvider, useShop } from './context/ShopContext.js';
import { Header } from './components/Header.js';
import { ProductGrid } from './components/ProductGrid.js';
import { ProductDetailModal } from './components/ProductDetailModal.js';
import { CartDrawer } from './components/CartDrawer.js';
import { WishlistDrawer } from './components/WishlistDrawer.js';
import { PaymentModal } from './components/PaymentModal.js';
import { OrderTrackerModal } from './components/OrderTrackerModal.js';
import { AIAssistantDrawer } from './components/AIAssistantDrawer.js';
import { AuthModal } from './components/AuthModal.js';
import { AdminDashboardModal } from './components/AdminDashboardModal.js';
import { 
  ShoppingBag, ShieldCheck, Truck, RotateCcw, 
  Sparkles, Heart, Headphones, Mail, ArrowRight, Github 
} from 'lucide-react';

const AppContent = () => {
  const { selectedProduct, setSelectedProduct, setIsAIAssistantOpen } = useShop();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-brand-500 selection:text-white">
      {/* Top Header */}
      <Header />

      {/* Main Catalog View */}
      <main className="flex-1">
        {/* Hero Banner Section */}
        <section className="relative overflow-hidden border-b border-slate-800 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 py-12 px-4 sm:px-6 lg:px-8">
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-1/2 -right-24 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
            <div className="max-w-2xl space-y-4 text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/30 text-brand-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Next-Gen Full-Stack AI E-Commerce</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight font-heading">
                Shop Smarter with <br className="hidden sm:block" />
                <span className="bg-gradient-to-r from-brand-400 via-indigo-400 to-amber-300 bg-clip-text text-transparent">
                  Gemini AI Assistance
                </span>
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                Experience seamless multi-method payments, live real-time order tracking pipeline, promo discount validation, and AI gift recommendations.
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-3">
                <button
                  onClick={() => setIsAIAssistantOpen(true)}
                  className="flex items-center gap-2 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-bold px-5 py-3 rounded-2xl text-sm shadow-lg shadow-brand-600/30 transition transform hover:-translate-y-0.5"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" /> Try AI Assistant
                </button>
                <a
                  href="#catalog"
                  className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-5 py-3 rounded-2xl text-sm border border-slate-700 transition"
                >
                  Browse Catalog <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Feature Highlights Grid */}
            <div className="grid grid-cols-2 gap-3 w-full max-w-md">
              <div className="p-4 bg-slate-900/80 rounded-2xl border border-slate-800 flex flex-col gap-2">
                <ShieldCheck className="w-6 h-6 text-emerald-400" />
                <span className="text-xs font-bold text-white">Simulated 3D Secure</span>
                <span className="text-[11px] text-slate-400 leading-tight">Credit, UPI QR, NetBanking & PayPal</span>
              </div>
              <div className="p-4 bg-slate-900/80 rounded-2xl border border-slate-800 flex flex-col gap-2">
                <Truck className="w-6 h-6 text-brand-400" />
                <span className="text-xs font-bold text-white">Real-Time Order Tracker</span>
                <span className="text-[11px] text-slate-400 leading-tight">5-stage pipeline & printable invoice</span>
              </div>
              <div className="p-4 bg-slate-900/80 rounded-2xl border border-slate-800 flex flex-col gap-2">
                <Sparkles className="w-6 h-6 text-amber-400" />
                <span className="text-xs font-bold text-white">Gemini AI Summarizer</span>
                <span className="text-[11px] text-slate-400 leading-tight">Automated customer review summaries</span>
              </div>
              <div className="p-4 bg-slate-900/80 rounded-2xl border border-slate-800 flex flex-col gap-2">
                <RotateCcw className="w-6 h-6 text-indigo-400" />
                <span className="text-xs font-bold text-white">Promo Coupons</span>
                <span className="text-[11px] text-slate-400 leading-tight">SHOPEZ20, WELCOME10, FREESHIP</span>
              </div>
            </div>
          </div>
        </section>

        {/* Product Catalog */}
        <div id="catalog">
          <ProductGrid />
        </div>
      </main>

      {/* Global Modals & Drawers */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
      <CartDrawer />
      <WishlistDrawer />
      <PaymentModal />
      <OrderTrackerModal />
      <AIAssistantDrawer />
      <AuthModal />
      <AdminDashboardModal />

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 text-xs py-10 px-4 sm:px-6 lg:px-8 mt-12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <ShoppingBag className="w-5 h-5 text-brand-400" />
              <span className="font-heading text-xl font-extrabold text-white">SHOPEZ</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Full-stack e-commerce platform built with Express, Vite, React, Tailwind CSS, and Gemini AI.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-white uppercase tracking-wider mb-3">Instant Demo Presets</h4>
            <ul className="space-y-2">
              <li><span className="text-slate-300">Shopper Demo:</span> shopper@shopez.com</li>
              <li><span className="text-slate-300">Admin Demo:</span> admin@shopez.com</li>
              <li><span className="text-slate-300">Preset OTP:</span> 123456</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white uppercase tracking-wider mb-3">Active Coupons</h4>
            <ul className="space-y-1.5 font-mono">
              <li className="text-brand-300">SHOPEZ20 <span className="text-slate-400 font-sans text-[11px]">(20% off)</span></li>
              <li className="text-brand-300">WELCOME10 <span className="text-slate-400 font-sans text-[11px]">(₹500 off)</span></li>
              <li className="text-brand-300">FREESHIP <span className="text-slate-400 font-sans text-[11px]">(Free Express)</span></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white uppercase tracking-wider mb-3">Newsletter & Updates</h4>
            <div className="flex items-center gap-2">
              <input
                type="email"
                placeholder="Enter email..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
              <button className="bg-brand-600 hover:bg-brand-500 text-white font-bold px-3 py-2 rounded-xl">
                Join
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <span>© 2026 SHOPEZ E-Commerce Platform. Built for excellence.</span>
          <div className="flex items-center gap-4">
            <span className="text-slate-400">Powered by Gemini 3.6 Flash</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export function App() {
  return (
    <ShopProvider>
      <AppContent />
    </ShopProvider>
  );
}

export default App;

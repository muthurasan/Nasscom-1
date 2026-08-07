import React, { useState } from 'react';
import { X, UserCheck, ShieldCheck, Mail, Lock, User as UserIcon, ArrowRight, AlertCircle } from 'lucide-react';
import { useShop } from '../context/ShopContext.js';

export const AuthModal = () => {
  const { isAuthOpen, setIsAuthOpen, loginDemoUser, loginUser, signupUser, user } = useShop();

  const [tab, setTab] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  if (!isAuthOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setErrorMsg(null);

    let res;
    if (tab === 'login') {
      res = await loginUser(email, password);
    } else {
      res = await signupUser(name, email, password);
    }

    setLoading(false);
    if (res && !res.success) {
      setErrorMsg(res.message);
    }
  };

  const handleTabSwitch = (newTab) => {
    setTab(newTab);
    setErrorMsg(null);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div 
        className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
          <div>
            <h2 className="text-xl font-bold text-white">Welcome to SHOPEZ</h2>
            <p className="text-xs text-slate-400">Sign in to your account or try instant demo presets</p>
          </div>
          <button
            onClick={() => setIsAuthOpen(false)}
            className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6">
          {/* Instant 1-Click Demo Account Presets */}
          <div className="p-4 bg-gradient-to-r from-brand-950/80 to-indigo-950/80 rounded-2xl border border-brand-500/30 space-y-2">
            <span className="text-xs font-bold text-brand-300 uppercase tracking-wider block">
              ⚡ Instant Testing Preset Accounts:
            </span>
            <p className="text-[11px] text-slate-300">
              Skip registration and login instantly with pre-populated demo roles:
            </p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => loginDemoUser('shopper')}
                className="flex items-center justify-center gap-1.5 bg-brand-600 hover:bg-brand-500 text-white font-bold py-2.5 px-3 rounded-xl text-xs shadow-md transition"
              >
                <UserCheck className="w-4 h-4" /> Shopper Demo
              </button>

              <button
                type="button"
                onClick={() => loginDemoUser('admin')}
                className="flex items-center justify-center gap-1.5 bg-amber-600 hover:bg-amber-500 text-white font-bold py-2.5 px-3 rounded-xl text-xs shadow-md transition"
              >
                <ShieldCheck className="w-4 h-4" /> Admin Demo
              </button>
            </div>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-slate-800 w-full"></div>
            <span className="bg-slate-900 px-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider absolute">
              Or Custom Sign In
            </span>
          </div>

          {/* Login / Signup Tabs */}
          <div className="flex border-b border-slate-800 text-sm font-semibold">
            <button
              type="button"
              onClick={() => handleTabSwitch('login')}
              className={`flex-1 pb-3 text-center transition ${
                tab === 'login' 
                  ? 'text-brand-400 border-b-2 border-brand-400 font-bold' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => handleTabSwitch('signup')}
              className={`flex-1 pb-3 text-center transition ${
                tab === 'signup' 
                  ? 'text-brand-400 border-b-2 border-brand-400 font-bold' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Error Notice */}
          {errorMsg && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-2 text-xs text-red-400 font-semibold">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === 'signup' && (
              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1">Full Name</label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="shopper@shopez.com"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-brand-600/30 transition text-xs disabled:opacity-50"
            >
              <span>
                {loading 
                  ? 'Verifying...' 
                  : tab === 'login' ? 'Sign In to SHOPEZ' : 'Complete Registration'
                }
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

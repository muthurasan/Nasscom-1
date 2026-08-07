import React, { useState, useRef, useEffect } from 'react';
import { X, Sparkles, Send, Bot, User as UserIcon, ShoppingBag, Loader2, ArrowRight } from 'lucide-react';
import { useShop } from '../context/ShopContext.js';

const INITIAL_MESSAGES = [
  {
    id: 'msg-1',
    sender: 'assistant',
    text: "Hello! I am your SHOPEZ AI Shopping Assistant powered by Gemini. Ask me for personalized gift ideas, product comparisons, or budget recommendations!",
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }
];

const PRESET_PROMPTS = [
  "Find tech gifts under ₹10,000",
  "Best workout & fitness gear",
  "Show me active promo codes",
  "Top rated luxury watch"
];

export const AIAssistantDrawer = () => {
  const { isAIAssistantOpen, setIsAIAssistantOpen, products, setSelectedProduct, addToCart } = useShop();
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isAIAssistantOpen) {
      scrollToBottom();
    }
  }, [messages, isAIAssistantOpen]);

  if (!isAIAssistantOpen) return null;

  const handleSendPrompt = async (promptText) => {
    if (!promptText.trim()) return;

    const userMsg = {
      id: 'msg-' + Date.now(),
      sender: 'user',
      text: promptText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptText })
      });
      const data = await res.json();

      if (data.success) {
        const assistantMsg = {
          id: 'msg-' + (Date.now() + 1),
          sender: 'assistant',
          text: data.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          recommendedProductIds: data.recommendedProductIds || []
        };
        setMessages(prev => [...prev, assistantMsg]);
      } else {
        throw new Error('API request failed');
      }
    } catch {
      // Fallback assistant response logic
      let text = "I'm happy to help you shop!";
      let recs = [];
      const lower = promptText.toLowerCase();

      if (lower.includes('tech') || lower.includes('gift')) {
        text = "Here are our top recommended tech gift picks right now:\n- **AuraSound Pro Headphones** (₹16,999)\n- **Zenith Minimalist Coffee Dripper** (₹5,499)\n- **Botanical Glow Serum** (₹3,599)";
        recs = ['prod-1', 'prod-4', 'prod-7'];
      } else if (lower.includes('promo') || lower.includes('discount')) {
        text = "Save money at checkout with these codes:\n- `SHOPEZ20`: 20% OFF entire order\n- `WELCOME10`: ₹300 OFF orders over ₹1,500\n- `FREESHIP`: Free express shipping!";
      } else {
        text = "I recommend checking out our featured banger: **NovaBook Ultra 14\" Titanium Edition** (₹1,09,999)! Ultra-fast and light.";
        recs = ['prod-2'];
      }

      const assistantMsg = {
        id: 'msg-' + (Date.now() + 1),
        sender: 'assistant',
        text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        recommendedProductIds: recs
      };
      setMessages(prev => [...prev, assistantMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/80 backdrop-blur-sm">
      <div className="absolute inset-0" onClick={() => setIsAIAssistantOpen(false)} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-lg bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col justify-between">
          
          {/* Header */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-slate-950 via-slate-900 to-brand-950">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-600 p-0.5 shadow-lg shadow-brand-600/30 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  Gemini AI Shopping Assistant
                  <span className="text-[10px] bg-brand-500/20 text-brand-300 px-2 py-0.5 rounded-full font-mono">3.6-flash</span>
                </h2>
                <p className="text-xs text-slate-400">Ask gift advice, spec comparisons, or deal highlights</p>
              </div>
            </div>

            <button
              onClick={() => setIsAIAssistantOpen(false)}
              className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((msg) => {
              const isAssistant = msg.sender === 'assistant';
              const recProducts = msg.recommendedProductIds 
                ? products.filter(p => msg.recommendedProductIds?.includes(p.id)) 
                : [];

              return (
                <div key={msg.id} className={`flex gap-3 ${isAssistant ? '' : 'flex-row-reverse'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs flex-shrink-0 ${
                    isAssistant ? 'bg-gradient-to-tr from-brand-600 to-indigo-600 text-white' : 'bg-slate-700 text-slate-200'
                  }`}>
                    {isAssistant ? <Bot className="w-4 h-4" /> : <UserIcon className="w-4 h-4" />}
                  </div>

                  <div className={`flex flex-col max-w-[85%] ${isAssistant ? '' : 'items-end'}`}>
                    <div className={`p-4 rounded-2xl text-xs leading-relaxed ${
                      isAssistant 
                        ? 'bg-slate-950/80 border border-slate-800 text-slate-200 shadow-md' 
                        : 'bg-brand-600 text-white font-medium shadow-md shadow-brand-600/20'
                    }`}>
                      <div className="whitespace-pre-line">{msg.text}</div>
                    </div>

                    {/* Embedded Recommended Products Cards */}
                    {recProducts.length > 0 && (
                      <div className="mt-3 space-y-2 w-full">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Recommended Items:</span>
                        {recProducts.map(p => (
                          <div 
                            key={p.id}
                            className="flex items-center justify-between p-2.5 bg-slate-950/90 rounded-xl border border-brand-500/30 hover:border-brand-500 transition"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img src={p.imageUrl} alt={p.name} className="w-9 h-9 rounded-lg object-cover bg-slate-800" />
                              <div className="truncate">
                                <div className="text-xs font-semibold text-white truncate">{p.name}</div>
                                <div className="text-[11px] text-brand-400 font-bold">₹{p.price.toLocaleString('en-IN')}</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => setSelectedProduct(p)}
                                className="px-2 py-1 text-[11px] font-bold text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-lg"
                              >
                                View
                              </button>
                              <button
                                onClick={() => addToCart(p)}
                                className="p-1 text-[11px] font-bold text-white bg-brand-600 hover:bg-brand-500 rounded-lg"
                              >
                                <ShoppingBag className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <span className="text-[10px] text-slate-500 mt-1 px-1">{msg.timestamp}</span>
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex items-center gap-2 text-xs text-brand-400 font-semibold p-2">
                <Loader2 className="w-4 h-4 animate-spin text-brand-400" />
                <span>Gemini is generating recommendations...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Presets & Input Footer */}
          <div className="p-4 border-t border-slate-800 bg-slate-950/90 space-y-3">
            {/* Quick Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {PRESET_PROMPTS.map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendPrompt(chip)}
                  className="px-2.5 py-1 bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white rounded-full text-[11px] font-medium border border-slate-700/60 whitespace-nowrap transition"
                >
                  ✨ {chip}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleSendPrompt(input);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                placeholder="Ask AI for product advice or gift guide..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-700/80 rounded-2xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className="p-2.5 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white rounded-xl shadow-lg shadow-brand-600/30 transition disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

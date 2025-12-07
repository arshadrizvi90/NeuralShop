import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Search, Sparkles, Command } from 'lucide-react';
import { ChatMessage } from '../types';
import ProductCard from './ProductCard';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  isTyping: boolean;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages, onSendMessage, isTyping }) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;
    onSendMessage(input);
    setInput('');
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/50">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 scrollbar-hide">
        {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center p-6">
                <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-slate-200 flex items-center justify-center mb-6">
                    <Sparkles size={32} className="text-indigo-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">How can I help you shop?</h2>
                <p className="text-slate-500 max-w-md mb-8">
                    I use a hybrid neural engine to understand exactly what you need, filtering through hundreds of products in milliseconds.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-lg">
                    <button onClick={() => onSendMessage("Best gaming laptop with RTX graphics")} className="p-4 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-sm text-left text-slate-700 hover:border-indigo-300 transition-all group">
                        <span className="font-semibold block mb-1 text-slate-900 group-hover:text-indigo-600">Gaming Laptops</span>
                        "Find me a laptop with RTX graphics"
                    </button>
                    <button onClick={() => onSendMessage("Cheap 4K TV under 30000")} className="p-4 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-sm text-left text-slate-700 hover:border-indigo-300 transition-all group">
                         <span className="font-semibold block mb-1 text-slate-900 group-hover:text-indigo-600">Smart TVs</span>
                        "Cheap 4K TV under 30000"
                    </button>
                    <button onClick={() => onSendMessage("Vlogging camera with flip screen")} className="p-4 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-sm text-left text-slate-700 hover:border-indigo-300 transition-all group">
                         <span className="font-semibold block mb-1 text-slate-900 group-hover:text-indigo-600">Cameras</span>
                        "Vlogging camera with flip screen"
                    </button>
                    <button onClick={() => onSendMessage("Samsung phone with best battery")} className="p-4 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-sm text-left text-slate-700 hover:border-indigo-300 transition-all group">
                         <span className="font-semibold block mb-1 text-slate-900 group-hover:text-indigo-600">Mobiles</span>
                        "Samsung phone with best battery"
                    </button>
                </div>
            </div>
        )}
        
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex w-full animate-in fade-in slide-in-from-bottom-2 duration-300 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex max-w-[90%] md:max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start gap-4`}>
              
              {/* Avatar */}
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm ${msg.role === 'user' ? 'bg-slate-900' : 'bg-white border border-slate-100'}`}>
                {msg.role === 'user' ? <User size={18} className="text-white" /> : <Bot size={20} className="text-indigo-600" />}
              </div>

              {/* Message Content */}
              <div className="flex flex-col gap-2 min-w-0">
                
                {/* Name & Timestamp */}
                <div className={`flex items-center gap-2 text-[10px] text-slate-400 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <span className="font-semibold uppercase tracking-wider">{msg.role === 'user' ? 'You' : 'Neural Agent'}</span>
                    <span>•</span>
                    <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>

                <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-slate-900 text-white rounded-tr-none' 
                    : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
                }`}>
                  {msg.content}
                </div>
                
                {/* Product Recommendations Grid */}
                {msg.recommendations && msg.recommendations.length > 0 && (
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-4 w-full">
                    {msg.recommendations.map((product, idx) => (
                      <ProductCard key={product.id} product={product} rank={idx + 1} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex justify-start w-full">
             <div className="flex flex-row items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-white border border-slate-100 flex items-center justify-center flex-shrink-0 shadow-sm">
                    <Bot size={20} className="text-indigo-600" />
                </div>
                <div className="bg-white border border-slate-100 p-4 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-1.5">
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 md:p-6 bg-white/80 backdrop-blur-md border-t border-slate-200">
        <div className="max-w-4xl mx-auto">
            <form onSubmit={handleSubmit} className="relative group">
            <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                <Search size={20} />
            </div>
            <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me anything (e.g., 'I need a laptop for video editing under 60k')..."
                className="w-full pl-12 pr-14 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 placeholder-slate-400 shadow-inner transition-all text-[15px]"
                disabled={isTyping}
            />
            <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2.5 bg-slate-900 text-white rounded-xl hover:bg-slate-800 disabled:opacity-50 disabled:hover:bg-slate-900 transition-all shadow-md hover:shadow-lg active:scale-95"
            >
                <Send size={18} />
            </button>
            </form>
            <div className="text-center mt-3 flex items-center justify-center gap-4 text-[11px] text-slate-400 font-medium">
                <span className="flex items-center gap-1.5"><Bot size={12}/> Gemini 2.5 Flash</span>
                <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                <span className="flex items-center gap-1.5"><Command size={12}/> Neural Search</span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
import React from 'react';
import { Star, TrendingUp, CheckCircle2, ExternalLink, Zap } from 'lucide-react';
import { ScoredProduct } from '../types';

interface ProductCardProps {
  product: ScoredProduct;
  rank: number;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, rank }) => {
  const scorePercentage = Math.round(product.neuralScore * 100);
  
  // Dynamic color for score
  let scoreColor = "text-emerald-600 bg-emerald-50 border-emerald-100";
  if (scorePercentage < 80) scoreColor = "text-yellow-600 bg-yellow-50 border-yellow-100";
  if (scorePercentage < 60) scoreColor = "text-slate-600 bg-slate-50 border-slate-100";

  return (
    <div className="bg-white rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] border border-slate-100 overflow-hidden transition-all duration-300 group flex flex-col">
      <div className="p-5 flex-1">
        {/* Top Meta Row */}
        <div className="flex justify-between items-start mb-3">
             <span className="inline-flex items-center px-2 py-1 rounded-md bg-slate-100 text-[10px] font-semibold text-slate-600 uppercase tracking-wide">
                {product.brand}
             </span>
             <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${scoreColor}`}>
                <Zap size={12} className="fill-current" />
                <span className="text-xs font-bold">{scorePercentage}% Match</span>
             </div>
        </div>

        {/* Title */}
        <h3 className="font-bold text-slate-900 text-lg leading-snug mb-2 group-hover:text-indigo-600 transition-colors line-clamp-2">
            <a href={product.url} target="_blank" rel="noopener noreferrer">
              {product.name}
            </a>
        </h3>

        {/* Rating & Price Row */}
        <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-1">
                <Star size={14} className="fill-amber-400 text-amber-400" />
                <span className="text-sm font-semibold text-slate-700">{product.rating}</span>
                <span className="text-xs text-slate-400">({product.reviewCount})</span>
            </div>
            <span className="text-xl font-bold text-slate-900 tracking-tight">
                ₹{product.price.toLocaleString()}
            </span>
        </div>

        {/* Reasoning Section */}
        <div className="space-y-2">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Why it fits:</div>
            {product.matchReasons.slice(0, 3).map((reason, idx) => (
                <div key={idx} className="flex items-start gap-2 text-sm text-slate-600">
                    <CheckCircle2 size={14} className="text-emerald-500 mt-0.5 flex-shrink-0" />
                    <span className="leading-snug">{reason}</span>
                </div>
            ))}
        </div>
      </div>

      {/* Footer Action */}
      <div className="px-5 py-3 border-t border-slate-50 bg-slate-50/50 flex items-center justify-between group-hover:bg-slate-50 transition-colors">
         <span className="text-xs text-slate-400 font-medium">#{rank} Ranked Result</span>
         <a 
            href={product.url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 transition-colors"
         >
            View Details <ExternalLink size={12} />
         </a>
      </div>
    </div>
  );
};

export default ProductCard;
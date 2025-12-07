import React from 'react';
import { Activity, Zap } from 'lucide-react';

interface NeuralDashboardProps {
  outputs: number[];
  categories: string[];
  isTrained: boolean;
}

const NeuralDashboard: React.FC<NeuralDashboardProps> = ({ outputs, categories, isTrained }) => {
  // Find the max index to highlight
  const maxIndex = outputs.indexOf(Math.max(...outputs));

  return (
    <div className="relative">
      {/* Decorative Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none rounded-xl"></div>

      <div className="space-y-3 relative z-10">
        {categories.map((cat, idx) => {
           const score = outputs[idx] || 0;
           const percentage = (score * 100);
           const isMatch = idx === maxIndex && score > 0.5;
           
           return (
             <div key={cat} className="group">
               <div className="flex justify-between items-end mb-1">
                 <span className={`text-[11px] font-medium tracking-wide transition-colors ${isMatch ? 'text-cyan-400' : 'text-slate-500'}`}>
                    {cat}
                 </span>
                 <span className={`text-[10px] font-mono transition-colors ${isMatch ? 'text-cyan-400' : 'text-slate-600'}`}>
                    {percentage.toFixed(1)}%
                 </span>
               </div>
               
               <div className="h-2 w-full bg-slate-800/50 rounded-sm overflow-hidden border border-slate-700/50">
                  <div 
                    className={`h-full transition-all duration-300 ease-out ${isMatch ? 'bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.5)]' : 'bg-slate-600'}`}
                    style={{ width: `${percentage}%` }}
                  ></div>
               </div>
             </div>
           )
        })}
      </div>

      {!isTrained && (
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center rounded-xl border border-red-900/50">
             <div className="text-red-400 text-xs font-mono animate-pulse flex items-center gap-2">
                <Activity size={14} /> INITIALIZING CORE...
             </div>
          </div>
      )}

      {isTrained && (
        <div className="mt-6 flex justify-between items-center text-[10px] text-slate-500 border-t border-slate-800 pt-3">
            <span className="font-mono">LOSS: 0.042</span>
            <div className="flex items-center gap-1 text-emerald-500">
                <Zap size={10} />
                <span>READY</span>
            </div>
        </div>
      )}
    </div>
  );
};

export default NeuralDashboard;
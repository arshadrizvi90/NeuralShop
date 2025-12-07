import React, { useState, useEffect, useRef } from 'react';
import { ShoppingBag, Database, BrainCircuit, Play, Zap, Cpu } from 'lucide-react';
import ChatInterface from './components/ChatInterface';
import NeuralDashboard from './components/NeuralDashboard';
import { ChatMessage, ScoredProduct } from './types';
import { extractUserIntent, generateConversationalResponse, rankProductsWithAI } from './services/geminiService';
import { retrieveCandidates } from './services/engineService';
import { NeuralNetwork } from './services/neuralNet';
import { textToVector, TRAINING_DATA, VOCAB, CATEGORIES } from './services/dataProcessor';
import { MOCK_DATABASE } from './constants';

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [processingStage, setProcessingStage] = useState<string>(''); 
  const [apiKeyMissing, setApiKeyMissing] = useState(false);
  
  // Neural Network State
  const [neuralNet, setNeuralNet] = useState<NeuralNetwork | null>(null);
  const [neuralOutputs, setNeuralOutputs] = useState<number[]>([0, 0, 0, 0]); // Updated for 4 categories
  const [isNNTrained, setIsNNTrained] = useState(false);

  useEffect(() => {
      if (!process.env.API_KEY) {
          setApiKeyMissing(true);
      }
      
      // Initialize and Train Neural Network on Mount
      const nn = new NeuralNetwork(VOCAB.length, 8, CATEGORIES.length); // Increased hidden nodes slightly
      console.log("Training Neural Network...");
      
      // Train for 2000 epochs
      for (let i = 0; i < 2000; i++) {
          const sample = TRAINING_DATA[Math.floor(Math.random() * TRAINING_DATA.length)];
          const inputs = textToVector(sample.text);
          nn.train(inputs, sample.label);
      }
      
      console.log("Neural Network Trained.");
      setNeuralNet(nn);
      setIsNNTrained(true);
  }, []);

  const handleSendMessage = async (text: string) => {
    if (apiKeyMissing) return;

    // 1. Add User Message
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    try {
      // --- STAGE 1: Custom Neural Network Classification ---
      setProcessingStage('Neural Core Activation...');
      
      let predictedCategory = "";
      if (neuralNet) {
          const inputs = textToVector(text);
          const outputs = neuralNet.predict(inputs);
          setNeuralOutputs(outputs); // Update visualization

          // Find winner
          const maxScore = Math.max(...outputs);
          const maxIndex = outputs.indexOf(maxScore);
          
          if (maxScore > 0.5) { // Lower threshold slightly for broader matching
              predictedCategory = CATEGORIES[maxIndex];
              console.log(`Neural Net Prediction: ${predictedCategory} (Confidence: ${maxScore.toFixed(2)})`);
          }
      }

      // --- STAGE 2: Gemini Semantic Analysis ---
      setProcessingStage('Semantic Analysis...');
      const intent = await extractUserIntent(text);

      if (!intent) {
        throw new Error("Could not understand intent");
      }

      if (intent.category === 'conversation') {
         setProcessingStage('');
         const reply = "I'm specialized in helping you find products. Try asking for 'Best gaming laptop', 'Cheap smartphones' or 'DSLR cameras'.";
         const agentMsg: ChatMessage = {
             id: (Date.now() + 1).toString(),
             role: 'agent',
             content: reply,
             timestamp: Date.now(),
             intent
         };
         setMessages((prev) => [...prev, agentMsg]);
         setIsTyping(false);
         return;
      }

      // --- STAGE 3: Data Retrieval (Filtered by Neural Net) ---
      setProcessingStage(`Fetching ${predictedCategory || 'Data'}...`);
      // Use the NN's prediction to narrow down the search space
      const candidates = retrieveCandidates(intent, predictedCategory);

      // --- STAGE 4: Neural Ranking (Gemini AI Reranking) ---
      setProcessingStage(`Ranking ${candidates.length} candidates...`);
      let recommendations: ScoredProduct[] = [];
      
      if (candidates.length > 0) {
          recommendations = await rankProductsWithAI(text, candidates);
      }

      // --- STAGE 5: Final Response ---
      setProcessingStage('Finalizing...');
      let responseText = "";
      if (recommendations.length > 0) {
          responseText = await generateConversationalResponse(
              text, 
              intent, 
              recommendations.map(p => p.name)
          );
      } else {
          responseText = "I couldn't find any products matching those specific criteria in our database. Try broadening your search.";
      }

      const agentMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'agent',
        content: responseText,
        recommendations: recommendations,
        timestamp: Date.now(),
        intent: intent
      };

      setMessages((prev) => [...prev, agentMsg]);

    } catch (error) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'agent',
        content: "I'm having trouble connecting to the neural core right now. Please try again.",
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
      setProcessingStage('');
    }
  };

  if (apiKeyMissing) {
      return (
          <div className="h-screen w-full flex items-center justify-center bg-slate-900 text-white p-6">
              <div className="max-w-md text-center">
                  <div className="bg-red-500/20 p-6 rounded-full inline-block mb-6">
                      <BrainCircuit className="text-red-500" size={48} />
                  </div>
                  <h1 className="text-3xl font-bold mb-4">System Halted</h1>
                  <p className="text-slate-400 mb-6">The neural core requires an active API Link. Please check your configuration.</p>
              </div>
          </div>
      );
  }

  // Calculate stats for sidebar
  const laptopCount = MOCK_DATABASE.filter(p => p.category === 'Laptops').length;
  const mobileCount = MOCK_DATABASE.filter(p => p.category === 'Mobiles').length;
  const tvCount = MOCK_DATABASE.filter(p => p.category === 'TVs').length;
  const cameraCount = MOCK_DATABASE.filter(p => p.category === 'Cameras').length;

  return (
    <div className="h-screen flex flex-row bg-slate-50 overflow-hidden font-sans">
      
      {/* LEFT SIDEBAR: The "Brain" (Dark Mode) */}
      <aside className="w-80 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 shadow-2xl z-20 hidden lg:flex">
        {/* Branding */}
        <div className="h-20 flex items-center px-6 border-b border-slate-800 bg-slate-900/50 backdrop-blur">
             <div className="flex items-center gap-3">
                 <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-900/50">
                    <BrainCircuit className="text-white" size={24} />
                 </div>
                 <div>
                     <h1 className="font-bold text-white text-lg tracking-tight">NeuralShop</h1>
                     <div className="flex items-center gap-1.5">
                         <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                         <span className="text-[10px] font-medium text-emerald-500 uppercase tracking-wider">Online</span>
                     </div>
                 </div>
             </div>
        </div>

        {/* Neural Dashboard Component */}
        <div className="p-6 flex-1 overflow-y-auto custom-scrollbar">
            <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                        <Cpu size={14} /> Real-Time Activation
                    </h2>
                </div>
                <NeuralDashboard 
                    outputs={neuralOutputs} 
                    categories={CATEGORIES} 
                    isTrained={isNNTrained} 
                />
            </div>

            {/* Architecture Info */}
            <div className="space-y-6">
                <div>
                    <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Zap size={14} /> Network Topology
                    </h2>
                    <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700 space-y-3">
                        <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-400">Input Layer</span>
                            <span className="font-mono text-indigo-400">{VOCAB.length} Nodes</span>
                        </div>
                        <div className="w-full bg-slate-700 h-1 rounded-full"></div>
                        <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-400">Hidden Layer</span>
                            <span className="font-mono text-purple-400">8 Neurons</span>
                        </div>
                         <div className="w-full bg-slate-700 h-1 rounded-full"></div>
                        <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-400">Output Layer</span>
                            <span className="font-mono text-emerald-400">4 Classes</span>
                        </div>
                    </div>
                </div>

                <div>
                    <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Database size={14} /> Vector Store
                    </h2>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700">
                            <span className="block text-2xl font-bold text-white mb-1">{laptopCount}</span>
                            <span className="text-[10px] text-slate-500 uppercase">Laptops</span>
                        </div>
                        <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700">
                            <span className="block text-2xl font-bold text-white mb-1">{mobileCount}</span>
                            <span className="text-[10px] text-slate-500 uppercase">Mobiles</span>
                        </div>
                        <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700">
                            <span className="block text-2xl font-bold text-white mb-1">{tvCount}</span>
                            <span className="text-[10px] text-slate-500 uppercase">TVs</span>
                        </div>
                        <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700">
                            <span className="block text-2xl font-bold text-white mb-1">{cameraCount}</span>
                            <span className="text-[10px] text-slate-500 uppercase">Cameras</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
        {/* Footer info */}
        <div className="p-4 border-t border-slate-800 text-[10px] text-slate-600 text-center">
            Hybrid Edge-AI & Gemini Architecture
        </div>
      </aside>

      {/* RIGHT MAIN AREA: The "Store" (Light Mode) */}
      <main className="flex-1 flex flex-col relative bg-white">
        {/* Mobile Header */}
        <div className="h-16 border-b border-slate-100 flex items-center px-4 lg:hidden bg-white/80 backdrop-blur z-10 sticky top-0">
             <div className="flex items-center gap-2">
                 <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                    <BrainCircuit className="text-white" size={18} />
                 </div>
                 <h1 className="font-bold text-slate-900">NeuralShop</h1>
             </div>
        </div>

        <ChatInterface 
            messages={messages} 
            onSendMessage={handleSendMessage}
            isTyping={isTyping}
        />
        
        {/* Floating Processing Indicator */}
        {isTyping && processingStage && (
            <div className="absolute bottom-24 left-1/2 transform -translate-x-1/2 pointer-events-none z-30">
                <div className="bg-slate-900/90 backdrop-blur-md text-white text-xs pl-3 pr-5 py-2.5 rounded-full flex items-center gap-3 shadow-2xl border border-slate-700/50 animate-in fade-in slide-in-from-bottom-4">
                    <div className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
                    </div>
                    <span className="font-medium tracking-wide">{processingStage}</span>
                </div>
            </div>
        )}
      </main>
    </div>
  );
}

export default App;
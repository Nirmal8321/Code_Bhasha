import React, { useState, useRef, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatBubble from './components/ChatBubble';
import { generateBhashaResponse } from './services/ai'; 
import { Message } from './types';

// State interfaces for the multi-AI health monitor
interface AIStatus {
  state: string;
  timer: number;
}

interface PoolStatus {
  groq: AIStatus;
  deepseek: AIStatus;
  tavily: AIStatus;
}

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Namaste Chote! 🙏 Main tera **CodeBhasha** Master hoon. Aaj kya ukhadna hai?",
      timestamp: Date.now(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const [apiPool, setApiPool] = useState<PoolStatus>({
    groq: { state: 'Ready', timer: 0 },
    deepseek: { state: 'Ready', timer: 0 },
    tavily: { state: 'Ready', timer: 0 }
  });
  
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { 
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); 
  }, [messages, isLoading]);

  useEffect(() => {
    const interval = setInterval(() => {
      setApiPool(prev => {
        const next = { ...prev };
        if (next.groq.timer > 0) next.groq.timer--;
        if (next.deepseek.timer > 0) next.deepseek.timer--;
        if (next.tavily.timer > 0) next.tavily.timer--;
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSend = async (overridePrompt?: string) => {
    const textToSend = overridePrompt || input;
    if (!textToSend.trim() && !selectedImage) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: textToSend,
      timestamp: Date.now(),
      image: selectedImage || undefined,
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setSelectedImage(null);
    setIsLoading(true);

    try {
      const history = messages
        .filter((m, index) => !(index === 0 && m.role === 'assistant')) 
        .map(m => ({ 
          role: m.role as 'user' | 'assistant', 
          content: m.content 
        }));

      const result = await generateBhashaResponse(textToSend, history);
      setApiPool(result.status);
      
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: result.content,
        timestamp: Date.now(),
      }]);
    } catch (error) {
      console.error("Critical System Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setSelectedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      <Sidebar onSelectTopic={(topic) => handleSend(`Bhai, mujhe ${topic} ke baare mein samjha.`)} />
      
      <main className="flex-1 flex flex-col relative">
        <header className="h-32 px-8 flex items-center justify-between border-b border-slate-200 bg-white shadow-sm overflow-x-auto">
          <div className="flex flex-col gap-2 min-w-fit">
            <span className="text-xs font-black text-slate-800 tracking-tighter uppercase">CodeBhasha Control Center</span>
            <div className="flex gap-4">
              {/* FIXED: Casting Object.entries for Type Safety */}
              {(Object.entries(apiPool) as [keyof PoolStatus, AIStatus][]).map(([name, data]) => (
                <div 
                  key={name} 
                  className={`p-3 rounded-xl border w-44 transition-all flex flex-col justify-between ${
                    data.timer > 0 
                    ? 'border-orange-200 bg-orange-50/50 shadow-inner' 
                    : 'border-emerald-200 bg-emerald-50/50'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] font-black uppercase text-slate-400">{name} Engine</span>
                    <div className={`h-2 w-2 rounded-full ${
                      data.timer > 0 ? 'bg-orange-500 animate-pulse' : 'bg-emerald-500 shadow-sm'
                    }`} />
                  </div>
                  
                  <div className="text-[11px] font-bold text-slate-700 truncate">
                    {data.timer > 0 ? `Rate Limit: ${data.timer}s` : data.state}
                  </div>

                  {data.state.includes('Backup') && (
                    <div className="text-[9px] mt-1 font-black text-indigo-600 uppercase tracking-tighter">
                      ⚡ Failover Active
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="hidden md:flex flex-col items-end">
            <span className="text-[10px] font-black text-slate-400 uppercase">System Integrity</span>
            <span className="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-full mt-1">
              {isLoading ? 'Processing Pool...' : 'Verified & Secure'}
            </span>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 bg-[#F8FAFC]">
          {messages.map((msg) => <ChatBubble key={msg.id} message={msg} />)}
          <div ref={chatEndRef} />
        </div>

        <div className="p-4 md:p-10 pt-2 bg-white border-t border-slate-100">
          {selectedImage && (
            <div className="max-w-4xl mx-auto mb-3 px-4">
              <div className="relative inline-block group">
                <img src={selectedImage} alt="Preview" className="h-24 w-24 object-cover rounded-xl border-4 border-white shadow-lg" />
                <button 
                  onClick={() => setSelectedImage(null)} 
                  className="absolute -top-3 -right-3 bg-red-500 text-white rounded-full p-1.5 text-xs shadow-md transform group-hover:scale-110 transition-transform"
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          <div className="max-w-4xl mx-auto bg-white rounded-[2.5rem] shadow-2xl border-2 border-slate-200 p-3 relative flex items-center gap-2 focus-within:border-indigo-500 transition-colors">
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
            <button 
              onClick={() => fileInputRef.current?.click()} 
              className="p-4 text-slate-400 hover:text-indigo-600 transition-all text-xl"
            >
              📎
            </button>
            
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Logic ya code ka doubt pucho..."
              className="flex-1 px-4 py-3 text-[16px] text-slate-700 bg-transparent focus:outline-none font-medium placeholder:text-slate-300"
            />
            
            <button 
              onClick={() => handleSend()} 
              disabled={isLoading} 
              className={`px-8 py-4 rounded-3xl font-black uppercase tracking-tight shadow-xl transition-all ${
                isLoading 
                ? 'bg-slate-100 text-slate-400 cursor-wait' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-200 active:scale-95'
              }`}
            >
              {isLoading ? 'Computing...' : 'Doubt Clear Kar'}
            </button>
          </div>
          <p className="text-center text-[10px] text-slate-400 mt-4 font-bold uppercase tracking-widest">
            CodeBhasha Multi-Agent Architecture • SVNIT Verified
          </p>
        </div>
      </main>
    </div>
  );
};

export default App;
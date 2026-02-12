import React, { useState, useRef, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatBubble from './components/ChatBubble';
import { generateBhashaResponse } from './services/ai'; 
import { Message } from './types';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Namaste Chote! 🙏 Main tera **Master Orchestrator** hoon. Aaj kya ukhadna hai?",
      timestamp: Date.now(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Real-time API status state with wait timer
  const [apiStatus, setApiStatus] = useState({
    groq: 'Ready',
    deepseek: 'Ready',
    tavily: 'Ready',
    waitTime: 0
  });
  
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => { 
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); 
  }, [messages, isLoading]);

  /**
   * LIVE TIMER LOGIC: 
   * Updates the countdown in the header every second automatically.
   */
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (apiStatus.waitTime > 0) {
      timer = setInterval(() => {
        setApiStatus(prev => ({
          ...prev,
          waitTime: prev.waitTime - 1
        }));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [apiStatus.waitTime]);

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

      // Capturing both content and worker status from ai.ts
      const result = await generateBhashaResponse(textToSend, history);
      
      // Update UI colors and timer instantly
      setApiStatus(result.status);
      
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: result.content,
        timestamp: Date.now(),
      }]);
    } catch (error) {
      console.error("Bhai, chat error:", error);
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
        <header className="h-24 px-8 flex items-center justify-between border-b border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-1">
            <span className="text-sm font-black text-slate-800 tracking-tight uppercase">Orchestrator Mode</span>
            <div className="flex items-center gap-3">
               {/* Color-Coded Status Badges */}
               <div className={`text-[10px] font-bold px-2 py-0.5 rounded border ${apiStatus.groq === 'Active' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                 GROQ: {apiStatus.groq}
               </div>
               <div className={`text-[10px] font-bold px-2 py-0.5 rounded border ${apiStatus.deepseek === 'Active' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-orange-50 text-orange-700 border-orange-200'}`}>
                 DEEPSEEK: {apiStatus.deepseek}
               </div>
               <div className={`text-[10px] font-bold px-2 py-0.5 rounded border ${apiStatus.tavily === 'Active' ? 'bg-purple-50 text-purple-700 border-purple-200' : 'bg-gray-50 text-gray-700 border-gray-200'}`}>
                 TAVILY: {apiStatus.tavily}
               </div>

               {/* Live Countdown Timer */}
               {apiStatus.waitTime > 0 && (
                 <div className="text-[10px] font-black text-orange-600 bg-orange-100 px-2 py-0.5 rounded animate-pulse">
                   READY IN: {apiStatus.waitTime}s
                 </div>
               )}
            </div>
          </div>
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest bg-slate-100 px-3 py-1 rounded-full">
            {isLoading ? 'Judge is evaluating agents...' : 'Verified by Senior'}
          </span>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 bg-slate-50/50">
          {messages.map((msg) => <ChatBubble key={msg.id} message={msg} />)}
          <div ref={chatEndRef} />
        </div>

        <div className="p-4 md:p-10 pt-2 bg-white">
          {selectedImage && (
            <div className="max-w-4xl mx-auto mb-2 px-4">
              <div className="relative inline-block">
                <img src={selectedImage} alt="Preview" className="h-20 w-20 object-cover rounded-lg border-2 border-indigo-500 shadow-md" />
                <button onClick={() => setSelectedImage(null)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 text-xs hover:bg-red-600">✕</button>
              </div>
            </div>
          )}

          <div className="max-w-4xl mx-auto bg-white rounded-[2.5rem] shadow-2xl border-2 border-slate-200 p-3 relative flex items-center gap-3">
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
            <button onClick={() => fileInputRef.current?.click()} className="p-4 text-slate-400 hover:text-indigo-600 transition-all text-xl">📎</button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Bhai se doubt pucho..."
              className="flex-1 px-4 py-3 text-[16px] text-slate-700 bg-transparent focus:outline-none font-bold placeholder:text-slate-300"
            />
            <button 
              onClick={() => handleSend()} 
              disabled={isLoading} 
              className={`px-8 py-4 rounded-3xl font-black uppercase tracking-tight shadow-xl transition-all ${isLoading ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95'}`}
            >
              {isLoading ? 'Thinking...' : 'Ukhadte Hain'}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
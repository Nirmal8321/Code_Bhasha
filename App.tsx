import React, { useState, useRef, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatBubble from './components/ChatBubble';
import { generateBhashaResponse } from './services/ai'; 
import { Message } from './types';
import { SUGGESTED_QUESTIONS } from './constants';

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
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { 
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); 
  }, [messages, isLoading]);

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
      /**
       * FIX: Filter out the initial welcome message from the history.
       * Gemini strictly requires the conversation history to start with a 'user' role.
       */
      const history = messages
        .filter((m, index) => !(index === 0 && m.role === 'assistant')) 
        .map(m => ({ 
          role: (m.role === 'assistant' ? 'model' : 'user') as 'user' | 'model', 
          content: m.content 
        }));

      const response = await generateBhashaResponse(textToSend, history, userMessage.image);
      
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: Date.now(),
      }]);
    } catch (error) {
      if (error instanceof Error) {
        console.error("Bhai, chat error:", error.message);
      }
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
        <header className="h-20 px-8 flex items-center justify-between border-b border-slate-200 bg-white">
          <div className="flex flex-col">
            <span className="text-sm font-black text-slate-800 tracking-tight uppercase">Orchestrator Mode</span>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
              {isLoading ? 'Judge is evaluating agents...' : 'Verified by Senior'}
            </span>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
          {messages.map((msg) => <ChatBubble key={msg.id} message={msg} />)}
          <div ref={chatEndRef} />
        </div>

        <div className="p-4 md:p-10 pt-2 bg-white">
          {selectedImage && (
            <div className="max-w-4xl mx-auto mb-2 px-4">
              <div className="relative inline-block">
                <img src={selectedImage} alt="Preview" className="h-20 w-20 object-cover rounded-lg border-2 border-indigo-500" />
                <button onClick={() => setSelectedImage(null)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 text-xs">✕</button>
              </div>
            </div>
          )}

          <div className="max-w-4xl mx-auto bg-white rounded-[2.5rem] shadow-2xl border-2 border-slate-200 p-3 relative flex items-center gap-3">
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
            <button onClick={() => fileInputRef.current?.click()} className="p-4 text-slate-400 hover:text-indigo-600 transition-all">📎</button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Doubt pucho..."
              className="flex-1 px-4 py-3 text-[16px] text-slate-700 bg-transparent focus:outline-none font-bold"
            />
            <button onClick={() => handleSend()} disabled={isLoading} className="bg-indigo-600 text-white px-8 py-4 rounded-3xl font-black uppercase tracking-tight shadow-xl">
              {isLoading ? 'Thinking...' : 'Ukhadte Hain'}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;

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
      content: "Namaste Chote! 🙏 Main hoon aapka Bade Bhaiya from Code-Bhasha. \n\nBharat ke tech economy mein dhamaal machane ke liye taiyaar ho? Coding jargon ko maar goli, hum desi style mein concepts sikhenge. Kya sikhna chahte ho aaj? Python, Java ya Web Dev?",
      timestamp: Date.now(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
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
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      const response = await generateBhashaResponse(textToSend, history, userMessage.image);
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response || "Bhai, server mein thodi dikat aa rahi hai. Phir se try karein?",
        timestamp: Date.now(),
      };
      
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar onSelectTopic={(topic) => handleSend(`Mujhe ${topic} ke baare mein batao context ke saath.`)} />
      
      <main className="flex-1 flex flex-col relative">
        {/* Header */}
        <header className="h-16 glass-morphism sticky top-0 z-10 px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="md:hidden w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">CB</span>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-slate-800">Learning Session</span>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Bade Bhaiya is Thinking...</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="text-xs font-bold text-indigo-600 px-3 py-1.5 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors">
              Session Progress: 12%
            </button>
          </div>
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-4 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-fixed">
          <div className="max-w-4xl mx-auto w-full">
            {messages.map((msg) => (
              <ChatBubble key={msg.id} message={msg} />
            ))}
            {isLoading && (
              <div className="flex justify-start mb-8">
                <div className="bg-white p-6 rounded-3xl rounded-tl-none border border-slate-100 shadow-sm">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                  <p className="mt-2 text-xs font-medium text-slate-400 italic">Bhaiya is cooking up an analogy...</p>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
        </div>

        {/* Suggested Questions */}
        {!isLoading && messages.length < 3 && (
          <div className="max-w-4xl mx-auto w-full px-8 pb-4 flex flex-wrap gap-2">
            {SUGGESTED_QUESTIONS.map((q, idx) => (
              <button 
                key={idx}
                onClick={() => handleSend(q)}
                className="text-xs bg-white border border-slate-200 px-4 py-2 rounded-full hover:border-indigo-400 hover:text-indigo-600 transition-all shadow-sm"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Input Bar */}
        <div className="p-4 md:p-8 pt-2">
          <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl border border-slate-200 p-2 relative overflow-visible">
            {selectedImage && (
              <div className="absolute -top-24 left-4 p-2 bg-white rounded-xl shadow-lg border border-indigo-100 flex items-center gap-2 animate-in slide-in-from-bottom-4 duration-300">
                <img src={selectedImage} alt="Preview" className="w-16 h-16 object-cover rounded-lg border border-slate-100" />
                <button 
                  onClick={() => setSelectedImage(null)}
                  className="bg-red-50 text-red-600 p-1.5 rounded-full hover:bg-red-100 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            )}
            
            <div className="flex items-center gap-2">
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="p-3 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all group relative"
                title="Visual to Code: Upload sketch or logic flow"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  className="hidden" 
                  accept="image/*" 
                />
              </button>
              
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Pucho bhai! Loops, Classes, API kuch bhi..."
                className="flex-1 px-4 py-3 text-sm text-slate-700 bg-transparent focus:outline-none placeholder:text-slate-400"
              />
              
              <button
                onClick={() => handleSend()}
                disabled={isLoading || (!input.trim() && !selectedImage)}
                className={`p-3 rounded-xl transition-all shadow-md flex items-center gap-2 px-5 ${
                  isLoading || (!input.trim() && !selectedImage)
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-105 active:scale-95'
                }`}
              >
                <span className="text-sm font-bold hidden sm:inline">Seekho</span>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
            </div>
          </div>
          <p className="text-[10px] text-center mt-3 text-slate-400 font-medium tracking-tight">
            Code-Bhasha helps you master coding with desi swaad. Always double-check logic for your production apps!
          </p>
        </div>
      </main>
    </div>
  );
};

export default App;

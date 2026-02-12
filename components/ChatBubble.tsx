
import React from 'react';
import { Message } from '../types';

interface ChatBubbleProps {
  message: Message;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';

  const renderContent = (content: string) => {
    const parts = content.split(/(\*\*.*?\*\*|```[\s\S]*?```)/g);
    
    return parts.map((part, i) => {
      if (part.startsWith('```')) {
        const code = part.replace(/```[a-z]*\n?/g, '').replace(/```/g, '');
        return (
          <div key={i} className="my-5 rounded-2xl overflow-hidden bg-[#0d1117] border border-slate-700 shadow-2xl">
             <div className="px-4 py-2 bg-[#161b22] flex items-center justify-between border-b border-slate-800">
               <div className="flex items-center gap-2">
                 <div className="flex gap-1.5">
                   <div className="w-3 h-3 rounded-full bg-red-500/90 shadow-sm"></div>
                   <div className="w-3 h-3 rounded-full bg-yellow-500/90 shadow-sm"></div>
                   <div className="w-3 h-3 rounded-full bg-green-500/90 shadow-sm"></div>
                 </div>
                 <span className="ml-3 text-[10px] font-mono text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                   <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                   SVNIT Sandbox Verified
                 </span>
               </div>
               <button className="text-[10px] text-slate-500 hover:text-white transition-colors font-bold uppercase tracking-tighter">Copy Code</button>
             </div>
             <pre className="p-5 overflow-x-auto text-sm text-indigo-100 font-mono leading-relaxed selection:bg-indigo-500/30">
              <code>{code}</code>
            </pre>
          </div>
        );
      }
      
      if (part.startsWith('**')) {
        const title = part.replace(/\*\*/g, '');
        let icon = "💡";
        let bgColor = "bg-indigo-50";
        let textColor = "text-indigo-900";

        if (title.includes("The Desi Analogy")) { icon = "🍛"; bgColor = "bg-orange-50"; textColor = "text-orange-900"; }
        if (title.includes("Short Summary")) { icon = "📌"; bgColor = "bg-blue-50"; textColor = "text-blue-900"; }
        if (title.includes("Logic Breakdown")) { icon = "⚙️"; bgColor = "bg-emerald-50"; textColor = "text-emerald-900"; }
        if (title.includes("Next Step")) { icon = "🚀"; bgColor = "bg-rose-50"; textColor = "text-rose-900"; }

        return (
          <div key={i} className={`mt-6 mb-3 flex items-center gap-2 px-4 py-1.5 rounded-full w-fit ${bgColor} ${textColor} font-bold text-[13px] shadow-sm border border-black/5`}>
            <span className="text-base">{icon}</span>
            <span>{title}</span>
          </div>
        );
      }

      return <div key={i} className="whitespace-pre-wrap leading-relaxed text-slate-700 text-[15px] font-medium">{part}</div>;
    });
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-8 group animate-in fade-in slide-in-from-bottom-4 duration-500`}>
      <div className={`max-w-[85%] md:max-w-[80%] ${isUser ? 'order-2' : ''}`}>
        <div className={`flex items-center gap-2 mb-2 px-2 ${isUser ? 'justify-end' : ''}`}>
          <span className="text-xs font-black text-slate-400 uppercase tracking-widest">
            {isUser ? 'Junior Dev' : 'Master Orchestrator (Bhaiya)'}
          </span>
          <span className="text-[10px] text-slate-300 font-mono">
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        <div className={`relative p-7 rounded-[2rem] shadow-xl border-2 ${
          isUser 
            ? 'bg-indigo-600 border-indigo-400 text-white rounded-tr-none' 
            : 'bg-white border-slate-100 text-slate-800 rounded-tl-none'
        }`}>
          {message.image && (
            <div className="mb-5 rounded-2xl overflow-hidden shadow-2xl border-4 border-white">
              <img src={message.image} alt="Input source" className="w-full max-h-72 object-cover" />
            </div>
          )}
          <div className="space-y-1">
            {renderContent(message.content)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatBubble;

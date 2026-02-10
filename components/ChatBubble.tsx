
import React from 'react';
import { Message } from '../types';

interface ChatBubbleProps {
  message: Message;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';

  // Helper to highlight code blocks in markdown-like text
  const renderContent = (content: string) => {
    const parts = content.split(/(\`\`\`[\s\S]*?\`\`\`)/g);
    return parts.map((part, i) => {
      if (part.startsWith('```')) {
        const code = part.replace(/```[a-z]*\n?/g, '').replace(/```/g, '');
        return (
          <div key={i} className="my-4 rounded-xl overflow-hidden bg-slate-900 shadow-2xl">
             <div className="px-4 py-2 bg-slate-800 flex items-center justify-between">
               <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Code Editor</span>
               <button className="text-[10px] text-slate-400 hover:text-white">Copy</button>
             </div>
             <pre className="p-4 overflow-x-auto text-sm text-indigo-100 font-mono leading-relaxed">
              <code>{code}</code>
            </pre>
          </div>
        );
      }
      return <div key={i} className="whitespace-pre-wrap leading-relaxed">{part}</div>;
    });
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-8 group`}>
      <div className={`max-w-[85%] md:max-w-[75%] ${isUser ? 'order-2' : ''}`}>
        <div className="flex items-center gap-2 mb-1.5 px-1">
          <span className="text-xs font-bold text-slate-500">
            {isUser ? 'You' : 'Bade Bhaiya'}
          </span>
          <span className="text-[10px] text-slate-300">
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        <div className={`relative p-5 rounded-3xl shadow-sm ${
          isUser 
            ? 'bg-indigo-600 text-white rounded-tr-none' 
            : 'bg-white border border-slate-100 text-slate-800 rounded-tl-none'
        }`}>
          {message.image && (
            <div className="mb-4 rounded-xl overflow-hidden shadow-inner">
              <img src={message.image} alt="Uploaded concept" className="w-full max-h-64 object-cover" />
            </div>
          )}
          <div className="text-[15px]">
            {renderContent(message.content)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatBubble;

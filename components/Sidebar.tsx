
import React from 'react';
import { TOPICS } from '../constants';

interface SidebarProps {
  onSelectTopic: (topic: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onSelectTopic }) => {
  return (
    <div className="w-80 h-full bg-white border-r border-slate-200 flex flex-col hidden md:flex">
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white text-xl font-bold">
            CB
          </div>
          <div>
            <h1 className="font-bold text-slate-800 text-lg leading-tight">Code-Bhasha</h1>
            <p className="text-xs text-slate-500 font-medium tracking-wide uppercase">Powered by Bharat AI</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-6">
        <div className="px-6 mb-8">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">Learning Paths</h2>
          <div className="space-y-2">
            {TOPICS.map((topic) => (
              <button
                key={topic.id}
                onClick={() => onSelectTopic(topic.title)}
                className="w-full flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 transition-all text-left group"
              >
                <span className="text-2xl group-hover:scale-110 transition-transform">{topic.icon}</span>
                <div>
                  <div className="text-sm font-semibold text-slate-700">{topic.title}</div>
                  <div className="text-xs text-slate-500">{topic.desc}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="px-6">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">Features</h2>
          <div className="space-y-2">
            <div className="p-4 bg-orange-50 border border-orange-100 rounded-xl">
              <h3 className="text-sm font-bold text-orange-800 mb-1">Visual-to-Code</h3>
              <p className="text-xs text-orange-700 leading-relaxed">
                Upload a UI drawing, and Bade Bhaiya will write the code for you!
              </p>
            </div>
            <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl">
              <h3 className="text-sm font-bold text-indigo-800 mb-1">Error Debugger</h3>
              <p className="text-xs text-indigo-700 leading-relaxed">
                Paste your error logs to get a vernacular explanation.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 border-t border-slate-100">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900 text-white">
          <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs">AI</div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold truncate">Bade Bhaiya Mode</p>
            <p className="text-[10px] text-slate-400">Online & Ready to Teach</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

import React from 'react';
import { motion } from 'framer-motion';

interface AIChatCTAProps {
  className?: string;
}

const AIChatCTA: React.FC<AIChatCTAProps> = ({ className = "" }) => {
  const handleStartChat = () => {
    // Dispatch a custom event to open the floating AI chat
    window.dispatchEvent(new CustomEvent('open-ai-chat'));
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={`bg-[#0F172A] rounded-[40px] p-10 text-white relative overflow-hidden group shadow-2xl ${className}`}
    >
      {/* Decorative stars/sparkles in background */}
      <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-125 transition-transform duration-1000">
        <span className="material-symbols-outlined text-[140px] select-none">auto_awesome</span>
      </div>
      <div className="absolute -bottom-10 -left-10 p-8 opacity-5">
        <span className="material-symbols-outlined text-[180px] select-none">sparkles</span>
      </div>

      <div className="relative z-10 max-w-sm">
        <h2 className="text-4xl font-black mb-6 tracking-tight leading-tight">
          Instant AI Help
        </h2>
        <p className="text-slate-400 text-lg mb-10 leading-relaxed font-medium">
          Our AI assistant has read over 5,000 pages of policy manuals to help you with your specific situation.
        </p>
        
        <button 
          onClick={handleStartChat}
          className="bg-[#2563EB] hover:bg-blue-700 text-white px-8 py-5 rounded-3xl font-black text-lg transition-all shadow-xl shadow-blue-600/20 active:scale-95 flex items-center gap-3 w-fit"
        >
          <span className="material-symbols-outlined text-2xl">auto_awesome</span>
          Start AI Chat
        </button>
      </div>
    </motion.div>
  );
};

export default AIChatCTA;

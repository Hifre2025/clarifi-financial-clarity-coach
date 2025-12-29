
import React from 'react';
import { Message, Role } from '../types';

interface ChatBubbleProps {
  message: Message;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  const isClarifi = message.role === Role.CLARIFI;

  // Function to parse the 3 sections and highlight them
  const renderContent = (content: string) => {
    if (!isClarifi) return <p className="whitespace-pre-wrap">{content}</p>;

    // Split by the specific headers ClariFi uses
    const sections = content.split(/(CLARITY|PLAN|ACTION TODAY)/i);
    
    if (sections.length < 2) return <p className="whitespace-pre-wrap">{content}</p>;

    return (
      <div className="space-y-5">
        {sections.map((part, index) => {
          const upperPart = part.toUpperCase().trim();
          
          if (upperPart === 'CLARITY') {
            return (
              <h3 key={index} className="text-emerald-900 font-bold tracking-wider text-sm uppercase border-b border-emerald-50 pb-1 mb-1">
                Clarity
              </h3>
            );
          } else if (upperPart === 'PLAN') {
            return (
              <h3 key={index} className="text-emerald-900 font-bold tracking-wider text-sm uppercase border-b border-emerald-50 pb-1 mb-1 pt-2">
                Plan
              </h3>
            );
          } else if (upperPart === 'ACTION TODAY') {
            return (
              <h3 key={index} className="text-emerald-900 font-bold tracking-wider text-sm uppercase border-b border-emerald-50 pb-1 mb-1 pt-2">
                Action Today
              </h3>
            );
          }
          
          if (!part.trim()) return null;

          // Clean up any stray numbering if the model adds it by habit
          const cleanedPart = part.trim().replace(/^[123]\)\s*/, '');

          return (
            <div key={index} className="text-slate-700 leading-relaxed text-sm md:text-base whitespace-pre-wrap pl-1">
              {cleanedPart}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className={`flex ${isClarifi ? 'justify-start' : 'justify-end'} mb-6 animate-in fade-in slide-in-from-bottom-2 duration-300`}>
      <div className={`max-w-[90%] md:max-w-[80%] rounded-2xl p-5 md:p-7 shadow-sm border ${
        isClarifi 
          ? 'bg-white border-slate-100 text-slate-800 rounded-tl-none' 
          : 'bg-emerald-600 border-emerald-500 text-white rounded-tr-none'
      }`}>
        <div className="flex items-center mb-4">
          <span className={`text-[10px] font-bold uppercase tracking-widest ${isClarifi ? 'text-emerald-600' : 'text-emerald-100'}`}>
            {isClarifi ? 'ClariFi Coach' : 'You'}
          </span>
          <span className={`ml-3 text-[10px] opacity-40 ${isClarifi ? 'text-slate-500' : 'text-white'}`}>
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
        {renderContent(message.content)}
        {message.isStreaming && (
          <span className="inline-block w-2 h-4 ml-1 bg-emerald-400 animate-pulse align-middle" />
        )}
      </div>
    </div>
  );
};

export default ChatBubble;

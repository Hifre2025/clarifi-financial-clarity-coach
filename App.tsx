
import React, { useState, useRef, useEffect } from 'react';
import Header from './components/Header';
import ChatBubble from './components/ChatBubble';
import { Message, Role } from './types';
import { geminiService } from './services/geminiService';
import { SUGGESTED_PROMPTS } from './constants';

const FREE_MESSAGE_LIMIT = 3;

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: Role.CLARIFI,
      content: `Hello there. I'm ClariFi. 
      
Financial stress can be heavy, but you don't have to carry it alone. I'm here to help you find clarity and a path forward, one small step at a time.

How are you feeling about your situation today?`,
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const userMessages = messages.filter(m => m.role === Role.USER);
  const isLimitReached = userMessages.length >= FREE_MESSAGE_LIMIT;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle showing the limit message after the final response finishes
  useEffect(() => {
    if (isLimitReached && !isLoading && messages[messages.length - 1]?.role === Role.CLARIFI && !messages[messages.length - 1]?.isStreaming) {
      const hasLimitMessage = messages.some(m => m.id === 'limit-reached');
      if (!hasLimitMessage) {
        const limitMsg: Message = {
          id: 'limit-reached',
          role: Role.CLARIFI,
          content: "You’ve reached the free limit. Upgrade to Premium for unlimited clarity and guidance.",
          timestamp: new Date()
        };
        setMessages(prev => [...prev, limitMsg]);
      }
    }
  }, [isLimitReached, isLoading, messages]);

  const handleSend = async (text: string = input) => {
    if (!text.trim() || isLoading || isLimitReached) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: Role.USER,
      content: text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const clarifiMsgId = (Date.now() + 1).toString();
    const clarifiMsg: Message = {
      id: clarifiMsgId,
      role: Role.CLARIFI,
      content: '',
      timestamp: new Date(),
      isStreaming: true
    };

    setMessages(prev => [...prev, clarifiMsg]);

    try {
      const history = messages.map(m => ({
        role: m.role === Role.USER ? 'user' as const : 'model' as const,
        parts: [{ text: m.content }]
      }));
      
      let fullContent = '';
      const stream = geminiService.streamMessage(text, history);

      for await (const chunk of stream) {
        fullContent += chunk;
        setMessages(prev => 
          prev.map(m => m.id === clarifiMsgId ? { ...m, content: fullContent } : m)
        );
      }
      
      setMessages(prev => 
        prev.map(m => m.id === clarifiMsgId ? { ...m, isStreaming: false } : m)
      );

    } catch (error) {
      console.error("ClariFi Error:", error);
      setMessages(prev => [
        ...prev,
        {
          id: 'error-' + Date.now(),
          role: Role.CLARIFI,
          content: "I'm so sorry, I had a little trouble connecting. Could you please try saying that again? I'm right here.",
          timestamp: new Date()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#f8fafc]">
      <Header />
      
      <main className="flex-1 overflow-y-auto px-4 md:px-0">
        <div className="max-w-3xl mx-auto py-8">
          {messages.map((msg) => (
            <ChatBubble key={msg.id} message={msg} />
          ))}
          <div ref={messagesEndRef} />
        </div>
      </main>

      <footer className="bg-white border-t border-slate-100 p-4 sticky bottom-0">
        <div className="max-w-3xl mx-auto">
          {messages.length < 3 && !isLoading && !isLimitReached && (
            <div className="mb-4 flex flex-wrap gap-2 animate-in fade-in slide-in-from-bottom-4 duration-700">
              {SUGGESTED_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(prompt)}
                  className="text-xs md:text-sm bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-100 px-4 py-2 rounded-full transition-colors duration-200 text-left"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <div className="relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={isLimitReached ? "Daily limit reached" : "Tell ClariFi what's on your mind..."}
              className={`w-full bg-slate-50 border rounded-2xl py-4 pl-6 pr-14 focus:outline-none focus:ring-2 transition-all text-slate-700 placeholder:text-slate-400 ${
                isLimitReached 
                ? 'border-slate-100 cursor-not-allowed opacity-60' 
                : 'border-slate-200 focus:ring-emerald-500/20 focus:border-emerald-500'
              }`}
              disabled={isLoading || isLimitReached}
            />
            <button
              onClick={() => handleSend()}
              disabled={isLoading || !input.trim() || isLimitReached}
              className={`absolute right-2 p-3 rounded-xl transition-all duration-300 ${
                isLoading || !input.trim() || isLimitReached
                  ? 'text-slate-300 bg-slate-100' 
                  : 'text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-200'
              }`}
            >
              <svg 
                viewBox="0 0 24 24" 
                className={`w-5 h-5 fill-current ${isLoading ? 'animate-spin' : ''}`}
              >
                {isLoading ? (
                  <path d="M12 4V2m0 20v-2m8-8h2M2 12h2m13.657-5.657l1.414-1.414m-14.142 14.142l1.414-1.414m0-14.142L5.657 5.657m12.728 12.728l1.414 1.414" />
                ) : (
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                )}
              </svg>
            </button>
          </div>
          <div className="mt-3 flex items-center justify-between px-2">
            <p className="text-[10px] text-slate-400 italic">
              ClariFi is an AI guide and not a substitute for professional advice.
            </p>
            {!isLimitReached && (
              <span className="text-[10px] text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded-full">
                {FREE_MESSAGE_LIMIT - userMessages.length} messages left
              </span>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;

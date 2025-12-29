
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-slate-100 py-4 px-6 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-200">
          <svg viewBox="0 0 24 24" className="w-5 h-5 text-white fill-current">
            <path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z" />
          </svg>
        </div>
        <div>
          <h1 className="serif text-xl font-semibold text-slate-800 leading-tight">ClariFi</h1>
          <p className="text-[10px] text-emerald-600 font-medium tracking-wide uppercase">Financial Clarity Coach</p>
        </div>
      </div>
      
      <div className="hidden sm:flex items-center text-slate-400 text-sm gap-4">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
          Calm & Empathic
        </span>
      </div>
    </header>
  );
};

export default Header;

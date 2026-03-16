import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  hint?: string;
}

export const Input: React.FC<InputProps> = ({ label, error, icon, hint, className = '', ...props }) => {
  return (
    <div className="w-full group">
      {label && (
        <label className="block text-xs font-semibold text-slate-600 mb-2 tracking-wide uppercase">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-cyan-500">
            {icon}
          </span>
        )}
        <input
          className={`
            w-full px-4 py-3 text-sm font-medium text-slate-800
            bg-gradient-to-br from-white to-slate-50
            border-2 border-slate-200 rounded-xl
            transition-all duration-300 ease-out
            placeholder:text-slate-400 placeholder:font-normal
            hover:border-slate-300 hover:shadow-[0_2px_8px_rgba(0,0,0,0.04)]
            focus:outline-none focus:border-cyan-500 focus:bg-white
            focus:shadow-[0_0_0_4px_rgba(8,145,178,0.1),0_4px_12px_rgba(0,0,0,0.05)]
            disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed
            ${icon ? 'pl-11' : ''} 
            ${error ? 'border-rose-400 focus:border-rose-500 focus:shadow-[0_0_0_4px_rgba(244,63,94,0.1)]' : ''} 
            ${className}
          `}
          {...props}
        />
      </div>
      {hint && !error && (
        <p className="mt-2 text-xs text-slate-500">{hint}</p>
      )}
      {error && (
        <p className="mt-2 text-xs text-rose-600 flex items-center gap-1">
          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
};

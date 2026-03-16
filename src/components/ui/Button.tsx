import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'error';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary', size = 'md', children, className = '', loading = false, disabled, ...props
}) => {
  const baseStyles = `
    inline-flex items-center justify-center gap-2 font-semibold rounded-xl 
    transition-all duration-300 ease-out
    disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
    relative overflow-hidden
    focus:outline-none focus:ring-2 focus:ring-offset-2
  `;
  
  const variants = {
    primary: `
      bg-gradient-to-r from-cyan-600 via-cyan-500 to-cyan-400 text-white 
      shadow-[0_4px_14px_rgba(8,145,178,0.35)]
      hover:shadow-[0_8px_24px_rgba(8,145,178,0.45)] hover:-translate-y-0.5
      active:translate-y-0 active:shadow-[0_4px_14px_rgba(8,145,178,0.35)]
      focus:ring-cyan-500
    `,
    secondary: `
      bg-gradient-to-r from-slate-100 to-slate-50 text-slate-700 
      border border-slate-200
      shadow-[0_2px_8px_rgba(0,0,0,0.04)]
      hover:bg-gradient-to-r hover:from-slate-50 hover:to-white 
      hover:border-slate-300 hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] hover:-translate-y-0.5
      focus:ring-slate-400
    `,
    ghost: `
      bg-transparent text-slate-600 
      hover:bg-slate-100/80 hover:text-slate-800
      focus:ring-slate-400
    `,
    danger: `
      bg-gradient-to-r from-rose-600 via-rose-500 to-rose-400 text-white 
      shadow-[0_4px_14px_rgba(244,63,94,0.35)]
      hover:shadow-[0_8px_24px_rgba(244,63,94,0.45)] hover:-translate-y-0.5
      focus:ring-rose-500
    `,
    error: `
      bg-gradient-to-r from-rose-600 via-rose-500 to-rose-400 text-white 
      shadow-[0_4px_14px_rgba(244,63,94,0.35)]
      hover:shadow-[0_8px_24px_rgba(244,63,94,0.45)] hover:-translate-y-0.5
      focus:ring-rose-500
    `,
    success: `
      bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-400 text-white 
      shadow-[0_4px_14px_rgba(16,185,129,0.35)]
      hover:shadow-[0_8px_24px_rgba(16,185,129,0.45)] hover:-translate-y-0.5
      focus:ring-emerald-500
    `,
  };
  
  const sizes = {
    sm: 'px-3.5 py-2 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`} 
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      )}
      {children}
      <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full hover:translate-x-full transition-transform duration-700" />
    </button>
  );
};

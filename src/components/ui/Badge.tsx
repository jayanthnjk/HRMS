import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'primary' | 'violet' | 'cyan' | 'amber' | 'default';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
  pulse?: boolean;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ 
  children, 
  variant = 'neutral', 
  size = 'sm',
  dot = false,
  pulse = false,
  className = ''
}) => {
  const variants = {
    success: 'bg-gradient-to-r from-emerald-50 to-green-50 text-emerald-700 border border-emerald-200/60 shadow-[0_2px_8px_rgba(16,185,129,0.12)]',
    warning: 'bg-gradient-to-r from-amber-50 to-yellow-50 text-amber-700 border border-amber-200/60 shadow-[0_2px_8px_rgba(245,158,11,0.12)]',
    error: 'bg-gradient-to-r from-rose-50 to-red-50 text-rose-700 border border-rose-200/60 shadow-[0_2px_8px_rgba(244,63,94,0.12)]',
    info: 'bg-gradient-to-r from-cyan-50 to-sky-50 text-cyan-700 border border-cyan-200/60 shadow-[0_2px_8px_rgba(8,145,178,0.12)]',
    neutral: 'bg-gradient-to-r from-slate-50 to-gray-50 text-slate-700 border border-slate-200/60 shadow-[0_2px_8px_rgba(100,116,139,0.08)]',
    primary: 'bg-gradient-to-r from-cyan-50 to-teal-50 text-cyan-700 border border-cyan-200/60 shadow-[0_2px_8px_rgba(8,145,178,0.12)]',
    violet: 'bg-gradient-to-r from-violet-50 to-purple-50 text-violet-700 border border-violet-200/60 shadow-[0_2px_8px_rgba(139,92,246,0.12)]',
    cyan: 'bg-gradient-to-r from-cyan-50 to-sky-50 text-cyan-700 border border-cyan-200/60 shadow-[0_2px_8px_rgba(8,145,178,0.12)]',
    amber: 'bg-gradient-to-r from-amber-50 to-orange-50 text-amber-700 border border-amber-200/60 shadow-[0_2px_8px_rgba(245,158,11,0.12)]',
    default: 'bg-gradient-to-r from-slate-50 to-gray-50 text-slate-700 border border-slate-200/60 shadow-[0_2px_8px_rgba(100,116,139,0.08)]',
  };

  const dotColors = {
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    error: 'bg-rose-500',
    info: 'bg-cyan-500',
    neutral: 'bg-slate-500',
    primary: 'bg-cyan-500',
    violet: 'bg-violet-500',
    cyan: 'bg-cyan-500',
    amber: 'bg-amber-500',
    default: 'bg-slate-500',
  };

  const sizes = {
    sm: 'px-2.5 py-1 text-[10px]',
    md: 'px-3 py-1.5 text-xs',
    lg: 'px-4 py-2 text-sm',
  };

  return (
    <span className={`
      inline-flex items-center gap-1.5 font-semibold rounded-full 
      transition-all duration-200 hover:scale-105
      ${variants[variant]} ${sizes[size]} ${className}
    `}>
      {dot && (
        <span className={`
          w-1.5 h-1.5 rounded-full ${dotColors[variant]}
          ${pulse ? 'animate-pulse' : ''}
        `} />
      )}
      {children}
    </span>
  );
};

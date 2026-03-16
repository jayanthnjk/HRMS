import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  action?: React.ReactNode;
  variant?: 'default' | 'glass' | 'gradient';
  hover?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  onClick?: () => void;
  ref?: React.RefObject<HTMLDivElement>;
}

export const Card: React.FC<CardProps> = ({ 
  children, 
  className = '', 
  title, 
  action,
  variant = 'default',
  hover = true,
  padding = 'md',
  onClick,
  ref
}) => {
  const baseStyles = 'rounded-2xl overflow-hidden transition-all duration-300';
  
  const variantStyles = {
    default: 'bg-white/90 backdrop-blur-sm border border-white/80 shadow-[0_4px_20px_rgba(0,0,0,0.04)]',
    glass: 'bg-white/60 backdrop-blur-xl border border-white/50 shadow-[0_8px_32px_rgba(0,0,0,0.08)]',
    gradient: 'bg-gradient-to-br from-white to-slate-50 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.04)]'
  };

  const hoverStyles = hover ? 'hover:shadow-[0_12px_40px_rgba(0,0,0,0.08)] hover:-translate-y-1' : '';

  const paddingStyles = {
    none: '',
    sm: 'p-3',
    md: 'p-5',
    lg: 'p-6'
  };

  return (
    <div 
      ref={ref}
      className={`${baseStyles} ${variantStyles[variant]} ${hoverStyles} ${className} ${onClick ? 'cursor-pointer' : ''}`}
      onClick={onClick}
    >
      {(title || action) && (
        <div className="px-5 py-4 border-b border-slate-100/80 flex items-center justify-between bg-gradient-to-r from-slate-50/50 to-white/50">
          {title && <h3 className="text-sm font-bold text-slate-800 tracking-tight">{title}</h3>}
          {action}
        </div>
      )}
      <div className={paddingStyles[padding]}>{children}</div>
    </div>
  );
};

import React from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: { value: number; isPositive: boolean };
  color?: 'cyan' | 'violet' | 'emerald' | 'amber' | 'rose' | 'indigo' | 'teal' | 'blue';
  variant?: 'default' | 'gradient' | 'outline';
}

export const StatCard: React.FC<StatCardProps> = ({ 
  title, 
  value, 
  icon, 
  trend, 
  color = 'cyan',
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  variant: _variant = 'default'
}) => {
  const iconBgColors = {
    cyan: 'bg-cyan-50 text-cyan-600 border-cyan-100',
    violet: 'bg-violet-50 text-violet-600 border-violet-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100',
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    teal: 'bg-teal-50 text-teal-600 border-teal-100',
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
  };

  const borderColors = {
    cyan: 'border-cyan-100 hover:border-cyan-200',
    violet: 'border-violet-100 hover:border-violet-200',
    emerald: 'border-emerald-100 hover:border-emerald-200',
    amber: 'border-amber-100 hover:border-amber-200',
    rose: 'border-rose-100 hover:border-rose-200',
    indigo: 'border-indigo-100 hover:border-indigo-200',
    teal: 'border-teal-100 hover:border-teal-200',
    blue: 'border-blue-100 hover:border-blue-200',
  };

  const accentColors = {
    cyan: 'bg-cyan-500',
    violet: 'bg-violet-500',
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500',
    rose: 'bg-rose-500',
    indigo: 'bg-indigo-500',
    teal: 'bg-teal-500',
    blue: 'bg-blue-500',
  };

  // Soft card design (default and gradient now use same soft style)
  return (
    <div className={`
      relative overflow-hidden rounded-xl p-5
      bg-white
      border ${borderColors[color]}
      shadow-sm hover:shadow-md
      transition-all duration-300
      group
    `}>
      {/* Left accent bar */}
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${accentColors[color]}`} />
      
      <div className="flex items-start justify-between pl-3">
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{title}</p>
          <p className="mt-2 text-2xl font-bold text-slate-800">{value}</p>
          {trend && (
            <div className={`
              mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium
              ${trend.isPositive 
                ? 'bg-emerald-50 text-emerald-600' 
                : 'bg-rose-50 text-rose-600'
              }
            `}>
              <span className={`${trend.isPositive ? '' : 'rotate-180 inline-block'}`}>↑</span>
              {Math.abs(trend.value)}%
            </div>
          )}
        </div>
        <div className={`
          p-3 rounded-xl border ${iconBgColors[color]}
          group-hover:scale-105 transition-transform duration-300
        `}>
          {icon}
        </div>
      </div>
    </div>
  );
};

import React from 'react';

interface Tab {
  id: string;
  label: string;
  count?: number;
  icon?: React.ReactNode;
}

interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (tabId: string) => void;
  variant?: 'default' | 'pills' | 'underline';
}

export const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onChange, variant = 'default' }) => {
  if (variant === 'underline') {
    return (
      <div className="flex gap-1 border-b border-slate-200">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`
              relative px-5 py-3 text-sm font-semibold transition-all duration-300
              ${activeTab === tab.id
                ? 'text-cyan-600'
                : 'text-slate-500 hover:text-slate-700'
              }
            `}
          >
            <span className="flex items-center gap-2">
              {tab.icon}
              {tab.label}
              {tab.count !== undefined && (
                <span className={`
                  px-2 py-0.5 text-[10px] font-bold rounded-full transition-all
                  ${activeTab === tab.id 
                    ? 'bg-gradient-to-r from-cyan-500 to-cyan-400 text-white shadow-lg shadow-cyan-500/30' 
                    : 'bg-slate-100 text-slate-600'
                  }
                `}>
                  {tab.count}
                </span>
              )}
            </span>
            {activeTab === tab.id && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full" />
            )}
          </button>
        ))}
      </div>
    );
  }

  if (variant === 'pills') {
    return (
      <div className="flex gap-2">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`
              px-5 py-2.5 text-sm font-semibold rounded-full transition-all duration-300
              ${activeTab === tab.id
                ? 'bg-gradient-to-r from-cyan-600 to-cyan-500 text-white shadow-lg shadow-cyan-500/30 scale-105'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:scale-102'
              }
            `}
          >
            <span className="flex items-center gap-2">
              {tab.icon}
              {tab.label}
              {tab.count !== undefined && (
                <span className={`
                  px-2 py-0.5 text-[10px] font-bold rounded-full
                  ${activeTab === tab.id 
                    ? 'bg-white/20 text-white' 
                    : 'bg-slate-200 text-slate-700'
                  }
                `}>
                  {tab.count}
                </span>
              )}
            </span>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="flex gap-1 p-1.5 bg-gradient-to-r from-slate-100 to-slate-50 rounded-2xl shadow-inner">
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`
            relative px-5 py-2.5 text-sm font-semibold rounded-xl transition-all duration-300
            ${activeTab === tab.id
              ? 'bg-white text-cyan-600 shadow-lg shadow-slate-200/50'
              : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
            }
          `}
        >
          <span className="flex items-center gap-2">
            {tab.icon}
            {tab.label}
            {tab.count !== undefined && (
              <span className={`
                min-w-[22px] h-[22px] flex items-center justify-center
                px-1.5 text-[10px] font-bold rounded-full transition-all
                ${activeTab === tab.id 
                  ? 'bg-gradient-to-r from-cyan-500 to-cyan-400 text-white shadow-md shadow-cyan-500/30' 
                  : 'bg-slate-200/80 text-slate-600'
                }
              `}>
                {tab.count}
              </span>
            )}
          </span>
        </button>
      ))}
    </div>
  );
};

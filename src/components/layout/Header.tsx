import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, Search, ChevronDown, User, Settings, LogOut, Menu, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { ROLE_DISPLAY_NAMES } from '../../types/auth';

const pageTitles: Record<string, string> = {
  '/': 'Dashboard', '/profile': 'My Profile', '/patients': 'Patients', '/appointments': 'Appointments',
  '/opd': 'OPD Management', '/ipd': 'IPD Management', '/emergency': 'Emergency',
  '/surgery': 'Surgery / OT', '/lab': 'Laboratory', '/radiology': 'Radiology',
  '/pharmacy': 'Pharmacy', '/blood-bank': 'Blood Bank', '/billing': 'Billing',
  '/inventory': 'Inventory', '/hr': 'HR Management', '/payroll': 'Payroll',
  '/reports': 'Reports', '/settings': 'Settings', '/payments': 'Payments',
  '/communications': 'Communications', '/telemedicine': 'Telemedicine',
  '/health-packages': 'Health Packages', '/feedback': 'Feedback', '/loyalty': 'Loyalty Program',
};

interface HeaderProps { onMenuClick?: () => void; }

export const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { notifications, markNotificationRead } = useData();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  
  const notificationsRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const pageTitle = pageTitles[location.pathname] || 'Dashboard';
  const unreadNotifications = notifications.filter(n => !n.read);

  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const handleLogout = () => { setShowUserMenu(false); logout(); navigate('/login'); };

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      critical: 'bg-gradient-to-r from-rose-500 to-red-500', 
      high: 'bg-gradient-to-r from-amber-500 to-orange-500', 
      medium: 'bg-gradient-to-r from-cyan-500 to-blue-500', 
      low: 'bg-slate-400'
    };
    return colors[priority] || colors.low;
  };

  return (
    <header className="header">
      <div className="header-content">
        <div className="header-left">
          <button className="header-btn lg:hidden" onClick={onMenuClick}>
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="header-title">{pageTitle}</h1>
              {location.pathname === '/' && <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />}
            </div>
            <p className="header-subtitle hidden sm:block">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
        </div>
        
        <div className="header-right">
          {/* Search */}
          <div className="header-search hidden md:flex">
            <Search className="w-4 h-4 text-slate-400" />
            <input type="text" placeholder="Search patients, doctors..." />
          </div>
          
          {/* Notifications */}
          <div className="relative" ref={notificationsRef}>
            <button 
              onClick={() => { setShowNotifications(!showNotifications); setShowUserMenu(false); }} 
              className="header-btn group"
            >
              <Bell className="w-5 h-5 group-hover:animate-[wiggle_0.3s_ease-in-out]" />
              {unreadNotifications.length > 0 && (
                <span className="badge-count">{unreadNotifications.length}</span>
              )}
            </button>
            
            {showNotifications && (
              <div className="dropdown animate-[fadeInScale_0.2s_ease-out]" style={{ width: '360px' }}>
                  <div className="dropdown-header flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-800">Notifications</span>
                    <span className="text-xs text-cyan-600 font-semibold cursor-pointer hover:text-cyan-700">Mark all read</span>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.slice(0, 5).map((n, idx) => (
                      <div 
                        key={n.id} 
                        onClick={() => markNotificationRead(n.id)}
                        className={`
                          px-4 py-3 hover:bg-gradient-to-r hover:from-cyan-50/50 hover:to-sky-50/50 
                          cursor-pointer border-b border-slate-100 last:border-0 
                          transition-all duration-200
                          ${!n.read ? 'bg-gradient-to-r from-cyan-50/30 to-white' : ''}
                        `}
                        style={{ animationDelay: `${idx * 0.05}s` }}
                      >
                        <div className="flex items-start gap-3">
                          <span className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${getPriorityColor(n.priority)} shadow-lg`} />
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-slate-800">{n.title}</p>
                            <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{n.message}</p>
                            <p className="text-[10px] text-slate-400 mt-1 font-medium">
                              {new Date(n.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="p-3 border-t border-slate-100 bg-gradient-to-r from-slate-50/50 to-white/50">
                    <button className="w-full text-center text-xs font-semibold text-cyan-600 hover:text-cyan-700 transition-colors">
                      View All Notifications →
                    </button>
                  </div>
                </div>
            )}
          </div>
          
          {/* User Menu */}
          <div className="relative" ref={userMenuRef}>
            <button 
              onClick={() => { setShowUserMenu(!showUserMenu); setShowNotifications(false); }} 
              className="header-user"
            >
              <div className="header-avatar">{user ? getInitials(user.name) : 'U'}</div>
              <div className="header-user-info hidden md:block">
                <p className="header-user-name">{user?.name}</p>
                <p className="header-user-role">{user ? ROLE_DISPLAY_NAMES[user.role] : ''}</p>
              </div>
              <ChevronDown className={`w-4 h-4 text-slate-400 hidden md:block transition-transform duration-200 ${showUserMenu ? 'rotate-180' : ''}`} />
            </button>
            
            {showUserMenu && (
              <div className="dropdown animate-[fadeInScale_0.2s_ease-out]">
                  <div className="dropdown-header">
                    <p className="text-sm font-bold text-slate-800">{user?.name}</p>
                    <p className="text-xs text-slate-500">{user?.email}</p>
                  </div>
                  <div className="dropdown-body">
                    <button 
                      onClick={() => { setShowUserMenu(false); navigate('/profile'); }} 
                      className="dropdown-item group"
                    >
                      <User className="w-4 h-4 group-hover:scale-110 transition-transform" />
                      My Profile
                    </button>
                    <button 
                      onClick={() => { setShowUserMenu(false); navigate('/settings'); }} 
                      className="dropdown-item group"
                    >
                      <Settings className="w-4 h-4 group-hover:rotate-90 transition-transform" />
                      Settings
                    </button>
                  </div>
                  <div className="dropdown-divider" />
                  <div className="dropdown-body">
                    <button onClick={handleLogout} className="dropdown-item danger group">
                      <LogOut className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      Sign Out
                    </button>
                  </div>
                </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

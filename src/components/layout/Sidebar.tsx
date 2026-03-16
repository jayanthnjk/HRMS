import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Users, Calendar, Stethoscope, BedDouble, AlertTriangle,
  Scissors, FlaskConical, Radio, Pill, Droplets, Receipt, Package,
  UserCog, Wallet, BarChart3, Settings, PanelLeftClose, PanelLeft, Building2,
  CreditCard, MessageSquare, Video, Star, Gift, Heart, Sparkles
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';

interface NavItem {
  path: string;
  label: string;
  icon: React.ReactNode;
}

// Role-specific navigation configurations
const getRoleNavItems = (role: UserRole): NavItem[] => {
  switch (role) {
    case 'patient':
      return [
        { path: '/', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
        { path: '/appointments', label: 'My Appointments', icon: <Calendar className="w-5 h-5" /> },
        { path: '/lab', label: 'My Lab Reports', icon: <FlaskConical className="w-5 h-5" /> },
        { path: '/radiology', label: 'My Scans', icon: <Radio className="w-5 h-5" /> },
        { path: '/billing', label: 'My Bills', icon: <Receipt className="w-5 h-5" /> },
        { path: '/telemedicine', label: 'Telemedicine', icon: <Video className="w-5 h-5" /> },
        { path: '/health-packages', label: 'Health Packages', icon: <Gift className="w-5 h-5" /> },
        { path: '/feedback', label: 'Feedback', icon: <Star className="w-5 h-5" /> },
        { path: '/loyalty', label: 'Loyalty Points', icon: <Heart className="w-5 h-5" /> },
        { path: '/settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
      ];

    case 'doctor':
      return [
        { path: '/', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
        { path: '/appointments', label: 'My Appointments', icon: <Calendar className="w-5 h-5" /> },
        { path: '/patients', label: 'My Patients', icon: <Users className="w-5 h-5" /> },
        { path: '/opd', label: 'OPD', icon: <Stethoscope className="w-5 h-5" /> },
        { path: '/ipd', label: 'IPD', icon: <BedDouble className="w-5 h-5" /> },
        { path: '/emergency', label: 'Emergency', icon: <AlertTriangle className="w-5 h-5" /> },
        { path: '/surgery', label: 'Surgery/OT', icon: <Scissors className="w-5 h-5" /> },
        { path: '/lab', label: 'Lab Orders', icon: <FlaskConical className="w-5 h-5" /> },
        { path: '/radiology', label: 'Radiology Orders', icon: <Radio className="w-5 h-5" /> },
        { path: '/telemedicine', label: 'Telemedicine', icon: <Video className="w-5 h-5" /> },
        { path: '/reports', label: 'Reports', icon: <BarChart3 className="w-5 h-5" /> },
        { path: '/settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
      ];

    case 'nurse':
      return [
        { path: '/', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
        { path: '/patients', label: 'Patients', icon: <Users className="w-5 h-5" /> },
        { path: '/appointments', label: 'Appointments', icon: <Calendar className="w-5 h-5" /> },
        { path: '/opd', label: 'OPD', icon: <Stethoscope className="w-5 h-5" /> },
        { path: '/ipd', label: 'IPD', icon: <BedDouble className="w-5 h-5" /> },
        { path: '/emergency', label: 'Emergency', icon: <AlertTriangle className="w-5 h-5" /> },
        { path: '/lab', label: 'Lab Results', icon: <FlaskConical className="w-5 h-5" /> },
        { path: '/pharmacy', label: 'Pharmacy', icon: <Pill className="w-5 h-5" /> },
        { path: '/settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
      ];

    case 'receptionist':
      return [
        { path: '/', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
        { path: '/patients', label: 'Patients', icon: <Users className="w-5 h-5" /> },
        { path: '/appointments', label: 'Appointments', icon: <Calendar className="w-5 h-5" /> },
        { path: '/opd', label: 'OPD Registration', icon: <Stethoscope className="w-5 h-5" /> },
        { path: '/ipd', label: 'IPD Admission', icon: <BedDouble className="w-5 h-5" /> },
        { path: '/emergency', label: 'Emergency', icon: <AlertTriangle className="w-5 h-5" /> },
        { path: '/billing', label: 'Billing', icon: <Receipt className="w-5 h-5" /> },
        { path: '/payments', label: 'Payments', icon: <CreditCard className="w-5 h-5" /> },
        { path: '/communications', label: 'Communications', icon: <MessageSquare className="w-5 h-5" /> },
        { path: '/health-packages', label: 'Health Packages', icon: <Gift className="w-5 h-5" /> },
        { path: '/telemedicine', label: 'Telemedicine', icon: <Video className="w-5 h-5" /> },
        { path: '/feedback', label: 'Feedback', icon: <Star className="w-5 h-5" /> },
        { path: '/settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
      ];

    case 'lab_technician':
      return [
        { path: '/', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
        { path: '/lab', label: 'Laboratory', icon: <FlaskConical className="w-5 h-5" /> },
        { path: '/patients', label: 'Patients', icon: <Users className="w-5 h-5" /> },
        { path: '/inventory', label: 'Lab Supplies', icon: <Package className="w-5 h-5" /> },
        { path: '/reports', label: 'Reports', icon: <BarChart3 className="w-5 h-5" /> },
        { path: '/settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
      ];

    case 'pharmacist':
      return [
        { path: '/', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
        { path: '/pharmacy', label: 'Pharmacy', icon: <Pill className="w-5 h-5" /> },
        { path: '/inventory', label: 'Inventory', icon: <Package className="w-5 h-5" /> },
        { path: '/billing', label: 'Billing', icon: <Receipt className="w-5 h-5" /> },
        { path: '/reports', label: 'Reports', icon: <BarChart3 className="w-5 h-5" /> },
        { path: '/settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
      ];

    case 'radiologist':
      return [
        { path: '/', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
        { path: '/radiology', label: 'Radiology', icon: <Radio className="w-5 h-5" /> },
        { path: '/patients', label: 'Patients', icon: <Users className="w-5 h-5" /> },
        { path: '/reports', label: 'Reports', icon: <BarChart3 className="w-5 h-5" /> },
        { path: '/settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
      ];

    case 'hr_manager':
      return [
        { path: '/', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
        { path: '/hr', label: 'HR Management', icon: <UserCog className="w-5 h-5" /> },
        { path: '/payroll', label: 'Payroll', icon: <Wallet className="w-5 h-5" /> },
        { path: '/reports', label: 'Reports', icon: <BarChart3 className="w-5 h-5" /> },
        { path: '/settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
      ];

    case 'finance_manager':
      return [
        { path: '/', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
        { path: '/billing', label: 'Billing', icon: <Receipt className="w-5 h-5" /> },
        { path: '/payments', label: 'Payments', icon: <CreditCard className="w-5 h-5" /> },
        { path: '/payroll', label: 'Payroll', icon: <Wallet className="w-5 h-5" /> },
        { path: '/inventory', label: 'Inventory', icon: <Package className="w-5 h-5" /> },
        { path: '/loyalty', label: 'Loyalty Program', icon: <Heart className="w-5 h-5" /> },
        { path: '/reports', label: 'Reports', icon: <BarChart3 className="w-5 h-5" /> },
        { path: '/settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
      ];

    // Super Admin and Admin get full access
    case 'super_admin':
    case 'admin':
    default:
      return [
        { path: '/', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
        { path: '/patients', label: 'Patients', icon: <Users className="w-5 h-5" /> },
        { path: '/appointments', label: 'Appointments', icon: <Calendar className="w-5 h-5" /> },
        { path: '/opd', label: 'OPD', icon: <Stethoscope className="w-5 h-5" /> },
        { path: '/ipd', label: 'IPD', icon: <BedDouble className="w-5 h-5" /> },
        { path: '/emergency', label: 'Emergency', icon: <AlertTriangle className="w-5 h-5" /> },
        { path: '/surgery', label: 'Surgery/OT', icon: <Scissors className="w-5 h-5" /> },
        { path: '/lab', label: 'Laboratory', icon: <FlaskConical className="w-5 h-5" /> },
        { path: '/radiology', label: 'Radiology', icon: <Radio className="w-5 h-5" /> },
        { path: '/pharmacy', label: 'Pharmacy', icon: <Pill className="w-5 h-5" /> },
        { path: '/blood-bank', label: 'Blood Bank', icon: <Droplets className="w-5 h-5" /> },
        { path: '/telemedicine', label: 'Telemedicine', icon: <Video className="w-5 h-5" /> },
        { path: '/health-packages', label: 'Health Packages', icon: <Gift className="w-5 h-5" /> },
        { path: '/billing', label: 'Billing', icon: <Receipt className="w-5 h-5" /> },
        { path: '/payments', label: 'Payments', icon: <CreditCard className="w-5 h-5" /> },
        { path: '/communications', label: 'Communications', icon: <MessageSquare className="w-5 h-5" /> },
        { path: '/feedback', label: 'Feedback', icon: <Star className="w-5 h-5" /> },
        { path: '/loyalty', label: 'Loyalty Program', icon: <Heart className="w-5 h-5" /> },
        { path: '/inventory', label: 'Inventory', icon: <Package className="w-5 h-5" /> },
        { path: '/hr', label: 'HR Management', icon: <UserCog className="w-5 h-5" /> },
        { path: '/payroll', label: 'Payroll', icon: <Wallet className="w-5 h-5" /> },
        { path: '/reports', label: 'Reports', icon: <BarChart3 className="w-5 h-5" /> },
        { path: '/settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
      ];
  }
};

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggle }) => {
  const { user } = useAuth();
  
  // Get role-specific navigation items
  const navItems = user ? getRoleNavItems(user.role) : [];

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      {/* Premium Header */}
      <div className="sidebar-header">
        <div className="sidebar-logo group">
          <Building2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
        </div>
        {!collapsed && (
          <div className="sidebar-brand">
            <div className="flex items-center gap-1.5">
              <h1 className="text-lg font-bold bg-gradient-to-r from-white via-cyan-100 to-cyan-200 bg-clip-text text-transparent">
                MultiSpec
              </h1>
              <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            </div>
            <p className="text-[10px] text-cyan-400/80 font-medium tracking-wider">HOSPITAL HRMS</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {navItems.map((item, idx) => (
          <NavLink 
            key={item.path} 
            to={item.path}
            className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
            title={collapsed ? item.label : undefined}
            style={{ animationDelay: `${idx * 0.02}s` }}
          >
            <span className="sidebar-icon">{item.icon}</span>
            {!collapsed && <span className="sidebar-label">{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        <button 
          onClick={onToggle} 
          className="sidebar-collapse-btn group" 
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          {collapsed ? (
            <PanelLeft className="w-5 h-5 group-hover:scale-110 transition-transform" />
          ) : (
            <>
              <PanelLeftClose className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
};

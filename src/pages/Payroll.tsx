import React, { useState, useMemo } from 'react';
import { 
  Search, Download, Eye, Check, Calculator, DollarSign, Users, Printer, Plus, X,
  TrendingUp, TrendingDown, Wallet, CreditCard, FileText, Calendar, Clock,
  CheckCircle, BarChart3, IndianRupee, Building2,
  ArrowUpRight, ArrowDownRight, Send, Receipt
} from 'lucide-react';
import { Card, Badge, Button, Tabs, Modal, Input, Pagination } from '../components/ui';
import { useData } from '../context/DataContext';
import { mockPayroll } from '../data/mockData';
import { Payroll, PayrollAllowance, PayrollDeduction } from '../types';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../types/auth';

// Types for enhanced payroll features
interface LoanRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  loanType: 'personal' | 'emergency' | 'housing' | 'vehicle' | 'education';
  principalAmount: number;
  interestRate: number;
  tenure: number;
  emiAmount: number;
  totalPaid: number;
  remainingAmount: number;
  startDate: string;
  status: 'active' | 'completed' | 'defaulted';
  approvedBy: string;
  approvedDate: string;
}

interface AdvanceRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  amount: number;
  reason: string;
  requestDate: string;
  status: 'pending' | 'approved' | 'rejected' | 'disbursed';
  approvedBy?: string;
  approvedDate?: string;
  deductionMonth?: string;
}

interface TaxSlab {
  min: number;
  max: number;
  rate: number;
  label: string;
}

interface PayrollFormData {
  employeeId: string;
  employeeName: string;
  basicSalary: number;
  hra: number;
  da: number;
  ta: number;
  medical: number;
  special: number;
  bonus: number;
  pf: number;
  esi: number;
  tax: number;
  loan: number;
  advance: number;
  professionalTax: number;
  other: number;
}

const initialPayrollForm: PayrollFormData = {
  employeeId: '', employeeName: '', basicSalary: 0,
  hra: 0, da: 0, ta: 0, medical: 0, special: 0, bonus: 0,
  pf: 0, esi: 0, tax: 0, loan: 0, advance: 0, professionalTax: 200, other: 0
};

// Indian Tax Slabs (New Regime FY 2024-25)
const taxSlabs: TaxSlab[] = [
  { min: 0, max: 300000, rate: 0, label: 'Up to ₹3L' },
  { min: 300001, max: 600000, rate: 5, label: '₹3L - ₹6L' },
  { min: 600001, max: 900000, rate: 10, label: '₹6L - ₹9L' },
  { min: 900001, max: 1200000, rate: 15, label: '₹9L - ₹12L' },
  { min: 1200001, max: 1500000, rate: 20, label: '₹12L - ₹15L' },
  { min: 1500001, max: Infinity, rate: 30, label: 'Above ₹15L' },
];

// Mock data for loans and advances
const mockLoans: LoanRecord[] = [
  { id: 'loan1', employeeId: 'EMP-001', employeeName: 'Dr. Anil Kapoor', loanType: 'personal', principalAmount: 200000, interestRate: 8.5, tenure: 24, emiAmount: 9100, totalPaid: 54600, remainingAmount: 145400, startDate: '2024-01-01', status: 'active', approvedBy: 'HR Manager', approvedDate: '2023-12-28' },
  { id: 'loan2', employeeId: 'EMP-020', employeeName: 'Priya Desai', loanType: 'emergency', principalAmount: 50000, interestRate: 0, tenure: 6, emiAmount: 8334, totalPaid: 25002, remainingAmount: 24998, startDate: '2024-02-01', status: 'active', approvedBy: 'HR Manager', approvedDate: '2024-01-25' },
  { id: 'loan3', employeeId: 'EMP-005', employeeName: 'Rahul Sharma', loanType: 'vehicle', principalAmount: 300000, interestRate: 9.5, tenure: 36, emiAmount: 9600, totalPaid: 288000, remainingAmount: 12000, startDate: '2022-03-01', status: 'active', approvedBy: 'Finance Manager', approvedDate: '2022-02-20' },
];

const mockAdvances: AdvanceRequest[] = [
  { id: 'adv1', employeeId: 'EMP-030', employeeName: 'Nurse Sharma', amount: 15000, reason: 'Medical emergency', requestDate: '2024-02-10', status: 'pending' },
  { id: 'adv2', employeeId: 'EMP-015', employeeName: 'Amit Patel', amount: 10000, reason: 'Family function', requestDate: '2024-02-08', status: 'approved', approvedBy: 'HR Manager', approvedDate: '2024-02-09', deductionMonth: 'March' },
  { id: 'adv3', employeeId: 'EMP-022', employeeName: 'Kavita Singh', amount: 20000, reason: 'Home repair', requestDate: '2024-02-05', status: 'disbursed', approvedBy: 'HR Manager', approvedDate: '2024-02-06', deductionMonth: 'March' },
];

// Calculate annual tax based on Indian tax slabs
const calculateAnnualTax = (annualIncome: number): number => {
  let tax = 0;
  let remainingIncome = annualIncome;
  
  for (const slab of taxSlabs) {
    if (remainingIncome <= 0) break;
    const taxableInSlab = Math.min(remainingIncome, slab.max - slab.min + 1);
    tax += (taxableInSlab * slab.rate) / 100;
    remainingIncome -= taxableInSlab;
  }
  
  // Add 4% Health & Education Cess
  tax = tax * 1.04;
  
  return Math.round(tax);
};

const PayrollPage: React.FC = () => {
  const { employees, addPayroll, updatePayroll } = useData();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('current');
  // Initialize with current month/year to match mock data generation
  const currentDate = new Date();
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const [selectedMonth, setSelectedMonth] = useState(monthNames[currentDate.getMonth()]);
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
  const [selectedPayroll, setSelectedPayroll] = useState<Payroll | null>(null);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [showPayslipModal, setShowPayslipModal] = useState(false);
  const [showBulkPayModal, setShowBulkPayModal] = useState(false);
  const [showLoanModal, setShowLoanModal] = useState(false);
  const [showAdvanceModal, setShowAdvanceModal] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [formData, setFormData] = useState<PayrollFormData>(initialPayrollForm);
  const [selectedEmployeeForPayroll, setSelectedEmployeeForPayroll] = useState<string>('');
  const [payrollData, setPayrollData] = useState<Payroll[]>(mockPayroll);
  const [loans] = useState<LoanRecord[]>(mockLoans);
  const [advances, setAdvances] = useState<AdvanceRequest[]>(mockAdvances);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Permission checks
  const canCreate = user ? hasPermission(user.role, 'payroll', 'create') : false;

  const currentMonthPayroll = useMemo(() => {
    return payrollData.filter(p => {
      const matchesMonth = p.month === selectedMonth && p.year === selectedYear;
      const matchesSearch = p.employeeName.toLowerCase().includes(search.toLowerCase()) || p.employeeId.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      return matchesMonth && matchesSearch && matchesStatus;
    });
  }, [payrollData, selectedMonth, selectedYear, search, statusFilter]);

  const allPayroll = useMemo(() => {
    return payrollData.filter(p => {
      const matchesSearch = p.employeeName.toLowerCase().includes(search.toLowerCase()) || p.employeeId.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [payrollData, search, statusFilter]);

  const displayPayroll = activeTab === 'current' ? currentMonthPayroll : allPayroll;
  const totalPages = Math.ceil(displayPayroll.length / itemsPerPage);
  const paginatedPayroll = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return displayPayroll.slice(start, start + itemsPerPage);
  }, [displayPayroll, currentPage, itemsPerPage]);

  // Statistics
  const totalSalary = currentMonthPayroll.reduce((sum, p) => sum + p.netSalary, 0);
  const totalGross = currentMonthPayroll.reduce((sum, p) => sum + p.grossSalary, 0);
  const paidCount = currentMonthPayroll.filter(p => p.status === 'paid').length;
  const pendingCount = currentMonthPayroll.filter(p => p.status !== 'paid').length;
  const totalDeductions = currentMonthPayroll.reduce((sum, p) => sum + p.deductions.reduce((s, d) => s + d.amount, 0), 0);
  const totalPF = currentMonthPayroll.reduce((sum, p) => sum + (p.deductions.find(d => d.type === 'pf')?.amount || 0), 0);
  const totalESI = currentMonthPayroll.reduce((sum, p) => sum + (p.deductions.find(d => d.type === 'esi')?.amount || 0), 0);
  const totalTax = currentMonthPayroll.reduce((sum, p) => sum + (p.deductions.find(d => d.type === 'tax')?.amount || 0), 0);
  const activeLoansTotal = loans.filter(l => l.status === 'active').reduce((sum, l) => sum + l.remainingAmount, 0);
  const pendingAdvances = advances.filter(a => a.status === 'pending').length;

  const tabs = [
    { id: 'current', label: 'Current Month', count: currentMonthPayroll.length, icon: <Calendar className="w-4 h-4" /> },
    { id: 'history', label: 'History', count: allPayroll.length, icon: <Clock className="w-4 h-4" /> },
    { id: 'salary-structure', label: 'Salary Structure', count: 0, icon: <FileText className="w-4 h-4" /> },
    { id: 'loans', label: 'Loans', count: loans.filter(l => l.status === 'active').length, icon: <CreditCard className="w-4 h-4" /> },
    { id: 'advances', label: 'Advances', count: pendingAdvances, icon: <Wallet className="w-4 h-4" /> },
    { id: 'statutory', label: 'Statutory', count: 0, icon: <Building2 className="w-4 h-4" /> },
    { id: 'reports', label: 'Reports', count: 0, icon: <BarChart3 className="w-4 h-4" /> },
  ];

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const updateForm = (field: keyof PayrollFormData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const calculateGross = () => {
    return formData.basicSalary + formData.hra + formData.da + formData.ta + formData.medical + formData.special + formData.bonus;
  };

  const calculateDeductions = () => {
    return formData.pf + formData.esi + formData.tax + formData.loan + formData.advance + formData.professionalTax + formData.other;
  };

  const calculateNet = () => {
    return calculateGross() - calculateDeductions();
  };

  const handleEmployeeSelect = (empId: string) => {
    const emp = employees.find(e => e.employeeId === empId);
    if (emp) {
      const basicSalary = emp.salary;
      const annualGross = basicSalary * 12 * 1.8; // Approximate CTC
      const monthlyTax = Math.round(calculateAnnualTax(annualGross) / 12);
      
      // Check for active loans
      const activeLoan = loans.find(l => l.employeeId === empId && l.status === 'active');
      const loanEMI = activeLoan?.emiAmount || 0;
      
      // Check for pending advances
      const pendingAdvance = advances.find(a => a.employeeId === empId && a.status === 'disbursed' && a.deductionMonth === selectedMonth);
      const advanceDeduction = pendingAdvance?.amount || 0;
      
      setFormData({
        employeeId: emp.employeeId,
        employeeName: emp.name,
        basicSalary,
        hra: Math.round(basicSalary * 0.4),
        da: Math.round(basicSalary * 0.2),
        ta: Math.round(basicSalary * 0.1),
        medical: 1500,
        special: Math.round(basicSalary * 0.1),
        bonus: 0,
        pf: Math.round(basicSalary * 0.12),
        esi: basicSalary <= 21000 ? Math.round(basicSalary * 0.0075) : 0,
        tax: monthlyTax,
        loan: loanEMI,
        advance: advanceDeduction,
        professionalTax: 200,
        other: 0
      });
      setSelectedEmployeeForPayroll(empId);
    }
  };

  const handleGeneratePayroll = () => {
    const allowances: PayrollAllowance[] = [
      { type: 'hra' as const, amount: formData.hra },
      { type: 'da' as const, amount: formData.da },
      { type: 'ta' as const, amount: formData.ta },
      { type: 'medical' as const, amount: formData.medical },
      { type: 'special' as const, amount: formData.special }
    ].filter(a => a.amount > 0);
    if (formData.bonus > 0) allowances.push({ type: 'bonus' as const, amount: formData.bonus });

    const deductions: PayrollDeduction[] = [
      { type: 'pf' as const, amount: formData.pf },
      { type: 'esi' as const, amount: formData.esi },
      { type: 'tax' as const, amount: formData.tax },
      { type: 'loan' as const, amount: formData.loan },
      { type: 'advance' as const, amount: formData.advance },
      { type: 'other' as const, amount: formData.professionalTax + formData.other }
    ].filter(d => d.amount > 0);

    const newPayroll: Payroll = {
      id: `pay${Date.now()}`,
      employeeId: formData.employeeId,
      employeeName: formData.employeeName,
      month: selectedMonth,
      year: selectedYear,
      basicSalary: formData.basicSalary,
      allowances,
      deductions,
      grossSalary: calculateGross(),
      netSalary: calculateNet(),
      status: 'processed'
    };

    setPayrollData(prev => [...prev, newPayroll]);
    addPayroll(newPayroll);
    setShowGenerateModal(false);
    setFormData(initialPayrollForm);
    setSelectedEmployeeForPayroll('');
  };

  const handlePaySalary = (payrollId: string) => {
    setPayrollData(prev => prev.map(p => p.id === payrollId ? { ...p, status: 'paid', paymentDate: new Date().toISOString().split('T')[0] } : p));
    updatePayroll(payrollId, { status: 'paid', paymentDate: new Date().toISOString().split('T')[0] });
  };

  const handleBulkPay = () => {
    const unpaidIds = currentMonthPayroll.filter(p => p.status !== 'paid').map(p => p.id);
    setPayrollData(prev => prev.map(p => unpaidIds.includes(p.id) ? { ...p, status: 'paid', paymentDate: new Date().toISOString().split('T')[0] } : p));
    unpaidIds.forEach(id => updatePayroll(id, { status: 'paid', paymentDate: new Date().toISOString().split('T')[0] }));
    setShowBulkPayModal(false);
  };

  const handleAdvanceAction = (id: string, action: 'approved' | 'rejected') => {
    setAdvances(prev => prev.map(a => a.id === id ? { 
      ...a, 
      status: action, 
      approvedBy: 'HR Manager', 
      approvedDate: new Date().toISOString().split('T')[0],
      deductionMonth: action === 'approved' ? 'March' : undefined
    } : a));
  };

  const openPayslip = (payroll: Payroll) => {
    setSelectedPayroll(payroll);
    setShowPayslipModal(true);
  };

  const getLoanTypeColor = (type: string) => {
    switch (type) {
      case 'personal': return 'bg-blue-100 text-blue-700';
      case 'emergency': return 'bg-rose-100 text-rose-700';
      case 'housing': return 'bg-emerald-100 text-emerald-700';
      case 'vehicle': return 'bg-violet-100 text-violet-700';
      case 'education': return 'bg-amber-100 text-amber-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="space-y-6 animate-[fadeInUp_0.5s_ease-out]">
      {/* Premium Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-slate-800 via-slate-700 to-slate-600 bg-clip-text text-transparent">
            Payroll Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">{selectedMonth} {selectedYear} • Comprehensive salary & compliance management</p>
        </div>
        <div className="flex items-center gap-3">
          <select value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)} className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-cyan-500">
            {months.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          <select value={selectedYear} onChange={e => setSelectedYear(parseInt(e.target.value))} className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-cyan-500">
            <option value={2026}>2026</option>
            <option value={2025}>2025</option>
            <option value={2024}>2024</option>
          </select>
          <Button variant="secondary"><Download className="w-4 h-4" />Export</Button>
          <Button onClick={() => setShowGenerateModal(true)}><Plus className="w-4 h-4" />Generate Payroll</Button>
        </div>
      </div>

      {/* Premium Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        <div className="group relative overflow-hidden rounded-xl p-4 bg-gradient-to-br from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/20 transition-all duration-300 hover:-translate-y-1">
          <div className="absolute top-0 right-0 w-16 h-16 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <IndianRupee className="w-5 h-5 text-white/80 mb-1" />
            <p className="text-xl font-bold text-white">₹{(totalSalary / 100000).toFixed(1)}L</p>
            <p className="text-[10px] text-white/70 uppercase tracking-wider">Net Payroll</p>
          </div>
        </div>
        <div className="group relative overflow-hidden rounded-xl p-4 bg-gradient-to-br from-cyan-500 to-blue-500 shadow-lg shadow-cyan-500/20 transition-all duration-300 hover:-translate-y-1">
          <div className="absolute top-0 right-0 w-16 h-16 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <TrendingUp className="w-5 h-5 text-white/80 mb-1" />
            <p className="text-xl font-bold text-white">₹{(totalGross / 100000).toFixed(1)}L</p>
            <p className="text-[10px] text-white/70 uppercase tracking-wider">Gross Salary</p>
          </div>
        </div>
        <div className="group relative overflow-hidden rounded-xl p-4 bg-gradient-to-br from-green-500 to-emerald-500 shadow-lg shadow-green-500/20 transition-all duration-300 hover:-translate-y-1">
          <div className="absolute top-0 right-0 w-16 h-16 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <CheckCircle className="w-5 h-5 text-white/80 mb-1" />
            <p className="text-xl font-bold text-white">{paidCount}</p>
            <p className="text-[10px] text-white/70 uppercase tracking-wider">Paid</p>
          </div>
        </div>
        <div className="group relative overflow-hidden rounded-xl p-4 bg-gradient-to-br from-amber-500 to-orange-500 shadow-lg shadow-amber-500/20 transition-all duration-300 hover:-translate-y-1">
          <div className="absolute top-0 right-0 w-16 h-16 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <Clock className="w-5 h-5 text-white/80 mb-1" />
            <p className="text-xl font-bold text-white">{pendingCount}</p>
            <p className="text-[10px] text-white/70 uppercase tracking-wider">Pending</p>
          </div>
        </div>
        <div className="group relative overflow-hidden rounded-xl p-4 bg-gradient-to-br from-violet-500 to-purple-500 shadow-lg shadow-violet-500/20 transition-all duration-300 hover:-translate-y-1">
          <div className="absolute top-0 right-0 w-16 h-16 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <Building2 className="w-5 h-5 text-white/80 mb-1" />
            <p className="text-xl font-bold text-white">₹{(totalPF / 1000).toFixed(0)}K</p>
            <p className="text-[10px] text-white/70 uppercase tracking-wider">PF</p>
          </div>
        </div>
        <div className="group relative overflow-hidden rounded-xl p-4 bg-gradient-to-br from-rose-500 to-pink-500 shadow-lg shadow-rose-500/20 transition-all duration-300 hover:-translate-y-1">
          <div className="absolute top-0 right-0 w-16 h-16 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <TrendingDown className="w-5 h-5 text-white/80 mb-1" />
            <p className="text-xl font-bold text-white">₹{(totalTax / 1000).toFixed(0)}K</p>
            <p className="text-[10px] text-white/70 uppercase tracking-wider">TDS</p>
          </div>
        </div>
        <div className="group relative overflow-hidden rounded-xl p-4 bg-gradient-to-br from-indigo-500 to-blue-500 shadow-lg shadow-indigo-500/20 transition-all duration-300 hover:-translate-y-1">
          <div className="absolute top-0 right-0 w-16 h-16 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <CreditCard className="w-5 h-5 text-white/80 mb-1" />
            <p className="text-xl font-bold text-white">₹{(activeLoansTotal / 100000).toFixed(1)}L</p>
            <p className="text-[10px] text-white/70 uppercase tracking-wider">Active Loans</p>
          </div>
        </div>
        <div className="group relative overflow-hidden rounded-xl p-4 bg-gradient-to-br from-slate-600 to-slate-700 shadow-lg shadow-slate-500/20 transition-all duration-300 hover:-translate-y-1">
          <div className="absolute top-0 right-0 w-16 h-16 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <Wallet className="w-5 h-5 text-white/80 mb-1" />
            <p className="text-xl font-bold text-white">{pendingAdvances}</p>
            <p className="text-[10px] text-white/70 uppercase tracking-wider">Advances</p>
          </div>
        </div>
      </div>

      {/* Main Content Card */}
      <Card className="!p-0" padding="none">
        <div className="p-4 border-b border-slate-100/80 bg-gradient-to-r from-slate-50/50 to-white/50">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="overflow-x-auto">
              <Tabs tabs={tabs} activeTab={activeTab} onChange={(tab: string) => { setActiveTab(tab); setCurrentPage(1); }} />
            </div>
            
            {(activeTab === 'current' || activeTab === 'history') && (
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input type="text" placeholder="Search..." value={search} onChange={e => { setSearch(e.target.value); setCurrentPage(1); }} className="pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg w-44 focus:outline-none focus:border-cyan-500" />
                </div>
                <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1); }} className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-cyan-500">
                  <option value="all">All Status</option>
                  <option value="draft">Draft</option>
                  <option value="processed">Processed</option>
                  <option value="paid">Paid</option>
                </select>
                {pendingCount > 0 && <Button variant="secondary" onClick={() => setShowBulkPayModal(true)}><Send className="w-4 h-4" />Pay All ({pendingCount})</Button>}
              </div>
            )}
          </div>
        </div>

        {/* Current Month & History Tabs */}
        {(activeTab === 'current' || activeTab === 'history') && (
          <div className="p-4">
            <div className="overflow-hidden rounded-xl border border-slate-200/60">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-slate-50 to-slate-100/50">
                    <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">Employee</th>
                    {activeTab === 'history' && <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">Period</th>}
                    <th className="px-4 py-3 text-right text-[11px] font-bold text-slate-500 uppercase tracking-wider">Basic</th>
                    <th className="px-4 py-3 text-right text-[11px] font-bold text-slate-500 uppercase tracking-wider">Allowances</th>
                    <th className="px-4 py-3 text-right text-[11px] font-bold text-slate-500 uppercase tracking-wider">Deductions</th>
                    <th className="px-4 py-3 text-right text-[11px] font-bold text-slate-500 uppercase tracking-wider">Net Salary</th>
                    <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedPayroll.map(payroll => (
                    <tr key={payroll.id} className="group hover:bg-cyan-50/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500 to-cyan-600 flex items-center justify-center text-white font-bold text-sm shadow-md">{payroll.employeeName.charAt(0)}</div>
                          <div>
                            <p className="text-sm font-semibold text-slate-800">{payroll.employeeName}</p>
                            <p className="text-xs text-slate-500">{payroll.employeeId}</p>
                          </div>
                        </div>
                      </td>
                      {activeTab === 'history' && <td className="px-4 py-3 text-sm text-slate-600">{payroll.month} {payroll.year}</td>}
                      <td className="px-4 py-3 text-sm text-slate-700 text-right font-medium">₹{payroll.basicSalary.toLocaleString()}</td>
                      <td className="px-4 py-3 text-sm text-emerald-600 text-right font-medium">+₹{payroll.allowances.reduce((s, a) => s + a.amount, 0).toLocaleString()}</td>
                      <td className="px-4 py-3 text-sm text-rose-600 text-right font-medium">-₹{payroll.deductions.reduce((s, d) => s + d.amount, 0).toLocaleString()}</td>
                      <td className="px-4 py-3 text-sm font-bold text-slate-800 text-right">₹{payroll.netSalary.toLocaleString()}</td>
                      <td className="px-4 py-3"><Badge variant={payroll.status === 'paid' ? 'success' : payroll.status === 'processed' ? 'info' : 'warning'} dot>{payroll.status}</Badge></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button onClick={() => openPayslip(payroll)} className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-600 hover:bg-cyan-50 transition-all"><Eye className="w-4 h-4" /></button>
                          {payroll.status !== 'paid' && <Button size="sm" onClick={() => handlePaySalary(payroll.id)}><Check className="w-3 h-3" />Pay</Button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {displayPayroll.length === 0 && (
              <div className="text-center py-12"><Users className="w-12 h-12 mx-auto mb-3 text-slate-300" /><p className="text-slate-500">No payroll records found</p></div>
            )}
            {displayPayroll.length > 0 && (
              <Pagination currentPage={currentPage} totalPages={totalPages} totalItems={displayPayroll.length} itemsPerPage={itemsPerPage} onPageChange={setCurrentPage} onItemsPerPageChange={(items) => { setItemsPerPage(items); setCurrentPage(1); }} />
            )}
          </div>
        )}

        {/* Salary Structure Tab */}
        {activeTab === 'salary-structure' && (
          <div className="p-4">
            <div className="overflow-hidden rounded-xl border border-slate-200/60">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-slate-50 to-slate-100/50">
                    <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Employee</th>
                    <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Department</th>
                    <th className="px-4 py-3 text-right text-[11px] font-bold text-slate-500 uppercase">Basic</th>
                    <th className="px-4 py-3 text-right text-[11px] font-bold text-slate-500 uppercase">HRA (40%)</th>
                    <th className="px-4 py-3 text-right text-[11px] font-bold text-slate-500 uppercase">DA (20%)</th>
                    <th className="px-4 py-3 text-right text-[11px] font-bold text-slate-500 uppercase">PF (12%)</th>
                    <th className="px-4 py-3 text-right text-[11px] font-bold text-slate-500 uppercase">CTC</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {employees.filter(e => e.status === 'active').map(emp => (
                    <tr key={emp.id} className="hover:bg-cyan-50/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-violet-600 flex items-center justify-center text-white font-bold text-xs">{emp.name.charAt(0)}</div>
                          <div>
                            <p className="text-sm font-medium text-slate-800">{emp.name}</p>
                            <p className="text-xs text-slate-500">{emp.employeeId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">{emp.department}</td>
                      <td className="px-4 py-3 text-sm text-slate-700 text-right">₹{emp.salary.toLocaleString()}</td>
                      <td className="px-4 py-3 text-sm text-slate-600 text-right">₹{Math.round(emp.salary * 0.4).toLocaleString()}</td>
                      <td className="px-4 py-3 text-sm text-slate-600 text-right">₹{Math.round(emp.salary * 0.2).toLocaleString()}</td>
                      <td className="px-4 py-3 text-sm text-slate-600 text-right">₹{Math.round(emp.salary * 0.12).toLocaleString()}</td>
                      <td className="px-4 py-3 text-sm font-bold text-cyan-600 text-right">₹{Math.round(emp.salary * 1.72).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Loans Tab */}
        {activeTab === 'loans' && (
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex gap-3">
                <div className="p-3 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl border border-emerald-100">
                  <p className="text-xs text-slate-500">Active Loans</p>
                  <p className="text-xl font-bold text-emerald-600">{loans.filter(l => l.status === 'active').length}</p>
                </div>
                <div className="p-3 bg-gradient-to-br from-cyan-50 to-blue-50 rounded-xl border border-cyan-100">
                  <p className="text-xs text-slate-500">Total Outstanding</p>
                  <p className="text-xl font-bold text-cyan-600">₹{(activeLoansTotal / 100000).toFixed(2)}L</p>
                </div>
                <div className="p-3 bg-gradient-to-br from-violet-50 to-purple-50 rounded-xl border border-violet-100">
                  <p className="text-xs text-slate-500">Monthly EMI</p>
                  <p className="text-xl font-bold text-violet-600">₹{loans.filter(l => l.status === 'active').reduce((s, l) => s + l.emiAmount, 0).toLocaleString()}</p>
                </div>
              </div>
              {canCreate && <Button onClick={() => setShowLoanModal(true)}><Plus className="w-4 h-4" />New Loan</Button>}
            </div>
            <div className="space-y-3">
              {loans.map(loan => (
                <div key={loan.id} className="group p-4 bg-white rounded-xl border border-slate-200 hover:border-cyan-300 hover:shadow-lg transition-all">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white font-bold shadow-lg">{loan.employeeName.charAt(0)}</div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">{loan.employeeName}</p>
                        <p className="text-xs text-slate-500">{loan.employeeId} • Started {new Date(loan.startDate).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize ${getLoanTypeColor(loan.loanType)}`}>{loan.loanType}</span>
                      <Badge variant={loan.status === 'active' ? 'success' : loan.status === 'completed' ? 'info' : 'error'}>{loan.status}</Badge>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-5 gap-4">
                    <div className="p-2 bg-slate-50 rounded-lg">
                      <p className="text-[10px] text-slate-500 uppercase">Principal</p>
                      <p className="text-sm font-bold text-slate-700">₹{loan.principalAmount.toLocaleString()}</p>
                    </div>
                    <div className="p-2 bg-slate-50 rounded-lg">
                      <p className="text-[10px] text-slate-500 uppercase">Interest</p>
                      <p className="text-sm font-bold text-slate-700">{loan.interestRate}%</p>
                    </div>
                    <div className="p-2 bg-slate-50 rounded-lg">
                      <p className="text-[10px] text-slate-500 uppercase">EMI</p>
                      <p className="text-sm font-bold text-slate-700">₹{loan.emiAmount.toLocaleString()}</p>
                    </div>
                    <div className="p-2 bg-emerald-50 rounded-lg">
                      <p className="text-[10px] text-emerald-600 uppercase">Paid</p>
                      <p className="text-sm font-bold text-emerald-700">₹{loan.totalPaid.toLocaleString()}</p>
                    </div>
                    <div className="p-2 bg-amber-50 rounded-lg">
                      <p className="text-[10px] text-amber-600 uppercase">Remaining</p>
                      <p className="text-sm font-bold text-amber-700">₹{loan.remainingAmount.toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                      <span>Progress</span>
                      <span>{Math.round((loan.totalPaid / loan.principalAmount) * 100)}%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div className="bg-gradient-to-r from-cyan-500 to-teal-500 h-2 rounded-full transition-all" style={{ width: `${(loan.totalPaid / loan.principalAmount) * 100}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Advances Tab */}
        {activeTab === 'advances' && (
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex gap-3">
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-100">
                  <p className="text-xs text-slate-500">Pending</p>
                  <p className="text-xl font-bold text-amber-600">{advances.filter(a => a.status === 'pending').length}</p>
                </div>
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                  <p className="text-xs text-slate-500">Approved</p>
                  <p className="text-xl font-bold text-emerald-600">{advances.filter(a => a.status === 'approved').length}</p>
                </div>
                <div className="p-3 bg-cyan-50 rounded-xl border border-cyan-100">
                  <p className="text-xs text-slate-500">Disbursed</p>
                  <p className="text-xl font-bold text-cyan-600">{advances.filter(a => a.status === 'disbursed').length}</p>
                </div>
              </div>
              {canCreate && <Button onClick={() => setShowAdvanceModal(true)}><Plus className="w-4 h-4" />New Request</Button>}
            </div>
            <div className="space-y-3">
              {advances.map(advance => (
                <div key={advance.id} className="group flex items-center justify-between p-4 bg-white rounded-xl border border-slate-200 hover:border-cyan-200 hover:shadow-md transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-white font-bold shadow-lg">{advance.employeeName.charAt(0)}</div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">{advance.employeeName}</p>
                      <p className="text-xs text-slate-500">{advance.employeeId} • Requested {new Date(advance.requestDate).toLocaleDateString()}</p>
                      <p className="text-xs text-slate-400 italic mt-1">"{advance.reason}"</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-lg font-bold text-slate-800">₹{advance.amount.toLocaleString()}</p>
                      {advance.deductionMonth && <p className="text-xs text-slate-500">Deduct in {advance.deductionMonth}</p>}
                    </div>
                    <Badge variant={advance.status === 'pending' ? 'warning' : advance.status === 'approved' ? 'info' : advance.status === 'disbursed' ? 'success' : 'error'}>{advance.status}</Badge>
                    {advance.status === 'pending' && (
                      <div className="flex gap-2">
                        <button onClick={() => handleAdvanceAction(advance.id, 'approved')} className="p-2 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-all"><Check className="w-4 h-4" /></button>
                        <button onClick={() => handleAdvanceAction(advance.id, 'rejected')} className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 transition-all"><X className="w-4 h-4" /></button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Statutory Tab */}
        {activeTab === 'statutory' && (
          <div className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="p-6 bg-gradient-to-br from-violet-50 to-purple-50 rounded-xl border border-violet-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-violet-100 rounded-xl"><Building2 className="w-6 h-6 text-violet-600" /></div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">Provident Fund (PF)</h3>
                    <p className="text-xs text-slate-500">Employee + Employer Contribution</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm"><span className="text-slate-600">Employee (12%)</span><span className="font-bold text-slate-800">₹{totalPF.toLocaleString()}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-slate-600">Employer (12%)</span><span className="font-bold text-slate-800">₹{totalPF.toLocaleString()}</span></div>
                  <div className="pt-2 border-t flex justify-between text-sm"><span className="text-violet-600 font-semibold">Total PF</span><span className="font-bold text-violet-700">₹{(totalPF * 2).toLocaleString()}</span></div>
                </div>
              </div>
              <div className="p-6 bg-gradient-to-br from-cyan-50 to-teal-50 rounded-xl border border-cyan-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-cyan-100 rounded-xl"><Receipt className="w-6 h-6 text-cyan-600" /></div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">ESI Contribution</h3>
                    <p className="text-xs text-slate-500">For employees ≤ ₹21,000</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm"><span className="text-slate-600">Employee (0.75%)</span><span className="font-bold text-slate-800">₹{totalESI.toLocaleString()}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-slate-600">Employer (3.25%)</span><span className="font-bold text-slate-800">₹{Math.round(totalESI * 4.33).toLocaleString()}</span></div>
                  <div className="pt-2 border-t flex justify-between text-sm"><span className="text-cyan-600 font-semibold">Total ESI</span><span className="font-bold text-cyan-700">₹{Math.round(totalESI * 5.33).toLocaleString()}</span></div>
                </div>
              </div>
              <div className="p-6 bg-gradient-to-br from-rose-50 to-pink-50 rounded-xl border border-rose-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-rose-100 rounded-xl"><TrendingDown className="w-6 h-6 text-rose-600" /></div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">TDS (Tax Deducted)</h3>
                    <p className="text-xs text-slate-500">As per New Tax Regime</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm"><span className="text-slate-600">Total TDS</span><span className="font-bold text-slate-800">₹{totalTax.toLocaleString()}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-slate-600">Professional Tax</span><span className="font-bold text-slate-800">₹{(currentMonthPayroll.length * 200).toLocaleString()}</span></div>
                  <div className="pt-2 border-t flex justify-between text-sm"><span className="text-rose-600 font-semibold">Total Tax</span><span className="font-bold text-rose-700">₹{(totalTax + currentMonthPayroll.length * 200).toLocaleString()}</span></div>
                </div>
              </div>
            </div>
            
            <div className="p-4 bg-slate-50 rounded-xl">
              <h4 className="text-sm font-semibold text-slate-700 mb-4">Income Tax Slabs (New Regime FY 2024-25)</h4>
              <div className="grid grid-cols-6 gap-2">
                {taxSlabs.map((slab, i) => (
                  <div key={i} className="p-3 bg-white rounded-lg border border-slate-200 text-center">
                    <p className="text-xs text-slate-500">{slab.label}</p>
                    <p className="text-lg font-bold text-slate-800">{slab.rate}%</p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-500 mt-3">* Plus 4% Health & Education Cess on total tax</p>
            </div>
          </div>
        )}

        {/* Reports Tab */}
        {activeTab === 'reports' && (
          <div className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {[
                { title: 'Monthly Payroll Report', desc: 'Detailed salary breakdown', icon: FileText, color: 'cyan' },
                { title: 'PF Statement', desc: 'Provident fund summary', icon: Building2, color: 'violet' },
                { title: 'TDS Report', desc: 'Tax deduction details', icon: Receipt, color: 'rose' },
                { title: 'Bank Statement', desc: 'Salary transfer details', icon: CreditCard, color: 'emerald' },
              ].map((report, i) => (
                <div key={i} className={`p-4 bg-gradient-to-br from-${report.color}-50 to-${report.color}-100/50 rounded-xl border border-${report.color}-200 hover:shadow-lg transition-all cursor-pointer`}>
                  <div className={`w-10 h-10 bg-${report.color}-100 rounded-lg flex items-center justify-center mb-3`}>
                    <report.icon className={`w-5 h-5 text-${report.color}-600`} />
                  </div>
                  <h4 className="text-sm font-semibold text-slate-800">{report.title}</h4>
                  <p className="text-xs text-slate-500 mt-1">{report.desc}</p>
                  <Button size="sm" variant="secondary" className="mt-3"><Download className="w-3 h-3" />Download</Button>
                </div>
              ))}
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-white rounded-xl border border-slate-200">
                <h4 className="text-sm font-semibold text-slate-700 mb-4">Monthly Payroll Trend</h4>
                <div className="h-48 flex items-end justify-between gap-2">
                  {['Oct', 'Nov', 'Dec', 'Jan', 'Feb'].map((month, i) => (
                    <div key={month} className="flex-1 flex flex-col items-center">
                      <div className="w-full bg-gradient-to-t from-cyan-500 to-teal-400 rounded-t-lg transition-all hover:from-cyan-600 hover:to-teal-500" style={{ height: `${60 + i * 15}%` }} />
                      <p className="text-xs text-slate-500 mt-2">{month}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="p-4 bg-white rounded-xl border border-slate-200">
                <h4 className="text-sm font-semibold text-slate-700 mb-4">Deduction Breakdown</h4>
                <div className="space-y-3">
                  {[
                    { label: 'PF', amount: totalPF, color: 'violet', percent: 45 },
                    { label: 'TDS', amount: totalTax, color: 'rose', percent: 35 },
                    { label: 'ESI', amount: totalESI, color: 'cyan', percent: 10 },
                    { label: 'Others', amount: totalDeductions - totalPF - totalTax - totalESI, color: 'slate', percent: 10 },
                  ].map((item, i) => (
                    <div key={i}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-slate-600">{item.label}</span>
                        <span className="font-medium text-slate-800">₹{item.amount.toLocaleString()}</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2">
                        <div className={`bg-${item.color}-500 h-2 rounded-full`} style={{ width: `${item.percent}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Generate Payroll Modal */}
      <Modal isOpen={showGenerateModal} onClose={() => { setShowGenerateModal(false); setFormData(initialPayrollForm); setSelectedEmployeeForPayroll(''); }} title="Generate Payroll" size="lg">
        <div className="space-y-6">
          <div className="p-4 bg-gradient-to-r from-cyan-50 to-teal-50 border border-cyan-200 rounded-xl">
            <p className="text-sm font-medium text-cyan-800">Generating payroll for {selectedMonth} {selectedYear}</p>
            <p className="text-xs text-cyan-600 mt-1">Tax calculated as per New Regime FY 2024-25</p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Select Employee *</label>
            <select value={selectedEmployeeForPayroll} onChange={e => handleEmployeeSelect(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500">
              <option value="">Select Employee</option>
              {employees.filter(e => e.status === 'active').map(emp => <option key={emp.employeeId} value={emp.employeeId}>{emp.name} ({emp.employeeId})</option>)}
            </select>
          </div>

          {selectedEmployeeForPayroll && (
            <>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="text-sm font-semibold text-emerald-700 flex items-center gap-2"><ArrowUpRight className="w-4 h-4" />Earnings</h4>
                  <Input label="Basic Salary" type="number" value={formData.basicSalary} onChange={e => updateForm('basicSalary', parseInt(e.target.value) || 0)} />
                  <Input label="HRA (40%)" type="number" value={formData.hra} onChange={e => updateForm('hra', parseInt(e.target.value) || 0)} />
                  <Input label="DA (20%)" type="number" value={formData.da} onChange={e => updateForm('da', parseInt(e.target.value) || 0)} />
                  <Input label="TA (10%)" type="number" value={formData.ta} onChange={e => updateForm('ta', parseInt(e.target.value) || 0)} />
                  <Input label="Medical Allowance" type="number" value={formData.medical} onChange={e => updateForm('medical', parseInt(e.target.value) || 0)} />
                  <Input label="Special Allowance" type="number" value={formData.special} onChange={e => updateForm('special', parseInt(e.target.value) || 0)} />
                  <Input label="Bonus" type="number" value={formData.bonus} onChange={e => updateForm('bonus', parseInt(e.target.value) || 0)} />
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                    <p className="text-sm text-emerald-700">Gross Salary: <span className="font-bold text-lg">₹{calculateGross().toLocaleString()}</span></p>
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="text-sm font-semibold text-rose-700 flex items-center gap-2"><ArrowDownRight className="w-4 h-4" />Deductions</h4>
                  <Input label="PF (12%)" type="number" value={formData.pf} onChange={e => updateForm('pf', parseInt(e.target.value) || 0)} />
                  <Input label="ESI (0.75%)" type="number" value={formData.esi} onChange={e => updateForm('esi', parseInt(e.target.value) || 0)} />
                  <Input label="TDS (Tax)" type="number" value={formData.tax} onChange={e => updateForm('tax', parseInt(e.target.value) || 0)} />
                  <Input label="Professional Tax" type="number" value={formData.professionalTax} onChange={e => updateForm('professionalTax', parseInt(e.target.value) || 0)} />
                  <Input label="Loan EMI" type="number" value={formData.loan} onChange={e => updateForm('loan', parseInt(e.target.value) || 0)} />
                  <Input label="Advance Deduction" type="number" value={formData.advance} onChange={e => updateForm('advance', parseInt(e.target.value) || 0)} />
                  <Input label="Other Deductions" type="number" value={formData.other} onChange={e => updateForm('other', parseInt(e.target.value) || 0)} />
                  <div className="p-3 bg-rose-50 rounded-xl border border-rose-200">
                    <p className="text-sm text-rose-700">Total Deductions: <span className="font-bold text-lg">₹{calculateDeductions().toLocaleString()}</span></p>
                  </div>
                </div>
              </div>
              <div className="p-4 bg-gradient-to-r from-cyan-50 to-teal-50 rounded-xl border border-cyan-200 text-center">
                <p className="text-sm text-slate-600">Net Salary (Take Home)</p>
                <p className="text-3xl font-bold text-cyan-700">₹{calculateNet().toLocaleString()}</p>
              </div>
            </>
          )}
        </div>
        <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
          <Button variant="secondary" onClick={() => setShowGenerateModal(false)}>Cancel</Button>
          <Button onClick={handleGeneratePayroll} disabled={!selectedEmployeeForPayroll}><Calculator className="w-4 h-4" />Generate Payroll</Button>
        </div>
      </Modal>

      {/* Payslip Modal */}
      <Modal isOpen={showPayslipModal} onClose={() => { setShowPayslipModal(false); setSelectedPayroll(null); }} title="Payslip" size="md">
        {selectedPayroll && (
          <div className="space-y-4">
            <div className="text-center border-b pb-4">
              <h3 className="text-lg font-bold text-slate-800">Multispecialty Hospital</h3>
              <p className="text-sm text-slate-500">Payslip for {selectedPayroll.month} {selectedPayroll.year}</p>
            </div>

            <div className="p-4 bg-gradient-to-r from-slate-50 to-slate-100 rounded-xl">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-slate-500">Employee:</span> <span className="font-medium">{selectedPayroll.employeeName}</span></div>
                <div><span className="text-slate-500">Employee ID:</span> <span className="font-medium">{selectedPayroll.employeeId}</span></div>
                <div><span className="text-slate-500">Period:</span> <span className="font-medium">{selectedPayroll.month} {selectedPayroll.year}</span></div>
                <div><span className="text-slate-500">Status:</span> <Badge variant={selectedPayroll.status === 'paid' ? 'success' : 'warning'}>{selectedPayroll.status}</Badge></div>
              </div>
            </div>

            <div className="border rounded-xl overflow-hidden">
              <div className="bg-emerald-50 px-4 py-2 border-b border-emerald-100"><p className="text-sm font-semibold text-emerald-800">Earnings</p></div>
              <div className="p-4 space-y-2">
                <div className="flex justify-between text-sm"><span className="text-slate-600">Basic Salary</span><span className="font-medium text-slate-800">₹{selectedPayroll.basicSalary.toLocaleString()}</span></div>
                {selectedPayroll.allowances.map((a, i) => (
                  <div key={i} className="flex justify-between text-sm"><span className="text-slate-600 capitalize">{a.type}</span><span className="font-medium text-slate-800">₹{a.amount.toLocaleString()}</span></div>
                ))}
                <div className="flex justify-between text-sm font-semibold pt-2 border-t"><span className="text-slate-700">Gross Salary</span><span className="text-emerald-600">₹{selectedPayroll.grossSalary.toLocaleString()}</span></div>
              </div>
            </div>

            <div className="border rounded-xl overflow-hidden">
              <div className="bg-rose-50 px-4 py-2 border-b border-rose-100"><p className="text-sm font-semibold text-rose-800">Deductions</p></div>
              <div className="p-4 space-y-2">
                {selectedPayroll.deductions.map((d, i) => (
                  <div key={i} className="flex justify-between text-sm"><span className="text-slate-600 uppercase">{d.type}</span><span className="font-medium text-slate-800">₹{d.amount.toLocaleString()}</span></div>
                ))}
                <div className="flex justify-between text-sm font-semibold pt-2 border-t"><span className="text-slate-700">Total Deductions</span><span className="text-rose-600">₹{selectedPayroll.deductions.reduce((s, d) => s + d.amount, 0).toLocaleString()}</span></div>
              </div>
            </div>

            <div className="p-4 bg-gradient-to-r from-cyan-50 to-teal-50 rounded-xl border border-cyan-200">
              <div className="flex justify-between items-center">
                <span className="text-lg font-medium text-slate-700">Net Salary</span>
                <span className="text-2xl font-bold text-cyan-700">₹{selectedPayroll.netSalary.toLocaleString()}</span>
              </div>
              {selectedPayroll.paymentDate && <p className="text-xs text-slate-500 mt-2">Paid on: {new Date(selectedPayroll.paymentDate).toLocaleDateString()}</p>}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button variant="secondary" onClick={() => setShowPayslipModal(false)}>Close</Button>
              <Button><Printer className="w-4 h-4" />Print</Button>
              <Button variant="secondary"><Download className="w-4 h-4" />Download PDF</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Bulk Pay Modal */}
      <Modal isOpen={showBulkPayModal} onClose={() => setShowBulkPayModal(false)} title="Bulk Payment Confirmation" size="sm">
        <div className="text-center py-4">
          <div className="w-16 h-16 bg-gradient-to-br from-amber-100 to-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <DollarSign className="w-8 h-8 text-amber-600" />
          </div>
          <p className="text-slate-600 mb-2">You are about to process payment for</p>
          <p className="text-2xl font-bold text-slate-800 mb-1">{pendingCount} employees</p>
          <p className="text-lg font-semibold text-cyan-600">Total: ₹{currentMonthPayroll.filter(p => p.status !== 'paid').reduce((s, p) => s + p.netSalary, 0).toLocaleString()}</p>
        </div>
        <div className="flex justify-center gap-3 mt-4">
          <Button variant="secondary" onClick={() => setShowBulkPayModal(false)}>Cancel</Button>
          <Button onClick={handleBulkPay}><Check className="w-4 h-4" />Confirm Payment</Button>
        </div>
      </Modal>

      {/* Loan Modal Placeholder */}
      <Modal isOpen={showLoanModal} onClose={() => setShowLoanModal(false)} title="New Loan Application" size="md">
        <div className="p-4 bg-cyan-50 rounded-xl text-center">
          <CreditCard className="w-12 h-12 text-cyan-500 mx-auto mb-3" />
          <p className="text-slate-600">Loan application form coming soon</p>
          <p className="text-xs text-slate-500 mt-2">This feature will allow employees to apply for various types of loans</p>
        </div>
        <div className="flex justify-end mt-4">
          <Button variant="secondary" onClick={() => setShowLoanModal(false)}>Close</Button>
        </div>
      </Modal>

      {/* Advance Modal Placeholder */}
      <Modal isOpen={showAdvanceModal} onClose={() => setShowAdvanceModal(false)} title="Salary Advance Request" size="md">
        <div className="p-4 bg-amber-50 rounded-xl text-center">
          <Wallet className="w-12 h-12 text-amber-500 mx-auto mb-3" />
          <p className="text-slate-600">Advance request form coming soon</p>
          <p className="text-xs text-slate-500 mt-2">This feature will allow employees to request salary advances</p>
        </div>
        <div className="flex justify-end mt-4">
          <Button variant="secondary" onClick={() => setShowAdvanceModal(false)}>Close</Button>
        </div>
      </Modal>
    </div>
  );
};

export { PayrollPage as Payroll };

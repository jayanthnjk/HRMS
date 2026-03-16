import React, { useState, useMemo } from 'react';
import { 
  Search, Calendar, Clock, Check, X, Eye, Edit, UserPlus, Users, Plus,
  FileText, Download, Upload, TrendingUp, Award, Timer, UserCheck, 
  GraduationCap, Target, ClipboardList, AlertCircle, CheckCircle,
  ChevronRight, Star, Zap, Activity
} from 'lucide-react';
import { Card, Badge, Button, Tabs, Modal, Input, Pagination } from '../components/ui';
import { useData } from '../context/DataContext';
import { ROLE_DISPLAY_NAMES, hasPermission } from '../types/auth';
import { UserRole, Employee, Department } from '../types';
import { mockAttendance } from '../data/mockData';
import { useAuth } from '../context/AuthContext';

// Types for new features
interface PerformanceReview {
  id: string; employeeId: string; employeeName: string; reviewPeriod: string;
  reviewDate: string; reviewerId: string; reviewerName: string;
  ratings: { category: string; score: number; maxScore: number; comments: string }[];
  overallScore: number; status: 'pending' | 'completed' | 'acknowledged';
  strengths: string[]; improvements: string[]; goals: string[];
}

interface Training {
  id: string; title: string; description: string; trainer: string;
  startDate: string; endDate: string; duration: number; type: 'mandatory' | 'optional';
  category: 'technical' | 'soft-skills' | 'compliance' | 'leadership';
  participants: string[]; maxParticipants: number; status: 'upcoming' | 'ongoing' | 'completed';
  location: string; mode: 'online' | 'offline' | 'hybrid';
}

interface ShiftSchedule {
  id: string; employeeId: string; employeeName: string; date: string;
  shiftType: 'morning' | 'afternoon' | 'night' | 'general';
  startTime: string; endTime: string; department: string;
}

interface OnboardingTask {
  id: string; employeeId: string; task: string; category: string;
  assignedTo: string; dueDate: string; status: 'pending' | 'in-progress' | 'completed';
}

interface EmployeeFormData {
  name: string; email: string; phone: string; role: UserRole; department: Department; designation: string;
  joiningDate: string; salary: number; address: string; emergencyContact: string;
  bankName: string; accountNumber: string; ifscCode: string; accountHolderName: string;
  reportingTo: string; employeeId: string;
}

const initialEmployeeForm: EmployeeFormData = {
  name: '', email: '', phone: '', role: 'nurse', department: 'General Medicine', designation: '',
  joiningDate: '', salary: 0, address: '', emergencyContact: '',
  bankName: '', accountNumber: '', ifscCode: '', accountHolderName: '', reportingTo: '', employeeId: ''
};

const departments: Department[] = ['General Medicine', 'Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'Gynecology', 'Oncology', 'Dermatology', 'ENT', 'Ophthalmology', 'Psychiatry', 'Emergency', 'Surgery', 'Radiology', 'Pathology', 'Pharmacy', 'ICU', 'NICU', 'Administration', 'HR', 'Finance', 'Front Desk'];

// Mock data for new features
const mockPerformanceReviews: PerformanceReview[] = [
  { id: 'pr1', employeeId: 'EMP-001', employeeName: 'Dr. Anil Kapoor', reviewPeriod: 'Q4 2024', reviewDate: '2024-01-15', reviewerId: 'EMP-000', reviewerName: 'Dr. Kiranmai Reddy', ratings: [{ category: 'Clinical Skills', score: 9, maxScore: 10, comments: 'Excellent diagnostic abilities' }, { category: 'Patient Care', score: 9, maxScore: 10, comments: 'Outstanding bedside manner' }, { category: 'Teamwork', score: 8, maxScore: 10, comments: 'Good collaboration' }, { category: 'Punctuality', score: 9, maxScore: 10, comments: 'Always on time' }], overallScore: 87.5, status: 'completed', strengths: ['Expert in cardiology', 'Great with patients'], improvements: ['Documentation speed'], goals: ['Lead 2 research papers', 'Mentor junior doctors'] },
  { id: 'pr2', employeeId: 'EMP-020', employeeName: 'Priya Desai', reviewPeriod: 'Q4 2024', reviewDate: '2024-01-18', reviewerId: 'EMP-000', reviewerName: 'Dr. Kiranmai Reddy', ratings: [{ category: 'Nursing Skills', score: 9, maxScore: 10, comments: 'Highly skilled' }, { category: 'Patient Care', score: 10, maxScore: 10, comments: 'Exceptional care' }, { category: 'Teamwork', score: 9, maxScore: 10, comments: 'Great team player' }, { category: 'Emergency Response', score: 9, maxScore: 10, comments: 'Quick and efficient' }], overallScore: 92.5, status: 'acknowledged', strengths: ['ICU expertise', 'Leadership'], improvements: ['Delegation skills'], goals: ['Complete advanced certification', 'Train 5 new nurses'] },
];

const mockTrainings: Training[] = [
  { id: 't1', title: 'Advanced Cardiac Life Support (ACLS)', description: 'Comprehensive ACLS certification course', trainer: 'Dr. Cardiac Expert', startDate: '2024-02-15', endDate: '2024-02-17', duration: 16, type: 'mandatory', category: 'technical', participants: ['EMP-001', 'EMP-020', 'EMP-030'], maxParticipants: 20, status: 'upcoming', location: 'Training Room A', mode: 'offline' },
  { id: 't2', title: 'Patient Communication Excellence', description: 'Improve patient interaction skills', trainer: 'Communication Coach', startDate: '2024-02-10', endDate: '2024-02-10', duration: 4, type: 'optional', category: 'soft-skills', participants: ['EMP-030', 'EMP-040'], maxParticipants: 30, status: 'upcoming', location: 'Online', mode: 'online' },
  { id: 't3', title: 'HIPAA Compliance Training', description: 'Annual compliance refresher', trainer: 'Legal Team', startDate: '2024-01-20', endDate: '2024-01-20', duration: 2, type: 'mandatory', category: 'compliance', participants: [], maxParticipants: 100, status: 'completed', location: 'Auditorium', mode: 'hybrid' },
];

const mockShiftSchedules: ShiftSchedule[] = [
  { id: 's1', employeeId: 'EMP-020', employeeName: 'Priya Desai', date: '2024-02-01', shiftType: 'morning', startTime: '06:00', endTime: '14:00', department: 'ICU' },
  { id: 's2', employeeId: 'EMP-021', employeeName: 'Nurse Sharma', date: '2024-02-01', shiftType: 'afternoon', startTime: '14:00', endTime: '22:00', department: 'ICU' },
  { id: 's3', employeeId: 'EMP-022', employeeName: 'Nurse Patel', date: '2024-02-01', shiftType: 'night', startTime: '22:00', endTime: '06:00', department: 'ICU' },
];

const mockOnboardingTasks: OnboardingTask[] = [
  { id: 'ob1', employeeId: 'EMP-100', task: 'Complete ID verification', category: 'Documentation', assignedTo: 'HR Team', dueDate: '2024-02-05', status: 'completed' },
  { id: 'ob2', employeeId: 'EMP-100', task: 'Setup email and system access', category: 'IT Setup', assignedTo: 'IT Team', dueDate: '2024-02-06', status: 'in-progress' },
  { id: 'ob3', employeeId: 'EMP-100', task: 'Department orientation', category: 'Training', assignedTo: 'Department Head', dueDate: '2024-02-07', status: 'pending' },
  { id: 'ob4', employeeId: 'EMP-100', task: 'Safety training completion', category: 'Compliance', assignedTo: 'Safety Officer', dueDate: '2024-02-10', status: 'pending' },
];

const HR: React.FC = () => {
  const { employees, leaveRequests, updateLeaveRequest, addEmployee, updateEmployee } = useData();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('employees');
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showPerformanceModal, setShowPerformanceModal] = useState(false);
  const [showTrainingModal, setShowTrainingModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [selectedReview, setSelectedReview] = useState<PerformanceReview | null>(null);
  const [selectedTraining, setSelectedTraining] = useState<Training | null>(null);
  const [formData, setFormData] = useState<EmployeeFormData>(initialEmployeeForm);
  const [isEditing, setIsEditing] = useState(false);
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [shiftDate, setShiftDate] = useState(new Date().toISOString().split('T')[0]);

  // Permission checks
  const canCreate = user ? hasPermission(user.role, 'hr', 'create') : false;
  const canUpdate = user ? hasPermission(user.role, 'hr', 'update') : false;

  const pendingLeaves = leaveRequests.filter(l => l.status === 'pending');
  const activeEmployees = employees.filter(e => e.status === 'active');

  const filteredEmployees = useMemo(() => {
    return employees.filter(e => {
      const matchesSearch = e.name.toLowerCase().includes(search.toLowerCase()) || e.employeeId.toLowerCase().includes(search.toLowerCase()) || e.email.toLowerCase().includes(search.toLowerCase());
      const matchesDept = departmentFilter === 'all' || e.department === departmentFilter;
      const matchesStatus = statusFilter === 'all' || e.status === statusFilter;
      return matchesSearch && matchesDept && matchesStatus;
    }).sort((a, b) => new Date(b.joiningDate).getTime() - new Date(a.joiningDate).getTime());
  }, [employees, search, departmentFilter, statusFilter]);

  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);
  const paginatedEmployees = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredEmployees.slice(start, start + itemsPerPage);
  }, [filteredEmployees, currentPage, itemsPerPage]);

  const todayAttendance = mockAttendance.filter(a => a.date === attendanceDate);

  const attendanceSummary = useMemo(() => {
    const present = todayAttendance.filter(a => a.status === 'present').length;
    const absent = todayAttendance.filter(a => a.status === 'absent').length;
    const halfDay = todayAttendance.filter(a => a.status === 'half-day').length;
    const onLeave = todayAttendance.filter(a => a.status === 'on-leave').length;
    const totalHours = todayAttendance.reduce((sum, a) => sum + (a.workHours || 0), 0);
    const avgHours = todayAttendance.length > 0 ? (totalHours / todayAttendance.filter(a => a.workHours).length) : 0;
    return { present, absent, halfDay, onLeave, totalHours, avgHours };
  }, [todayAttendance]);

  const tabs = [
    { id: 'employees', label: 'Employees', count: employees.length, icon: <Users className="w-4 h-4" /> },
    { id: 'leaves', label: 'Leave Requests', count: pendingLeaves.length, icon: <Calendar className="w-4 h-4" /> },
    { id: 'attendance', label: 'Attendance', count: todayAttendance.length, icon: <Clock className="w-4 h-4" /> },
    { id: 'performance', label: 'Performance', count: mockPerformanceReviews.length, icon: <Target className="w-4 h-4" /> },
    { id: 'training', label: 'Training', count: mockTrainings.filter(t => t.status !== 'completed').length, icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'shifts', label: 'Shift Schedule', count: 0, icon: <Timer className="w-4 h-4" /> },
    { id: 'onboarding', label: 'Onboarding', count: mockOnboardingTasks.filter(t => t.status !== 'completed').length, icon: <ClipboardList className="w-4 h-4" /> },
    { id: 'documents', label: 'Documents', count: 0, icon: <FileText className="w-4 h-4" /> },
  ];

  const handleLeaveAction = (id: string, status: 'approved' | 'rejected') => {
    updateLeaveRequest(id, { status, approvedBy: 'HR Manager' });
  };

  const updateForm = (field: keyof EmployeeFormData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const generateEmployeeId = () => {
    const prefix = 'EMP';
    const num = String(employees.length + 1).padStart(3, '0');
    return `${prefix}-${num}`;
  };

  const handleAddEmployee = () => {
    const newEmployee: Employee = {
      id: `emp${Date.now()}`, employeeId: formData.employeeId || generateEmployeeId(),
      name: formData.name, email: formData.email, phone: formData.phone,
      role: formData.role, department: formData.department, designation: formData.designation,
      joiningDate: formData.joiningDate, salary: formData.salary, status: 'active',
      address: formData.address, emergencyContact: formData.emergencyContact,
      reportingTo: formData.reportingTo || undefined,
      bankDetails: { bankName: formData.bankName, accountNumber: formData.accountNumber, ifscCode: formData.ifscCode, accountHolderName: formData.accountHolderName },
      documents: []
    };
    addEmployee(newEmployee);
    setShowAddModal(false);
    setFormData(initialEmployeeForm);
  };

  const handleEditEmployee = () => {
    if (!selectedEmployee) return;
    updateEmployee(selectedEmployee.id, {
      name: formData.name, email: formData.email, phone: formData.phone,
      role: formData.role, department: formData.department, designation: formData.designation,
      salary: formData.salary, address: formData.address, emergencyContact: formData.emergencyContact,
      reportingTo: formData.reportingTo || undefined,
      bankDetails: { bankName: formData.bankName, accountNumber: formData.accountNumber, ifscCode: formData.ifscCode, accountHolderName: formData.accountHolderName }
    });
    setShowAddModal(false);
    setIsEditing(false);
    setSelectedEmployee(null);
    setFormData(initialEmployeeForm);
  };

  const openEditModal = (emp: Employee) => {
    setSelectedEmployee(emp);
    setFormData({
      name: emp.name, email: emp.email, phone: emp.phone, role: emp.role, department: emp.department,
      designation: emp.designation, joiningDate: emp.joiningDate, salary: emp.salary, address: emp.address,
      emergencyContact: emp.emergencyContact, bankName: emp.bankDetails.bankName, accountNumber: emp.bankDetails.accountNumber,
      ifscCode: emp.bankDetails.ifscCode, accountHolderName: emp.bankDetails.accountHolderName,
      reportingTo: emp.reportingTo || '', employeeId: emp.employeeId
    });
    setIsEditing(true);
    setShowAddModal(true);
  };

  const openViewModal = (emp: Employee) => {
    setSelectedEmployee(emp);
    setShowViewModal(true);
  };

  const roleOptions: { value: UserRole; label: string }[] = [
    { value: 'doctor', label: 'Doctor' }, { value: 'nurse', label: 'Nurse' }, { value: 'receptionist', label: 'Receptionist' },
    { value: 'lab_technician', label: 'Lab Technician' }, { value: 'pharmacist', label: 'Pharmacist' }, { value: 'radiologist', label: 'Radiologist' },
    { value: 'hr_manager', label: 'HR Manager' }, { value: 'finance_manager', label: 'Finance Manager' }, { value: 'admin', label: 'Admin' }
  ];

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-emerald-600 bg-emerald-50';
    if (score >= 75) return 'text-cyan-600 bg-cyan-50';
    if (score >= 60) return 'text-amber-600 bg-amber-50';
    return 'text-rose-600 bg-rose-50';
  };

  const getShiftColor = (shift: string) => {
    switch (shift) {
      case 'morning': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'afternoon': return 'bg-cyan-100 text-cyan-700 border-cyan-200';
      case 'night': return 'bg-violet-100 text-violet-700 border-violet-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6 animate-[fadeInUp_0.5s_ease-out]">
      {/* Premium Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-slate-800 via-slate-700 to-slate-600 bg-clip-text text-transparent">
            HR Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">Comprehensive workforce management • {employees.length} total employees</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary"><Download className="w-4 h-4" />Export Data</Button>
          {canCreate && <Button variant="secondary"><Upload className="w-4 h-4" />Import</Button>}
          {canCreate && (
            <Button onClick={() => { setIsEditing(false); setFormData({ ...initialEmployeeForm, employeeId: generateEmployeeId() }); setShowAddModal(true); }}>
              <UserPlus className="w-4 h-4" />Add Employee
            </Button>
          )}
        </div>
      </div>

      {/* Premium Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        <div className="group relative overflow-hidden rounded-xl p-4 bg-gradient-to-br from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/20 transition-all duration-300 hover:-translate-y-1">
          <div className="absolute top-0 right-0 w-16 h-16 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <UserCheck className="w-5 h-5 text-white/80 mb-1" />
            <p className="text-2xl font-bold text-white">{activeEmployees.length}</p>
            <p className="text-[10px] text-white/70 uppercase tracking-wider">Active</p>
          </div>
        </div>
        <div className="group relative overflow-hidden rounded-xl p-4 bg-gradient-to-br from-amber-500 to-orange-500 shadow-lg shadow-amber-500/20 transition-all duration-300 hover:-translate-y-1">
          <div className="absolute top-0 right-0 w-16 h-16 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <Calendar className="w-5 h-5 text-white/80 mb-1" />
            <p className="text-2xl font-bold text-white">{pendingLeaves.length}</p>
            <p className="text-[10px] text-white/70 uppercase tracking-wider">Pending Leaves</p>
          </div>
        </div>
        <div className="group relative overflow-hidden rounded-xl p-4 bg-gradient-to-br from-cyan-500 to-blue-500 shadow-lg shadow-cyan-500/20 transition-all duration-300 hover:-translate-y-1">
          <div className="absolute top-0 right-0 w-16 h-16 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <TrendingUp className="w-5 h-5 text-white/80 mb-1" />
            <p className="text-2xl font-bold text-white">{employees.filter(e => e.status === 'on-leave').length}</p>
            <p className="text-[10px] text-white/70 uppercase tracking-wider">On Leave</p>
          </div>
        </div>
        <div className="group relative overflow-hidden rounded-xl p-4 bg-gradient-to-br from-violet-500 to-purple-500 shadow-lg shadow-violet-500/20 transition-all duration-300 hover:-translate-y-1">
          <div className="absolute top-0 right-0 w-16 h-16 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <Award className="w-5 h-5 text-white/80 mb-1" />
            <p className="text-2xl font-bold text-white">{employees.filter(e => e.role === 'doctor').length}</p>
            <p className="text-[10px] text-white/70 uppercase tracking-wider">Doctors</p>
          </div>
        </div>
        <div className="group relative overflow-hidden rounded-xl p-4 bg-gradient-to-br from-rose-500 to-pink-500 shadow-lg shadow-rose-500/20 transition-all duration-300 hover:-translate-y-1">
          <div className="absolute top-0 right-0 w-16 h-16 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <Users className="w-5 h-5 text-white/80 mb-1" />
            <p className="text-2xl font-bold text-white">{employees.filter(e => e.role === 'nurse').length}</p>
            <p className="text-[10px] text-white/70 uppercase tracking-wider">Nurses</p>
          </div>
        </div>
        <div className="group relative overflow-hidden rounded-xl p-4 bg-gradient-to-br from-indigo-500 to-blue-500 shadow-lg shadow-indigo-500/20 transition-all duration-300 hover:-translate-y-1">
          <div className="absolute top-0 right-0 w-16 h-16 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <Target className="w-5 h-5 text-white/80 mb-1" />
            <p className="text-2xl font-bold text-white">{mockPerformanceReviews.filter(r => r.status === 'pending').length}</p>
            <p className="text-[10px] text-white/70 uppercase tracking-wider">Reviews Due</p>
          </div>
        </div>
        <div className="group relative overflow-hidden rounded-xl p-4 bg-gradient-to-br from-teal-500 to-emerald-500 shadow-lg shadow-teal-500/20 transition-all duration-300 hover:-translate-y-1">
          <div className="absolute top-0 right-0 w-16 h-16 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <GraduationCap className="w-5 h-5 text-white/80 mb-1" />
            <p className="text-2xl font-bold text-white">{mockTrainings.filter(t => t.status === 'upcoming').length}</p>
            <p className="text-[10px] text-white/70 uppercase tracking-wider">Trainings</p>
          </div>
        </div>
        <div className="group relative overflow-hidden rounded-xl p-4 bg-gradient-to-br from-slate-600 to-slate-700 shadow-lg shadow-slate-500/20 transition-all duration-300 hover:-translate-y-1">
          <div className="absolute top-0 right-0 w-16 h-16 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <ClipboardList className="w-5 h-5 text-white/80 mb-1" />
            <p className="text-2xl font-bold text-white">{mockOnboardingTasks.filter(t => t.status !== 'completed').length}</p>
            <p className="text-[10px] text-white/70 uppercase tracking-wider">Onboarding</p>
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
            
            {activeTab === 'employees' && (
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input type="text" placeholder="Search..." value={search} onChange={e => { setSearch(e.target.value); setCurrentPage(1); }} className="pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg w-44 focus:outline-none focus:border-cyan-500" />
                </div>
                <select value={departmentFilter} onChange={e => { setDepartmentFilter(e.target.value); setCurrentPage(1); }} className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-cyan-500">
                  <option value="all">All Depts</option>
                  {departments.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1); }} className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-cyan-500">
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="on-leave">On Leave</option>
                  <option value="resigned">Resigned</option>
                </select>
              </div>
            )}
            
            {activeTab === 'attendance' && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-600">Date:</span>
                <input type="date" value={attendanceDate} onChange={e => setAttendanceDate(e.target.value)} className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-cyan-500" />
              </div>
            )}

            {activeTab === 'shifts' && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-600">Week of:</span>
                <input type="date" value={shiftDate} onChange={e => setShiftDate(e.target.value)} className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-cyan-500" />
                <Button size="sm"><Plus className="w-3 h-3" />Add Shift</Button>
              </div>
            )}
          </div>
        </div>

        {/* Employees Tab */}
        {activeTab === 'employees' && (
          <div className="p-4">
            <div className="overflow-hidden rounded-xl border border-slate-200/60">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-slate-50 to-slate-100/50">
                    <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">Employee</th>
                    <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">ID</th>
                    <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">Role</th>
                    <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">Department</th>
                    <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">Contact</th>
                    <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">Joined</th>
                    <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedEmployees.map((emp) => (
                    <tr key={emp.id} className="group hover:bg-cyan-50/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500 to-cyan-600 flex items-center justify-center text-white font-bold text-sm shadow-md">{emp.name.charAt(0)}</div>
                          <div>
                            <p className="text-sm font-semibold text-slate-800">{emp.name}</p>
                            <p className="text-xs text-slate-500">{emp.designation}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3"><span className="text-xs font-mono font-semibold text-slate-600 bg-slate-100 px-2 py-1 rounded">{emp.employeeId}</span></td>
                      <td className="px-4 py-3"><Badge variant="cyan">{ROLE_DISPLAY_NAMES[emp.role]}</Badge></td>
                      <td className="px-4 py-3 text-sm text-slate-600">{emp.department}</td>
                      <td className="px-4 py-3">
                        <p className="text-xs text-slate-700">{emp.phone}</p>
                        <p className="text-xs text-slate-400">{emp.email}</p>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">{new Date(emp.joiningDate).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        <Badge variant={emp.status === 'active' ? 'success' : emp.status === 'on-leave' ? 'warning' : 'error'} dot>{emp.status}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button onClick={() => openViewModal(emp)} className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-600 hover:bg-cyan-50 transition-all"><Eye className="w-4 h-4" /></button>
                          {canUpdate && <button onClick={() => openEditModal(emp)} className="p-1.5 rounded-lg text-slate-400 hover:text-violet-600 hover:bg-violet-50 transition-all"><Edit className="w-4 h-4" /></button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredEmployees.length === 0 && (
              <div className="text-center py-12"><Users className="w-12 h-12 mx-auto mb-3 text-slate-300" /><p className="text-slate-500">No employees found</p></div>
            )}
            {filteredEmployees.length > 0 && (
              <Pagination currentPage={currentPage} totalPages={totalPages} totalItems={filteredEmployees.length} itemsPerPage={itemsPerPage} onPageChange={setCurrentPage} onItemsPerPageChange={(items) => { setItemsPerPage(items); setCurrentPage(1); }} />
            )}
          </div>
        )}

        {/* Leaves Tab */}
        {activeTab === 'leaves' && (
          <div className="p-4 space-y-3">
            {leaveRequests.length === 0 ? (
              <div className="text-center py-12"><Calendar className="w-12 h-12 mx-auto mb-3 text-slate-300" /><p className="text-slate-500">No leave requests</p></div>
            ) : (
              leaveRequests.map((leave) => (
                <div key={leave.id} className="group flex items-center justify-between p-4 bg-slate-50/80 rounded-xl border border-slate-100 hover:border-cyan-200 hover:shadow-md transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-md">
                      <Calendar className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">{leave.employeeName}</p>
                      <p className="text-xs text-slate-500"><span className="font-semibold text-cyan-600">{leave.leaveType}</span> • {leave.days} days</p>
                      <p className="text-xs text-slate-400">{new Date(leave.fromDate).toLocaleDateString()} → {new Date(leave.toDate).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-xs text-slate-500 max-w-[180px] truncate italic">"{leave.reason}"</p>
                    <Badge variant={leave.status === 'approved' ? 'success' : leave.status === 'rejected' ? 'error' : 'warning'} dot>{leave.status}</Badge>
                    {leave.status === 'pending' && (
                      <div className="flex gap-2">
                        <button onClick={() => handleLeaveAction(leave.id, 'approved')} className="p-2 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-all"><Check className="w-4 h-4" /></button>
                        <button onClick={() => handleLeaveAction(leave.id, 'rejected')} className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 transition-all"><X className="w-4 h-4" /></button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Attendance Tab */}
        {activeTab === 'attendance' && (
          <div className="p-4">
            <div className="grid grid-cols-6 gap-3 mb-4">
              <div className="p-3 bg-emerald-50 rounded-xl text-center border border-emerald-100">
                <p className="text-xl font-bold text-emerald-600">{attendanceSummary.present}</p>
                <p className="text-[10px] text-emerald-600 uppercase font-semibold">Present</p>
              </div>
              <div className="p-3 bg-rose-50 rounded-xl text-center border border-rose-100">
                <p className="text-xl font-bold text-rose-600">{attendanceSummary.absent}</p>
                <p className="text-[10px] text-rose-600 uppercase font-semibold">Absent</p>
              </div>
              <div className="p-3 bg-amber-50 rounded-xl text-center border border-amber-100">
                <p className="text-xl font-bold text-amber-600">{attendanceSummary.halfDay}</p>
                <p className="text-[10px] text-amber-600 uppercase font-semibold">Half Day</p>
              </div>
              <div className="p-3 bg-cyan-50 rounded-xl text-center border border-cyan-100">
                <p className="text-xl font-bold text-cyan-600">{attendanceSummary.onLeave}</p>
                <p className="text-[10px] text-cyan-600 uppercase font-semibold">On Leave</p>
              </div>
              <div className="p-3 bg-violet-50 rounded-xl text-center border border-violet-100">
                <p className="text-xl font-bold text-violet-600">{attendanceSummary.totalHours.toFixed(0)}</p>
                <p className="text-[10px] text-violet-600 uppercase font-semibold">Total Hours</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl text-center border border-slate-100">
                <p className="text-xl font-bold text-slate-600">{attendanceSummary.avgHours.toFixed(1)}</p>
                <p className="text-[10px] text-slate-600 uppercase font-semibold">Avg Hours</p>
              </div>
            </div>
            <div className="overflow-hidden rounded-xl border border-slate-200/60">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Employee</th>
                    <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Check In</th>
                    <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Check Out</th>
                    <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Work Hours</th>
                    <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {todayAttendance.map(att => (
                    <tr key={att.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3"><p className="text-sm font-medium text-slate-800">{att.employeeName}</p><p className="text-xs text-slate-500">{att.employeeId}</p></td>
                      <td className="px-4 py-3 text-sm text-slate-600">{att.checkIn || '-'}</td>
                      <td className="px-4 py-3 text-sm text-slate-600">{att.checkOut || '-'}</td>
                      <td className="px-4 py-3 text-sm font-medium text-slate-700">{att.workHours ? `${att.workHours}h` : '-'}</td>
                      <td className="px-4 py-3"><Badge variant={att.status === 'present' ? 'success' : att.status === 'absent' ? 'error' : att.status === 'half-day' ? 'warning' : 'info'}>{att.status}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Performance Tab */}
        {activeTab === 'performance' && (
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl border border-emerald-100">
                  <p className="text-xs text-slate-500">Avg Score</p>
                  <p className="text-xl font-bold text-emerald-600">{(mockPerformanceReviews.reduce((s, r) => s + r.overallScore, 0) / mockPerformanceReviews.length).toFixed(1)}%</p>
                </div>
                <div className="p-3 bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl border border-amber-100">
                  <p className="text-xs text-slate-500">Pending Reviews</p>
                  <p className="text-xl font-bold text-amber-600">{mockPerformanceReviews.filter(r => r.status === 'pending').length}</p>
                </div>
                <div className="p-3 bg-gradient-to-br from-cyan-50 to-blue-50 rounded-xl border border-cyan-100">
                  <p className="text-xs text-slate-500">Completed</p>
                  <p className="text-xl font-bold text-cyan-600">{mockPerformanceReviews.filter(r => r.status !== 'pending').length}</p>
                </div>
              </div>
              <Button><Target className="w-4 h-4" />New Review</Button>
            </div>
            <div className="space-y-3">
              {mockPerformanceReviews.map(review => (
                <div key={review.id} className="group p-4 bg-white rounded-xl border border-slate-200 hover:border-cyan-300 hover:shadow-lg transition-all cursor-pointer" onClick={() => { setSelectedReview(review); setShowPerformanceModal(true); }}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-lg">{review.employeeName.charAt(0)}</div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">{review.employeeName}</p>
                        <p className="text-xs text-slate-500">{review.reviewPeriod} • Reviewed by {review.reviewerName}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className={`px-4 py-2 rounded-xl font-bold text-lg ${getScoreColor(review.overallScore)}`}>{review.overallScore}%</div>
                      <Badge variant={review.status === 'completed' ? 'success' : review.status === 'acknowledged' ? 'info' : 'warning'}>{review.status}</Badge>
                      <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-cyan-500 group-hover:translate-x-1 transition-all" />
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    {review.ratings.slice(0, 4).map((r, i) => (
                      <div key={i} className="flex-1 p-2 bg-slate-50 rounded-lg">
                        <p className="text-[10px] text-slate-500 truncate">{r.category}</p>
                        <p className="text-sm font-bold text-slate-700">{r.score}/{r.maxScore}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Training Tab */}
        {activeTab === 'training' && (
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex gap-2">
                <Badge variant="info">{mockTrainings.filter(t => t.status === 'upcoming').length} Upcoming</Badge>
                <Badge variant="warning">{mockTrainings.filter(t => t.status === 'ongoing').length} Ongoing</Badge>
                <Badge variant="success">{mockTrainings.filter(t => t.status === 'completed').length} Completed</Badge>
              </div>
              <Button><GraduationCap className="w-4 h-4" />Schedule Training</Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {mockTrainings.map(training => (
                <div key={training.id} className="group p-4 bg-white rounded-xl border border-slate-200 hover:border-cyan-300 hover:shadow-lg transition-all cursor-pointer" onClick={() => { setSelectedTraining(training); setShowTrainingModal(true); }}>
                  <div className="flex items-start justify-between mb-3">
                    <div className={`p-2 rounded-lg ${training.category === 'technical' ? 'bg-blue-100 text-blue-600' : training.category === 'soft-skills' ? 'bg-violet-100 text-violet-600' : training.category === 'compliance' ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'}`}>
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <Badge variant={training.status === 'upcoming' ? 'info' : training.status === 'ongoing' ? 'warning' : 'success'}>{training.status}</Badge>
                  </div>
                  <h3 className="text-sm font-bold text-slate-800 mb-1">{training.title}</h3>
                  <p className="text-xs text-slate-500 mb-3 line-clamp-2">{training.description}</p>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{new Date(training.startDate).toLocaleDateString()}</span>
                    <span>{training.duration}h</span>
                    <span>{training.participants.length}/{training.maxParticipants}</span>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <Badge variant={training.type === 'mandatory' ? 'error' : 'neutral'}>{training.type}</Badge>
                    <Badge variant="neutral">{training.mode}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Shifts Tab */}
        {activeTab === 'shifts' && (
          <div className="p-4">
            <div className="grid grid-cols-7 gap-2 mb-4">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
                <div key={day} className={`p-3 rounded-xl text-center ${i === 0 ? 'bg-cyan-50 border-2 border-cyan-300' : 'bg-slate-50 border border-slate-200'}`}>
                  <p className="text-xs font-semibold text-slate-500">{day}</p>
                  <p className="text-sm font-bold text-slate-700">{new Date(new Date(shiftDate).setDate(new Date(shiftDate).getDate() + i)).getDate()}</p>
                </div>
              ))}
            </div>
            <div className="space-y-2">
              {mockShiftSchedules.map(shift => (
                <div key={shift.id} className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-200 hover:border-cyan-200 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-cyan-600 flex items-center justify-center text-white font-bold text-sm">{shift.employeeName.charAt(0)}</div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{shift.employeeName}</p>
                      <p className="text-xs text-slate-500">{shift.department}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-lg text-xs font-semibold border ${getShiftColor(shift.shiftType)}`}>{shift.shiftType}</span>
                    <span className="text-sm text-slate-600">{shift.startTime} - {shift.endTime}</span>
                    <button className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-600 hover:bg-cyan-50"><Edit className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Onboarding Tab */}
        {activeTab === 'onboarding' && (
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex gap-4">
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-100">
                  <p className="text-xs text-slate-500">Pending Tasks</p>
                  <p className="text-xl font-bold text-amber-600">{mockOnboardingTasks.filter(t => t.status === 'pending').length}</p>
                </div>
                <div className="p-3 bg-cyan-50 rounded-xl border border-cyan-100">
                  <p className="text-xs text-slate-500">In Progress</p>
                  <p className="text-xl font-bold text-cyan-600">{mockOnboardingTasks.filter(t => t.status === 'in-progress').length}</p>
                </div>
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                  <p className="text-xs text-slate-500">Completed</p>
                  <p className="text-xl font-bold text-emerald-600">{mockOnboardingTasks.filter(t => t.status === 'completed').length}</p>
                </div>
              </div>
              <Button><ClipboardList className="w-4 h-4" />New Onboarding</Button>
            </div>
            <div className="space-y-2">
              {mockOnboardingTasks.map(task => (
                <div key={task.id} className="flex items-center justify-between p-4 bg-white rounded-xl border border-slate-200 hover:border-cyan-200 transition-all">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${task.status === 'completed' ? 'bg-emerald-100 text-emerald-600' : task.status === 'in-progress' ? 'bg-cyan-100 text-cyan-600' : 'bg-amber-100 text-amber-600'}`}>
                      {task.status === 'completed' ? <CheckCircle className="w-5 h-5" /> : task.status === 'in-progress' ? <Activity className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{task.task}</p>
                      <p className="text-xs text-slate-500">{task.category} • Assigned to: {task.assignedTo}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-500">Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                    <Badge variant={task.status === 'completed' ? 'success' : task.status === 'in-progress' ? 'info' : 'warning'}>{task.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Documents Tab */}
        {activeTab === 'documents' && (
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-slate-500">Manage employee documents and policies</p>
              <Button><Upload className="w-4 h-4" />Upload Document</Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { name: 'Employee Handbook', type: 'Policy', size: '2.4 MB', date: '2024-01-15' },
                { name: 'Leave Policy', type: 'Policy', size: '1.2 MB', date: '2024-01-10' },
                { name: 'Code of Conduct', type: 'Policy', size: '890 KB', date: '2024-01-05' },
                { name: 'Safety Guidelines', type: 'Compliance', size: '3.1 MB', date: '2024-01-01' },
              ].map((doc, i) => (
                <div key={i} className="p-4 bg-white rounded-xl border border-slate-200 hover:border-cyan-200 hover:shadow-md transition-all cursor-pointer">
                  <div className="w-12 h-12 bg-gradient-to-br from-cyan-100 to-cyan-200 rounded-xl flex items-center justify-center mb-3">
                    <FileText className="w-6 h-6 text-cyan-600" />
                  </div>
                  <p className="text-sm font-semibold text-slate-800 mb-1">{doc.name}</p>
                  <p className="text-xs text-slate-500">{doc.type} • {doc.size}</p>
                  <p className="text-xs text-slate-400 mt-2">Updated: {doc.date}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Add/Edit Employee Modal */}
      <Modal isOpen={showAddModal} onClose={() => { setShowAddModal(false); setIsEditing(false); setFormData(initialEmployeeForm); }} title={isEditing ? 'Edit Employee' : 'Add New Employee'} size="lg">
        <div className="grid grid-cols-2 gap-4">
          <Input label="Employee ID" value={formData.employeeId} onChange={e => updateForm('employeeId', e.target.value)} disabled={isEditing} />
          <Input label="Full Name *" value={formData.name} onChange={e => updateForm('name', e.target.value)} />
          <Input label="Email *" type="email" value={formData.email} onChange={e => updateForm('email', e.target.value)} />
          <Input label="Phone *" value={formData.phone} onChange={e => updateForm('phone', e.target.value)} />
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Role *</label>
            <select value={formData.role} onChange={e => updateForm('role', e.target.value as UserRole)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-cyan-500">
              {roleOptions.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Department *</label>
            <select value={formData.department} onChange={e => updateForm('department', e.target.value as Department)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-cyan-500">
              {departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <Input label="Designation *" value={formData.designation} onChange={e => updateForm('designation', e.target.value)} />
          <Input label="Joining Date *" type="date" value={formData.joiningDate} onChange={e => updateForm('joiningDate', e.target.value)} />
          <Input label="Salary (₹) *" type="number" value={formData.salary} onChange={e => updateForm('salary', parseInt(e.target.value) || 0)} />
          <Input label="Reporting To" value={formData.reportingTo} onChange={e => updateForm('reportingTo', e.target.value)} />
          <div className="col-span-2">
            <Input label="Address" value={formData.address} onChange={e => updateForm('address', e.target.value)} />
          </div>
          <Input label="Emergency Contact" value={formData.emergencyContact} onChange={e => updateForm('emergencyContact', e.target.value)} />
        </div>
        <div className="mt-4 p-4 bg-slate-50 rounded-xl">
          <h4 className="text-sm font-semibold text-slate-700 mb-3">Bank Details</h4>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Bank Name" value={formData.bankName} onChange={e => updateForm('bankName', e.target.value)} />
            <Input label="Account Number" value={formData.accountNumber} onChange={e => updateForm('accountNumber', e.target.value)} />
            <Input label="IFSC Code" value={formData.ifscCode} onChange={e => updateForm('ifscCode', e.target.value)} />
            <Input label="Account Holder Name" value={formData.accountHolderName} onChange={e => updateForm('accountHolderName', e.target.value)} />
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
          <Button variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
          <Button onClick={isEditing ? handleEditEmployee : handleAddEmployee}>{isEditing ? 'Update Employee' : 'Add Employee'}</Button>
        </div>
      </Modal>

      {/* View Employee Modal */}
      <Modal isOpen={showViewModal} onClose={() => { setShowViewModal(false); setSelectedEmployee(null); }} title="Employee Details" size="lg">
        {selectedEmployee && (
          <div className="space-y-6">
            <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-cyan-50 to-teal-50 rounded-xl">
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-cyan-500 to-cyan-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg">{selectedEmployee.name.charAt(0)}</div>
              <div>
                <h3 className="text-lg font-bold text-slate-800">{selectedEmployee.name}</h3>
                <p className="text-sm text-slate-500">{selectedEmployee.designation} • {selectedEmployee.department}</p>
                <div className="flex gap-2 mt-2">
                  <Badge variant="cyan">{ROLE_DISPLAY_NAMES[selectedEmployee.role]}</Badge>
                  <Badge variant={selectedEmployee.status === 'active' ? 'success' : 'warning'}>{selectedEmployee.status}</Badge>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-slate-50 rounded-lg"><p className="text-xs text-slate-500">Employee ID</p><p className="text-sm font-semibold text-slate-800">{selectedEmployee.employeeId}</p></div>
              <div className="p-3 bg-slate-50 rounded-lg"><p className="text-xs text-slate-500">Joining Date</p><p className="text-sm font-semibold text-slate-800">{new Date(selectedEmployee.joiningDate).toLocaleDateString()}</p></div>
              <div className="p-3 bg-slate-50 rounded-lg"><p className="text-xs text-slate-500">Email</p><p className="text-sm font-semibold text-slate-800">{selectedEmployee.email}</p></div>
              <div className="p-3 bg-slate-50 rounded-lg"><p className="text-xs text-slate-500">Phone</p><p className="text-sm font-semibold text-slate-800">{selectedEmployee.phone}</p></div>
              <div className="p-3 bg-slate-50 rounded-lg"><p className="text-xs text-slate-500">Salary</p><p className="text-sm font-semibold text-slate-800">₹{selectedEmployee.salary.toLocaleString()}</p></div>
              <div className="p-3 bg-slate-50 rounded-lg"><p className="text-xs text-slate-500">Reporting To</p><p className="text-sm font-semibold text-slate-800">{selectedEmployee.reportingTo || 'N/A'}</p></div>
              <div className="col-span-2 p-3 bg-slate-50 rounded-lg"><p className="text-xs text-slate-500">Address</p><p className="text-sm font-semibold text-slate-800">{selectedEmployee.address}</p></div>
            </div>
            <div className="p-4 bg-slate-50 rounded-xl">
              <h4 className="text-sm font-semibold text-slate-700 mb-3">Bank Details</h4>
              <div className="grid grid-cols-2 gap-4">
                <div><p className="text-xs text-slate-500">Bank</p><p className="text-sm font-semibold text-slate-800">{selectedEmployee.bankDetails.bankName}</p></div>
                <div><p className="text-xs text-slate-500">Account</p><p className="text-sm font-semibold text-slate-800">{selectedEmployee.bankDetails.accountNumber}</p></div>
                <div><p className="text-xs text-slate-500">IFSC</p><p className="text-sm font-semibold text-slate-800">{selectedEmployee.bankDetails.ifscCode}</p></div>
                <div><p className="text-xs text-slate-500">Holder</p><p className="text-sm font-semibold text-slate-800">{selectedEmployee.bankDetails.accountHolderName}</p></div>
              </div>
            </div>
          </div>
        )}
      </Modal>


      {/* Performance Review Modal */}
      <Modal isOpen={showPerformanceModal} onClose={() => { setShowPerformanceModal(false); setSelectedReview(null); }} title="Performance Review Details" size="lg">
        {selectedReview && (
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-violet-50 to-purple-50 rounded-xl">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-xl font-bold shadow-lg">{selectedReview.employeeName.charAt(0)}</div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">{selectedReview.employeeName}</h3>
                  <p className="text-sm text-slate-500">{selectedReview.reviewPeriod} • Reviewed on {new Date(selectedReview.reviewDate).toLocaleDateString()}</p>
                </div>
              </div>
              <div className={`px-6 py-3 rounded-xl font-bold text-2xl ${getScoreColor(selectedReview.overallScore)}`}>{selectedReview.overallScore}%</div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-700 mb-3">Performance Ratings</h4>
              <div className="space-y-3">
                {selectedReview.ratings.map((rating, i) => (
                  <div key={i} className="p-3 bg-slate-50 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-slate-700">{rating.category}</span>
                      <span className="text-sm font-bold text-slate-800">{rating.score}/{rating.maxScore}</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div className="bg-gradient-to-r from-cyan-500 to-teal-500 h-2 rounded-full transition-all" style={{ width: `${(rating.score / rating.maxScore) * 100}%` }} />
                    </div>
                    {rating.comments && <p className="text-xs text-slate-500 mt-2 italic">"{rating.comments}"</p>}
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                <h4 className="text-sm font-semibold text-emerald-700 mb-2 flex items-center gap-2"><Star className="w-4 h-4" />Strengths</h4>
                <ul className="space-y-1">
                  {selectedReview.strengths.map((s, i) => (
                    <li key={i} className="text-sm text-slate-600 flex items-center gap-2"><CheckCircle className="w-3 h-3 text-emerald-500" />{s}</li>
                  ))}
                </ul>
              </div>
              <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
                <h4 className="text-sm font-semibold text-amber-700 mb-2 flex items-center gap-2"><AlertCircle className="w-4 h-4" />Areas for Improvement</h4>
                <ul className="space-y-1">
                  {selectedReview.improvements.map((s, i) => (
                    <li key={i} className="text-sm text-slate-600 flex items-center gap-2"><ChevronRight className="w-3 h-3 text-amber-500" />{s}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-4 bg-cyan-50 rounded-xl border border-cyan-100">
              <h4 className="text-sm font-semibold text-cyan-700 mb-2 flex items-center gap-2"><Target className="w-4 h-4" />Goals for Next Period</h4>
              <ul className="space-y-1">
                {selectedReview.goals.map((g, i) => (
                  <li key={i} className="text-sm text-slate-600 flex items-center gap-2"><Zap className="w-3 h-3 text-cyan-500" />{g}</li>
                ))}
              </ul>
            </div>

            <div className="flex justify-between items-center pt-4 border-t">
              <Badge variant={selectedReview.status === 'completed' ? 'success' : selectedReview.status === 'acknowledged' ? 'info' : 'warning'}>{selectedReview.status}</Badge>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => setShowPerformanceModal(false)}>Close</Button>
                <Button><Download className="w-4 h-4" />Export PDF</Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Training Detail Modal */}
      <Modal isOpen={showTrainingModal} onClose={() => { setShowTrainingModal(false); setSelectedTraining(null); }} title="Training Details" size="md">
        {selectedTraining && (
          <div className="space-y-6">
            <div className="p-4 bg-gradient-to-r from-cyan-50 to-teal-50 rounded-xl">
              <div className="flex items-start justify-between mb-3">
                <div className={`p-3 rounded-xl ${selectedTraining.category === 'technical' ? 'bg-blue-100 text-blue-600' : selectedTraining.category === 'soft-skills' ? 'bg-violet-100 text-violet-600' : selectedTraining.category === 'compliance' ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'}`}>
                  <GraduationCap className="w-6 h-6" />
                </div>
                <Badge variant={selectedTraining.status === 'upcoming' ? 'info' : selectedTraining.status === 'ongoing' ? 'warning' : 'success'}>{selectedTraining.status}</Badge>
              </div>
              <h3 className="text-lg font-bold text-slate-800">{selectedTraining.title}</h3>
              <p className="text-sm text-slate-500 mt-1">{selectedTraining.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-500">Trainer</p>
                <p className="text-sm font-semibold text-slate-800">{selectedTraining.trainer}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-500">Duration</p>
                <p className="text-sm font-semibold text-slate-800">{selectedTraining.duration} hours</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-500">Start Date</p>
                <p className="text-sm font-semibold text-slate-800">{new Date(selectedTraining.startDate).toLocaleDateString()}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-500">End Date</p>
                <p className="text-sm font-semibold text-slate-800">{new Date(selectedTraining.endDate).toLocaleDateString()}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-500">Location</p>
                <p className="text-sm font-semibold text-slate-800">{selectedTraining.location}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-500">Mode</p>
                <p className="text-sm font-semibold text-slate-800 capitalize">{selectedTraining.mode}</p>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-semibold text-slate-700">Participants</h4>
                <span className="text-sm text-slate-500">{selectedTraining.participants.length}/{selectedTraining.maxParticipants}</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2">
                <div className="bg-gradient-to-r from-cyan-500 to-teal-500 h-2 rounded-full transition-all" style={{ width: `${(selectedTraining.participants.length / selectedTraining.maxParticipants) * 100}%` }} />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant={selectedTraining.type === 'mandatory' ? 'error' : 'neutral'}>{selectedTraining.type}</Badge>
              <Badge variant="neutral">{selectedTraining.category}</Badge>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button variant="secondary" onClick={() => setShowTrainingModal(false)}>Close</Button>
              {selectedTraining.status === 'upcoming' && <Button><UserPlus className="w-4 h-4" />Enroll</Button>}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export { HR };

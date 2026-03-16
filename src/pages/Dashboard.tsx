import React from 'react';
import {
  Users, Calendar, BedDouble, AlertTriangle, Scissors, FlaskConical,
  Radio, IndianRupee, Package, Clock, Activity, TrendingUp, Sparkles,
  Stethoscope, Heart, FileText, CreditCard, Pill, TestTube, UserCheck,
  ClipboardList, DollarSign, Briefcase, Star, Award
} from 'lucide-react';
import { StatCard, Card } from '../components/ui';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { mockDashboardStats, mockRevenueData } from '../data/mockData';
import { UserRole } from '../types';

// Header component shared across all dashboards
const DashboardHeader: React.FC<{ title: string; subtitle: string }> = ({ title, subtitle }) => {
  const { user } = useAuth();
  return (
    <div className="flex items-center justify-between">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-slate-800 via-slate-700 to-slate-600 bg-clip-text text-transparent">
            {title}, {user?.name?.split(' ')[0]}
          </h1>
          <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
        </div>
        <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
      </div>
      <div className="flex items-center gap-3 px-4 py-2.5 bg-gradient-to-r from-slate-100 to-slate-50 rounded-xl border border-slate-200">
        <Clock className="w-4 h-4 text-cyan-600" />
        <span className="text-sm font-semibold text-slate-700">
          {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
        </span>
        <span className="text-xs text-slate-400">|</span>
        <span className="text-sm text-slate-500">
          {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
        </span>
      </div>
    </div>
  );
};

// Admin/Super Admin Dashboard
const AdminDashboard: React.FC = () => {
  const { appointments, emergencyCases, labTests, ipdAdmissions, surgeries } = useData();
  const todayAppointments = appointments.filter(a => a.date === new Date().toISOString().split('T')[0]);
  const pendingLabs = labTests.filter(t => t.status !== 'completed' && t.status !== 'cancelled');
  const activeSurgeries = surgeries.filter(s => s.status === 'in-progress' || s.status === 'scheduled');

  const stats = [
    { title: 'Total Patients', value: mockDashboardStats.totalPatients.toLocaleString(), icon: <Users className="w-5 h-5" />, color: 'cyan' as const },
    { title: "Today's OPD", value: todayAppointments.length, icon: <Calendar className="w-5 h-5" />, color: 'violet' as const },
    { title: 'Current IPD', value: ipdAdmissions.filter(a => a.status !== 'discharged').length, icon: <BedDouble className="w-5 h-5" />, color: 'indigo' as const },
    { title: 'Emergency Cases', value: emergencyCases.filter(e => e.status !== 'discharged').length, icon: <AlertTriangle className="w-5 h-5" />, color: 'rose' as const },
  ];

  const stats2 = [
    { title: 'Scheduled Surgeries', value: activeSurgeries.length, icon: <Scissors className="w-5 h-5" />, color: 'amber' as const },
    { title: 'Pending Lab Tests', value: pendingLabs.length, icon: <FlaskConical className="w-5 h-5" />, color: 'emerald' as const },
    { title: 'Pending Radiology', value: mockDashboardStats.pendingRadiology, icon: <Radio className="w-5 h-5" />, color: 'blue' as const },
    { title: "Today's Revenue", value: `₹${(mockDashboardStats.todayRevenue / 1000).toFixed(0)}K`, icon: <IndianRupee className="w-5 h-5" />, color: 'teal' as const },
  ];

  return (
    <div className="space-y-6 animate-[fadeInUp_0.5s_ease-out]">
      <DashboardHeader title="Welcome back" subtitle="Here's what's happening at the hospital today" />
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} style={{ animationDelay: `${i * 0.05}s` }} className="animate-[fadeInUp_0.5s_ease-out]">
            <StatCard title={stat.title} value={stat.value} icon={stat.icon} color={stat.color} />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats2.map((stat, i) => (
          <div key={i} style={{ animationDelay: `${(i + 4) * 0.05}s` }} className="animate-[fadeInUp_0.5s_ease-out]">
            <StatCard title={stat.title} value={stat.value} icon={stat.icon} color={stat.color} />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Today's Appointments" action={<span className="text-xs text-cyan-600 font-semibold cursor-pointer hover:text-cyan-700">View All →</span>} className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {todayAppointments.slice(0, 5).map((apt) => (
              <div key={apt.id} className="group flex items-center justify-between p-4 bg-gradient-to-r from-slate-50/80 to-white rounded-xl border border-slate-100 hover:border-cyan-200 hover:shadow-lg transition-all">
                <div className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full shadow-lg ${apt.status === 'completed' ? 'bg-emerald-500' : apt.status === 'in-progress' ? 'bg-amber-500 animate-pulse' : 'bg-cyan-500'}`} />
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{apt.patientName}</p>
                    <p className="text-xs text-slate-500">{apt.doctorName} • <span className="text-cyan-600">{apt.department}</span></p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-700">{apt.time}</p>
                  <p className="text-xs text-slate-400 capitalize">{apt.type}</p>
                </div>
              </div>
            ))}
            {todayAppointments.length === 0 && (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                <p className="text-slate-500">No appointments today</p>
              </div>
            )}
          </div>
        </Card>

        <Card title="Emergency Cases" action={<span className="text-xs text-rose-600 font-semibold cursor-pointer hover:text-rose-700">View All →</span>} className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {emergencyCases.filter(e => e.status !== 'discharged').slice(0, 5).map((em) => (
              <div key={em.id} className="group flex items-center justify-between p-4 bg-gradient-to-r from-slate-50/80 to-white rounded-xl border border-slate-100 hover:border-rose-200 hover:shadow-lg transition-all">
                <div className="flex items-center gap-4">
                  <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase ${
                    em.triageLevel === 'critical' ? 'bg-gradient-to-r from-rose-500 to-red-500 text-white' :
                    em.triageLevel === 'urgent' ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white' :
                    'bg-cyan-500 text-white'
                  }`}>{em.triageLevel}</span>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{em.patientName}</p>
                    <p className="text-xs text-slate-500">{em.chiefComplaint.slice(0, 35)}...</p>
                  </div>
                </div>
                <span className={`text-xs px-3 py-1.5 rounded-full font-semibold ${em.status === 'under-treatment' ? 'bg-amber-50 text-amber-700' : 'bg-cyan-50 text-cyan-700'}`}>{em.status}</span>
              </div>
            ))}
            {emergencyCases.filter(e => e.status !== 'discharged').length === 0 && (
              <div className="text-center py-8">
                <AlertTriangle className="w-12 h-12 text-emerald-300 mx-auto mb-2" />
                <p className="text-slate-500">No active emergency cases</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Revenue Trend (7 Days)" className="!p-0" padding="none">
          <div className="p-5">
            <div className="h-48 flex items-end justify-between gap-2 pt-4">
              {mockRevenueData.map((day, i) => {
                const maxRevenue = Math.max(...mockRevenueData.map(d => d.total));
                const height = (day.total / maxRevenue) * 100;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                    <div className="w-full rounded-t-lg relative overflow-hidden transition-all group-hover:scale-105" style={{ height: `${height}%` }}>
                      <div className="absolute inset-0 bg-gradient-to-t from-cyan-600 via-cyan-500 to-cyan-400 opacity-90" />
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500">{new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-sm text-slate-500">Total (7 days)</span>
              <span className="text-lg font-bold text-cyan-600">₹{(mockRevenueData.reduce((a, b) => a + b.total, 0) / 100000).toFixed(1)}L</span>
            </div>
          </div>
        </Card>

        <Card title="Bed Occupancy" className="!p-0" padding="none">
          <div className="p-5 space-y-5">
            {[
              { name: 'General Ward', occupied: 47, total: 60, color: 'cyan' },
              { name: 'ICU', occupied: 18, total: 20, color: 'rose' },
              { name: 'Private Rooms', occupied: 10, total: 15, color: 'violet' },
              { name: 'Maternity', occupied: 18, total: 25, color: 'amber' },
            ].map((ward) => {
              const percentage = (ward.occupied / ward.total) * 100;
              const colorClasses: Record<string, string> = { cyan: 'from-cyan-500 to-cyan-400', rose: 'from-rose-500 to-rose-400', violet: 'from-violet-500 to-violet-400', amber: 'from-amber-500 to-amber-400' };
              return (
                <div key={ward.name}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium text-slate-700">{ward.name}</span>
                    <span className="font-bold text-slate-800">{ward.occupied}/{ward.total}</span>
                  </div>
                  <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full bg-gradient-to-r ${colorClasses[ward.color]}`} style={{ width: `${percentage}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card title="Quick Stats" className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {[
              { icon: Activity, label: 'Staff on Duty', value: mockDashboardStats.staffOnDuty, color: 'emerald' },
              { icon: Package, label: 'Low Stock Items', value: mockDashboardStats.lowStockItems, color: 'amber' },
              { icon: IndianRupee, label: 'Pending Payments', value: `₹${(mockDashboardStats.pendingPayments / 100000).toFixed(1)}L`, color: 'rose' },
              { icon: TrendingUp, label: 'Bed Occupancy', value: `${mockDashboardStats.bedOccupancy}%`, color: 'cyan' },
            ].map((stat) => (
              <div key={stat.label} className={`flex items-center justify-between p-4 rounded-xl bg-${stat.color}-50 border border-${stat.color}-100`}>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br from-${stat.color}-500 to-${stat.color}-400 flex items-center justify-center`}>
                    <stat.icon className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-sm font-medium text-slate-700">{stat.label}</span>
                </div>
                <span className={`text-xl font-bold text-${stat.color}-600`}>{stat.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

// Doctor Dashboard
const DoctorDashboard: React.FC = () => {
  const { appointments, labTests } = useData();
  const { user } = useAuth();
  const todayAppointments = appointments.filter(a => a.date === new Date().toISOString().split('T')[0] && a.doctorName === user?.name);
  const myPendingLabs = labTests.filter(t => t.status === 'sample-collected' || t.status === 'processing');

  const stats = [
    { title: "Today's Patients", value: todayAppointments.length, icon: <Users className="w-5 h-5" />, color: 'cyan' as const },
    { title: 'Consultations Done', value: todayAppointments.filter(a => a.status === 'completed').length, icon: <Stethoscope className="w-5 h-5" />, color: 'emerald' as const },
    { title: 'Pending Reports', value: myPendingLabs.length, icon: <FileText className="w-5 h-5" />, color: 'amber' as const },
    { title: 'This Month Earnings', value: '₹1.2L', icon: <IndianRupee className="w-5 h-5" />, color: 'violet' as const },
  ];

  return (
    <div className="space-y-6 animate-[fadeInUp_0.5s_ease-out]">
      <DashboardHeader title="Good morning, Dr" subtitle="Here's your schedule for today" />
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} style={{ animationDelay: `${i * 0.05}s` }} className="animate-[fadeInUp_0.5s_ease-out]">
            <StatCard title={stat.title} value={stat.value} icon={stat.icon} color={stat.color} />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="My Appointments Today" action={<span className="text-xs text-cyan-600 font-semibold cursor-pointer">View All →</span>} className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {appointments.filter(a => a.date === new Date().toISOString().split('T')[0]).slice(0, 6).map((apt) => (
              <div key={apt.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-cyan-200 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-teal-500 flex items-center justify-center text-white font-bold text-sm">
                    {apt.patientName.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{apt.patientName}</p>
                    <p className="text-xs text-slate-500">{apt.type} • {apt.department}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-cyan-600">{apt.time}</p>
                  <span className={`text-xs px-2 py-1 rounded-full ${apt.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : apt.status === 'in-progress' ? 'bg-amber-100 text-amber-700' : 'bg-cyan-100 text-cyan-700'}`}>{apt.status}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Recent Lab Results" action={<span className="text-xs text-cyan-600 font-semibold cursor-pointer">View All →</span>} className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {labTests.slice(0, 5).map((test) => (
              <div key={test.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${test.status === 'completed' ? 'bg-emerald-100' : 'bg-amber-100'}`}>
                    <TestTube className={`w-5 h-5 ${test.status === 'completed' ? 'text-emerald-600' : 'text-amber-600'}`} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{test.patientName}</p>
                    <p className="text-xs text-slate-500">{test.testName}</p>
                  </div>
                </div>
                <span className={`text-xs px-3 py-1.5 rounded-full font-medium ${test.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{test.status}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card title="Weekly Performance" className="!p-0" padding="none">
        <div className="p-5 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Patients Seen', value: 45, icon: Users, color: 'cyan' },
            { label: 'Surgeries', value: 3, icon: Scissors, color: 'violet' },
            { label: 'Avg Rating', value: '4.8', icon: Star, color: 'amber' },
            { label: 'Revenue Generated', value: '₹85K', icon: TrendingUp, color: 'emerald' },
          ].map((item) => (
            <div key={item.label} className={`p-4 rounded-xl bg-${item.color}-50 border border-${item.color}-100 text-center`}>
              <item.icon className={`w-8 h-8 mx-auto mb-2 text-${item.color}-500`} />
              <p className={`text-2xl font-bold text-${item.color}-600`}>{item.value}</p>
              <p className="text-xs text-slate-500 mt-1">{item.label}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

// Nurse Dashboard
const NurseDashboard: React.FC = () => {
  const { ipdAdmissions, emergencyCases } = useData();
  const activeIPD = ipdAdmissions.filter(a => a.status !== 'discharged');

  const stats = [
    { title: 'Ward Patients', value: activeIPD.length, icon: <BedDouble className="w-5 h-5" />, color: 'cyan' as const },
    { title: 'Critical Patients', value: emergencyCases.filter(e => e.triageLevel === 'critical').length, icon: <AlertTriangle className="w-5 h-5" />, color: 'rose' as const },
    { title: 'Vitals Due', value: 8, icon: <Heart className="w-5 h-5" />, color: 'amber' as const },
    { title: 'Medications Due', value: 12, icon: <Pill className="w-5 h-5" />, color: 'violet' as const },
  ];

  return (
    <div className="space-y-6 animate-[fadeInUp_0.5s_ease-out]">
      <DashboardHeader title="Hello" subtitle="Here's your ward overview for today" />
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i}><StatCard title={stat.title} value={stat.value} icon={stat.icon} color={stat.color} /></div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Ward Patients" action={<span className="text-xs text-cyan-600 font-semibold cursor-pointer">View All →</span>} className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {activeIPD.slice(0, 5).map((patient) => (
              <div key={patient.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-teal-500 flex items-center justify-center text-white font-bold text-sm">
                    {patient.patientName.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{patient.patientName}</p>
                    <p className="text-xs text-slate-500">Bed: {patient.bedNumber} • {patient.department}</p>
                  </div>
                </div>
                <span className={`text-xs px-3 py-1.5 rounded-full font-medium ${patient.status === 'admitted' ? 'bg-cyan-100 text-cyan-700' : 'bg-emerald-100 text-emerald-700'}`}>{patient.status}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Upcoming Tasks" className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {[
              { time: '09:00 AM', task: 'Vitals check - Room 201', type: 'vitals', patient: 'Rajesh Kumar' },
              { time: '09:30 AM', task: 'Medication - Room 205', type: 'medication', patient: 'Priya Sharma' },
              { time: '10:00 AM', task: 'Dressing change - Room 203', type: 'procedure', patient: 'Amit Patel' },
              { time: '10:30 AM', task: 'IV check - Room 208', type: 'vitals', patient: 'Sunita Devi' },
              { time: '11:00 AM', task: 'Discharge prep - Room 210', type: 'discharge', patient: 'Mohan Lal' },
            ].map((task, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${task.type === 'vitals' ? 'bg-rose-100' : task.type === 'medication' ? 'bg-violet-100' : task.type === 'procedure' ? 'bg-amber-100' : 'bg-emerald-100'}`}>
                    {task.type === 'vitals' ? <Heart className="w-5 h-5 text-rose-600" /> : task.type === 'medication' ? <Pill className="w-5 h-5 text-violet-600" /> : task.type === 'procedure' ? <Scissors className="w-5 h-5 text-amber-600" /> : <UserCheck className="w-5 h-5 text-emerald-600" />}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{task.task}</p>
                    <p className="text-xs text-slate-500">{task.patient}</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-cyan-600">{task.time}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

// Receptionist Dashboard
const ReceptionistDashboard: React.FC = () => {
  const { appointments } = useData();
  const todayAppointments = appointments.filter(a => a.date === new Date().toISOString().split('T')[0]);

  const stats = [
    { title: "Today's Appointments", value: todayAppointments.length, icon: <Calendar className="w-5 h-5" />, color: 'cyan' as const },
    { title: 'Check-ins Done', value: todayAppointments.filter(a => a.status !== 'scheduled').length, icon: <UserCheck className="w-5 h-5" />, color: 'emerald' as const },
    { title: 'New Registrations', value: 5, icon: <Users className="w-5 h-5" />, color: 'violet' as const },
    { title: 'Bills Generated', value: 12, icon: <CreditCard className="w-5 h-5" />, color: 'amber' as const },
  ];

  return (
    <div className="space-y-6 animate-[fadeInUp_0.5s_ease-out]">
      <DashboardHeader title="Hello" subtitle="Here's your front desk overview" />
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i}><StatCard title={stat.title} value={stat.value} icon={stat.icon} color={stat.color} /></div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Upcoming Appointments" action={<span className="text-xs text-cyan-600 font-semibold cursor-pointer">View All →</span>} className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {todayAppointments.filter(a => a.status === 'scheduled' || a.status === 'confirmed').slice(0, 6).map((apt) => (
              <div key={apt.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-teal-500 flex items-center justify-center text-white font-bold text-sm">
                    {apt.patientName.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{apt.patientName}</p>
                    <p className="text-xs text-slate-500">{apt.doctorName} • {apt.department}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-cyan-600">{apt.time}</p>
                  <button className="text-xs px-3 py-1 bg-cyan-500 text-white rounded-full hover:bg-cyan-600 transition-colors">Check In</button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Quick Actions" className="!p-0" padding="none">
          <div className="p-5 grid grid-cols-2 gap-3">
            {[
              { label: 'New Patient', icon: Users, color: 'cyan' },
              { label: 'Book Appointment', icon: Calendar, color: 'violet' },
              { label: 'Generate Bill', icon: CreditCard, color: 'emerald' },
              { label: 'Patient Search', icon: FileText, color: 'amber' },
            ].map((action) => (
              <button key={action.label} className={`p-4 rounded-xl bg-${action.color}-50 border border-${action.color}-100 hover:shadow-lg transition-all text-center`}>
                <action.icon className={`w-8 h-8 mx-auto mb-2 text-${action.color}-500`} />
                <p className="text-sm font-semibold text-slate-700">{action.label}</p>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

// Lab Technician Dashboard
const LabTechDashboard: React.FC = () => {
  const { labTests } = useData();
  const pendingTests = labTests.filter(t => t.status === 'ordered' || t.status === 'sample-collected');
  const inProgressTests = labTests.filter(t => t.status === 'processing');

  const stats = [
    { title: 'Pending Tests', value: pendingTests.length, icon: <FlaskConical className="w-5 h-5" />, color: 'amber' as const },
    { title: 'In Progress', value: inProgressTests.length, icon: <TestTube className="w-5 h-5" />, color: 'cyan' as const },
    { title: 'Completed Today', value: labTests.filter(t => t.status === 'completed').length, icon: <FileText className="w-5 h-5" />, color: 'emerald' as const },
    { title: 'Samples to Collect', value: 4, icon: <ClipboardList className="w-5 h-5" />, color: 'violet' as const },
  ];

  return (
    <div className="space-y-6 animate-[fadeInUp_0.5s_ease-out]">
      <DashboardHeader title="Hello" subtitle="Here's your lab overview for today" />
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i}><StatCard title={stat.title} value={stat.value} icon={stat.icon} color={stat.color} /></div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Pending Tests" action={<span className="text-xs text-amber-600 font-semibold cursor-pointer">View All →</span>} className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {labTests.filter(t => t.status !== 'completed' && t.status !== 'cancelled').slice(0, 6).map((test) => (
              <div key={test.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${test.priority === 'urgent' ? 'bg-rose-100' : 'bg-cyan-100'}`}>
                    <TestTube className={`w-5 h-5 ${test.priority === 'urgent' ? 'text-rose-600' : 'text-cyan-600'}`} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{test.testName}</p>
                    <p className="text-xs text-slate-500">{test.patientName}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-xs px-2 py-1 rounded-full ${test.priority === 'urgent' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>{test.priority}</span>
                  <p className="text-xs text-slate-400 mt-1">{test.status}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Completed Today" action={<span className="text-xs text-emerald-600 font-semibold cursor-pointer">View All →</span>} className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {labTests.filter(t => t.status === 'completed').slice(0, 6).map((test) => (
              <div key={test.id} className="flex items-center justify-between p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{test.testName}</p>
                    <p className="text-xs text-slate-500">{test.patientName}</p>
                  </div>
                </div>
                <span className="text-xs px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-700 font-medium">Completed</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

// Pharmacist Dashboard
const PharmacistDashboard: React.FC = () => {
  const stats = [
    { title: 'Prescriptions Today', value: 28, icon: <FileText className="w-5 h-5" />, color: 'cyan' as const },
    { title: 'Pending Dispense', value: 8, icon: <Pill className="w-5 h-5" />, color: 'amber' as const },
    { title: 'Low Stock Items', value: mockDashboardStats.lowStockItems, icon: <Package className="w-5 h-5" />, color: 'rose' as const },
    { title: "Today's Sales", value: '₹45K', icon: <IndianRupee className="w-5 h-5" />, color: 'emerald' as const },
  ];

  return (
    <div className="space-y-6 animate-[fadeInUp_0.5s_ease-out]">
      <DashboardHeader title="Hello" subtitle="Here's your pharmacy overview" />
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i}><StatCard title={stat.title} value={stat.value} icon={stat.icon} color={stat.color} /></div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Pending Prescriptions" action={<span className="text-xs text-amber-600 font-semibold cursor-pointer">View All →</span>} className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {[
              { id: 1, patient: 'Rajesh Kumar', doctor: 'Dr. Anil Kapoor', items: 3, time: '10:30 AM' },
              { id: 2, patient: 'Priya Sharma', doctor: 'Dr. Meera Patel', items: 5, time: '10:45 AM' },
              { id: 3, patient: 'Amit Patel', doctor: 'Dr. Suresh Kumar', items: 2, time: '11:00 AM' },
              { id: 4, patient: 'Sunita Devi', doctor: 'Dr. Anil Kapoor', items: 4, time: '11:15 AM' },
            ].map((rx) => (
              <div key={rx.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{rx.patient}</p>
                    <p className="text-xs text-slate-500">{rx.doctor} • {rx.items} items</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-cyan-600">{rx.time}</p>
                  <button className="text-xs px-3 py-1 bg-cyan-500 text-white rounded-full hover:bg-cyan-600 transition-colors mt-1">Dispense</button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Low Stock Alert" action={<span className="text-xs text-rose-600 font-semibold cursor-pointer">View All →</span>} className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {[
              { name: 'Paracetamol 500mg', stock: 50, min: 100, category: 'Tablets' },
              { name: 'Amoxicillin 250mg', stock: 30, min: 80, category: 'Antibiotics' },
              { name: 'Omeprazole 20mg', stock: 25, min: 60, category: 'Tablets' },
              { name: 'Insulin Glargine', stock: 10, min: 25, category: 'Injectables' },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-rose-50 rounded-xl border border-rose-100">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center">
                    <Package className="w-5 h-5 text-rose-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{item.name}</p>
                    <p className="text-xs text-slate-500">{item.category}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-rose-600">{item.stock} left</p>
                  <p className="text-xs text-slate-400">Min: {item.min}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

// Radiologist Dashboard
const RadiologistDashboard: React.FC = () => {
  const stats = [
    { title: 'Pending Scans', value: mockDashboardStats.pendingRadiology, icon: <Radio className="w-5 h-5" />, color: 'amber' as const },
    { title: 'Reports Pending', value: 5, icon: <FileText className="w-5 h-5" />, color: 'rose' as const },
    { title: 'Completed Today', value: 12, icon: <UserCheck className="w-5 h-5" />, color: 'emerald' as const },
    { title: 'Urgent Cases', value: 2, icon: <AlertTriangle className="w-5 h-5" />, color: 'violet' as const },
  ];

  return (
    <div className="space-y-6 animate-[fadeInUp_0.5s_ease-out]">
      <DashboardHeader title="Hello, Dr" subtitle="Here's your radiology overview" />
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i}><StatCard title={stat.title} value={stat.value} icon={stat.icon} color={stat.color} /></div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Pending Scans" action={<span className="text-xs text-amber-600 font-semibold cursor-pointer">View All →</span>} className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {[
              { id: 1, patient: 'Rajesh Kumar', type: 'CT Scan - Chest', doctor: 'Dr. Anil Kapoor', priority: 'urgent' },
              { id: 2, patient: 'Priya Sharma', type: 'MRI - Brain', doctor: 'Dr. Meera Patel', priority: 'normal' },
              { id: 3, patient: 'Amit Patel', type: 'X-Ray - Spine', doctor: 'Dr. Suresh Kumar', priority: 'normal' },
              { id: 4, patient: 'Sunita Devi', type: 'Ultrasound - Abdomen', doctor: 'Dr. Anil Kapoor', priority: 'urgent' },
            ].map((scan) => (
              <div key={scan.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${scan.priority === 'urgent' ? 'bg-rose-100' : 'bg-cyan-100'}`}>
                    <Radio className={`w-5 h-5 ${scan.priority === 'urgent' ? 'text-rose-600' : 'text-cyan-600'}`} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{scan.patient}</p>
                    <p className="text-xs text-slate-500">{scan.type}</p>
                  </div>
                </div>
                <span className={`text-xs px-3 py-1.5 rounded-full font-medium ${scan.priority === 'urgent' ? 'bg-rose-100 text-rose-700' : 'bg-cyan-100 text-cyan-700'}`}>{scan.priority}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Reports to Review" action={<span className="text-xs text-rose-600 font-semibold cursor-pointer">View All →</span>} className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {[
              { id: 1, patient: 'Mohan Lal', type: 'CT Scan - Abdomen', status: 'Scan Complete' },
              { id: 2, patient: 'Kavita Singh', type: 'MRI - Knee', status: 'Scan Complete' },
              { id: 3, patient: 'Ravi Verma', type: 'X-Ray - Chest', status: 'Scan Complete' },
            ].map((report) => (
              <div key={report.id} className="flex items-center justify-between p-4 bg-amber-50 rounded-xl border border-amber-100">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{report.patient}</p>
                    <p className="text-xs text-slate-500">{report.type}</p>
                  </div>
                </div>
                <button className="text-xs px-3 py-1.5 bg-cyan-500 text-white rounded-full hover:bg-cyan-600 transition-colors">Write Report</button>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

// HR Manager Dashboard
const HRDashboard: React.FC = () => {
  const stats = [
    { title: 'Total Staff', value: 156, icon: <Users className="w-5 h-5" />, color: 'cyan' as const },
    { title: 'On Duty Today', value: mockDashboardStats.staffOnDuty, icon: <UserCheck className="w-5 h-5" />, color: 'emerald' as const },
    { title: 'Leave Requests', value: 8, icon: <Calendar className="w-5 h-5" />, color: 'amber' as const },
    { title: 'Open Positions', value: 5, icon: <Briefcase className="w-5 h-5" />, color: 'violet' as const },
  ];

  return (
    <div className="space-y-6 animate-[fadeInUp_0.5s_ease-out]">
      <DashboardHeader title="Hello" subtitle="Here's your HR overview" />
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i}><StatCard title={stat.title} value={stat.value} icon={stat.icon} color={stat.color} /></div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Pending Leave Requests" action={<span className="text-xs text-amber-600 font-semibold cursor-pointer">View All →</span>} className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {[
              { id: 1, name: 'Dr. Meera Patel', dept: 'Cardiology', type: 'Sick Leave', days: 2, from: 'Mar 15' },
              { id: 2, name: 'Rahul Sharma', dept: 'Reception', type: 'Casual Leave', days: 1, from: 'Mar 16' },
              { id: 3, name: 'Priya Desai', dept: 'ICU', type: 'Annual Leave', days: 5, from: 'Mar 20' },
              { id: 4, name: 'Suresh Kumar', dept: 'Lab', type: 'Casual Leave', days: 1, from: 'Mar 17' },
            ].map((leave) => (
              <div key={leave.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-teal-500 flex items-center justify-center text-white font-bold text-sm">
                    {leave.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{leave.name}</p>
                    <p className="text-xs text-slate-500">{leave.dept} • {leave.type} • {leave.days} day(s)</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="text-xs px-3 py-1.5 bg-emerald-500 text-white rounded-full hover:bg-emerald-600">Approve</button>
                  <button className="text-xs px-3 py-1.5 bg-rose-500 text-white rounded-full hover:bg-rose-600">Reject</button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Department Attendance" className="!p-0" padding="none">
          <div className="p-5 space-y-4">
            {[
              { dept: 'Doctors', present: 28, total: 32, color: 'cyan' },
              { dept: 'Nurses', present: 45, total: 50, color: 'rose' },
              { dept: 'Lab Staff', present: 12, total: 15, color: 'amber' },
              { dept: 'Admin', present: 18, total: 20, color: 'violet' },
            ].map((dept) => {
              const percentage = (dept.present / dept.total) * 100;
              const colorClasses: Record<string, string> = { cyan: 'from-cyan-500 to-cyan-400', rose: 'from-rose-500 to-rose-400', amber: 'from-amber-500 to-amber-400', violet: 'from-violet-500 to-violet-400' };
              return (
                <div key={dept.dept}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium text-slate-700">{dept.dept}</span>
                    <span className="font-bold text-slate-800">{dept.present}/{dept.total}</span>
                  </div>
                  <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full bg-gradient-to-r ${colorClasses[dept.color]}`} style={{ width: `${percentage}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
};

// Finance Manager Dashboard
const FinanceDashboard: React.FC = () => {
  const stats = [
    { title: "Today's Revenue", value: `₹${(mockDashboardStats.todayRevenue / 1000).toFixed(0)}K`, icon: <IndianRupee className="w-5 h-5" />, color: 'emerald' as const },
    { title: 'Pending Payments', value: `₹${(mockDashboardStats.pendingPayments / 100000).toFixed(1)}L`, icon: <CreditCard className="w-5 h-5" />, color: 'amber' as const },
    { title: 'Bills Generated', value: 45, icon: <FileText className="w-5 h-5" />, color: 'cyan' as const },
    { title: 'Collections', value: '₹2.8L', icon: <DollarSign className="w-5 h-5" />, color: 'violet' as const },
  ];

  return (
    <div className="space-y-6 animate-[fadeInUp_0.5s_ease-out]">
      <DashboardHeader title="Hello" subtitle="Here's your finance overview" />
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i}><StatCard title={stat.title} value={stat.value} icon={stat.icon} color={stat.color} /></div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Revenue Trend (7 Days)" className="!p-0" padding="none">
          <div className="p-5">
            <div className="h-48 flex items-end justify-between gap-2 pt-4">
              {mockRevenueData.map((day, i) => {
                const maxRevenue = Math.max(...mockRevenueData.map(d => d.total));
                const height = (day.total / maxRevenue) * 100;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                    <div className="w-full rounded-t-lg relative overflow-hidden transition-all group-hover:scale-105" style={{ height: `${height}%` }}>
                      <div className="absolute inset-0 bg-gradient-to-t from-emerald-600 via-emerald-500 to-emerald-400 opacity-90" />
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500">{new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-sm text-slate-500">Total (7 days)</span>
              <span className="text-lg font-bold text-emerald-600">₹{(mockRevenueData.reduce((a, b) => a + b.total, 0) / 100000).toFixed(1)}L</span>
            </div>
          </div>
        </Card>

        <Card title="Pending Payments" action={<span className="text-xs text-amber-600 font-semibold cursor-pointer">View All →</span>} className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {[
              { id: 1, patient: 'Rajesh Kumar', amount: 25000, days: 5, type: 'IPD' },
              { id: 2, patient: 'Priya Sharma', amount: 8500, days: 3, type: 'OPD' },
              { id: 3, patient: 'Amit Patel', amount: 45000, days: 7, type: 'Surgery' },
              { id: 4, patient: 'Sunita Devi', amount: 12000, days: 2, type: 'Lab' },
            ].map((payment) => (
              <div key={payment.id} className="flex items-center justify-between p-4 bg-amber-50 rounded-xl border border-amber-100">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{payment.patient}</p>
                    <p className="text-xs text-slate-500">{payment.type} • {payment.days} days overdue</p>
                  </div>
                </div>
                <p className="text-sm font-bold text-amber-600">₹{payment.amount.toLocaleString()}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

// Patient Dashboard
const PatientDashboard: React.FC = () => {
  useAuth(); // Keep for potential future use
  
  const stats = [
    { title: 'Upcoming Appointments', value: 2, icon: <Calendar className="w-5 h-5" />, color: 'cyan' as const },
    { title: 'Pending Reports', value: 1, icon: <FileText className="w-5 h-5" />, color: 'amber' as const },
    { title: 'Pending Bills', value: '₹2.5K', icon: <CreditCard className="w-5 h-5" />, color: 'rose' as const },
    { title: 'Loyalty Points', value: 450, icon: <Star className="w-5 h-5" />, color: 'violet' as const },
  ];

  return (
    <div className="space-y-6 animate-[fadeInUp_0.5s_ease-out]">
      <DashboardHeader title="Welcome" subtitle="Here's your health overview" />
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i}><StatCard title={stat.title} value={stat.value} icon={stat.icon} color={stat.color} /></div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="My Appointments" action={<span className="text-xs text-cyan-600 font-semibold cursor-pointer">Book New →</span>} className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {[
              { id: 1, doctor: 'Dr. Anil Kapoor', dept: 'Cardiology', date: 'Mar 15, 2024', time: '10:30 AM', status: 'confirmed' },
              { id: 2, doctor: 'Dr. Meera Patel', dept: 'General Medicine', date: 'Mar 22, 2024', time: '11:00 AM', status: 'scheduled' },
            ].map((apt) => (
              <div key={apt.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-500 flex items-center justify-center">
                    <Stethoscope className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{apt.doctor}</p>
                    <p className="text-xs text-slate-500">{apt.dept}</p>
                    <p className="text-xs text-cyan-600 font-medium mt-1">{apt.date} • {apt.time}</p>
                  </div>
                </div>
                <span className={`text-xs px-3 py-1.5 rounded-full font-medium ${apt.status === 'confirmed' ? 'bg-emerald-100 text-emerald-700' : 'bg-cyan-100 text-cyan-700'}`}>{apt.status}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Recent Reports" action={<span className="text-xs text-cyan-600 font-semibold cursor-pointer">View All →</span>} className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {[
              { id: 1, name: 'Complete Blood Count', date: 'Mar 10, 2024', status: 'ready', doctor: 'Dr. Anil Kapoor' },
              { id: 2, name: 'Lipid Profile', date: 'Mar 8, 2024', status: 'ready', doctor: 'Dr. Meera Patel' },
              { id: 3, name: 'Chest X-Ray', date: 'Mar 5, 2024', status: 'ready', doctor: 'Dr. Ashok Verma' },
            ].map((report) => (
              <div key={report.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{report.name}</p>
                    <p className="text-xs text-slate-500">{report.date} • {report.doctor}</p>
                  </div>
                </div>
                <button className="text-xs px-3 py-1.5 bg-cyan-500 text-white rounded-full hover:bg-cyan-600 transition-colors">Download</button>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Quick Actions" className="!p-0" padding="none">
          <div className="p-5 grid grid-cols-2 gap-3">
            {[
              { label: 'Book Appointment', icon: Calendar, color: 'cyan' },
              { label: 'View Reports', icon: FileText, color: 'emerald' },
              { label: 'Pay Bills', icon: CreditCard, color: 'violet' },
              { label: 'Telemedicine', icon: Activity, color: 'amber' },
            ].map((action) => (
              <button key={action.label} className={`p-4 rounded-xl bg-${action.color}-50 border border-${action.color}-100 hover:shadow-lg transition-all text-center`}>
                <action.icon className={`w-8 h-8 mx-auto mb-2 text-${action.color}-500`} />
                <p className="text-xs font-semibold text-slate-700">{action.label}</p>
              </button>
            ))}
          </div>
        </Card>

        <Card title="Health Summary" className="!p-0" padding="none">
          <div className="p-5 space-y-4">
            {[
              { label: 'Blood Pressure', value: '120/80', unit: 'mmHg', status: 'normal', color: 'emerald' },
              { label: 'Blood Sugar', value: '95', unit: 'mg/dL', status: 'normal', color: 'emerald' },
              { label: 'Heart Rate', value: '72', unit: 'bpm', status: 'normal', color: 'emerald' },
              { label: 'BMI', value: '24.5', unit: 'kg/m²', status: 'normal', color: 'emerald' },
            ].map((metric) => (
              <div key={metric.label} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <span className="text-sm text-slate-600">{metric.label}</span>
                <div className="text-right">
                  <span className="text-lg font-bold text-slate-800">{metric.value}</span>
                  <span className="text-xs text-slate-400 ml-1">{metric.unit}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Loyalty Rewards" className="!p-0" padding="none">
          <div className="p-5 text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
              <Award className="w-10 h-10 text-white" />
            </div>
            <p className="text-3xl font-bold text-violet-600">450</p>
            <p className="text-sm text-slate-500 mb-4">Loyalty Points</p>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden mb-2">
              <div className="h-full w-[45%] bg-gradient-to-r from-violet-500 to-purple-500 rounded-full" />
            </div>
            <p className="text-xs text-slate-400">550 more points to Gold tier</p>
            <button className="mt-4 px-4 py-2 bg-violet-500 text-white rounded-full text-sm font-medium hover:bg-violet-600 transition-colors">Redeem Points</button>
          </div>
        </Card>
      </div>
    </div>
  );
};

// Role to Dashboard mapping
const ROLE_DASHBOARDS: Record<UserRole, React.FC> = {
  super_admin: AdminDashboard,
  admin: AdminDashboard,
  doctor: DoctorDashboard,
  nurse: NurseDashboard,
  receptionist: ReceptionistDashboard,
  lab_technician: LabTechDashboard,
  pharmacist: PharmacistDashboard,
  radiologist: RadiologistDashboard,
  hr_manager: HRDashboard,
  finance_manager: FinanceDashboard,
  patient: PatientDashboard,
};

// Main Dashboard component
export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  
  // Get the appropriate dashboard based on user role
  const DashboardComponent = user?.role ? ROLE_DASHBOARDS[user.role] : AdminDashboard;
  
  return <DashboardComponent />;
};

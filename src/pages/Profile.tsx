import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Award, TrendingUp, Users, Calendar, Star, IndianRupee, FileText, 
  Briefcase, GraduationCap, Mail, BadgeCheck, Heart,
  Activity, Stethoscope, Download, Edit3, Camera, Clock,
  Building, Shield, CreditCard, Package, Pill, Radio, TestTube, UserCheck
} from 'lucide-react';
import { Card, Button } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { ROLE_DISPLAY_NAMES } from '../types/auth';
import { UserRole } from '../types';

// Profile Header Component - shared across all roles
const ProfileHeader: React.FC<{ roleColor: string }> = ({ roleColor }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const roleDisplayName = user?.role ? ROLE_DISPLAY_NAMES[user.role] : '';
  
  return (
    <div className={`bg-gradient-to-r ${roleColor} rounded-2xl p-6 mb-6 border border-slate-200`}>
      <div className="flex flex-col md:flex-row items-center gap-6">
        <div className="relative">
          <div className="w-24 h-24 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-slate-200">
            <span className="text-2xl font-bold text-cyan-600">{user?.name?.split(' ').map(n => n[0]).join('')}</span>
          </div>
          <button className="absolute -bottom-2 -right-2 w-8 h-8 bg-white rounded-lg shadow-sm border border-slate-200 flex items-center justify-center hover:bg-slate-50">
            <Camera className="w-4 h-4 text-slate-500" />
          </button>
        </div>
        <div className="text-center md:text-left flex-1">
          <div className="flex items-center justify-center md:justify-start gap-2 mb-1">
            <h2 className="text-xl font-bold text-slate-800">{user?.name}</h2>
            <BadgeCheck className="w-5 h-5 text-cyan-500" />
          </div>
          <p className="text-slate-600 font-medium mb-2">{roleDisplayName}</p>
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm text-slate-500">
            {user?.department && <span className="flex items-center gap-1"><Building className="w-4 h-4" /> {user.department}</span>}
            {user?.employeeId && <span className="flex items-center gap-1"><Briefcase className="w-4 h-4" /> {user.employeeId}</span>}
            <span className="flex items-center gap-1"><Mail className="w-4 h-4" /> {user?.email}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm"><Download className="w-4 h-4" /> Export</Button>
          <Button size="sm" onClick={() => navigate('/profile/edit')}><Edit3 className="w-4 h-4" /> Edit</Button>
        </div>
      </div>
    </div>
  );
};

// Doctor Profile
const DoctorProfile: React.FC = () => {
  const stats = [
    { label: 'Total Patients', value: '2,847', icon: Users, trend: '+12%' },
    { label: 'Consultations', value: '1,234', icon: Stethoscope, trend: '+8%' },
    { label: 'Surgeries', value: '156', icon: Activity, trend: '+5%' },
    { label: 'Rating', value: '4.9', icon: Star, trend: '+0.2' },
  ];
  const qualifications = [
    { degree: 'MBBS', institution: 'AIIMS Delhi', year: '2008' },
    { degree: 'MD (General Medicine)', institution: 'PGIMER Chandigarh', year: '2012' },
    { degree: 'DM (Cardiology)', institution: 'CMC Vellore', year: '2015' },
  ];
  const achievements = [
    { title: 'Best Doctor Award 2024', org: 'Indian Medical Association', date: 'Jan 2024' },
    { title: 'Excellence in Surgery', org: 'Maharashtra Medical Council', date: 'Dec 2023' },
    { title: '1000+ Successful Surgeries', org: 'Hospital Achievement', date: 'Nov 2023' },
  ];

  return (
    <div className="space-y-6">
      <ProfileHeader roleColor="from-slate-100 via-cyan-50 to-teal-50" />
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-4 rounded-xl border border-slate-200 hover:border-cyan-300 transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-slate-600" />
              </div>
              <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">{stat.trend}</span>
            </div>
            <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
            <p className="text-xs text-slate-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Qualifications" className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {qualifications.map((q, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="w-9 h-9 bg-cyan-100 rounded-lg flex items-center justify-center">
                  <GraduationCap className="w-4 h-4 text-cyan-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-700">{q.degree}</p>
                  <p className="text-xs text-slate-400">{q.institution}</p>
                </div>
                <span className="text-xs text-slate-400">{q.year}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Achievements" className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {achievements.map((a, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="w-9 h-9 bg-amber-100 rounded-lg flex items-center justify-center">
                  <Award className="w-4 h-4 text-amber-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-700">{a.title}</p>
                  <p className="text-xs text-slate-400">{a.org}</p>
                </div>
                <span className="text-xs text-slate-400">{a.date}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Specializations" className="!p-0" padding="none">
          <div className="p-5">
            <div className="flex flex-wrap gap-2">
              {['Interventional Cardiology', 'Heart Failure', 'Cardiac Imaging', 'Preventive Cardiology'].map((spec, i) => (
                <span key={i} className="px-3 py-2 bg-cyan-50 text-cyan-700 text-sm font-medium rounded-lg border border-cyan-100">{spec}</span>
              ))}
            </div>
          </div>
        </Card>

        <Card title="This Month Earnings" className="!p-0" padding="none">
          <div className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-3xl font-bold text-emerald-600">₹4.85L</p>
                <p className="text-sm text-slate-500">Total Earnings</p>
              </div>
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                <IndianRupee className="w-6 h-6 text-emerald-600" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm"><span className="text-slate-500">Consultations</span><span className="font-medium">₹2.85L</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-500">Surgeries</span><span className="font-medium">₹1.50L</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-500">Procedures</span><span className="font-medium">₹0.50L</span></div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

// Nurse Profile
const NurseProfile: React.FC = () => {
  const stats = [
    { label: 'Patients Cared', value: '1,245', icon: Heart },
    { label: 'Shifts Completed', value: '892', icon: Clock },
    { label: 'Ward Assignments', value: '156', icon: Building },
    { label: 'Rating', value: '4.8', icon: Star },
  ];

  return (
    <div className="space-y-6">
      <ProfileHeader roleColor="from-slate-100 via-rose-50 to-pink-50" />
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center mb-3">
              <stat.icon className="w-5 h-5 text-rose-600" />
            </div>
            <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
            <p className="text-xs text-slate-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Certifications" className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {[
              { cert: 'Registered Nurse (RN)', year: '2016' },
              { cert: 'ICU Specialization', year: '2018' },
              { cert: 'BLS Certification', year: '2023' },
              { cert: 'ACLS Certification', year: '2023' },
            ].map((c, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="flex items-center gap-3">
                  <BadgeCheck className="w-5 h-5 text-emerald-500" />
                  <span className="text-sm font-medium text-slate-700">{c.cert}</span>
                </div>
                <span className="text-xs text-slate-400">{c.year}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Skills" className="!p-0" padding="none">
          <div className="p-5">
            <div className="flex flex-wrap gap-2">
              {['Patient Care', 'Vital Monitoring', 'IV Administration', 'Wound Care', 'Emergency Response', 'Documentation'].map((skill, i) => (
                <span key={i} className="px-3 py-2 bg-rose-50 text-rose-700 text-sm font-medium rounded-lg border border-rose-100">{skill}</span>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

// Receptionist Profile
const ReceptionistProfile: React.FC = () => {
  const stats = [
    { label: 'Patients Registered', value: '5,420', icon: Users },
    { label: 'Appointments Booked', value: '8,234', icon: Calendar },
    { label: 'Bills Generated', value: '4,567', icon: CreditCard },
    { label: 'Rating', value: '4.7', icon: Star },
  ];

  return (
    <div className="space-y-6">
      <ProfileHeader roleColor="from-slate-100 via-amber-50 to-orange-50" />
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center mb-3">
              <stat.icon className="w-5 h-5 text-amber-600" />
            </div>
            <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
            <p className="text-xs text-slate-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Skills" className="!p-0" padding="none">
          <div className="p-5">
            <div className="flex flex-wrap gap-2">
              {['Patient Registration', 'Appointment Scheduling', 'Billing', 'Customer Service', 'Multi-tasking', 'Communication'].map((skill, i) => (
                <span key={i} className="px-3 py-2 bg-amber-50 text-amber-700 text-sm font-medium rounded-lg border border-amber-100">{skill}</span>
              ))}
            </div>
          </div>
        </Card>

        <Card title="Languages" className="!p-0" padding="none">
          <div className="p-5">
            <div className="flex flex-wrap gap-2">
              {['English', 'Hindi', 'Marathi', 'Gujarati'].map((lang, i) => (
                <span key={i} className="px-3 py-2 bg-slate-100 text-slate-700 text-sm font-medium rounded-lg border border-slate-200">{lang}</span>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

// Lab Technician Profile
const LabTechProfile: React.FC = () => {
  const stats = [
    { label: 'Tests Conducted', value: '12,456', icon: TestTube },
    { label: 'Reports Generated', value: '11,890', icon: FileText },
    { label: 'Samples Processed', value: '15,234', icon: Activity },
    { label: 'Accuracy Rate', value: '99.8%', icon: BadgeCheck },
  ];

  return (
    <div className="space-y-6">
      <ProfileHeader roleColor="from-slate-100 via-emerald-50 to-green-50" />
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center mb-3">
              <stat.icon className="w-5 h-5 text-emerald-600" />
            </div>
            <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
            <p className="text-xs text-slate-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Certifications" className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {[
              { cert: 'Medical Laboratory Technician', year: '2018' },
              { cert: 'Clinical Chemistry', year: '2019' },
              { cert: 'Hematology Specialist', year: '2020' },
            ].map((c, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="flex items-center gap-3">
                  <BadgeCheck className="w-5 h-5 text-emerald-500" />
                  <span className="text-sm font-medium text-slate-700">{c.cert}</span>
                </div>
                <span className="text-xs text-slate-400">{c.year}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Expertise" className="!p-0" padding="none">
          <div className="p-5">
            <div className="flex flex-wrap gap-2">
              {['Blood Analysis', 'Urinalysis', 'Microbiology', 'Biochemistry', 'Hematology', 'Quality Control'].map((skill, i) => (
                <span key={i} className="px-3 py-2 bg-emerald-50 text-emerald-700 text-sm font-medium rounded-lg border border-emerald-100">{skill}</span>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

// Pharmacist Profile
const PharmacistProfile: React.FC = () => {
  const stats = [
    { label: 'Prescriptions Filled', value: '28,456', icon: FileText },
    { label: 'Medicines Dispensed', value: '45,890', icon: Pill },
    { label: 'Inventory Managed', value: '2,500+', icon: Package },
    { label: 'Accuracy Rate', value: '99.9%', icon: BadgeCheck },
  ];

  return (
    <div className="space-y-6">
      <ProfileHeader roleColor="from-slate-100 via-blue-50 to-indigo-50" />
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center mb-3">
              <stat.icon className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
            <p className="text-xs text-slate-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Qualifications" className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {[
              { degree: 'B.Pharm', institution: 'Mumbai University', year: '2015' },
              { degree: 'M.Pharm (Clinical)', institution: 'NIPER', year: '2017' },
            ].map((q, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center">
                  <GraduationCap className="w-4 h-4 text-blue-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-700">{q.degree}</p>
                  <p className="text-xs text-slate-400">{q.institution}</p>
                </div>
                <span className="text-xs text-slate-400">{q.year}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Expertise" className="!p-0" padding="none">
          <div className="p-5">
            <div className="flex flex-wrap gap-2">
              {['Drug Dispensing', 'Inventory Management', 'Patient Counseling', 'Drug Interactions', 'Compounding', 'Regulatory Compliance'].map((skill, i) => (
                <span key={i} className="px-3 py-2 bg-blue-50 text-blue-700 text-sm font-medium rounded-lg border border-blue-100">{skill}</span>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

// Radiologist Profile
const RadiologistProfile: React.FC = () => {
  const stats = [
    { label: 'Scans Reviewed', value: '8,456', icon: Radio },
    { label: 'Reports Written', value: '8,234', icon: FileText },
    { label: 'Urgent Cases', value: '1,245', icon: Activity },
    { label: 'Accuracy Rate', value: '99.5%', icon: BadgeCheck },
  ];

  return (
    <div className="space-y-6">
      <ProfileHeader roleColor="from-slate-100 via-cyan-50 to-sky-50" />
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="w-10 h-10 rounded-xl bg-cyan-100 flex items-center justify-center mb-3">
              <stat.icon className="w-5 h-5 text-cyan-600" />
            </div>
            <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
            <p className="text-xs text-slate-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Qualifications" className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {[
              { degree: 'MBBS', institution: 'Grant Medical College', year: '2010' },
              { degree: 'MD (Radiology)', institution: 'KEM Hospital', year: '2014' },
              { degree: 'Fellowship (Interventional)', institution: 'Tata Memorial', year: '2016' },
            ].map((q, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="w-9 h-9 bg-cyan-100 rounded-lg flex items-center justify-center">
                  <GraduationCap className="w-4 h-4 text-cyan-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-700">{q.degree}</p>
                  <p className="text-xs text-slate-400">{q.institution}</p>
                </div>
                <span className="text-xs text-slate-400">{q.year}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Expertise" className="!p-0" padding="none">
          <div className="p-5">
            <div className="flex flex-wrap gap-2">
              {['CT Scan', 'MRI', 'X-Ray', 'Ultrasound', 'Mammography', 'Interventional Radiology'].map((skill, i) => (
                <span key={i} className="px-3 py-2 bg-cyan-50 text-cyan-700 text-sm font-medium rounded-lg border border-cyan-100">{skill}</span>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

// HR Manager Profile
const HRProfile: React.FC = () => {
  const stats = [
    { label: 'Employees Managed', value: '156', icon: Users },
    { label: 'Recruitments', value: '45', icon: UserCheck },
    { label: 'Training Sessions', value: '28', icon: GraduationCap },
    { label: 'Satisfaction Rate', value: '92%', icon: Star },
  ];

  return (
    <div className="space-y-6">
      <ProfileHeader roleColor="from-slate-100 via-orange-50 to-amber-50" />
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center mb-3">
              <stat.icon className="w-5 h-5 text-orange-600" />
            </div>
            <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
            <p className="text-xs text-slate-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Qualifications" className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {[
              { degree: 'MBA (HR)', institution: 'XLRI Jamshedpur', year: '2015' },
              { degree: 'SHRM Certification', institution: 'SHRM', year: '2018' },
            ].map((q, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="w-9 h-9 bg-orange-100 rounded-lg flex items-center justify-center">
                  <GraduationCap className="w-4 h-4 text-orange-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-700">{q.degree}</p>
                  <p className="text-xs text-slate-400">{q.institution}</p>
                </div>
                <span className="text-xs text-slate-400">{q.year}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Expertise" className="!p-0" padding="none">
          <div className="p-5">
            <div className="flex flex-wrap gap-2">
              {['Recruitment', 'Employee Relations', 'Payroll', 'Training', 'Compliance', 'Performance Management'].map((skill, i) => (
                <span key={i} className="px-3 py-2 bg-orange-50 text-orange-700 text-sm font-medium rounded-lg border border-orange-100">{skill}</span>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

// Finance Manager Profile
const FinanceProfile: React.FC = () => {
  const stats = [
    { label: 'Revenue Managed', value: '₹12Cr', icon: IndianRupee },
    { label: 'Bills Processed', value: '45,678', icon: FileText },
    { label: 'Collections', value: '₹8.5Cr', icon: TrendingUp },
    { label: 'Accuracy Rate', value: '99.9%', icon: BadgeCheck },
  ];

  return (
    <div className="space-y-6">
      <ProfileHeader roleColor="from-slate-100 via-emerald-50 to-teal-50" />
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center mb-3">
              <stat.icon className="w-5 h-5 text-emerald-600" />
            </div>
            <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
            <p className="text-xs text-slate-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Qualifications" className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {[
              { degree: 'CA', institution: 'ICAI', year: '2012' },
              { degree: 'MBA (Finance)', institution: 'IIM Bangalore', year: '2015' },
            ].map((q, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="w-9 h-9 bg-emerald-100 rounded-lg flex items-center justify-center">
                  <GraduationCap className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-700">{q.degree}</p>
                  <p className="text-xs text-slate-400">{q.institution}</p>
                </div>
                <span className="text-xs text-slate-400">{q.year}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Expertise" className="!p-0" padding="none">
          <div className="p-5">
            <div className="flex flex-wrap gap-2">
              {['Financial Planning', 'Budgeting', 'Revenue Cycle', 'Compliance', 'Audit', 'Cost Control'].map((skill, i) => (
                <span key={i} className="px-3 py-2 bg-emerald-50 text-emerald-700 text-sm font-medium rounded-lg border border-emerald-100">{skill}</span>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

// Admin Profile
const AdminProfile: React.FC = () => {
  const stats = [
    { label: 'Total Staff', value: '156', icon: Users },
    { label: 'Departments', value: '12', icon: Building },
    { label: 'Daily Operations', value: '500+', icon: Activity },
    { label: 'System Uptime', value: '99.9%', icon: Shield },
  ];

  return (
    <div className="space-y-6">
      <ProfileHeader roleColor="from-slate-100 via-violet-50 to-purple-50" />
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center mb-3">
              <stat.icon className="w-5 h-5 text-violet-600" />
            </div>
            <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
            <p className="text-xs text-slate-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Responsibilities" className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {[
              'Hospital Operations Management',
              'Staff Coordination',
              'Quality Assurance',
              'Regulatory Compliance',
              'Strategic Planning',
            ].map((resp, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
                <BadgeCheck className="w-5 h-5 text-violet-500" />
                <span className="text-sm font-medium text-slate-700">{resp}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Access Permissions" className="!p-0" padding="none">
          <div className="p-5">
            <div className="flex flex-wrap gap-2">
              {['Full System Access', 'User Management', 'Reports', 'Settings', 'Audit Logs', 'All Modules'].map((perm, i) => (
                <span key={i} className="px-3 py-2 bg-violet-50 text-violet-700 text-sm font-medium rounded-lg border border-violet-100">{perm}</span>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

// Patient Profile
const PatientProfile: React.FC = () => {
  const stats = [
    { label: 'Total Visits', value: '24', icon: Calendar },
    { label: 'Lab Reports', value: '18', icon: FileText },
    { label: 'Prescriptions', value: '32', icon: Pill },
    { label: 'Loyalty Points', value: '450', icon: Star },
  ];

  return (
    <div className="space-y-6">
      <ProfileHeader roleColor="from-slate-100 via-teal-50 to-cyan-50" />
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="w-10 h-10 rounded-xl bg-teal-100 flex items-center justify-center mb-3">
              <stat.icon className="w-5 h-5 text-teal-600" />
            </div>
            <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
            <p className="text-xs text-slate-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Personal Information" className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {[
              { label: 'Patient ID', value: 'PAT-2024-001234' },
              { label: 'Blood Group', value: 'O+' },
              { label: 'Date of Birth', value: 'Jan 15, 1985' },
              { label: 'Phone', value: '+91 98765 43210' },
              { label: 'Emergency Contact', value: '+91 98765 43211' },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-sm text-slate-500">{item.label}</span>
                <span className="text-sm font-medium text-slate-700">{item.value}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Health Summary" className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {[
              { label: 'Blood Pressure', value: '120/80 mmHg', status: 'normal' },
              { label: 'Blood Sugar', value: '95 mg/dL', status: 'normal' },
              { label: 'Heart Rate', value: '72 bpm', status: 'normal' },
              { label: 'BMI', value: '24.5 kg/m²', status: 'normal' },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-sm text-slate-500">{item.label}</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-slate-700">{item.value}</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Allergies & Conditions" className="!p-0" padding="none">
          <div className="p-5">
            <div className="mb-4">
              <p className="text-xs text-slate-500 mb-2">Allergies</p>
              <div className="flex flex-wrap gap-2">
                {['Penicillin', 'Dust'].map((allergy, i) => (
                  <span key={i} className="px-3 py-1 bg-rose-50 text-rose-700 text-sm font-medium rounded-full border border-rose-100">{allergy}</span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-2">Chronic Conditions</p>
              <div className="flex flex-wrap gap-2">
                {['Hypertension (Controlled)'].map((cond, i) => (
                  <span key={i} className="px-3 py-1 bg-amber-50 text-amber-700 text-sm font-medium rounded-full border border-amber-100">{cond}</span>
                ))}
              </div>
            </div>
          </div>
        </Card>

        <Card title="Insurance" className="!p-0" padding="none">
          <div className="p-5 space-y-3">
            {[
              { label: 'Provider', value: 'Star Health Insurance' },
              { label: 'Policy Number', value: 'SHI-2024-567890' },
              { label: 'Coverage', value: '₹5,00,000' },
              { label: 'Valid Till', value: 'Dec 31, 2024' },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-sm text-slate-500">{item.label}</span>
                <span className="text-sm font-medium text-slate-700">{item.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

// Role to Profile mapping
const ROLE_PROFILES: Record<UserRole, React.FC> = {
  super_admin: AdminProfile,
  admin: AdminProfile,
  doctor: DoctorProfile,
  nurse: NurseProfile,
  receptionist: ReceptionistProfile,
  lab_technician: LabTechProfile,
  pharmacist: PharmacistProfile,
  radiologist: RadiologistProfile,
  hr_manager: HRProfile,
  finance_manager: FinanceProfile,
  patient: PatientProfile,
};

// Main Profile component
export const Profile: React.FC = () => {
  const { user } = useAuth();
  
  const ProfileComponent = user?.role ? ROLE_PROFILES[user.role] : AdminProfile;
  
  return (
    <div className="space-y-6 animate-[fadeInUp_0.5s_ease-out]">
      <div>
        <h1 className="text-xl font-bold text-slate-800">My Profile</h1>
        <p className="text-sm text-slate-500">View and manage your profile information</p>
      </div>
      <ProfileComponent />
    </div>
  );
};

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User, Calendar, FileText, CreditCard, Heart, Clock, Download, Eye,
  Bell, Settings, Star, Gift, Phone, Video, MessageSquare, ChevronRight,
  Activity, Thermometer, Droplets, TrendingUp, TrendingDown, Minus, History
} from 'lucide-react';
import { Card, Badge, Button, Modal } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

// Health metrics history type
interface HealthMetric {
  date: string;
  bp: { systolic: number; diastolic: number };
  pulse: number;
  weight: number;
  bloodSugar: number;
  spo2: number;
  temperature: number;
}

export const PatientPortal: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { appointments, bills, labTests } = useData();
  const [, _setActiveTab] = useState('overview');
  const [showHealthHistoryModal, setShowHealthHistoryModal] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState<string>('bp');

  // Mock patient data
  const patientData = {
    name: user?.name || 'Patient',
    uhid: 'UHID001234',
    phone: '+91 98765 43210',
    email: user?.email || 'patient@example.com',
    bloodGroup: 'B+',
    loyaltyPoints: 2500,
    loyaltyTier: 'Gold',
  };

  // Mock health metrics history (last 10 readings)
  const healthHistory: HealthMetric[] = [
    { date: '2024-01-15', bp: { systolic: 122, diastolic: 78 }, pulse: 72, weight: 68.5, bloodSugar: 98, spo2: 98, temperature: 98.4 },
    { date: '2024-01-08', bp: { systolic: 118, diastolic: 76 }, pulse: 70, weight: 68.8, bloodSugar: 102, spo2: 97, temperature: 98.6 },
    { date: '2024-01-01', bp: { systolic: 125, diastolic: 82 }, pulse: 75, weight: 69.2, bloodSugar: 105, spo2: 98, temperature: 98.2 },
    { date: '2023-12-25', bp: { systolic: 120, diastolic: 80 }, pulse: 68, weight: 69.0, bloodSugar: 95, spo2: 99, temperature: 98.4 },
    { date: '2023-12-18', bp: { systolic: 128, diastolic: 84 }, pulse: 78, weight: 69.5, bloodSugar: 110, spo2: 97, temperature: 98.8 },
    { date: '2023-12-11', bp: { systolic: 124, diastolic: 80 }, pulse: 74, weight: 69.8, bloodSugar: 108, spo2: 98, temperature: 98.6 },
    { date: '2023-12-04', bp: { systolic: 126, diastolic: 82 }, pulse: 76, weight: 70.0, bloodSugar: 112, spo2: 97, temperature: 98.4 },
    { date: '2023-11-27', bp: { systolic: 130, diastolic: 85 }, pulse: 80, weight: 70.5, bloodSugar: 115, spo2: 96, temperature: 99.0 },
    { date: '2023-11-20', bp: { systolic: 128, diastolic: 84 }, pulse: 78, weight: 70.2, bloodSugar: 118, spo2: 97, temperature: 98.6 },
    { date: '2023-11-13', bp: { systolic: 132, diastolic: 86 }, pulse: 82, weight: 71.0, bloodSugar: 120, spo2: 96, temperature: 98.8 },
  ];

  const latestMetrics = healthHistory[0];
  const previousMetrics = healthHistory[1];

  // Calculate trend
  const getTrend = (current: number, previous: number) => {
    const diff = current - previous;
    if (Math.abs(diff) < 2) return { icon: <Minus className="w-3 h-3" />, color: 'text-slate-500', label: 'Stable' };
    if (diff > 0) return { icon: <TrendingUp className="w-3 h-3" />, color: 'text-rose-500', label: 'Up' };
    return { icon: <TrendingDown className="w-3 h-3" />, color: 'text-emerald-500', label: 'Down' };
  };

  // Filter patient's own data
  const myAppointments = appointments.filter(a => a.patientName === user?.name || a.patientId === 'p1');
  const myBills = bills.filter(b => b.patientName === user?.name || b.patientUHID === 'UHID001234');
  const myLabTests = labTests.filter(t => t.patientName === user?.name || t.patientId === 'p1');

  const upcomingAppointments = myAppointments.filter(a => a.status === 'scheduled' || a.status === 'confirmed').slice(0, 3);
  const pendingBills = myBills.filter(b => b.status === 'pending' || b.status === 'partial').slice(0, 3);
  const recentReports = myLabTests.filter(t => t.status === 'completed').slice(0, 5);

  // tabs available for future use
  void [
    { id: 'overview', label: 'Overview' },
    { id: 'appointments', label: 'Appointments' },
    { id: 'records', label: 'Medical Records' },
    { id: 'bills', label: 'Bills & Payments' },
    { id: 'prescriptions', label: 'Prescriptions' },
  ];

  const quickActions = [
    { icon: <Calendar className="w-5 h-5" />, label: 'Book Appointment', color: 'bg-blue-500', action: () => navigate('/appointments') },
    { icon: <Video className="w-5 h-5" />, label: 'Video Consult', color: 'bg-purple-500', action: () => navigate('/telemedicine/book') },
    { icon: <FileText className="w-5 h-5" />, label: 'View Reports', color: 'bg-emerald-500', action: () => navigate('/laboratory') },
    { icon: <CreditCard className="w-5 h-5" />, label: 'Pay Bills', color: 'bg-rose-500', action: () => navigate('/billing') },
    { icon: <MessageSquare className="w-5 h-5" />, label: 'Chat Support', color: 'bg-amber-500', action: () => navigate('/communications') },
    { icon: <Gift className="w-5 h-5" />, label: 'Health Packages', color: 'bg-teal-500', action: () => navigate('/health-packages') },
  ];

  const healthPackages = [
    { id: 'hp1', name: 'Full Body Checkup', tests: 65, price: 2999, originalPrice: 5999 },
    { id: 'hp2', name: 'Cardiac Health', tests: 25, price: 3499, originalPrice: 6999 },
    { id: 'hp3', name: 'Diabetes Care', tests: 18, price: 1499, originalPrice: 2999 },
    { id: 'hp4', name: 'Women Wellness', tests: 45, price: 3999, originalPrice: 7999 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center text-white text-xl font-bold">
            {patientData.name.charAt(0)}
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">Welcome, {patientData.name}</h1>
            <p className="text-sm text-slate-500">UHID: {patientData.uhid} • {patientData.bloodGroup}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="flex items-center gap-1 text-amber-500">
              <Star className="w-4 h-4 fill-current" />
              <span className="font-bold">{patientData.loyaltyPoints}</span>
              <span className="text-sm text-slate-500">points</span>
            </div>
            <Badge variant="warning">{patientData.loyaltyTier} Member</Badge>
          </div>
          <button className="p-2 hover:bg-slate-100 rounded-lg relative">
            <Bell className="w-5 h-5 text-slate-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full"></span>
          </button>
          <button className="p-2 hover:bg-slate-100 rounded-lg">
            <Settings className="w-5 h-5 text-slate-600" />
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-6 gap-4">
        {quickActions.map((action, idx) => (
          <button key={idx} onClick={action.action} className="p-4 bg-white rounded-xl border border-slate-200 hover:border-primary-300 hover:shadow-md transition-all text-center group">
            <div className={`w-12 h-12 ${action.color} rounded-xl flex items-center justify-center text-white mx-auto mb-2 group-hover:scale-110 transition-transform`}>
              {action.icon}
            </div>
            <span className="text-sm font-medium text-slate-700">{action.label}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="col-span-2 space-y-6">
          {/* Health Summary Card */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-slate-800">Health Summary</h3>
                <p className="text-xs text-slate-500">Last updated: {new Date(latestMetrics.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => navigate('/patient/health-history')}>
                <History className="w-4 h-4" />View History
              </Button>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {/* Blood Pressure */}
              <div className="p-4 bg-gradient-to-br from-rose-50 to-pink-50 rounded-xl border border-rose-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 bg-rose-100 rounded-lg flex items-center justify-center">
                    <Heart className="w-5 h-5 text-rose-600" />
                  </div>
                  <div className={`flex items-center gap-1 text-xs ${getTrend(latestMetrics.bp.systolic, previousMetrics.bp.systolic).color}`}>
                    {getTrend(latestMetrics.bp.systolic, previousMetrics.bp.systolic).icon}
                    {getTrend(latestMetrics.bp.systolic, previousMetrics.bp.systolic).label}
                  </div>
                </div>
                <p className="text-2xl font-bold text-slate-800">{latestMetrics.bp.systolic}/{latestMetrics.bp.diastolic}</p>
                <p className="text-xs text-slate-500">Blood Pressure (mmHg)</p>
              </div>

              {/* Pulse */}
              <div className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border border-blue-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Activity className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className={`flex items-center gap-1 text-xs ${getTrend(latestMetrics.pulse, previousMetrics.pulse).color}`}>
                    {getTrend(latestMetrics.pulse, previousMetrics.pulse).icon}
                    {getTrend(latestMetrics.pulse, previousMetrics.pulse).label}
                  </div>
                </div>
                <p className="text-2xl font-bold text-slate-800">{latestMetrics.pulse}</p>
                <p className="text-xs text-slate-500">Pulse (bpm)</p>
              </div>

              {/* SpO2 */}
              <div className="p-4 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl border border-emerald-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                    <Droplets className="w-5 h-5 text-emerald-600" />
                  </div>
                  <Badge variant="success">Normal</Badge>
                </div>
                <p className="text-2xl font-bold text-slate-800">{latestMetrics.spo2}%</p>
                <p className="text-xs text-slate-500">Oxygen Saturation</p>
              </div>

              {/* Weight */}
              <div className="p-4 bg-gradient-to-br from-purple-50 to-violet-50 rounded-xl border border-purple-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <User className="w-5 h-5 text-purple-600" />
                  </div>
                  <div className={`flex items-center gap-1 text-xs ${getTrend(latestMetrics.weight, previousMetrics.weight).color}`}>
                    {getTrend(latestMetrics.weight, previousMetrics.weight).icon}
                    {(latestMetrics.weight - previousMetrics.weight).toFixed(1)} kg
                  </div>
                </div>
                <p className="text-2xl font-bold text-slate-800">{latestMetrics.weight}</p>
                <p className="text-xs text-slate-500">Weight (kg)</p>
              </div>

              {/* Blood Sugar */}
              <div className="p-4 bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl border border-amber-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                    <Droplets className="w-5 h-5 text-amber-600" />
                  </div>
                  <div className={`flex items-center gap-1 text-xs ${getTrend(latestMetrics.bloodSugar, previousMetrics.bloodSugar).color}`}>
                    {getTrend(latestMetrics.bloodSugar, previousMetrics.bloodSugar).icon}
                    {getTrend(latestMetrics.bloodSugar, previousMetrics.bloodSugar).label}
                  </div>
                </div>
                <p className="text-2xl font-bold text-slate-800">{latestMetrics.bloodSugar}</p>
                <p className="text-xs text-slate-500">Blood Sugar (mg/dL)</p>
              </div>

              {/* Temperature */}
              <div className="p-4 bg-gradient-to-br from-cyan-50 to-sky-50 rounded-xl border border-cyan-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 bg-cyan-100 rounded-lg flex items-center justify-center">
                    <Thermometer className="w-5 h-5 text-cyan-600" />
                  </div>
                  <Badge variant="success">Normal</Badge>
                </div>
                <p className="text-2xl font-bold text-slate-800">{latestMetrics.temperature}°F</p>
                <p className="text-xs text-slate-500">Temperature</p>
              </div>
            </div>
          </Card>

          {/* Upcoming Appointments */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-800">Upcoming Appointments</h3>
              <Button variant="secondary" size="sm">View All</Button>
            </div>
            {upcomingAppointments.length > 0 ? (
              <div className="space-y-3">
                {upcomingAppointments.map(apt => (
                  <div key={apt.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                        <Calendar className="w-6 h-6 text-primary-600" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">{apt.doctorName}</p>
                        <p className="text-sm text-slate-500">{apt.department}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-slate-800">{new Date(apt.date).toLocaleDateString()}</p>
                      <p className="text-sm text-slate-500">{apt.time}</p>
                    </div>
                    <Badge variant={apt.status === 'confirmed' ? 'success' : 'info'}>{apt.status}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                <p className="text-slate-500">No upcoming appointments</p>
                <Button size="sm" className="mt-2">Book Now</Button>
              </div>
            )}
          </Card>

          {/* Recent Lab Reports */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-800">Recent Lab Reports</h3>
              <Button variant="secondary" size="sm">View All</Button>
            </div>
            <div className="space-y-2">
              {recentReports.map(report => (
                <div key={report.id} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-emerald-500" />
                    <div>
                      <p className="text-sm font-medium text-slate-800">{report.testName}</p>
                      <p className="text-xs text-slate-500">{new Date(report.resultDate || '').toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="p-1.5 hover:bg-slate-100 rounded text-slate-500">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="p-1.5 hover:bg-slate-100 rounded text-slate-500">
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Health Packages */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-800">Recommended Health Packages</h3>
              <Button variant="secondary" size="sm">View All</Button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {healthPackages.map(pkg => (
                <div key={pkg.id} className="p-4 border border-slate-200 rounded-lg hover:border-primary-300 transition-colors">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-medium text-slate-800">{pkg.name}</p>
                      <p className="text-xs text-slate-500">{pkg.tests} tests included</p>
                    </div>
                    <Badge variant="success">50% OFF</Badge>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <div>
                      <span className="text-lg font-bold text-primary-600">₹{pkg.price}</span>
                      <span className="text-sm text-slate-400 line-through ml-2">₹{pkg.originalPrice}</span>
                    </div>
                    <Button size="sm">Book</Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Pending Bills */}
          <Card>
            <h3 className="font-semibold text-slate-800 mb-4">Pending Bills</h3>
            {pendingBills.length > 0 ? (
              <div className="space-y-3">
                {pendingBills.map(bill => (
                  <div key={bill.id} className="p-3 bg-rose-50 rounded-lg">
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-slate-600">{bill.billNumber}</span>
                      <Badge variant="error">Due</Badge>
                    </div>
                    <p className="text-lg font-bold text-rose-600">₹{bill.balanceAmount.toLocaleString()}</p>
                    <Button size="sm" className="w-full mt-2">Pay Now</Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4">
                <CreditCard className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-sm text-slate-500">No pending bills</p>
              </div>
            )}
          </Card>

          {/* Loyalty Card */}
          <Card className="bg-gradient-to-br from-amber-400 to-amber-500 text-white">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-amber-100 text-sm">Loyalty Points</p>
                <p className="text-3xl font-bold">{patientData.loyaltyPoints}</p>
              </div>
              <Star className="w-12 h-12 text-amber-200" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-amber-100">{patientData.loyaltyTier} Member</span>
              <button className="text-sm underline">Redeem Points</button>
            </div>
          </Card>

          {/* Quick Links */}
          <Card>
            <h3 className="font-semibold text-slate-800 mb-4">Quick Links</h3>
            <div className="space-y-2">
              {[
                { icon: <User className="w-4 h-4" />, label: 'My Profile' },
                { icon: <Heart className="w-4 h-4" />, label: 'Health Records' },
                { icon: <Clock className="w-4 h-4" />, label: 'Visit History' },
                { icon: <FileText className="w-4 h-4" />, label: 'Prescriptions' },
                { icon: <Phone className="w-4 h-4" />, label: 'Emergency Contact' },
              ].map((link, idx) => (
                <button key={idx} className="w-full flex items-center justify-between p-3 hover:bg-slate-50 rounded-lg text-left">
                  <div className="flex items-center gap-3">
                    <span className="text-slate-500">{link.icon}</span>
                    <span className="text-sm text-slate-700">{link.label}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>
              ))}
            </div>
          </Card>

          {/* Support */}
          <Card className="bg-primary-50 border-primary-200">
            <div className="text-center">
              <Phone className="w-8 h-8 text-primary-600 mx-auto mb-2" />
              <p className="font-medium text-slate-800">Need Help?</p>
              <p className="text-sm text-slate-600 mb-3">Our support team is here 24/7</p>
              <Button size="sm" className="w-full">Contact Support</Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Health History Modal */}
      <Modal isOpen={showHealthHistoryModal} onClose={() => setShowHealthHistoryModal(false)} title="Health Metrics History" size="lg">
        <div className="space-y-4">
          {/* Metric Selector */}
          <div className="flex gap-2 flex-wrap">
            {[
              { id: 'bp', label: 'Blood Pressure', icon: <Heart className="w-4 h-4" /> },
              { id: 'pulse', label: 'Pulse', icon: <Activity className="w-4 h-4" /> },
              { id: 'weight', label: 'Weight', icon: <User className="w-4 h-4" /> },
              { id: 'bloodSugar', label: 'Blood Sugar', icon: <Droplets className="w-4 h-4" /> },
              { id: 'spo2', label: 'SpO2', icon: <Droplets className="w-4 h-4" /> },
              { id: 'temperature', label: 'Temperature', icon: <Thermometer className="w-4 h-4" /> },
            ].map(metric => (
              <button key={metric.id} onClick={() => setSelectedMetric(metric.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${selectedMetric === metric.id ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                {metric.icon}
                {metric.label}
              </button>
            ))}
          </div>

          {/* History Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50">
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Value</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {healthHistory.map((record, idx) => {
                  const prevRecord = healthHistory[idx + 1];
                  let value: string | number = '';
                  let prevValue: number = 0;
                  let status: 'normal' | 'high' | 'low' = 'normal';

                  switch (selectedMetric) {
                    case 'bp':
                      value = `${record.bp.systolic}/${record.bp.diastolic}`;
                      prevValue = prevRecord?.bp.systolic || record.bp.systolic;
                      status = record.bp.systolic > 130 ? 'high' : record.bp.systolic < 90 ? 'low' : 'normal';
                      break;
                    case 'pulse':
                      value = record.pulse;
                      prevValue = prevRecord?.pulse || record.pulse;
                      status = record.pulse > 100 ? 'high' : record.pulse < 60 ? 'low' : 'normal';
                      break;
                    case 'weight':
                      value = `${record.weight} kg`;
                      prevValue = prevRecord?.weight || record.weight;
                      break;
                    case 'bloodSugar':
                      value = `${record.bloodSugar} mg/dL`;
                      prevValue = prevRecord?.bloodSugar || record.bloodSugar;
                      status = record.bloodSugar > 140 ? 'high' : record.bloodSugar < 70 ? 'low' : 'normal';
                      break;
                    case 'spo2':
                      value = `${record.spo2}%`;
                      prevValue = prevRecord?.spo2 || record.spo2;
                      status = record.spo2 < 95 ? 'low' : 'normal';
                      break;
                    case 'temperature':
                      value = `${record.temperature}°F`;
                      prevValue = prevRecord?.temperature || record.temperature;
                      status = record.temperature > 99.5 ? 'high' : 'normal';
                      break;
                  }

                  const currentNum = selectedMetric === 'bp' ? record.bp.systolic : (record as any)[selectedMetric];
                  const change = prevRecord ? currentNum - prevValue : 0;

                  return (
                    <tr key={record.date} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-sm text-slate-800">
                        {new Date(record.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-slate-800">{value}</td>
                      <td className="px-4 py-3">
                        <Badge variant={status === 'normal' ? 'success' : status === 'high' ? 'error' : 'warning'}>
                          {status === 'normal' ? 'Normal' : status === 'high' ? 'High' : 'Low'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        {prevRecord && (
                          <span className={`flex items-center gap-1 text-sm ${change > 0 ? 'text-rose-500' : change < 0 ? 'text-emerald-500' : 'text-slate-500'}`}>
                            {change > 0 ? <TrendingUp className="w-4 h-4" /> : change < 0 ? <TrendingDown className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
                            {change !== 0 ? (change > 0 ? '+' : '') + change.toFixed(1) : 'No change'}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end pt-4 border-t">
            <Button variant="secondary" onClick={() => setShowHealthHistoryModal(false)}>Close</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

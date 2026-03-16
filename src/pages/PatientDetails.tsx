import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, User, Phone, Mail, MapPin, Calendar, Heart, Shield, AlertTriangle,
  TestTube, Scan, CreditCard, Printer, Download, Plus, Stethoscope, Bed, Syringe
} from 'lucide-react';
import { Button, Card, Badge, Tabs } from '../components/ui';
import { useData } from '../context/DataContext';

export const PatientDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { patients, appointments, labTests, radiologyExams, bills, ipdAdmissions, surgeries } = useData();
  const [activeTab, setActiveTab] = useState('overview');

  const patient = patients.find(p => p.id === id);
  
  const patientAppointments = useMemo(() => 
    appointments.filter(a => a.patientId === id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [appointments, id]
  );
  
  const patientLabTests = useMemo(() => 
    labTests.filter(t => t.patientId === id).sort((a, b) => new Date(b.orderedDate).getTime() - new Date(a.orderedDate).getTime()),
    [labTests, id]
  );
  
  const patientRadiology = useMemo(() => 
    radiologyExams.filter(r => r.patientId === id).sort((a, b) => new Date(b.orderedDate).getTime() - new Date(a.orderedDate).getTime()),
    [radiologyExams, id]
  );
  
  const patientBills = useMemo(() => 
    bills.filter(b => b.patientId === id).sort((a, b) => new Date(b.billDate).getTime() - new Date(a.billDate).getTime()),
    [bills, id]
  );
  
  const patientAdmissions = useMemo(() => 
    ipdAdmissions.filter(a => a.patientId === id).sort((a, b) => new Date(b.admissionDate).getTime() - new Date(a.admissionDate).getTime()),
    [ipdAdmissions, id]
  );
  
  const patientSurgeries = useMemo(() => 
    surgeries.filter(s => s.patientId === id).sort((a, b) => new Date(b.scheduledDate).getTime() - new Date(a.scheduledDate).getTime()),
    [surgeries, id]
  );

  if (!patient) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <User className="w-16 h-16 text-slate-300 mb-4" />
        <h2 className="text-xl font-semibold text-slate-700">Patient Not Found</h2>
        <p className="text-slate-500 mb-4">The patient you're looking for doesn't exist.</p>
        <Button onClick={() => navigate('/patients')}>Back to Patients</Button>
      </div>
    );
  }

  const age = new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear();
  const totalSpent = patientBills.reduce((sum, b) => sum + b.paidAmount, 0);
  const pendingAmount = patientBills.reduce((sum, b) => sum + b.balanceAmount, 0);

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'appointments', label: 'Appointments', count: patientAppointments.length },
    { id: 'lab', label: 'Lab Tests', count: patientLabTests.length },
    { id: 'radiology', label: 'Radiology', count: patientRadiology.length },
    { id: 'admissions', label: 'Admissions', count: patientAdmissions.length },
    { id: 'surgeries', label: 'Surgeries', count: patientSurgeries.length },
    { id: 'billing', label: 'Billing', count: patientBills.length },
  ];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/patients')} className="p-2 hover:bg-slate-100 rounded-lg">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-800">{patient.firstName} {patient.lastName}</h1>
            <p className="text-sm text-slate-500">UHID: {patient.uhid}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={handlePrint}><Printer className="w-4 h-4" />Print</Button>
          <Button variant="secondary"><Download className="w-4 h-4" />Export</Button>
          <Button onClick={() => navigate('/appointments')}><Plus className="w-4 h-4" />New Appointment</Button>
        </div>
      </div>

      {/* Patient Info Card */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className="lg:col-span-1">
          <div className="text-center mb-4">
            <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <User className="w-12 h-12 text-primary-600" />
            </div>
            <h2 className="text-lg font-semibold text-slate-800">{patient.firstName} {patient.lastName}</h2>
            <p className="text-sm text-slate-500">{patient.gender}, {age} years</p>
            <Badge variant={patient.status === 'active' ? 'success' : 'neutral'}>{patient.status}</Badge>
          </div>
          
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-2 text-slate-600">
              <Phone className="w-4 h-4 text-slate-400" />
              <span>{patient.phone}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Mail className="w-4 h-4 text-slate-400" />
              <span className="truncate">{patient.email}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <MapPin className="w-4 h-4 text-slate-400" />
              <span>{patient.city}, {patient.state}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>DOB: {new Date(patient.dateOfBirth).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Heart className="w-4 h-4 text-slate-400" />
              <span>Blood Group: <Badge variant="error">{patient.bloodGroup}</Badge></span>
            </div>
          </div>

          {patient.insuranceProvider && (
            <div className="mt-4 pt-4 border-t">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Shield className="w-4 h-4 text-emerald-500" />
                <div>
                  <p className="font-medium">{patient.insuranceProvider}</p>
                  <p className="text-xs text-slate-400">{patient.insurancePolicyNumber}</p>
                </div>
              </div>
            </div>
          )}

          {(patient.allergies && patient.allergies.length > 0 || patient.chronicConditions && patient.chronicConditions.length > 0) && (
            <div className="mt-4 pt-4 border-t">
              {patient.allergies && patient.allergies.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs font-medium text-slate-500 mb-1 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3 text-amber-500" /> Allergies
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {patient.allergies.map((a, i) => (
                      <Badge key={i} variant="warning">{a}</Badge>
                    ))}
                  </div>
                </div>
              )}
              {patient.chronicConditions && patient.chronicConditions.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-slate-500 mb-1">Chronic Conditions</p>
                  <div className="flex flex-wrap gap-1">
                    {patient.chronicConditions.map((c, i) => (
                      <Badge key={i} variant="info">{c}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </Card>

        <div className="lg:col-span-3 space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-4 gap-4">
            <Card className="text-center">
              <Stethoscope className="w-8 h-8 text-primary-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-slate-800">{patientAppointments.length}</p>
              <p className="text-xs text-slate-500">Total Visits</p>
            </Card>
            <Card className="text-center">
              <TestTube className="w-8 h-8 text-blue-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-slate-800">{patientLabTests.length}</p>
              <p className="text-xs text-slate-500">Lab Tests</p>
            </Card>
            <Card className="text-center">
              <Bed className="w-8 h-8 text-amber-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-slate-800">{patientAdmissions.length}</p>
              <p className="text-xs text-slate-500">Admissions</p>
            </Card>
            <Card className="text-center">
              <CreditCard className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-slate-800">₹{totalSpent.toLocaleString()}</p>
              <p className="text-xs text-slate-500">Total Spent</p>
            </Card>
          </div>

          {/* Tabs Content */}
          <Card>
            <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
            
            <div className="mt-4">
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* Recent Activity */}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-700 mb-3">Recent Activity</h3>
                    <div className="space-y-3">
                      {patientAppointments.slice(0, 5).map(apt => (
                        <div key={apt.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                              <Stethoscope className="w-5 h-5 text-primary-600" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-slate-800">{apt.type.toUpperCase()} - {apt.doctorName}</p>
                              <p className="text-xs text-slate-500">{apt.department} • {apt.reason}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-slate-700">{new Date(apt.date).toLocaleDateString()}</p>
                            <Badge variant={apt.status === 'completed' ? 'success' : apt.status === 'cancelled' ? 'error' : 'info'}>{apt.status}</Badge>
                          </div>
                        </div>
                      ))}
                      {patientAppointments.length === 0 && (
                        <p className="text-sm text-slate-500 text-center py-4">No appointments yet</p>
                      )}
                    </div>
                  </div>

                  {/* Pending Items */}
                  {pendingAmount > 0 && (
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <CreditCard className="w-5 h-5 text-amber-600" />
                          <span className="text-sm font-medium text-amber-800">Pending Payment</span>
                        </div>
                        <span className="text-lg font-bold text-amber-700">₹{pendingAmount.toLocaleString()}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'appointments' && (
                <div className="space-y-3">
                  {patientAppointments.map(apt => (
                    <div key={apt.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50">
                      <div className="flex items-center gap-4">
                        <div className="text-center min-w-[80px]">
                          <p className="text-sm font-bold text-slate-800">{new Date(apt.date).toLocaleDateString()}</p>
                          <p className="text-xs text-slate-500">{apt.time}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-800">{apt.doctorName}</p>
                          <p className="text-xs text-slate-500">{apt.department}</p>
                          <p className="text-xs text-slate-400 mt-1">{apt.reason}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={apt.type === 'opd' ? 'info' : 'neutral'}>{apt.type}</Badge>
                        <Badge variant={apt.status === 'completed' ? 'success' : apt.status === 'cancelled' ? 'error' : 'warning'}>{apt.status}</Badge>
                      </div>
                    </div>
                  ))}
                  {patientAppointments.length === 0 && (
                    <div className="text-center py-8 text-slate-500">
                      <Calendar className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                      <p>No appointments found</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'lab' && (
                <div className="space-y-3">
                  {patientLabTests.map(test => (
                    <div key={test.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <TestTube className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-800">{test.testName}</p>
                          <p className="text-xs text-slate-500">{test.testCategory} • Ordered by {test.orderedBy}</p>
                          <p className="text-xs text-slate-400 mt-1">{new Date(test.orderedDate).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant={test.status === 'completed' ? 'success' : test.status === 'processing' ? 'warning' : 'info'}>{test.status}</Badge>
                        {test.result && <p className="text-xs text-slate-600 mt-1">{test.result}</p>}
                      </div>
                    </div>
                  ))}
                  {patientLabTests.length === 0 && (
                    <div className="text-center py-8 text-slate-500">
                      <TestTube className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                      <p>No lab tests found</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'radiology' && (
                <div className="space-y-3">
                  {patientRadiology.map(exam => (
                    <div key={exam.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                          <Scan className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-800">{exam.examName}</p>
                          <p className="text-xs text-slate-500">{exam.examType.toUpperCase()} • Ordered by {exam.orderedBy}</p>
                          <p className="text-xs text-slate-400 mt-1">{new Date(exam.orderedDate).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant={exam.status === 'reported' ? 'success' : exam.status === 'completed' ? 'info' : 'warning'}>{exam.status}</Badge>
                        {exam.impression && <p className="text-xs text-slate-600 mt-1 max-w-[200px] truncate">{exam.impression}</p>}
                      </div>
                    </div>
                  ))}
                  {patientRadiology.length === 0 && (
                    <div className="text-center py-8 text-slate-500">
                      <Scan className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                      <p>No radiology exams found</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'admissions' && (
                <div className="space-y-3">
                  {patientAdmissions.map(admission => (
                    <div key={admission.id} className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
                            <Bed className="w-5 h-5 text-amber-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-800">{admission.wardName} - Bed {admission.bedNumber}</p>
                            <p className="text-xs text-slate-500">{admission.department}</p>
                          </div>
                        </div>
                        <Badge variant={admission.status === 'discharged' ? 'success' : 'warning'}>{admission.status}</Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-xs text-slate-500">Admission Date</p>
                          <p className="font-medium">{new Date(admission.admissionDate).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Discharge Date</p>
                          <p className="font-medium">{admission.dischargeDate ? new Date(admission.dischargeDate).toLocaleDateString() : '-'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Attending Doctor</p>
                          <p className="font-medium">{admission.attendingDoctorName}</p>
                        </div>
                      </div>
                      <div className="mt-3 pt-3 border-t">
                        <p className="text-xs text-slate-500">Diagnosis</p>
                        <p className="text-sm text-slate-700">{admission.diagnosis}</p>
                      </div>
                    </div>
                  ))}
                  {patientAdmissions.length === 0 && (
                    <div className="text-center py-8 text-slate-500">
                      <Bed className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                      <p>No admissions found</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'surgeries' && (
                <div className="space-y-3">
                  {patientSurgeries.map(surgery => (
                    <div key={surgery.id} className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-rose-100 rounded-full flex items-center justify-center">
                            <Syringe className="w-5 h-5 text-rose-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-800">{surgery.surgeryType}</p>
                            <p className="text-xs text-slate-500">Surgeon: {surgery.surgeonName}</p>
                          </div>
                        </div>
                        <Badge variant={surgery.status === 'completed' ? 'success' : surgery.status === 'cancelled' ? 'error' : 'warning'}>{surgery.status}</Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-xs text-slate-500">Scheduled Date</p>
                          <p className="font-medium">{new Date(surgery.scheduledDate).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">OT Room</p>
                          <p className="font-medium">{surgery.otRoom}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Duration</p>
                          <p className="font-medium">{surgery.estimatedDuration} mins</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  {patientSurgeries.length === 0 && (
                    <div className="text-center py-8 text-slate-500">
                      <Syringe className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                      <p>No surgeries found</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'billing' && (
                <div className="space-y-3">
                  {patientBills.map(bill => (
                    <div key={bill.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer" onClick={() => navigate(`/billing/${bill.id}`)}>
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                          <CreditCard className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-800">{bill.billNumber}</p>
                          <p className="text-xs text-slate-500">{bill.billType.toUpperCase()} • {new Date(bill.billDate).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-slate-800">₹{bill.totalAmount.toLocaleString()}</p>
                        <Badge variant={bill.status === 'paid' ? 'success' : bill.status === 'partial' ? 'warning' : 'error'}>{bill.status}</Badge>
                      </div>
                    </div>
                  ))}
                  {patientBills.length === 0 && (
                    <div className="text-center py-8 text-slate-500">
                      <CreditCard className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                      <p>No bills found</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, User, Bed, Calendar, Stethoscope, Pill, TestTube, FileText,
  CreditCard, Clock, Plus, Edit, Printer, Download, Activity, Heart,
  Thermometer, AlertTriangle, CheckCircle, XCircle
} from 'lucide-react';
import { Button, Card, Badge, Tabs, Modal, Input } from '../components/ui';
import { useData } from '../context/DataContext';

interface DailyNote {
  id: string;
  date: string;
  time: string;
  note: string;
  addedBy: string;
  type: 'progress' | 'nursing' | 'doctor' | 'procedure';
}

interface VitalRecord {
  id: string;
  date: string;
  time: string;
  bp: string;
  pulse: number;
  temp: number;
  spo2: number;
  rr: number;
  recordedBy: string;
}

export const IPDDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { ipdAdmissions, patients, doctors, labTests, radiologyExams, bills, medicines, updateIPDAdmission } = useData();
  const [activeTab, setActiveTab] = useState('overview');
  const [showAddNoteModal, setShowAddNoteModal] = useState(false);
  const [showAddVitalModal, setShowAddVitalModal] = useState(false);
  const [showDischargeModal, setShowDischargeModal] = useState(false);

  const [dailyNotes, setDailyNotes] = useState<DailyNote[]>([
    { id: '1', date: new Date().toISOString().split('T')[0], time: '09:00', note: 'Patient stable. Vitals within normal limits.', addedBy: 'Dr. Smith', type: 'doctor' },
    { id: '2', date: new Date().toISOString().split('T')[0], time: '14:00', note: 'Medication administered as per schedule.', addedBy: 'Nurse Mary', type: 'nursing' },
  ]);
  const [vitalRecords, setVitalRecords] = useState<VitalRecord[]>([
    { id: '1', date: new Date().toISOString().split('T')[0], time: '08:00', bp: '120/80', pulse: 72, temp: 37.0, spo2: 98, rr: 16, recordedBy: 'Nurse Mary' },
    { id: '2', date: new Date().toISOString().split('T')[0], time: '14:00', bp: '118/78', pulse: 70, temp: 36.8, spo2: 99, rr: 15, recordedBy: 'Nurse John' },
  ]);
  const [newNote, setNewNote] = useState({ note: '', type: 'progress' as const });
  const [newVital, setNewVital] = useState({ bp: '', pulse: '', temp: '', spo2: '', rr: '' });
  const [dischargeSummary, setDischargeSummary] = useState({ diagnosis: '', treatment: '', instructions: '', followUp: '' });

  const admission = ipdAdmissions.find(a => a.id === id);
  const patient = admission ? patients.find(p => p.id === admission.patientId) : null;
  const doctor = admission ? doctors.find(d => d.id === admission.attendingDoctorId) : null;

  const patientLabTests = useMemo(() => 
    labTests.filter(t => t.patientId === admission?.patientId).sort((a, b) => new Date(b.orderedDate).getTime() - new Date(a.orderedDate).getTime()),
    [labTests, admission]
  );

  const patientRadiology = useMemo(() => 
    radiologyExams.filter(r => r.patientId === admission?.patientId).sort((a, b) => new Date(b.orderedDate).getTime() - new Date(a.orderedDate).getTime()),
    [radiologyExams, admission]
  );

  const patientBills = useMemo(() => 
    bills.filter(b => b.patientId === admission?.patientId).sort((a, b) => new Date(b.billDate).getTime() - new Date(a.billDate).getTime()),
    [bills, admission]
  );

  if (!admission || !patient) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <Bed className="w-16 h-16 text-slate-300 mb-4" />
        <h2 className="text-xl font-semibold text-slate-700">Admission Not Found</h2>
        <Button onClick={() => navigate('/ipd')} className="mt-4">Back to IPD</Button>
      </div>
    );
  }

  const age = new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear();
  const daysAdmitted = Math.ceil((new Date().getTime() - new Date(admission.admissionDate).getTime()) / (1000 * 60 * 60 * 24));
  const estimatedCharges = daysAdmitted * admission.dailyCharges;

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'vitals', label: 'Vitals', count: vitalRecords.length },
    { id: 'notes', label: 'Daily Notes', count: dailyNotes.length },
    { id: 'orders', label: 'Orders' },
    { id: 'medications', label: 'Medications' },
    { id: 'billing', label: 'Billing' },
  ];

  const handleAddNote = () => {
    const note: DailyNote = {
      id: `note${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toTimeString().slice(0, 5),
      note: newNote.note,
      addedBy: 'Current User',
      type: newNote.type
    };
    setDailyNotes([note, ...dailyNotes]);
    setNewNote({ note: '', type: 'progress' });
    setShowAddNoteModal(false);
  };

  const handleAddVital = () => {
    const vital: VitalRecord = {
      id: `vital${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toTimeString().slice(0, 5),
      bp: newVital.bp,
      pulse: parseInt(newVital.pulse) || 0,
      temp: parseFloat(newVital.temp) || 0,
      spo2: parseInt(newVital.spo2) || 0,
      rr: parseInt(newVital.rr) || 0,
      recordedBy: 'Current User'
    };
    setVitalRecords([vital, ...vitalRecords]);
    setNewVital({ bp: '', pulse: '', temp: '', spo2: '', rr: '' });
    setShowAddVitalModal(false);
  };

  const handleDischarge = () => {
    updateIPDAdmission(admission.id, { 
      status: 'discharged', 
      dischargeDate: new Date().toISOString().split('T')[0] 
    });
    setShowDischargeModal(false);
    navigate('/ipd');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/ipd')} className="p-2 hover:bg-slate-100 rounded-lg">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-800">IPD Admission Details</h1>
            <p className="text-sm text-slate-500">Admission ID: {admission.id}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={handlePrint}><Printer className="w-4 h-4" />Print</Button>
          {admission.status !== 'discharged' && (
            <Button variant="error" onClick={() => setShowDischargeModal(true)}>Discharge Patient</Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className="lg:col-span-1">
          <div className="text-center mb-4">
            <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <User className="w-10 h-10 text-primary-600" />
            </div>
            <h2 className="text-lg font-semibold text-slate-800">{patient.firstName} {patient.lastName}</h2>
            <p className="text-sm text-slate-500">{patient.uhid}</p>
            <Badge variant={admission.status === 'discharged' ? 'success' : 'warning'} className="mt-2">{admission.status}</Badge>
          </div>
          
          <div className="space-y-3 text-sm border-t pt-4">
            <div className="flex justify-between"><span className="text-slate-500">Age/Gender</span><span>{age} yrs / {patient.gender}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Blood Group</span><Badge variant="error">{patient.bloodGroup}</Badge></div>
            <div className="flex justify-between"><span className="text-slate-500">Phone</span><span>{patient.phone}</span></div>
          </div>

          <div className="mt-4 pt-4 border-t space-y-3 text-sm">
            <div className="flex items-center gap-2"><Bed className="w-4 h-4 text-slate-400" /><span>{admission.wardName} - {admission.bedNumber}</span></div>
            <div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-slate-400" /><span>Admitted: {new Date(admission.admissionDate).toLocaleDateString()}</span></div>
            <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-slate-400" /><span>{daysAdmitted} days</span></div>
            <div className="flex items-center gap-2"><Stethoscope className="w-4 h-4 text-slate-400" /><span>{doctor?.name}</span></div>
          </div>

          {patient.allergies?.length > 0 && (
            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <div className="flex items-center gap-2 text-amber-700 text-sm font-medium mb-2">
                <AlertTriangle className="w-4 h-4" /> Allergies
              </div>
              <div className="flex flex-wrap gap-1">
                {patient.allergies.map((a, i) => <Badge key={i} variant="warning">{a}</Badge>)}
              </div>
            </div>
          )}
        </Card>

        <div className="lg:col-span-3 space-y-6">
          <div className="grid grid-cols-4 gap-4">
            <Card className="text-center">
              <Calendar className="w-8 h-8 text-primary-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-slate-800">{daysAdmitted}</p>
              <p className="text-xs text-slate-500">Days Admitted</p>
            </Card>
            <Card className="text-center">
              <CreditCard className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-slate-800">₹{estimatedCharges.toLocaleString()}</p>
              <p className="text-xs text-slate-500">Est. Charges</p>
            </Card>
            <Card className="text-center">
              <TestTube className="w-8 h-8 text-blue-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-slate-800">{patientLabTests.length}</p>
              <p className="text-xs text-slate-500">Lab Tests</p>
            </Card>
            <Card className="text-center">
              <FileText className="w-8 h-8 text-purple-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-slate-800">{dailyNotes.length}</p>
              <p className="text-xs text-slate-500">Notes</p>
            </Card>
          </div>

          <Card>
            <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
            
            <div className="mt-4">
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div className="p-4 bg-slate-50 rounded-lg">
                    <h3 className="text-sm font-semibold text-slate-700 mb-2">Diagnosis</h3>
                    <p className="text-slate-600">{admission.diagnosis}</p>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-semibold text-slate-700 mb-3">Latest Vitals</h3>
                    {vitalRecords.length > 0 && (
                      <div className="grid grid-cols-5 gap-4">
                        <div className="p-3 bg-rose-50 rounded-lg text-center">
                          <Heart className="w-5 h-5 text-rose-500 mx-auto mb-1" />
                          <p className="text-lg font-bold text-slate-800">{vitalRecords[0].bp}</p>
                          <p className="text-xs text-slate-500">BP</p>
                        </div>
                        <div className="p-3 bg-blue-50 rounded-lg text-center">
                          <Activity className="w-5 h-5 text-blue-500 mx-auto mb-1" />
                          <p className="text-lg font-bold text-slate-800">{vitalRecords[0].pulse}</p>
                          <p className="text-xs text-slate-500">Pulse</p>
                        </div>
                        <div className="p-3 bg-amber-50 rounded-lg text-center">
                          <Thermometer className="w-5 h-5 text-amber-500 mx-auto mb-1" />
                          <p className="text-lg font-bold text-slate-800">{vitalRecords[0].temp}°C</p>
                          <p className="text-xs text-slate-500">Temp</p>
                        </div>
                        <div className="p-3 bg-emerald-50 rounded-lg text-center">
                          <Activity className="w-5 h-5 text-emerald-500 mx-auto mb-1" />
                          <p className="text-lg font-bold text-slate-800">{vitalRecords[0].spo2}%</p>
                          <p className="text-xs text-slate-500">SpO2</p>
                        </div>
                        <div className="p-3 bg-purple-50 rounded-lg text-center">
                          <Activity className="w-5 h-5 text-purple-500 mx-auto mb-1" />
                          <p className="text-lg font-bold text-slate-800">{vitalRecords[0].rr}</p>
                          <p className="text-xs text-slate-500">RR</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-slate-700 mb-3">Recent Notes</h3>
                    <div className="space-y-2">
                      {dailyNotes.slice(0, 3).map(note => (
                        <div key={note.id} className="p-3 bg-slate-50 rounded-lg">
                          <div className="flex items-center justify-between mb-1">
                            <Badge variant={note.type === 'doctor' ? 'info' : note.type === 'nursing' ? 'success' : 'neutral'}>{note.type}</Badge>
                            <span className="text-xs text-slate-500">{note.date} {note.time}</span>
                          </div>
                          <p className="text-sm text-slate-600">{note.note}</p>
                          <p className="text-xs text-slate-400 mt-1">- {note.addedBy}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'vitals' && (
                <div>
                  <div className="flex justify-end mb-4">
                    <Button size="sm" onClick={() => setShowAddVitalModal(true)}><Plus className="w-4 h-4" />Record Vitals</Button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-slate-50">
                          <th className="px-4 py-3 text-left text-xs font-medium text-slate-500">Date/Time</th>
                          <th className="px-4 py-3 text-center text-xs font-medium text-slate-500">BP</th>
                          <th className="px-4 py-3 text-center text-xs font-medium text-slate-500">Pulse</th>
                          <th className="px-4 py-3 text-center text-xs font-medium text-slate-500">Temp</th>
                          <th className="px-4 py-3 text-center text-xs font-medium text-slate-500">SpO2</th>
                          <th className="px-4 py-3 text-center text-xs font-medium text-slate-500">RR</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-slate-500">Recorded By</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {vitalRecords.map(vital => (
                          <tr key={vital.id} className="hover:bg-slate-50">
                            <td className="px-4 py-3 text-sm text-slate-700">{vital.date} {vital.time}</td>
                            <td className="px-4 py-3 text-sm text-slate-700 text-center font-medium">{vital.bp}</td>
                            <td className="px-4 py-3 text-sm text-slate-700 text-center">{vital.pulse}</td>
                            <td className="px-4 py-3 text-sm text-slate-700 text-center">{vital.temp}°C</td>
                            <td className="px-4 py-3 text-sm text-slate-700 text-center">{vital.spo2}%</td>
                            <td className="px-4 py-3 text-sm text-slate-700 text-center">{vital.rr}</td>
                            <td className="px-4 py-3 text-sm text-slate-500">{vital.recordedBy}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'notes' && (
                <div>
                  <div className="flex justify-end mb-4">
                    <Button size="sm" onClick={() => setShowAddNoteModal(true)}><Plus className="w-4 h-4" />Add Note</Button>
                  </div>
                  <div className="space-y-3">
                    {dailyNotes.map(note => (
                      <div key={note.id} className="p-4 border border-slate-200 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Badge variant={note.type === 'doctor' ? 'info' : note.type === 'nursing' ? 'success' : note.type === 'procedure' ? 'warning' : 'neutral'}>{note.type}</Badge>
                            <span className="text-sm font-medium text-slate-700">{note.addedBy}</span>
                          </div>
                          <span className="text-xs text-slate-500">{note.date} at {note.time}</span>
                        </div>
                        <p className="text-sm text-slate-600">{note.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'orders' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                      <TestTube className="w-4 h-4 text-blue-500" /> Lab Orders
                    </h3>
                    <div className="space-y-2">
                      {patientLabTests.map(test => (
                        <div key={test.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                          <div>
                            <p className="text-sm font-medium text-slate-800">{test.testName}</p>
                            <p className="text-xs text-slate-500">{test.testCategory} • {new Date(test.orderedDate).toLocaleDateString()}</p>
                          </div>
                          <Badge variant={test.status === 'completed' ? 'success' : test.status === 'processing' ? 'warning' : 'info'}>{test.status}</Badge>
                        </div>
                      ))}
                      {patientLabTests.length === 0 && <p className="text-sm text-slate-500 text-center py-4">No lab orders</p>}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-purple-500" /> Radiology Orders
                    </h3>
                    <div className="space-y-2">
                      {patientRadiology.map(exam => (
                        <div key={exam.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                          <div>
                            <p className="text-sm font-medium text-slate-800">{exam.examName}</p>
                            <p className="text-xs text-slate-500">{exam.examType.toUpperCase()} • {new Date(exam.orderedDate).toLocaleDateString()}</p>
                          </div>
                          <Badge variant={exam.status === 'reported' ? 'success' : exam.status === 'completed' ? 'info' : 'warning'}>{exam.status}</Badge>
                        </div>
                      ))}
                      {patientRadiology.length === 0 && <p className="text-sm text-slate-500 text-center py-4">No radiology orders</p>}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'medications' && (
                <div>
                  <div className="flex justify-end mb-4">
                    <Button size="sm"><Plus className="w-4 h-4" />Add Medication</Button>
                  </div>
                  <div className="space-y-2">
                    <div className="p-4 bg-slate-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Pill className="w-5 h-5 text-primary-500" />
                          <div>
                            <p className="text-sm font-medium text-slate-800">Paracetamol 500mg</p>
                            <p className="text-xs text-slate-500">1 tablet • 3 times daily • After meals</p>
                          </div>
                        </div>
                        <Badge variant="success">Active</Badge>
                      </div>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Pill className="w-5 h-5 text-primary-500" />
                          <div>
                            <p className="text-sm font-medium text-slate-800">Amoxicillin 500mg</p>
                            <p className="text-xs text-slate-500">1 capsule • 2 times daily • Before meals</p>
                          </div>
                        </div>
                        <Badge variant="success">Active</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'billing' && (
                <div>
                  <div className="p-4 bg-primary-50 rounded-lg mb-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-primary-700">Estimated Total Charges</p>
                        <p className="text-2xl font-bold text-primary-800">₹{estimatedCharges.toLocaleString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-primary-700">Daily Rate</p>
                        <p className="text-lg font-semibold text-primary-800">₹{admission.dailyCharges.toLocaleString()}/day</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {patientBills.map(bill => (
                      <div key={bill.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50" onClick={() => navigate(`/billing/${bill.id}`)}>
                        <div>
                          <p className="text-sm font-medium text-slate-800">{bill.billNumber}</p>
                          <p className="text-xs text-slate-500">{bill.billType.toUpperCase()} • {new Date(bill.billDate).toLocaleDateString()}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-slate-800">₹{bill.totalAmount.toLocaleString()}</p>
                          <Badge variant={bill.status === 'paid' ? 'success' : bill.status === 'partial' ? 'warning' : 'error'}>{bill.status}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Add Note Modal */}
      <Modal isOpen={showAddNoteModal} onClose={() => setShowAddNoteModal(false)} title="Add Daily Note" size="md">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Note Type</label>
            <select value={newNote.type} onChange={e => setNewNote({ ...newNote, type: e.target.value as any })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md">
              <option value="progress">Progress Note</option>
              <option value="doctor">Doctor's Note</option>
              <option value="nursing">Nursing Note</option>
              <option value="procedure">Procedure Note</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Note</label>
            <textarea value={newNote.note} onChange={e => setNewNote({ ...newNote, note: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md h-32" placeholder="Enter note details..." />
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="secondary" onClick={() => setShowAddNoteModal(false)}>Cancel</Button>
          <Button onClick={handleAddNote}>Add Note</Button>
        </div>
      </Modal>

      {/* Add Vital Modal */}
      <Modal isOpen={showAddVitalModal} onClose={() => setShowAddVitalModal(false)} title="Record Vitals" size="md">
        <div className="grid grid-cols-2 gap-4">
          <Input label="Blood Pressure" value={newVital.bp} onChange={e => setNewVital({ ...newVital, bp: e.target.value })} placeholder="120/80" />
          <Input label="Pulse (bpm)" type="number" value={newVital.pulse} onChange={e => setNewVital({ ...newVital, pulse: e.target.value })} placeholder="72" />
          <Input label="Temperature (°C)" type="number" step="0.1" value={newVital.temp} onChange={e => setNewVital({ ...newVital, temp: e.target.value })} placeholder="37.0" />
          <Input label="SpO2 (%)" type="number" value={newVital.spo2} onChange={e => setNewVital({ ...newVital, spo2: e.target.value })} placeholder="98" />
          <Input label="Respiratory Rate" type="number" value={newVital.rr} onChange={e => setNewVital({ ...newVital, rr: e.target.value })} placeholder="16" />
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="secondary" onClick={() => setShowAddVitalModal(false)}>Cancel</Button>
          <Button onClick={handleAddVital}>Record Vitals</Button>
        </div>
      </Modal>

      {/* Discharge Modal */}
      <Modal isOpen={showDischargeModal} onClose={() => setShowDischargeModal(false)} title="Discharge Patient" size="lg">
        <div className="space-y-4">
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex items-center gap-2 text-amber-700">
              <AlertTriangle className="w-5 h-5" />
              <span className="font-medium">Confirm Discharge</span>
            </div>
            <p className="text-sm text-amber-600 mt-1">Please complete the discharge summary before proceeding.</p>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Final Diagnosis</label>
            <textarea value={dischargeSummary.diagnosis} onChange={e => setDischargeSummary({ ...dischargeSummary, diagnosis: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md h-20" placeholder="Final diagnosis..." />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Treatment Given</label>
            <textarea value={dischargeSummary.treatment} onChange={e => setDischargeSummary({ ...dischargeSummary, treatment: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md h-20" placeholder="Treatment summary..." />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Discharge Instructions</label>
            <textarea value={dischargeSummary.instructions} onChange={e => setDischargeSummary({ ...dischargeSummary, instructions: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md h-20" placeholder="Instructions for patient..." />
          </div>
          <Input label="Follow-up Date" type="date" value={dischargeSummary.followUp} onChange={e => setDischargeSummary({ ...dischargeSummary, followUp: e.target.value })} />
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="secondary" onClick={() => setShowDischargeModal(false)}>Cancel</Button>
          <Button variant="error" onClick={handleDischarge}>Confirm Discharge</Button>
        </div>
      </Modal>
    </div>
  );
};

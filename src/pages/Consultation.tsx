import React, { useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, User, Save, Printer, Plus, Trash2, Stethoscope,
  Heart, Activity, Thermometer, Scale, Ruler, Wind, FileText,
  Pill, TestTube, Scan, Calendar
} from 'lucide-react';
import { Button, Card, Badge, Input, Tabs } from '../components/ui';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { Vitals, Prescription, LabOrder, RadiologyOrder, RadiologyType } from '../types';

interface ConsultationData {
  chiefComplaint: string;
  historyOfPresentIllness: string;
  pastMedicalHistory: string;
  familyHistory: string;
  socialHistory: string;
  reviewOfSystems: string;
  physicalExamination: string;
  vitals: Vitals;
  diagnosis: string;
  differentialDiagnosis: string;
  treatmentPlan: string;
  prescriptions: Prescription[];
  labOrders: LabOrder[];
  radiologyOrders: RadiologyOrder[];
  followUpDate: string;
  followUpInstructions: string;
  consultationNotes: string;
}

const initialVitals: Vitals = {
  bloodPressure: '', pulse: 0, temperature: 0, weight: 0, height: 0, spo2: 0, respiratoryRate: 0
};

const initialConsultation: ConsultationData = {
  chiefComplaint: '', historyOfPresentIllness: '', pastMedicalHistory: '', familyHistory: '',
  socialHistory: '', reviewOfSystems: '', physicalExamination: '', vitals: initialVitals,
  diagnosis: '', differentialDiagnosis: '', treatmentPlan: '', prescriptions: [],
  labOrders: [], radiologyOrders: [], followUpDate: '', followUpInstructions: '', consultationNotes: ''
};

export const Consultation: React.FC = () => {
  const { appointmentId } = useParams<{ appointmentId: string }>();
  const navigate = useNavigate();
  const { appointments, patients, doctors, updateAppointment, addLabTest, addRadiologyExam } = useData();
  useAuth(); // Keep for potential future use
  const printRef = useRef<HTMLDivElement>(null);

  const [activeTab, setActiveTab] = useState('history');
  const [consultation, setConsultation] = useState<ConsultationData>(initialConsultation);
  const [isSaving, setIsSaving] = useState(false);
  const [newPrescription, setNewPrescription] = useState({ medicineName: '', dosage: '', frequency: '', duration: '', quantity: 0, instructions: '' });
  const [newLabOrder, setNewLabOrder] = useState<{ testName: string; priority: 'routine' | 'urgent' | 'stat' }>({ testName: '', priority: 'routine' });
  const [newRadiologyOrder, setNewRadiologyOrder] = useState<RadiologyOrder>({ examType: 'x-ray', examName: '', priority: 'routine', clinicalHistory: '' });

  const appointment = appointments.find(a => a.id === appointmentId);
  const patient = appointment ? patients.find(p => p.id === appointment.patientId) : null;
  const doctor = appointment ? doctors.find(d => d.id === appointment.doctorId) : null;

  if (!appointment || !patient) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <Stethoscope className="w-16 h-16 text-slate-300 mb-4" />
        <h2 className="text-xl font-semibold text-slate-700">Appointment Not Found</h2>
        <Button onClick={() => navigate('/appointments')} className="mt-4">Back to Appointments</Button>
      </div>
    );
  }

  const age = new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear();
  const tabs = [
    { id: 'history', label: 'History' },
    { id: 'examination', label: 'Examination' },
    { id: 'diagnosis', label: 'Diagnosis' },
    { id: 'prescription', label: 'Prescription' },
    { id: 'orders', label: 'Lab/Radiology' },
    { id: 'followup', label: 'Follow-up' },
  ];

  const updateField = (field: keyof ConsultationData, value: string | Prescription[] | LabOrder[] | RadiologyOrder[]) => {
    setConsultation(prev => ({ ...prev, [field]: value }));
  };

  const updateVitals = (field: keyof Vitals, value: string | number) => {
    setConsultation(prev => ({ ...prev, vitals: { ...prev.vitals, [field]: value } }));
  };

  const addPrescription = () => {
    if (!newPrescription.medicineName) return;
    const prescription: Prescription = { id: `rx${Date.now()}`, medicineId: '', ...newPrescription };
    setConsultation(prev => ({ ...prev, prescriptions: [...prev.prescriptions, prescription] }));
    setNewPrescription({ medicineName: '', dosage: '', frequency: '', duration: '', quantity: 0, instructions: '' });
  };

  const removePrescription = (id: string) => {
    setConsultation(prev => ({ ...prev, prescriptions: prev.prescriptions.filter(p => p.id !== id) }));
  };

  const addLabOrderItem = () => {
    if (!newLabOrder.testName) return;
    const order: LabOrder = { testId: `lab${Date.now()}`, ...newLabOrder };
    setConsultation(prev => ({ ...prev, labOrders: [...prev.labOrders, order] }));
    setNewLabOrder({ testName: '', priority: 'routine' });
  };

  const addRadiologyOrderItem = () => {
    if (!newRadiologyOrder.examName) return;
    setConsultation(prev => ({ ...prev, radiologyOrders: [...prev.radiologyOrders, newRadiologyOrder] }));
    setNewRadiologyOrder({ examType: 'x-ray', examName: '', priority: 'routine', clinicalHistory: '' });
  };


  const handleSave = async () => {
    setIsSaving(true);
    updateAppointment(appointment.id, { status: 'completed', notes: consultation.consultationNotes });
    consultation.labOrders.forEach(order => {
      addLabTest({
        id: `lab${Date.now()}${Math.random()}`, patientId: patient.id, patientName: `${patient.firstName} ${patient.lastName}`,
        patientUHID: patient.uhid, testName: order.testName, testCategory: 'General', orderedBy: doctor?.name || 'Doctor',
        orderedDate: new Date().toISOString().split('T')[0], normalRange: '', status: 'ordered', priority: order.priority, cost: 500
      });
    });
    consultation.radiologyOrders.forEach(order => {
      addRadiologyExam({
        id: `rad${Date.now()}${Math.random()}`, patientId: patient.id, patientName: `${patient.firstName} ${patient.lastName}`,
        patientUHID: patient.uhid, examType: order.examType, examName: order.examName, orderedBy: doctor?.name || 'Doctor',
        orderedDate: new Date().toISOString().split('T')[0], status: 'ordered', priority: order.priority, cost: 1000
      });
    });
    setTimeout(() => { setIsSaving(false); navigate('/appointments'); }, 1000);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`<!DOCTYPE html><html><head><title>Consultation - ${patient.firstName} ${patient.lastName}</title>
      <style>body{font-family:Arial,sans-serif;padding:20px;max-width:800px;margin:0 auto}.header{text-align:center;border-bottom:2px solid #0891B2;padding-bottom:20px;margin-bottom:20px}
      .hospital-name{font-size:24px;font-weight:bold;color:#0891B2}.section{margin-bottom:20px}.section-title{font-weight:bold;color:#0891B2;border-bottom:1px solid #ddd;padding-bottom:5px;margin-bottom:10px}
      .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.label{color:#666;font-size:12px}.value{font-weight:500}table{width:100%;border-collapse:collapse;margin-top:10px}
      th,td{border:1px solid #ddd;padding:8px;text-align:left}th{background:#f5f5f5}.footer{margin-top:40px;text-align:right}.signature{margin-top:60px;border-top:1px solid #000;width:200px;margin-left:auto;text-align:center;padding-top:5px}</style></head>
      <body><div class="header"><div class="hospital-name">Multispecialty Hospital</div><div>123 Healthcare Avenue, Medical District</div><div>Phone: +91 1234567890</div></div>
      <div class="section"><div class="section-title">Patient Information</div><div class="grid"><div><span class="label">Name:</span> <span class="value">${patient.firstName} ${patient.lastName}</span></div>
      <div><span class="label">UHID:</span> <span class="value">${patient.uhid}</span></div><div><span class="label">Age/Gender:</span> <span class="value">${age} years / ${patient.gender}</span></div>
      <div><span class="label">Date:</span> <span class="value">${new Date().toLocaleDateString()}</span></div></div></div>
      <div class="section"><div class="section-title">Vitals</div><div class="grid"><div><span class="label">BP:</span> <span class="value">${consultation.vitals.bloodPressure || '-'}</span></div>
      <div><span class="label">Pulse:</span> <span class="value">${consultation.vitals.pulse || '-'} bpm</span></div><div><span class="label">Temp:</span> <span class="value">${consultation.vitals.temperature || '-'}°C</span></div>
      <div><span class="label">SpO2:</span> <span class="value">${consultation.vitals.spo2 || '-'}%</span></div></div></div>
      <div class="section"><div class="section-title">Chief Complaint</div><div>${consultation.chiefComplaint || '-'}</div></div>
      <div class="section"><div class="section-title">Diagnosis</div><div>${consultation.diagnosis || '-'}</div></div>
      ${consultation.prescriptions.length > 0 ? `<div class="section"><div class="section-title">Prescription</div><table><thead><tr><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Duration</th><th>Instructions</th></tr></thead>
      <tbody>${consultation.prescriptions.map(p => `<tr><td>${p.medicineName}</td><td>${p.dosage}</td><td>${p.frequency}</td><td>${p.duration}</td><td>${p.instructions}</td></tr>`).join('')}</tbody></table></div>` : ''}
      ${consultation.labOrders.length > 0 ? `<div class="section"><div class="section-title">Lab Orders</div><ul>${consultation.labOrders.map(o => `<li>${o.testName} (${o.priority})</li>`).join('')}</ul></div>` : ''}
      ${consultation.followUpDate ? `<div class="section"><div class="section-title">Follow-up</div><div>Date: ${new Date(consultation.followUpDate).toLocaleDateString()}</div><div>${consultation.followUpInstructions || ''}</div></div>` : ''}
      <div class="footer"><div class="signature">${doctor?.name || 'Doctor'}<br/>${doctor?.qualification || ''}</div></div></body></html>`);
    printWindow.document.close();
    printWindow.print();
  };


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/appointments')}><ArrowLeft className="w-5 h-5" /></Button>
          <div><h1 className="text-2xl font-bold text-slate-800">Consultation</h1><p className="text-slate-500">Appointment #{appointment.id}</p></div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={handlePrint}><Printer className="w-4 h-4 mr-2" />Print</Button>
          <Button onClick={handleSave} disabled={isSaving}>{isSaving ? 'Saving...' : <><Save className="w-4 h-4 mr-2" />Save & Complete</>}</Button>
        </div>
      </div>

      <Card className="p-4 bg-gradient-to-r from-cyan-50 to-teal-50 border-cyan-200">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-cyan-600 rounded-full flex items-center justify-center"><User className="w-8 h-8 text-white" /></div>
          <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div><p className="text-xs text-slate-500">Patient Name</p><p className="font-semibold">{patient.firstName} {patient.lastName}</p></div>
            <div><p className="text-xs text-slate-500">UHID</p><p className="font-semibold">{patient.uhid}</p></div>
            <div><p className="text-xs text-slate-500">Age / Gender</p><p className="font-semibold">{age} yrs / {patient.gender}</p></div>
            <div><p className="text-xs text-slate-500">Blood Group</p><p className="font-semibold">{patient.bloodGroup}</p></div>
          </div>
        </div>
      </Card>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      <div ref={printRef}>
        {activeTab === 'history' && (
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><FileText className="w-5 h-5 text-cyan-600" />Patient History</h3>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium text-slate-700 mb-1">Chief Complaint *</label>
                <textarea className="w-full border rounded-lg p-3 h-24" placeholder="What brings the patient in today?" value={consultation.chiefComplaint} onChange={(e) => updateField('chiefComplaint', e.target.value)} /></div>
              <div><label className="block text-sm font-medium text-slate-700 mb-1">History of Present Illness</label>
                <textarea className="w-full border rounded-lg p-3 h-32" placeholder="Detailed history..." value={consultation.historyOfPresentIllness} onChange={(e) => updateField('historyOfPresentIllness', e.target.value)} /></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-slate-700 mb-1">Past Medical History</label>
                  <textarea className="w-full border rounded-lg p-3 h-24" value={consultation.pastMedicalHistory} onChange={(e) => updateField('pastMedicalHistory', e.target.value)} /></div>
                <div><label className="block text-sm font-medium text-slate-700 mb-1">Family History</label>
                  <textarea className="w-full border rounded-lg p-3 h-24" value={consultation.familyHistory} onChange={(e) => updateField('familyHistory', e.target.value)} /></div>
              </div>
            </div>
          </Card>
        )}


        {activeTab === 'examination' && (
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><Activity className="w-5 h-5 text-cyan-600" />Physical Examination</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 p-4 bg-slate-50 rounded-lg">
              <div><label className="block text-xs text-slate-500 mb-1"><Heart className="w-3 h-3 inline mr-1" />Blood Pressure</label>
                <Input placeholder="120/80" value={consultation.vitals.bloodPressure} onChange={(e) => updateVitals('bloodPressure', e.target.value)} /></div>
              <div><label className="block text-xs text-slate-500 mb-1"><Activity className="w-3 h-3 inline mr-1" />Pulse (bpm)</label>
                <Input type="number" placeholder="72" value={consultation.vitals.pulse || ''} onChange={(e) => updateVitals('pulse', Number(e.target.value))} /></div>
              <div><label className="block text-xs text-slate-500 mb-1"><Thermometer className="w-3 h-3 inline mr-1" />Temperature (°C)</label>
                <Input type="number" step="0.1" placeholder="98.6" value={consultation.vitals.temperature || ''} onChange={(e) => updateVitals('temperature', Number(e.target.value))} /></div>
              <div><label className="block text-xs text-slate-500 mb-1"><Wind className="w-3 h-3 inline mr-1" />SpO2 (%)</label>
                <Input type="number" placeholder="98" value={consultation.vitals.spo2 || ''} onChange={(e) => updateVitals('spo2', Number(e.target.value))} /></div>
              <div><label className="block text-xs text-slate-500 mb-1"><Scale className="w-3 h-3 inline mr-1" />Weight (kg)</label>
                <Input type="number" placeholder="70" value={consultation.vitals.weight || ''} onChange={(e) => updateVitals('weight', Number(e.target.value))} /></div>
              <div><label className="block text-xs text-slate-500 mb-1"><Ruler className="w-3 h-3 inline mr-1" />Height (cm)</label>
                <Input type="number" placeholder="170" value={consultation.vitals.height || ''} onChange={(e) => updateVitals('height', Number(e.target.value))} /></div>
              <div><label className="block text-xs text-slate-500 mb-1"><Wind className="w-3 h-3 inline mr-1" />Resp. Rate</label>
                <Input type="number" placeholder="16" value={consultation.vitals.respiratoryRate || ''} onChange={(e) => updateVitals('respiratoryRate', Number(e.target.value))} /></div>
            </div>
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Physical Examination Notes</label>
              <textarea className="w-full border rounded-lg p-3 h-40" placeholder="General appearance, systemic examination..." value={consultation.physicalExamination} onChange={(e) => updateField('physicalExamination', e.target.value)} /></div>
          </Card>
        )}


        {activeTab === 'diagnosis' && (
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><Stethoscope className="w-5 h-5 text-cyan-600" />Diagnosis & Treatment</h3>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium text-slate-700 mb-1">Primary Diagnosis *</label>
                <textarea className="w-full border rounded-lg p-3 h-24" placeholder="Enter diagnosis with ICD codes if applicable..." value={consultation.diagnosis} onChange={(e) => updateField('diagnosis', e.target.value)} /></div>
              <div><label className="block text-sm font-medium text-slate-700 mb-1">Differential Diagnosis</label>
                <textarea className="w-full border rounded-lg p-3 h-20" placeholder="Other possible diagnoses..." value={consultation.differentialDiagnosis} onChange={(e) => updateField('differentialDiagnosis', e.target.value)} /></div>
              <div><label className="block text-sm font-medium text-slate-700 mb-1">Treatment Plan</label>
                <textarea className="w-full border rounded-lg p-3 h-32" placeholder="Detailed treatment plan..." value={consultation.treatmentPlan} onChange={(e) => updateField('treatmentPlan', e.target.value)} /></div>
            </div>
          </Card>
        )}

        {activeTab === 'prescription' && (
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><Pill className="w-5 h-5 text-cyan-600" />Prescription</h3>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-4 p-4 bg-slate-50 rounded-lg">
              <Input placeholder="Medicine Name" value={newPrescription.medicineName} onChange={(e) => setNewPrescription(p => ({ ...p, medicineName: e.target.value }))} />
              <Input placeholder="Dosage" value={newPrescription.dosage} onChange={(e) => setNewPrescription(p => ({ ...p, dosage: e.target.value }))} />
              <Input placeholder="Frequency" value={newPrescription.frequency} onChange={(e) => setNewPrescription(p => ({ ...p, frequency: e.target.value }))} />
              <Input placeholder="Duration" value={newPrescription.duration} onChange={(e) => setNewPrescription(p => ({ ...p, duration: e.target.value }))} />
              <Input placeholder="Instructions" value={newPrescription.instructions} onChange={(e) => setNewPrescription(p => ({ ...p, instructions: e.target.value }))} />
              <Button onClick={addPrescription}><Plus className="w-4 h-4 mr-1" />Add</Button>
            </div>
            {consultation.prescriptions.length > 0 ? (
              <table className="w-full">
                <thead className="bg-slate-100"><tr><th className="p-3 text-left text-sm">Medicine</th><th className="p-3 text-left text-sm">Dosage</th><th className="p-3 text-left text-sm">Frequency</th><th className="p-3 text-left text-sm">Duration</th><th className="p-3 text-left text-sm">Instructions</th><th className="p-3 w-10"></th></tr></thead>
                <tbody>{consultation.prescriptions.map(p => (
                  <tr key={p.id} className="border-b"><td className="p-3">{p.medicineName}</td><td className="p-3">{p.dosage}</td><td className="p-3">{p.frequency}</td><td className="p-3">{p.duration}</td><td className="p-3">{p.instructions}</td>
                    <td className="p-3"><button onClick={() => removePrescription(p.id)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button></td></tr>
                ))}</tbody>
              </table>
            ) : <p className="text-slate-500 text-center py-8">No prescriptions added yet</p>}
          </Card>
        )}


        {activeTab === 'orders' && (
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><TestTube className="w-5 h-5 text-cyan-600" />Lab Orders</h3>
              <div className="flex gap-3 mb-4">
                <Input placeholder="Test Name (e.g., CBC, LFT, RFT)" className="flex-1" value={newLabOrder.testName} onChange={(e) => setNewLabOrder(o => ({ ...o, testName: e.target.value }))} />
                <select className="border rounded-lg px-3" value={newLabOrder.priority} onChange={(e) => setNewLabOrder(o => ({ ...o, priority: e.target.value as 'routine' | 'urgent' | 'stat' }))}>
                  <option value="routine">Routine</option><option value="urgent">Urgent</option><option value="stat">STAT</option>
                </select>
                <Button onClick={addLabOrderItem}><Plus className="w-4 h-4 mr-1" />Add</Button>
              </div>
              {consultation.labOrders.length > 0 ? (
                <div className="space-y-2">{consultation.labOrders.map((o, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                    <div className="flex items-center gap-3"><TestTube className="w-4 h-4 text-cyan-600" /><span>{o.testName}</span></div>
                    <Badge variant={o.priority === 'stat' ? 'error' : o.priority === 'urgent' ? 'warning' : 'info'}>{o.priority}</Badge>
                  </div>
                ))}</div>
              ) : <p className="text-slate-500 text-center py-4">No lab orders</p>}
            </Card>
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><Scan className="w-5 h-5 text-cyan-600" />Radiology Orders</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
                <select className="border rounded-lg px-3 py-2" value={newRadiologyOrder.examType} onChange={(e) => setNewRadiologyOrder(o => ({ ...o, examType: e.target.value as RadiologyType }))}>
                  <option value="x-ray">X-Ray</option><option value="ct-scan">CT Scan</option><option value="mri">MRI</option><option value="ultrasound">Ultrasound</option><option value="mammography">Mammography</option><option value="pet-scan">PET Scan</option>
                </select>
                <Input placeholder="Exam Name" value={newRadiologyOrder.examName} onChange={(e) => setNewRadiologyOrder(o => ({ ...o, examName: e.target.value }))} />
                <select className="border rounded-lg px-3" value={newRadiologyOrder.priority} onChange={(e) => setNewRadiologyOrder(o => ({ ...o, priority: e.target.value as 'routine' | 'urgent' | 'stat' }))}>
                  <option value="routine">Routine</option><option value="urgent">Urgent</option><option value="stat">STAT</option>
                </select>
                <Button onClick={addRadiologyOrderItem}><Plus className="w-4 h-4 mr-1" />Add</Button>
              </div>
              {consultation.radiologyOrders.length > 0 ? (
                <div className="space-y-2">{consultation.radiologyOrders.map((o, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                    <div className="flex items-center gap-3"><Scan className="w-4 h-4 text-cyan-600" /><span className="uppercase text-xs font-medium text-slate-500">{o.examType}</span><span>{o.examName}</span></div>
                    <Badge variant={o.priority === 'stat' ? 'error' : o.priority === 'urgent' ? 'warning' : 'info'}>{o.priority}</Badge>
                  </div>
                ))}</div>
              ) : <p className="text-slate-500 text-center py-4">No radiology orders</p>}
            </Card>
          </div>
        )}


        {activeTab === 'followup' && (
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><Calendar className="w-5 h-5 text-cyan-600" />Follow-up</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-slate-700 mb-1">Follow-up Date</label>
                  <Input type="date" value={consultation.followUpDate} onChange={(e) => updateField('followUpDate', e.target.value)} /></div>
              </div>
              <div><label className="block text-sm font-medium text-slate-700 mb-1">Follow-up Instructions</label>
                <textarea className="w-full border rounded-lg p-3 h-24" placeholder="Instructions for the patient..." value={consultation.followUpInstructions} onChange={(e) => updateField('followUpInstructions', e.target.value)} /></div>
              <div><label className="block text-sm font-medium text-slate-700 mb-1">Additional Notes</label>
                <textarea className="w-full border rounded-lg p-3 h-32" placeholder="Any additional consultation notes..." value={consultation.consultationNotes} onChange={(e) => updateField('consultationNotes', e.target.value)} /></div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Consultation;
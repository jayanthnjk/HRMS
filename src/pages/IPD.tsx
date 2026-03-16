import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { BedDouble, Plus, User, Calendar, Building, Search, Eye } from 'lucide-react';
import { Card, Badge, Button, Modal, Input, Tabs, Pagination } from '../components/ui';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../types/auth';

export const IPD: React.FC = () => {
  const navigate = useNavigate();
  const { ipdAdmissions, wards, beds, patients, doctors, addIPDAdmission, updateIPDAdmission } = useData();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('admissions');
  const [showAdmitModal, setShowAdmitModal] = useState(false);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [newAdmission, setNewAdmission] = useState({
    patientId: '', doctorId: '', wardId: '', bedId: '', diagnosis: ''
  });

  // Permission checks
  const canCreate = user ? hasPermission(user.role, 'ipd', 'create') : false;

  const activeAdmissions = ipdAdmissions.filter(a => a.status !== 'discharged');
  const availableBeds = beds.filter(b => b.status === 'available');

  const filteredAdmissions = useMemo(() => {
    return activeAdmissions.filter(a =>
      a.patientName.toLowerCase().includes(search.toLowerCase()) ||
      a.patientUHID.toLowerCase().includes(search.toLowerCase())
    ).sort((a, b) => new Date(b.admissionDate).getTime() - new Date(a.admissionDate).getTime());
  }, [activeAdmissions, search]);

  const totalPages = Math.ceil(filteredAdmissions.length / itemsPerPage);
  const paginatedAdmissions = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAdmissions.slice(start, start + itemsPerPage);
  }, [filteredAdmissions, currentPage, itemsPerPage]);

  const handleAdmit = () => {
    const patient = patients.find(p => p.id === newAdmission.patientId);
    const doctor = doctors.find(d => d.id === newAdmission.doctorId);
    const ward = wards.find(w => w.id === newAdmission.wardId);
    const bed = beds.find(b => b.id === newAdmission.bedId);
    if (!patient || !doctor || !ward || !bed) return;

    addIPDAdmission({
      id: `ipd${Date.now()}`, patientId: patient.id, patientName: `${patient.firstName} ${patient.lastName}`,
      patientUHID: patient.uhid, admissionDate: new Date().toISOString().split('T')[0],
      department: doctor.department, attendingDoctorId: doctor.id, attendingDoctorName: doctor.name,
      wardId: ward.id, wardName: ward.name, bedId: bed.id, bedNumber: bed.bedNumber, bedType: bed.bedType,
      diagnosis: newAdmission.diagnosis, status: 'admitted', dailyCharges: ward.chargesPerDay,
      totalCharges: ward.chargesPerDay, insuranceClaimed: false, notes: []
    });
    setShowAdmitModal(false);
    setNewAdmission({ patientId: '', doctorId: '', wardId: '', bedId: '', diagnosis: '' });
  };

  const handleDischarge = (id: string) => {
    updateIPDAdmission(id, { status: 'discharged', dischargeDate: new Date().toISOString().split('T')[0] });
  };

  const tabs = [
    { id: 'admissions', label: 'Current Admissions', count: activeAdmissions.length },
    { id: 'wards', label: 'Ward Status', count: wards.length },
    { id: 'beds', label: 'Bed Availability', count: availableBeds.length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">IPD Management</h1>
          <p className="text-sm text-slate-500">{activeAdmissions.length} current admissions</p>
        </div>
        {canCreate && <Button onClick={() => setShowAdmitModal(true)}><Plus className="w-4 h-4" />New Admission</Button>}
      </div>

      <div className="grid grid-cols-4 gap-4">
        <Card className="text-center"><div className="text-2xl font-bold text-blue-600">{activeAdmissions.length}</div><p className="text-xs text-slate-500">Total Admitted</p></Card>
        <Card className="text-center"><div className="text-2xl font-bold text-emerald-600">{availableBeds.length}</div><p className="text-xs text-slate-500">Available Beds</p></Card>
        <Card className="text-center"><div className="text-2xl font-bold text-amber-600">{beds.filter(b => b.status === 'occupied').length}</div><p className="text-xs text-slate-500">Occupied Beds</p></Card>
        <Card className="text-center"><div className="text-2xl font-bold text-rose-600">{ipdAdmissions.filter(a => a.bedType === 'icu' && a.status !== 'discharged').length}</div><p className="text-xs text-slate-500">ICU Patients</p></Card>
      </div>

      <Card>
        <Tabs tabs={tabs} activeTab={activeTab} onChange={(tab) => { setActiveTab(tab); setCurrentPage(1); }} />

        {activeTab === 'admissions' && (
          <div className="mt-4">
            <div className="mb-4 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input type="text" placeholder="Search patients..." value={search} onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg" />
            </div>
            <div className="space-y-3">
              {paginatedAdmissions.map(adm => (
                <div key={adm.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 cursor-pointer" onClick={() => navigate(`/ipd/${adm.id}`)}>
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-primary-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-800">{adm.patientName}</p>
                      <p className="text-xs text-slate-500">{adm.patientUHID} • {adm.diagnosis}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm text-slate-700">{adm.wardName} - {adm.bedNumber}</p>
                      <p className="text-xs text-slate-500">{adm.attendingDoctorName}</p>
                    </div>
                    <Badge variant={adm.status === 'admitted' ? 'info' : adm.status === 'under-treatment' ? 'warning' : 'success'}>{adm.status}</Badge>
                    <button onClick={(e) => { e.stopPropagation(); navigate(`/ipd/${adm.id}`); }} className="p-1.5 hover:bg-slate-200 rounded text-slate-600"><Eye className="w-4 h-4" /></button>
                    <Button size="sm" variant="secondary" onClick={(e) => { e.stopPropagation(); handleDischarge(adm.id); }}>Discharge</Button>
                  </div>
                </div>
              ))}
            </div>
            {filteredAdmissions.length > 0 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredAdmissions.length}
                itemsPerPage={itemsPerPage}
                onPageChange={setCurrentPage}
                onItemsPerPageChange={(items) => { setItemsPerPage(items); setCurrentPage(1); }}
              />
            )}
          </div>
        )}

        {activeTab === 'wards' && (
          <div className="mt-4 grid grid-cols-2 gap-4">
            {wards.map(ward => (
              <div key={ward.id} className="p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-slate-800">{ward.name}</h3>
                  <Badge variant={ward.availableBeds > 0 ? 'success' : 'error'}>{ward.availableBeds} available</Badge>
                </div>
                <div className="flex items-center justify-between text-sm text-slate-600">
                  <span>{ward.department}</span>
                  <span>₹{ward.chargesPerDay.toLocaleString()}/day</span>
                </div>
                <div className="mt-2 h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-primary-500 rounded-full" style={{ width: `${(ward.occupiedBeds / ward.totalBeds) * 100}%` }} />
                </div>
                <p className="text-xs text-slate-500 mt-1">{ward.occupiedBeds}/{ward.totalBeds} beds occupied</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'beds' && (
          <div className="mt-4 grid grid-cols-4 gap-3">
            {beds.map(bed => (
              <div key={bed.id} className={`p-3 rounded-lg border-2 ${
                bed.status === 'available' ? 'border-emerald-200 bg-emerald-50' :
                bed.status === 'occupied' ? 'border-rose-200 bg-rose-50' :
                bed.status === 'maintenance' ? 'border-amber-200 bg-amber-50' : 'border-blue-200 bg-blue-50'
              }`}>
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-800">{bed.bedNumber}</span>
                  <BedDouble className={`w-4 h-4 ${
                    bed.status === 'available' ? 'text-emerald-600' :
                    bed.status === 'occupied' ? 'text-rose-600' : 'text-amber-600'
                  }`} />
                </div>
                <p className="text-xs text-slate-500 capitalize mt-1">{bed.bedType}</p>
                {bed.currentPatientName && <p className="text-xs text-slate-600 mt-1 truncate">{bed.currentPatientName}</p>}
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal isOpen={showAdmitModal} onClose={() => setShowAdmitModal(false)} title="New Admission" size="md">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Patient</label>
            <select value={newAdmission.patientId} onChange={e => setNewAdmission({ ...newAdmission, patientId: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md">
              <option value="">Select Patient</option>
              {patients.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.uhid})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Attending Doctor</label>
            <select value={newAdmission.doctorId} onChange={e => setNewAdmission({ ...newAdmission, doctorId: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md">
              <option value="">Select Doctor</option>
              {doctors.map(d => <option key={d.id} value={d.id}>{d.name} - {d.department}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Ward</label>
            <select value={newAdmission.wardId} onChange={e => setNewAdmission({ ...newAdmission, wardId: e.target.value, bedId: '' })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md">
              <option value="">Select Ward</option>
              {wards.filter(w => w.availableBeds > 0).map(w => <option key={w.id} value={w.id}>{w.name} ({w.availableBeds} available)</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Bed</label>
            <select value={newAdmission.bedId} onChange={e => setNewAdmission({ ...newAdmission, bedId: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md">
              <option value="">Select Bed</option>
              {beds.filter(b => b.wardId === newAdmission.wardId && b.status === 'available').map(b => <option key={b.id} value={b.id}>{b.bedNumber}</option>)}
            </select>
          </div>
          <Input label="Diagnosis" value={newAdmission.diagnosis} onChange={e => setNewAdmission({ ...newAdmission, diagnosis: e.target.value })} />
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="secondary" onClick={() => setShowAdmitModal(false)}>Cancel</Button>
          <Button onClick={handleAdmit}>Admit Patient</Button>
        </div>
      </Modal>
    </div>
  );
};

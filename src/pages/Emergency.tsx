import React, { useState, useMemo } from 'react';
import { 
  AlertTriangle, Plus, Clock, User, Activity, Siren, Heart, Thermometer,
  Stethoscope, Bed, Truck, Phone, MapPin, FileText, ChevronRight,
  CheckCircle2, XCircle, AlertCircle, Timer, Users, Building, Clipboard,
  TrendingUp, ArrowRight, Eye, Edit3, Printer, Send, RefreshCw, Search,
  Droplets, Wind, Scale, Ruler, Zap, Brain, Bone, Baby, UserPlus
} from 'lucide-react';
import { Card, Badge, Button, Modal, Input, Tabs, Pagination } from '../components/ui';
import { useData } from '../context/DataContext';
import { EmergencyCase, TriageLevel, Vitals } from '../types';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../types/auth';

// Triage Categories with detailed info
const TRIAGE_LEVELS = [
  { level: 'critical' as TriageLevel, name: 'Critical (Red)', color: 'rose', icon: AlertCircle, maxWait: 'Immediate', description: 'Life-threatening, requires immediate intervention' },
  { level: 'urgent' as TriageLevel, name: 'Urgent (Orange)', color: 'amber', icon: AlertTriangle, maxWait: '10 min', description: 'Serious condition, high risk of deterioration' },
  { level: 'moderate' as TriageLevel, name: 'Moderate (Yellow)', color: 'yellow', icon: Clock, maxWait: '30 min', description: 'Stable but needs timely care' },
  { level: 'minor' as TriageLevel, name: 'Minor (Green)', color: 'emerald', icon: CheckCircle2, maxWait: '60 min', description: 'Non-urgent, can wait safely' },
];

// Common chief complaints for quick selection
const COMMON_COMPLAINTS = [
  { category: 'Cardiac', items: ['Chest Pain', 'Palpitations', 'Shortness of Breath', 'Syncope'] },
  { category: 'Trauma', items: ['Road Traffic Accident', 'Fall', 'Assault', 'Burns', 'Fracture'] },
  { category: 'Neurological', items: ['Headache', 'Seizure', 'Stroke Symptoms', 'Altered Consciousness'] },
  { category: 'Respiratory', items: ['Difficulty Breathing', 'Asthma Attack', 'Cough with Blood'] },
  { category: 'GI', items: ['Abdominal Pain', 'Vomiting Blood', 'Severe Diarrhea'] },
  { category: 'Other', items: ['High Fever', 'Allergic Reaction', 'Poisoning', 'Snake Bite'] },
];

// Emergency beds/bays
const EMERGENCY_BAYS = [
  { id: 'resus-1', name: 'Resuscitation Bay 1', type: 'critical', status: 'occupied' },
  { id: 'resus-2', name: 'Resuscitation Bay 2', type: 'critical', status: 'available' },
  { id: 'trauma-1', name: 'Trauma Bay 1', type: 'trauma', status: 'available' },
  { id: 'obs-1', name: 'Observation 1', type: 'observation', status: 'occupied' },
  { id: 'obs-2', name: 'Observation 2', type: 'observation', status: 'available' },
  { id: 'obs-3', name: 'Observation 3', type: 'observation', status: 'occupied' },
  { id: 'minor-1', name: 'Minor Procedure 1', type: 'minor', status: 'available' },
  { id: 'minor-2', name: 'Minor Procedure 2', type: 'minor', status: 'available' },
];

export const Emergency: React.FC = () => {
  const { emergencyCases, doctors, addEmergencyCase, updateEmergencyCase } = useData();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('active');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showTriageModal, setShowTriageModal] = useState(false);
  const [showVitalsModal, setShowVitalsModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showDispositionModal, setShowDispositionModal] = useState(false);
  const [selectedCase, setSelectedCase] = useState<EmergencyCase | null>(null);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  
  // New case form state
  const [newCase, setNewCase] = useState({
    patientName: '',
    age: '',
    gender: 'male' as 'male' | 'female' | 'other',
    phone: '',
    address: '',
    chiefComplaint: '',
    triageLevel: 'moderate' as TriageLevel,
    modeOfArrival: 'walk-in',
    broughtBy: '',
    mlcCase: false,
  });

  // Vitals form state
  const [vitalsForm, setVitalsForm] = useState<Vitals>({
    bloodPressure: '',
    pulse: 0,
    temperature: 0,
    weight: 0,
    height: 0,
    spo2: 0,
    respiratoryRate: 0,
  });

  // Permission checks
  const canCreate = user ? hasPermission(user.role, 'emergency', 'create') : false;
  const canUpdate = user ? hasPermission(user.role, 'emergency', 'update') : false;

  // Statistics
  const stats = useMemo(() => {
    const active = emergencyCases.filter(e => e.status !== 'discharged' && e.status !== 'admitted' && e.status !== 'expired');
    return {
      total: active.length,
      critical: active.filter(e => e.triageLevel === 'critical').length,
      urgent: active.filter(e => e.triageLevel === 'urgent').length,
      moderate: active.filter(e => e.triageLevel === 'moderate').length,
      minor: active.filter(e => e.triageLevel === 'minor').length,
      underTreatment: active.filter(e => e.status === 'under-treatment').length,
      awaitingDisposition: active.filter(e => e.status === 'under-treatment' && !e.disposition).length,
      todayAdmissions: emergencyCases.filter(e => e.status === 'admitted' && new Date(e.arrivalTime).toDateString() === new Date().toDateString()).length,
    };
  }, [emergencyCases]);

  // Filtered cases
  const filteredCases = useMemo(() => {
    let cases = emergencyCases;
    
    if (activeTab === 'active') {
      cases = cases.filter(e => e.status !== 'discharged' && e.status !== 'admitted' && e.status !== 'expired');
    } else if (activeTab === 'critical') {
      cases = cases.filter(e => e.triageLevel === 'critical' && e.status !== 'discharged');
    } else if (activeTab === 'awaiting') {
      cases = cases.filter(e => e.status === 'triaged' && !e.assignedDoctorId);
    } else if (activeTab === 'treatment') {
      cases = cases.filter(e => e.status === 'under-treatment');
    }
    
    if (search) {
      const s = search.toLowerCase();
      cases = cases.filter(e => 
        e.patientName.toLowerCase().includes(s) || 
        e.chiefComplaint.toLowerCase().includes(s) ||
        e.phone.includes(s)
      );
    }
    
    // Sort by triage level (critical first) then by arrival time
    return cases.sort((a, b) => {
      const triageOrder = { critical: 0, urgent: 1, moderate: 2, minor: 3 };
      if (triageOrder[a.triageLevel] !== triageOrder[b.triageLevel]) {
        return triageOrder[a.triageLevel] - triageOrder[b.triageLevel];
      }
      return new Date(b.arrivalTime).getTime() - new Date(a.arrivalTime).getTime();
    });
  }, [emergencyCases, activeTab, search]);

  const totalPages = Math.ceil(filteredCases.length / itemsPerPage);
  const paginatedCases = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredCases.slice(start, start + itemsPerPage);
  }, [filteredCases, currentPage, itemsPerPage]);

  const tabs = [
    { id: 'active', label: 'Active Cases', count: stats.total },
    { id: 'critical', label: 'Critical', count: stats.critical },
    { id: 'awaiting', label: 'Awaiting Doctor', count: emergencyCases.filter(e => e.status === 'triaged' && !e.assignedDoctorId).length },
    { id: 'treatment', label: 'Under Treatment', count: stats.underTreatment },
    { id: 'all', label: 'All Cases', count: emergencyCases.length },
  ];

  // Calculate wait time
  const getWaitTime = (arrivalTime: string) => {
    const diff = Date.now() - new Date(arrivalTime).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m`;
    const hours = Math.floor(mins / 60);
    return `${hours}h ${mins % 60}m`;
  };

  // Handle new case registration
  const handleAddCase = () => {
    const emergency: EmergencyCase = {
      id: `EM-${Date.now().toString().slice(-6)}`,
      patientName: newCase.patientName,
      age: parseInt(newCase.age),
      gender: newCase.gender,
      phone: newCase.phone,
      arrivalTime: new Date().toISOString(),
      triageLevel: newCase.triageLevel,
      chiefComplaint: newCase.chiefComplaint,
      vitals: { bloodPressure: '---', pulse: 0, temperature: 0, weight: 0, height: 0, spo2: 0, respiratoryRate: 0 },
      status: 'triaged',
      notes: [`Mode of arrival: ${newCase.modeOfArrival}`, newCase.mlcCase ? 'MLC Case' : ''].filter(Boolean),
    };
    addEmergencyCase(emergency);
    setShowAddModal(false);
    resetNewCaseForm();
  };

  const resetNewCaseForm = () => {
    setNewCase({
      patientName: '', age: '', gender: 'male', phone: '', address: '',
      chiefComplaint: '', triageLevel: 'moderate', modeOfArrival: 'walk-in', broughtBy: '', mlcCase: false,
    });
  };

  // Assign doctor
  const handleAssignDoctor = (caseId: string, doctorId: string) => {
    const doctor = doctors.find(d => d.id === doctorId);
    if (doctor) {
      updateEmergencyCase(caseId, { 
        assignedDoctorId: doctorId, 
        assignedDoctorName: doctor.name, 
        status: 'under-treatment' 
      });
    }
  };

  // Update vitals
  const handleUpdateVitals = () => {
    if (selectedCase) {
      updateEmergencyCase(selectedCase.id, { vitals: vitalsForm });
      setShowVitalsModal(false);
    }
  };

  // Handle disposition
  const handleDisposition = (disposition: 'discharge' | 'admit' | 'refer' | 'dama') => {
    if (selectedCase) {
      const statusMap = {
        discharge: 'discharged' as const,
        admit: 'admitted' as const,
        refer: 'referred' as const,
        dama: 'discharged' as const,
      };
      updateEmergencyCase(selectedCase.id, { 
        disposition, 
        status: statusMap[disposition],
        notes: [...selectedCase.notes, `Disposition: ${disposition.toUpperCase()} at ${new Date().toLocaleTimeString()}`]
      });
      setShowDispositionModal(false);
      setSelectedCase(null);
    }
  };

  // View case details
  const handleViewDetails = (em: EmergencyCase) => {
    setSelectedCase(em);
    setShowDetailsModal(true);
  };

  // Open vitals modal
  const handleOpenVitals = (em: EmergencyCase) => {
    setSelectedCase(em);
    setVitalsForm(em.vitals);
    setShowVitalsModal(true);
  };

  // Triage color helpers
  const getTriageConfig = (level: TriageLevel) => {
    return TRIAGE_LEVELS.find(t => t.level === level) || TRIAGE_LEVELS[2];
  };

  const getTriageBgColor = (level: TriageLevel) => {
    const colors: Record<TriageLevel, string> = {
      critical: 'bg-rose-500',
      urgent: 'bg-amber-500',
      moderate: 'bg-yellow-500',
      minor: 'bg-emerald-500',
    };
    return colors[level];
  };

  const getTriageBorderColor = (level: TriageLevel) => {
    const colors: Record<TriageLevel, string> = {
      critical: 'border-rose-300 bg-rose-50',
      urgent: 'border-amber-300 bg-amber-50',
      moderate: 'border-yellow-300 bg-yellow-50',
      minor: 'border-emerald-300 bg-emerald-50',
    };
    return colors[level];
  };

  return (
    <div className="space-y-6 animate-[fadeInUp_0.5s_ease-out]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-800">Emergency Department</h1>
            {stats.critical > 0 && (
              <span className="flex items-center gap-1 px-2 py-1 bg-rose-100 text-rose-700 text-xs font-semibold rounded-full animate-pulse">
                <AlertCircle className="w-3 h-3" /> {stats.critical} Critical
              </span>
            )}
          </div>
          <p className="text-sm text-slate-500">{stats.total} active cases • {stats.awaitingDisposition} awaiting disposition</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm">
            <Printer className="w-4 h-4" /> Print Census
          </Button>
          {canCreate && (
            <Button onClick={() => setShowAddModal(true)} className="!bg-rose-600 hover:!bg-rose-700">
              <Siren className="w-4 h-4" /> New Emergency
            </Button>
          )}
        </div>
      </div>

      {/* Triage Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {TRIAGE_LEVELS.map(triage => {
          const count = stats[triage.level as keyof typeof stats] as number;
          const Icon = triage.icon;
          return (
            <Card 
              key={triage.level}
              className={`!p-4 cursor-pointer transition-all hover:scale-105 border-l-4 ${
                triage.level === 'critical' ? 'border-l-rose-500 hover:border-rose-400' :
                triage.level === 'urgent' ? 'border-l-amber-500 hover:border-amber-400' :
                triage.level === 'moderate' ? 'border-l-yellow-500 hover:border-yellow-400' :
                'border-l-emerald-500 hover:border-emerald-400'
              }`}
              onClick={() => setActiveTab(triage.level === 'critical' ? 'critical' : 'active')}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-3xl font-bold ${
                    triage.level === 'critical' ? 'text-rose-600' :
                    triage.level === 'urgent' ? 'text-amber-600' :
                    triage.level === 'moderate' ? 'text-yellow-600' :
                    'text-emerald-600'
                  }`}>{count}</p>
                  <p className="text-xs text-slate-500 font-medium">{triage.level.charAt(0).toUpperCase() + triage.level.slice(1)}</p>
                  <p className="text-[10px] text-slate-400">Max wait: {triage.maxWait}</p>
                </div>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  triage.level === 'critical' ? 'bg-rose-100' :
                  triage.level === 'urgent' ? 'bg-amber-100' :
                  triage.level === 'moderate' ? 'bg-yellow-100' :
                  'bg-emerald-100'
                }`}>
                  <Icon className={`w-6 h-6 ${
                    triage.level === 'critical' ? 'text-rose-600' :
                    triage.level === 'urgent' ? 'text-amber-600' :
                    triage.level === 'moderate' ? 'text-yellow-600' :
                    'text-emerald-600'
                  }`} />
                </div>
              </div>
            </Card>
          );
        })}
        
        {/* Today's Stats */}
        <Card className="!p-4 bg-gradient-to-br from-cyan-50 to-blue-50 border-cyan-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-3xl font-bold text-cyan-600">{stats.todayAdmissions}</p>
              <p className="text-xs text-slate-500 font-medium">Admitted Today</p>
              <p className="text-[10px] text-slate-400">From ER</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-cyan-100 flex items-center justify-center">
              <Bed className="w-6 h-6 text-cyan-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Emergency Bays Status */}
      <Card className="!p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-slate-700">Emergency Bays Status</h3>
          <Button variant="secondary" size="sm"><RefreshCw className="w-3 h-3" /> Refresh</Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {EMERGENCY_BAYS.map(bay => (
            <div 
              key={bay.id}
              className={`px-3 py-2 rounded-lg border text-xs font-medium ${
                bay.status === 'available' 
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700' 
                  : 'bg-rose-50 border-rose-200 text-rose-700'
              }`}
            >
              <span className={`inline-block w-2 h-2 rounded-full mr-2 ${bay.status === 'available' ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
              {bay.name}
            </div>
          ))}
        </div>
      </Card>

      {/* Main Content */}
      <Card>
        {/* Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
          <Tabs tabs={tabs} activeTab={activeTab} onChange={(tab) => { setActiveTab(tab); setCurrentPage(1); }} />
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search patient, complaint..." 
              value={search} 
              onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
              className="pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500" 
            />
          </div>
        </div>

        {/* Cases List */}
        <div className="space-y-3">
          {paginatedCases.map(em => {
            const triageConfig = getTriageConfig(em.triageLevel);
            const waitTime = getWaitTime(em.arrivalTime);
            
            return (
              <div 
                key={em.id} 
                className={`p-4 rounded-xl border-2 transition-all hover:shadow-md ${getTriageBorderColor(em.triageLevel)}`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Patient Info */}
                  <div className="flex items-start gap-4">
                    <div className={`w-2 h-16 rounded-full ${getTriageBgColor(em.triageLevel)}`} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-bold text-slate-800">{em.patientName}</p>
                        <span className="text-xs text-slate-500 bg-slate-200 px-2 py-0.5 rounded">{em.age}y, {em.gender}</span>
                        <span className="text-xs font-mono text-slate-400">{em.id}</span>
                      </div>
                      <p className="text-sm text-slate-700 font-medium">{em.chiefComplaint}</p>
                      <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Arrived: {new Date(em.arrivalTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <span className={`flex items-center gap-1 font-semibold ${
                          em.triageLevel === 'critical' && parseInt(waitTime) > 5 ? 'text-rose-600' :
                          em.triageLevel === 'urgent' && parseInt(waitTime) > 10 ? 'text-amber-600' :
                          'text-slate-500'
                        }`}>
                          <Timer className="w-3 h-3" /> Wait: {waitTime}
                        </span>
                        {em.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {em.phone}</span>}
                      </div>
                    </div>
                  </div>

                  {/* Vitals Quick View */}
                  <div className="flex items-center gap-4 px-4 py-2 bg-white/50 rounded-lg">
                    <div className="text-center">
                      <p className="text-xs text-slate-400">BP</p>
                      <p className="text-sm font-semibold text-slate-700">{em.vitals.bloodPressure || '---'}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-slate-400">Pulse</p>
                      <p className="text-sm font-semibold text-slate-700">{em.vitals.pulse || '--'}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-slate-400">SpO2</p>
                      <p className={`text-sm font-semibold ${em.vitals.spo2 < 95 ? 'text-rose-600' : 'text-slate-700'}`}>
                        {em.vitals.spo2 || '--'}%
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-slate-400">Temp</p>
                      <p className={`text-sm font-semibold ${em.vitals.temperature > 38 ? 'text-rose-600' : 'text-slate-700'}`}>
                        {em.vitals.temperature || '--'}°C
                      </p>
                    </div>
                  </div>

                  {/* Status & Actions */}
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <Badge variant={
                        em.triageLevel === 'critical' ? 'error' : 
                        em.triageLevel === 'urgent' ? 'warning' : 
                        em.triageLevel === 'moderate' ? 'info' : 'success'
                      }>
                        {em.triageLevel.toUpperCase()}
                      </Badge>
                      <p className="text-xs text-slate-500 mt-1">
                        {em.assignedDoctorName || <span className="text-amber-600">Unassigned</span>}
                      </p>
                    </div>
                    
                    <Badge variant={
                      em.status === 'under-treatment' ? 'warning' : 
                      em.status === 'triaged' ? 'info' : 
                      em.status === 'admitted' ? 'success' :
                      em.status === 'discharged' ? 'neutral' : 'error'
                    }>
                      {em.status.replace('-', ' ')}
                    </Badge>

                    {/* Action Buttons */}
                    <div className="flex gap-1">
                      {!em.assignedDoctorId && canUpdate && (
                        <select 
                          onChange={e => handleAssignDoctor(em.id, e.target.value)} 
                          className="px-2 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                        >
                          <option value="">Assign Doctor</option>
                          {doctors.filter(d => d.department === 'Emergency' || d.specialization?.includes('Emergency')).slice(0, 5).map(d => (
                            <option key={d.id} value={d.id}>{d.name}</option>
                          ))}
                          {doctors.slice(0, 5).map(d => (
                            <option key={d.id} value={d.id}>{d.name}</option>
                          ))}
                        </select>
                      )}
                      
                      <Button size="sm" variant="secondary" onClick={() => handleOpenVitals(em)}>
                        <Activity className="w-4 h-4" />
                      </Button>
                      
                      <Button size="sm" variant="secondary" onClick={() => handleViewDetails(em)}>
                        <Eye className="w-4 h-4" />
                      </Button>
                      
                      {em.status === 'under-treatment' && canUpdate && (
                        <Button 
                          size="sm" 
                          onClick={() => { setSelectedCase(em); setShowDispositionModal(true); }}
                        >
                          Disposition
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {filteredCases.length === 0 && (
            <div className="text-center py-12">
              <Siren className="w-16 h-16 mx-auto mb-4 text-slate-300" />
              <p className="text-slate-500 font-medium">No emergency cases found</p>
              <p className="text-sm text-slate-400">All clear in the emergency department</p>
            </div>
          )}
        </div>

        {filteredCases.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredCases.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={(items) => { setItemsPerPage(items); setCurrentPage(1); }}
          />
        )}
      </Card>

      {/* New Emergency Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Register Emergency Case" size="lg">
        <div className="space-y-4">
          {/* Triage Selection */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Triage Level *</label>
            <div className="grid grid-cols-4 gap-2">
              {TRIAGE_LEVELS.map(triage => {
                const Icon = triage.icon;
                return (
                  <button
                    key={triage.level}
                    type="button"
                    onClick={() => setNewCase({ ...newCase, triageLevel: triage.level })}
                    className={`p-3 rounded-xl border-2 text-center transition-all ${
                      newCase.triageLevel === triage.level
                        ? triage.level === 'critical' ? 'border-rose-500 bg-rose-50' :
                          triage.level === 'urgent' ? 'border-amber-500 bg-amber-50' :
                          triage.level === 'moderate' ? 'border-yellow-500 bg-yellow-50' :
                          'border-emerald-500 bg-emerald-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <Icon className={`w-6 h-6 mx-auto mb-1 ${
                      triage.level === 'critical' ? 'text-rose-600' :
                      triage.level === 'urgent' ? 'text-amber-600' :
                      triage.level === 'moderate' ? 'text-yellow-600' :
                      'text-emerald-600'
                    }`} />
                    <p className="text-xs font-semibold">{triage.level.charAt(0).toUpperCase() + triage.level.slice(1)}</p>
                    <p className="text-[10px] text-slate-400">{triage.maxWait}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Patient Details */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Input 
                label="Patient Name *" 
                value={newCase.patientName} 
                onChange={e => setNewCase({ ...newCase, patientName: e.target.value })} 
                placeholder="Full name"
              />
            </div>
            <Input 
              label="Age *" 
              type="number" 
              value={newCase.age} 
              onChange={e => setNewCase({ ...newCase, age: e.target.value })} 
            />
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Gender *</label>
              <select 
                value={newCase.gender} 
                onChange={e => setNewCase({ ...newCase, gender: e.target.value as 'male' | 'female' | 'other' })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <Input 
              label="Phone" 
              value={newCase.phone} 
              onChange={e => setNewCase({ ...newCase, phone: e.target.value })} 
              placeholder="+91 XXXXX XXXXX"
            />
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Mode of Arrival</label>
              <select 
                value={newCase.modeOfArrival} 
                onChange={e => setNewCase({ ...newCase, modeOfArrival: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              >
                <option value="walk-in">Walk-in</option>
                <option value="ambulance">Ambulance</option>
                <option value="police">Police</option>
                <option value="referred">Referred</option>
                <option value="brought-by-relative">Brought by Relative</option>
              </select>
            </div>
          </div>

          {/* Chief Complaint */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">Chief Complaint *</label>
            <div className="mb-2">
              <p className="text-xs text-slate-400 mb-1">Quick Select:</p>
              <div className="flex flex-wrap gap-1">
                {COMMON_COMPLAINTS.slice(0, 3).flatMap(cat => cat.items.slice(0, 2)).map(complaint => (
                  <button
                    key={complaint}
                    type="button"
                    onClick={() => setNewCase({ ...newCase, chiefComplaint: complaint })}
                    className={`px-2 py-1 text-xs rounded-full border transition-all ${
                      newCase.chiefComplaint === complaint 
                        ? 'bg-cyan-100 border-cyan-300 text-cyan-700' 
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {complaint}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              value={newCase.chiefComplaint}
              onChange={e => setNewCase({ ...newCase, chiefComplaint: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              placeholder="Describe the chief complaint..."
            />
          </div>

          {/* MLC Case */}
          <label className="flex items-center gap-2 p-3 bg-amber-50 rounded-lg border border-amber-200 cursor-pointer">
            <input 
              type="checkbox" 
              checked={newCase.mlcCase}
              onChange={e => setNewCase({ ...newCase, mlcCase: e.target.checked })}
              className="w-4 h-4 text-amber-600 rounded"
            />
            <div>
              <p className="text-sm font-medium text-amber-800">Medico-Legal Case (MLC)</p>
              <p className="text-xs text-amber-600">Check if this is an MLC case requiring police intimation</p>
            </div>
          </label>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button 
              onClick={handleAddCase} 
              disabled={!newCase.patientName || !newCase.age || !newCase.chiefComplaint}
              className="!bg-rose-600 hover:!bg-rose-700"
            >
              <Siren className="w-4 h-4" /> Register Emergency
            </Button>
          </div>
        </div>
      </Modal>

      {/* Vitals Modal */}
      <Modal isOpen={showVitalsModal} onClose={() => setShowVitalsModal(false)} title="Update Vitals" size="md">
        {selectedCase && (
          <div className="space-y-4">
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="font-medium text-slate-800">{selectedCase.patientName}</p>
              <p className="text-sm text-slate-500">{selectedCase.chiefComplaint}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1 flex items-center gap-1">
                  <Heart className="w-3 h-3" /> Blood Pressure
                </label>
                <input
                  type="text"
                  value={vitalsForm.bloodPressure}
                  onChange={e => setVitalsForm({ ...vitalsForm, bloodPressure: e.target.value })}
                  placeholder="120/80"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1 flex items-center gap-1">
                  <Activity className="w-3 h-3" /> Pulse (bpm)
                </label>
                <input
                  type="number"
                  value={vitalsForm.pulse || ''}
                  onChange={e => setVitalsForm({ ...vitalsForm, pulse: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1 flex items-center gap-1">
                  <Droplets className="w-3 h-3" /> SpO2 (%)
                </label>
                <input
                  type="number"
                  value={vitalsForm.spo2 || ''}
                  onChange={e => setVitalsForm({ ...vitalsForm, spo2: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1 flex items-center gap-1">
                  <Thermometer className="w-3 h-3" /> Temperature (°C)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={vitalsForm.temperature || ''}
                  onChange={e => setVitalsForm({ ...vitalsForm, temperature: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1 flex items-center gap-1">
                  <Wind className="w-3 h-3" /> Respiratory Rate
                </label>
                <input
                  type="number"
                  value={vitalsForm.respiratoryRate || ''}
                  onChange={e => setVitalsForm({ ...vitalsForm, respiratoryRate: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1 flex items-center gap-1">
                  <Scale className="w-3 h-3" /> Weight (kg)
                </label>
                <input
                  type="number"
                  value={vitalsForm.weight || ''}
                  onChange={e => setVitalsForm({ ...vitalsForm, weight: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button variant="secondary" onClick={() => setShowVitalsModal(false)}>Cancel</Button>
              <Button onClick={handleUpdateVitals}>
                <CheckCircle2 className="w-4 h-4" /> Save Vitals
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Case Details Modal */}
      <Modal isOpen={showDetailsModal} onClose={() => setShowDetailsModal(false)} title="Emergency Case Details" size="lg">
        {selectedCase && (
          <div className="space-y-4">
            {/* Header */}
            <div className={`p-4 rounded-xl ${getTriageBorderColor(selectedCase.triageLevel)}`}>
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-800">{selectedCase.patientName}</h3>
                    <Badge variant={selectedCase.triageLevel === 'critical' ? 'error' : selectedCase.triageLevel === 'urgent' ? 'warning' : 'info'}>
                      {selectedCase.triageLevel.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-500">{selectedCase.age}y, {selectedCase.gender} • {selectedCase.id}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400">Arrived</p>
                  <p className="text-sm font-medium">{new Date(selectedCase.arrivalTime).toLocaleString()}</p>
                </div>
              </div>
            </div>

            {/* Chief Complaint */}
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500 mb-1">Chief Complaint</p>
              <p className="text-sm font-medium text-slate-800">{selectedCase.chiefComplaint}</p>
            </div>

            {/* Vitals */}
            <div>
              <p className="text-sm font-semibold text-slate-700 mb-2">Vitals</p>
              <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                <div className="p-3 bg-white rounded-lg border text-center">
                  <Heart className="w-4 h-4 mx-auto text-rose-500 mb-1" />
                  <p className="text-xs text-slate-400">BP</p>
                  <p className="text-sm font-bold">{selectedCase.vitals.bloodPressure || '---'}</p>
                </div>
                <div className="p-3 bg-white rounded-lg border text-center">
                  <Activity className="w-4 h-4 mx-auto text-blue-500 mb-1" />
                  <p className="text-xs text-slate-400">Pulse</p>
                  <p className="text-sm font-bold">{selectedCase.vitals.pulse || '--'} bpm</p>
                </div>
                <div className="p-3 bg-white rounded-lg border text-center">
                  <Droplets className="w-4 h-4 mx-auto text-cyan-500 mb-1" />
                  <p className="text-xs text-slate-400">SpO2</p>
                  <p className={`text-sm font-bold ${selectedCase.vitals.spo2 < 95 ? 'text-rose-600' : ''}`}>
                    {selectedCase.vitals.spo2 || '--'}%
                  </p>
                </div>
                <div className="p-3 bg-white rounded-lg border text-center">
                  <Thermometer className="w-4 h-4 mx-auto text-amber-500 mb-1" />
                  <p className="text-xs text-slate-400">Temp</p>
                  <p className={`text-sm font-bold ${selectedCase.vitals.temperature > 38 ? 'text-rose-600' : ''}`}>
                    {selectedCase.vitals.temperature || '--'}°C
                  </p>
                </div>
                <div className="p-3 bg-white rounded-lg border text-center">
                  <Wind className="w-4 h-4 mx-auto text-emerald-500 mb-1" />
                  <p className="text-xs text-slate-400">RR</p>
                  <p className="text-sm font-bold">{selectedCase.vitals.respiratoryRate || '--'}/min</p>
                </div>
                <div className="p-3 bg-white rounded-lg border text-center">
                  <Scale className="w-4 h-4 mx-auto text-violet-500 mb-1" />
                  <p className="text-xs text-slate-400">Weight</p>
                  <p className="text-sm font-bold">{selectedCase.vitals.weight || '--'} kg</p>
                </div>
              </div>
            </div>

            {/* Assignment & Status */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-500">Assigned Doctor</p>
                <p className="text-sm font-medium">{selectedCase.assignedDoctorName || 'Not assigned'}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-500">Status</p>
                <Badge variant={selectedCase.status === 'under-treatment' ? 'warning' : 'info'}>
                  {selectedCase.status.replace('-', ' ')}
                </Badge>
              </div>
            </div>

            {/* Notes */}
            {selectedCase.notes.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-slate-700 mb-2">Notes</p>
                <div className="space-y-2">
                  {selectedCase.notes.map((note, i) => (
                    <div key={i} className="p-2 bg-slate-50 rounded text-sm text-slate-600">{note}</div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button variant="secondary" onClick={() => setShowDetailsModal(false)}>Close</Button>
              <Button variant="secondary"><Printer className="w-4 h-4" /> Print</Button>
              {selectedCase.status === 'under-treatment' && (
                <Button onClick={() => { setShowDetailsModal(false); setShowDispositionModal(true); }}>
                  Disposition
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Disposition Modal */}
      <Modal isOpen={showDispositionModal} onClose={() => setShowDispositionModal(false)} title="Patient Disposition" size="md">
        {selectedCase && (
          <div className="space-y-4">
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="font-medium text-slate-800">{selectedCase.patientName}</p>
              <p className="text-sm text-slate-500">{selectedCase.chiefComplaint}</p>
            </div>

            <p className="text-sm font-medium text-slate-700">Select Disposition:</p>
            
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleDisposition('discharge')}
                className="p-4 rounded-xl border-2 border-emerald-200 bg-emerald-50 hover:border-emerald-400 transition-all text-left"
              >
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mb-2" />
                <p className="font-semibold text-emerald-800">Discharge</p>
                <p className="text-xs text-emerald-600">Patient stable, can go home</p>
              </button>
              
              <button
                onClick={() => handleDisposition('admit')}
                className="p-4 rounded-xl border-2 border-blue-200 bg-blue-50 hover:border-blue-400 transition-all text-left"
              >
                <Bed className="w-8 h-8 text-blue-600 mb-2" />
                <p className="font-semibold text-blue-800">Admit to IPD</p>
                <p className="text-xs text-blue-600">Requires inpatient care</p>
              </button>
              
              <button
                onClick={() => handleDisposition('refer')}
                className="p-4 rounded-xl border-2 border-amber-200 bg-amber-50 hover:border-amber-400 transition-all text-left"
              >
                <Truck className="w-8 h-8 text-amber-600 mb-2" />
                <p className="font-semibold text-amber-800">Refer Out</p>
                <p className="text-xs text-amber-600">Transfer to another facility</p>
              </button>
              
              <button
                onClick={() => handleDisposition('dama')}
                className="p-4 rounded-xl border-2 border-rose-200 bg-rose-50 hover:border-rose-400 transition-all text-left"
              >
                <XCircle className="w-8 h-8 text-rose-600 mb-2" />
                <p className="font-semibold text-rose-800">DAMA / LAMA</p>
                <p className="text-xs text-rose-600">Discharge against medical advice</p>
              </button>
            </div>

            <div className="flex justify-end pt-4 border-t">
              <Button variant="secondary" onClick={() => setShowDispositionModal(false)}>Cancel</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

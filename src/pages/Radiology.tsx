import React, { useState, useMemo } from 'react';
import { 
  Radio, Search, FileText, Image, Clock, Plus, Download, Eye, Printer,
  CheckCircle2, XCircle, AlertTriangle, AlertCircle, RefreshCw, Send,
  User, Calendar, Filter, Scan, Monitor, Zap, Activity, Upload, Camera
} from 'lucide-react';
import { Card, Badge, Button, Tabs, Modal, Pagination } from '../components/ui';
import { useData } from '../context/DataContext';
import { RadiologyExam } from '../types';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../types/auth';

// Exam type configurations
const EXAM_TYPES = [
  { id: 'x-ray', name: 'X-Ray', icon: '🩻', color: 'blue' },
  { id: 'ct-scan', name: 'CT Scan', icon: '🔬', color: 'purple' },
  { id: 'mri', name: 'MRI', icon: '🧲', color: 'indigo' },
  { id: 'ultrasound', name: 'Ultrasound', icon: '📡', color: 'cyan' },
  { id: 'mammography', name: 'Mammography', icon: '🎯', color: 'pink' },
  { id: 'pet-scan', name: 'PET Scan', icon: '⚛️', color: 'amber' },
];

export const Radiology: React.FC = () => {
  const { radiologyExams, updateRadiologyExam, doctors } = useData();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('worklist');
  const [search, setSearch] = useState('');
  const [selectedExam, setSelectedExam] = useState<RadiologyExam | null>(null);
  const [filterType, setFilterType] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  
  // Modal states
  const [showReportModal, setShowReportModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  
  // Report form state
  const [reportData, setReportData] = useState({
    findings: '',
    impression: '',
    recommendation: '',
    criticalFindings: false,
  });

  // Permission checks
  const canUpdate = user ? hasPermission(user.role, 'radiology', 'update') : false;
  const isDoctor = user?.role === 'doctor';
  const isRadiologist = user?.role === 'radiologist';
  const isPatient = user?.role === 'patient';

  // Get current doctor info if logged in as doctor
  const currentDoctor = isDoctor ? doctors.find(d => d.userId === user?.id) : null;

  // Filter exams based on user role
  const roleFilteredExams = useMemo(() => {
    if (isDoctor && currentDoctor) {
      // Doctors only see exams they ordered
      return radiologyExams.filter(e => e.orderedBy === currentDoctor.name);
    }
    if (isPatient) {
      // Patients only see their own exams
      return radiologyExams.filter(e => e.patientName === user?.name || e.patientId === 'p1');
    }
    // Radiologists and admins see all
    return radiologyExams;
  }, [radiologyExams, isDoctor, currentDoctor, isPatient, user]);

  // Statistics
  const stats = useMemo(() => ({
    scheduled: roleFilteredExams.filter(e => e.status === 'ordered' || e.status === 'scheduled').length,
    inProgress: roleFilteredExams.filter(e => e.status === 'in-progress').length,
    awaitingReport: roleFilteredExams.filter(e => e.status === 'completed').length,
    reported: roleFilteredExams.filter(e => e.status === 'reported').length,
    urgent: roleFilteredExams.filter(e => e.priority === 'urgent' || e.priority === 'stat').length,
  }), [roleFilteredExams]);

  // Filtered exams
  const filteredExams = useMemo(() => {
    let list = roleFilteredExams;
    
    // Tab filter
    if (activeTab === 'worklist') {
      list = list.filter(e => e.status !== 'reported');
    } else if (activeTab === 'scheduled') {
      list = list.filter(e => e.status === 'ordered' || e.status === 'scheduled');
    } else if (activeTab === 'in-progress') {
      list = list.filter(e => e.status === 'in-progress' || e.status === 'completed');
    } else if (activeTab === 'reported') {
      list = list.filter(e => e.status === 'reported');
    }
    
    // Type filter
    if (filterType !== 'all') {
      list = list.filter(e => e.examType === filterType);
    }
    
    // Priority filter
    if (filterPriority !== 'all') {
      list = list.filter(e => e.priority === filterPriority);
    }
    
    // Search filter
    if (search) {
      const s = search.toLowerCase();
      list = list.filter(e => 
        e.patientName.toLowerCase().includes(s) || 
        e.examName.toLowerCase().includes(s) ||
        e.patientUHID.toLowerCase().includes(s)
      );
    }
    
    // Sort by priority and date
    return list.sort((a, b) => {
      const priorityOrder = { stat: 0, urgent: 1, routine: 2 };
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }
      return new Date(b.orderedDate).getTime() - new Date(a.orderedDate).getTime();
    });
  }, [roleFilteredExams, activeTab, filterType, filterPriority, search]);

  const totalPages = Math.ceil(filteredExams.length / itemsPerPage);
  const paginatedExams = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredExams.slice(start, start + itemsPerPage);
  }, [filteredExams, currentPage, itemsPerPage]);

  // Different tabs for different roles
  const tabs = isDoctor ? [
    { id: 'all', label: 'My Orders', count: roleFilteredExams.length },
    { id: 'worklist', label: 'Pending', count: stats.scheduled + stats.inProgress + stats.awaitingReport },
    { id: 'reported', label: 'Reports Ready', count: stats.reported },
  ] : [
    { id: 'worklist', label: 'Worklist', count: stats.scheduled + stats.inProgress + stats.awaitingReport },
    { id: 'scheduled', label: 'Scheduled', count: stats.scheduled },
    { id: 'in-progress', label: 'In Progress', count: stats.inProgress + stats.awaitingReport },
    { id: 'reported', label: 'Reported', count: stats.reported },
    { id: 'all', label: 'All Exams', count: roleFilteredExams.length },
  ];

  // Actions
  const handleStartExam = (exam: RadiologyExam) => {
    updateRadiologyExam(exam.id, { status: 'in-progress' });
  };

  const handleCompleteExam = (exam: RadiologyExam) => {
    updateRadiologyExam(exam.id, { 
      status: 'completed', 
      completedDate: new Date().toISOString().split('T')[0] 
    });
  };

  const handleOpenReport = (exam: RadiologyExam) => {
    setSelectedExam(exam);
    setReportData({ findings: '', impression: '', recommendation: '', criticalFindings: false });
    setShowReportModal(true);
  };

  const handleSubmitReport = () => {
    if (selectedExam) {
      updateRadiologyExam(selectedExam.id, { 
        status: 'reported', 
        findings: reportData.findings,
        impression: reportData.impression,
      });
      setShowReportModal(false);
      setSelectedExam(null);
    }
  };

  const handleViewReport = (exam: RadiologyExam) => {
    setSelectedExam(exam);
    setShowViewModal(true);
  };

  // Badge helpers
  const getStatusBadge = (status: string) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'info' | 'error' | 'neutral', label: string }> = {
      ordered: { variant: 'neutral', label: 'Scheduled' },
      scheduled: { variant: 'neutral', label: 'Scheduled' },
      'in-progress': { variant: 'warning', label: 'In Progress' },
      completed: { variant: 'info', label: 'Awaiting Report' },
      reported: { variant: 'success', label: 'Reported' },
    };
    const { variant, label } = config[status] || config.ordered;
    return <Badge variant={variant}>{label}</Badge>;
  };

  const getPriorityBadge = (priority: string) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'error' }> = {
      routine: { variant: 'success' },
      urgent: { variant: 'warning' },
      stat: { variant: 'error' },
    };
    return <Badge variant={config[priority]?.variant || 'success'}>{priority.toUpperCase()}</Badge>;
  };

  const getExamTypeInfo = (type: string) => {
    return EXAM_TYPES.find(t => t.id === type) || EXAM_TYPES[0];
  };

  return (
    <div className="space-y-6 animate-[fadeInUp_0.5s_ease-out]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">
            {isDoctor ? 'My Radiology Orders' : 'Radiology Department'}
          </h1>
          <p className="text-sm text-slate-500">
            {isDoctor 
              ? `${stats.reported} reports ready • ${stats.scheduled + stats.inProgress + stats.awaitingReport} pending`
              : `${stats.urgent > 0 ? `${stats.urgent} urgent • ` : ''}${stats.scheduled + stats.inProgress + stats.awaitingReport} exams pending`
            }
          </p>
        </div>
        {!isDoctor && (
          <div className="flex gap-2">
            <Button variant="secondary" size="sm"><Download className="w-4 h-4" /> Export</Button>
          </div>
        )}
      </div>

      {/* Stats Cards - Different for doctors vs radiologists */}
      {isDoctor ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="!p-4 hover:border-amber-300 transition-colors cursor-pointer" onClick={() => setActiveTab('worklist')}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                <Clock className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-amber-600">{stats.scheduled + stats.inProgress + stats.awaitingReport}</p>
                <p className="text-xs text-slate-500">Pending</p>
              </div>
            </div>
          </Card>
          <Card className="!p-4 hover:border-emerald-300 transition-colors cursor-pointer" onClick={() => setActiveTab('reported')}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                <FileText className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-emerald-600">{stats.reported}</p>
                <p className="text-xs text-slate-500">Reports Ready</p>
              </div>
            </div>
          </Card>
          <Card className="!p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                <Scan className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-blue-600">{roleFilteredExams.length}</p>
                <p className="text-xs text-slate-500">Total Orders</p>
              </div>
            </div>
          </Card>
          <Card className="!p-4 border-rose-200 bg-rose-50/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-rose-600">{stats.urgent}</p>
                <p className="text-xs text-slate-500">Urgent/STAT</p>
              </div>
            </div>
          </Card>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card className="!p-4 hover:border-amber-300 transition-colors cursor-pointer" onClick={() => setActiveTab('scheduled')}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-amber-600">{stats.scheduled}</p>
                <p className="text-xs text-slate-500">Scheduled</p>
              </div>
            </div>
          </Card>
          <Card className="!p-4 hover:border-blue-300 transition-colors cursor-pointer" onClick={() => setActiveTab('in-progress')}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                <RefreshCw className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-blue-600">{stats.inProgress}</p>
                <p className="text-xs text-slate-500">In Progress</p>
              </div>
            </div>
          </Card>
          <Card className="!p-4 hover:border-purple-300 transition-colors cursor-pointer" onClick={() => setActiveTab('in-progress')}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                <FileText className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-purple-600">{stats.awaitingReport}</p>
                <p className="text-xs text-slate-500">Awaiting Report</p>
              </div>
            </div>
          </Card>
          <Card className="!p-4 hover:border-emerald-300 transition-colors cursor-pointer" onClick={() => setActiveTab('reported')}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-emerald-600">{stats.reported}</p>
                <p className="text-xs text-slate-500">Reported</p>
              </div>
            </div>
          </Card>
          <Card className="!p-4 border-rose-200 bg-rose-50/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-rose-600">{stats.urgent}</p>
                <p className="text-xs text-slate-500">Urgent/STAT</p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Main Content */}
      <Card>
        {/* Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
          <Tabs tabs={tabs} activeTab={activeTab} onChange={(tab) => { setActiveTab(tab); setCurrentPage(1); }} />
          <div className="flex items-center gap-3">
            {/* Type Filter */}
            <select 
              value={filterType} 
              onChange={e => { setFilterType(e.target.value); setCurrentPage(1); }}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              <option value="all">All Types</option>
              {EXAM_TYPES.map(type => (
                <option key={type.id} value={type.id}>{type.icon} {type.name}</option>
              ))}
            </select>
            {/* Priority Filter */}
            <select 
              value={filterPriority} 
              onChange={e => { setFilterPriority(e.target.value); setCurrentPage(1); }}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              <option value="all">All Priorities</option>
              <option value="stat">STAT</option>
              <option value="urgent">Urgent</option>
              <option value="routine">Routine</option>
            </select>
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search patient, exam..." 
                value={search} 
                onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                className="pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500" 
              />
            </div>
          </div>
        </div>

        {/* Exam List */}
        <div className="space-y-3">
          {paginatedExams.map(exam => {
            const typeInfo = getExamTypeInfo(exam.examType);
            return (
              <div 
                key={exam.id} 
                className={`flex flex-col lg:flex-row lg:items-center justify-between p-4 rounded-xl border transition-all hover:shadow-md ${
                  exam.priority === 'stat' ? 'bg-rose-50/50 border-rose-200' :
                  exam.priority === 'urgent' ? 'bg-amber-50/50 border-amber-200' :
                  'bg-slate-50 border-slate-100 hover:border-cyan-200'
                }`}
              >
                <div className="flex items-start gap-4 mb-3 lg:mb-0">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${
                    exam.priority === 'stat' ? 'bg-rose-100' :
                    exam.priority === 'urgent' ? 'bg-amber-100' :
                    'bg-slate-100'
                  }`}>
                    {typeInfo.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-medium text-slate-500 uppercase">{exam.examType}</span>
                      <p className="text-sm font-semibold text-slate-800">{exam.examName}</p>
                      {getPriorityBadge(exam.priority)}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" /> {exam.patientName}
                      </span>
                      <span className="font-mono bg-slate-200 px-1.5 py-0.5 rounded">{exam.patientUHID}</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {exam.orderedDate}
                      </span>
                      {!isDoctor && <span>Ordered by: {exam.orderedBy}</span>}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 pl-16 lg:pl-0">
                  {getStatusBadge(exam.status)}
                  <span className="text-sm font-semibold text-slate-700">₹{exam.cost.toLocaleString()}</span>
                  
                  {/* Action Buttons - Different for doctors vs radiologists */}
                  <div className="flex gap-1">
                    {isDoctor ? (
                      // Doctor actions - only view reports
                      exam.status === 'reported' ? (
                        <>
                          <Button size="sm" onClick={() => handleViewReport(exam)}>
                            <Eye className="w-4 h-4" /> View Report
                          </Button>
                          <Button size="sm" variant="secondary">
                            <Printer className="w-4 h-4" />
                          </Button>
                        </>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Awaiting report...</span>
                      )
                    ) : (
                      // Radiologist/Tech actions
                      <>
                        {(exam.status === 'ordered' || exam.status === 'scheduled') && canUpdate && (
                          <Button size="sm" onClick={() => handleStartExam(exam)}>
                            <Scan className="w-4 h-4" /> Start Exam
                          </Button>
                        )}
                        {exam.status === 'in-progress' && canUpdate && (
                          <Button size="sm" onClick={() => handleCompleteExam(exam)}>
                            <Camera className="w-4 h-4" /> Complete & Upload
                          </Button>
                        )}
                        {exam.status === 'completed' && canUpdate && (
                          <Button size="sm" onClick={() => handleOpenReport(exam)}>
                            <FileText className="w-4 h-4" /> Write Report
                          </Button>
                        )}
                        {exam.status === 'reported' && (
                          <>
                            <Button size="sm" variant="secondary" onClick={() => handleViewReport(exam)}>
                              <Eye className="w-4 h-4" /> View
                            </Button>
                            <Button size="sm" variant="secondary">
                              <Printer className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {filteredExams.length === 0 && (
            <div className="text-center py-12">
              <Radio className="w-16 h-16 mx-auto mb-4 text-slate-300" />
              <p className="text-slate-500 font-medium">
                {isDoctor ? 'No radiology orders found' : 'No exams found'}
              </p>
              <p className="text-sm text-slate-400">
                {isDoctor ? 'Orders you create during consultations will appear here' : 'Try adjusting your filters'}
              </p>
            </div>
          )}
        </div>

        {filteredExams.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredExams.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={(items) => { setItemsPerPage(items); setCurrentPage(1); }}
          />
        )}
      </Card>

      {/* Report Writing Modal (for Radiologists) */}
      <Modal isOpen={showReportModal} onClose={() => setShowReportModal(false)} title="Write Radiology Report" size="lg">
        {selectedExam && (
          <div className="space-y-4">
            {/* Exam Info */}
            <div className="p-4 bg-gradient-to-r from-cyan-50 to-blue-50 rounded-xl border border-cyan-100">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">{getExamTypeInfo(selectedExam.examType).icon}</span>
                <div>
                  <p className="font-semibold text-slate-800">{selectedExam.examName}</p>
                  <p className="text-sm text-slate-500">{selectedExam.patientName} • {selectedExam.patientUHID}</p>
                </div>
              </div>
              <div className="flex gap-2 mt-2">
                {getPriorityBadge(selectedExam.priority)}
                <span className="text-xs text-slate-500">Exam Type: {selectedExam.examType.toUpperCase()}</span>
              </div>
            </div>

            {/* Critical Findings Alert */}
            <label className="flex items-center gap-3 p-3 bg-rose-50 rounded-lg border border-rose-200 cursor-pointer">
              <input 
                type="checkbox" 
                checked={reportData.criticalFindings}
                onChange={e => setReportData({...reportData, criticalFindings: e.target.checked})}
                className="w-4 h-4 text-rose-600 rounded"
              />
              <div>
                <p className="text-sm font-medium text-rose-700">Critical Findings</p>
                <p className="text-xs text-rose-500">Check if urgent communication to referring physician is required</p>
              </div>
            </label>

            {/* Report Form */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Findings *</label>
              <textarea 
                value={reportData.findings}
                onChange={e => setReportData({...reportData, findings: e.target.value})}
                rows={5}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                placeholder="Describe the radiological findings in detail..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Impression *</label>
              <textarea 
                value={reportData.impression}
                onChange={e => setReportData({...reportData, impression: e.target.value})}
                rows={3}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                placeholder="Final diagnostic impression..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">Recommendations</label>
              <textarea 
                value={reportData.recommendation}
                onChange={e => setReportData({...reportData, recommendation: e.target.value})}
                rows={2}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                placeholder="Any follow-up recommendations..."
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button variant="secondary" onClick={() => setShowReportModal(false)}>Cancel</Button>
              <Button onClick={handleSubmitReport} disabled={!reportData.findings || !reportData.impression}>
                <CheckCircle2 className="w-4 h-4" /> Submit Report
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* View Report Modal */}
      <Modal isOpen={showViewModal} onClose={() => setShowViewModal(false)} title="Radiology Report" size="lg">
        {selectedExam && (
          <div className="space-y-4">
            {/* Report Header */}
            <div className="text-center pb-4 border-b border-dashed">
              <h3 className="text-lg font-bold text-slate-800">RADIOLOGY REPORT</h3>
              <p className="text-sm text-slate-500">MediCare Hospital</p>
            </div>

            {/* Patient & Exam Info */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-lg">
              <div>
                <p className="text-xs text-slate-500">Patient Name</p>
                <p className="text-sm font-medium">{selectedExam.patientName}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">UHID</p>
                <p className="text-sm font-medium font-mono">{selectedExam.patientUHID}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Exam Type</p>
                <p className="text-sm font-medium">{selectedExam.examType.toUpperCase()} - {selectedExam.examName}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Exam Date</p>
                <p className="text-sm font-medium">{selectedExam.completedDate || selectedExam.orderedDate}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Ordered By</p>
                <p className="text-sm font-medium">{selectedExam.orderedBy}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Priority</p>
                {getPriorityBadge(selectedExam.priority)}
              </div>
            </div>

            {/* Findings */}
            <div className="border rounded-lg overflow-hidden">
              <div className="bg-slate-100 px-4 py-2 border-b">
                <p className="text-sm font-semibold text-slate-700">Findings</p>
              </div>
              <div className="p-4">
                <p className="text-sm text-slate-600 whitespace-pre-wrap">
                  {selectedExam.findings || 'No findings recorded'}
                </p>
              </div>
            </div>

            {/* Impression */}
            <div className="border rounded-lg overflow-hidden">
              <div className="bg-slate-100 px-4 py-2 border-b">
                <p className="text-sm font-semibold text-slate-700">Impression</p>
              </div>
              <div className="p-4">
                <p className="text-sm text-slate-600 whitespace-pre-wrap">
                  {selectedExam.impression || 'No impression recorded'}
                </p>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-between pt-4 border-t">
              <div>
                <p className="text-xs text-slate-500">Reported By</p>
                <p className="text-sm font-medium">Radiologist</p>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary"><Download className="w-4 h-4" /> Download PDF</Button>
                <Button variant="secondary"><Printer className="w-4 h-4" /> Print</Button>
                {isDoctor && <Button><Send className="w-4 h-4" /> Share with Patient</Button>}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

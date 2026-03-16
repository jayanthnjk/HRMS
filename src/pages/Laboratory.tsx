import React, { useState, useMemo } from 'react';
import { 
  FlaskConical, Search, Clock, Check, AlertCircle, FileText, Plus, Filter,
  Beaker, Droplets, Activity, Download, Upload, Eye, Printer, Send,
  CheckCircle2, XCircle, AlertTriangle, Microscope, Thermometer, Heart,
  ClipboardList, User, Calendar, ChevronRight, MoreVertical, RefreshCw,
  Barcode, TestTube, Syringe, FileCheck, History, TrendingUp, Package
} from 'lucide-react';
import { Card, Badge, Button, Tabs, Modal, Pagination } from '../components/ui';
import { useData } from '../context/DataContext';
import { LabTest } from '../types';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../types/auth';

// Test Categories with icons
const TEST_CATEGORIES = [
  { id: 'hematology', name: 'Hematology', icon: Droplets, color: 'rose' },
  { id: 'biochemistry', name: 'Biochemistry', icon: Beaker, color: 'blue' },
  { id: 'microbiology', name: 'Microbiology', icon: Microscope, color: 'emerald' },
  { id: 'serology', name: 'Serology', icon: TestTube, color: 'violet' },
  { id: 'urinalysis', name: 'Urinalysis', icon: FlaskConical, color: 'amber' },
  { id: 'pathology', name: 'Pathology', icon: Activity, color: 'cyan' },
];

// Sample Types
const SAMPLE_TYPES = ['Blood', 'Urine', 'Stool', 'Sputum', 'Swab', 'CSF', 'Tissue', 'Other'];

// Test Panels (common test combinations)
const TEST_PANELS = [
  { id: 'cbc', name: 'Complete Blood Count (CBC)', tests: ['Hemoglobin', 'RBC Count', 'WBC Count', 'Platelet Count', 'Hematocrit'], category: 'hematology', cost: 350 },
  { id: 'lft', name: 'Liver Function Test (LFT)', tests: ['Bilirubin', 'SGOT', 'SGPT', 'ALP', 'Total Protein', 'Albumin'], category: 'biochemistry', cost: 850 },
  { id: 'kft', name: 'Kidney Function Test (KFT)', tests: ['Urea', 'Creatinine', 'Uric Acid', 'BUN'], category: 'biochemistry', cost: 650 },
  { id: 'lipid', name: 'Lipid Profile', tests: ['Total Cholesterol', 'HDL', 'LDL', 'Triglycerides', 'VLDL'], category: 'biochemistry', cost: 750 },
  { id: 'thyroid', name: 'Thyroid Profile', tests: ['T3', 'T4', 'TSH'], category: 'biochemistry', cost: 950 },
  { id: 'diabetes', name: 'Diabetes Panel', tests: ['Fasting Blood Sugar', 'PP Blood Sugar', 'HbA1c'], category: 'biochemistry', cost: 550 },
];

export const Laboratory: React.FC = () => {
  const { labTests, updateLabTest, doctors } = useData();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('worklist');
  const [search, setSearch] = useState('');
  const [selectedTest, setSelectedTest] = useState<LabTest | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [showNewOrderModal, setShowNewOrderModal] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [showSampleModal, setShowSampleModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  // Result entry state
  const [resultData, setResultData] = useState({
    result: '',
    unit: '',
    interpretation: 'normal' as 'normal' | 'abnormal' | 'critical',
    remarks: '',
    verifiedBy: '',
  });

  // Sample collection state
  const [sampleData, setSampleData] = useState({
    sampleType: 'Blood',
    collectedBy: user?.name || '',
    collectionTime: new Date().toISOString().slice(0, 16),
    sampleCondition: 'adequate',
    barcodeId: '',
    remarks: '',
  });

  // Permission checks
  const canUpdate = user ? hasPermission(user.role, 'lab', 'update') : false;
  const canCreate = user ? hasPermission(user.role, 'lab', 'create') : false;
  const isDoctor = user?.role === 'doctor';
  const isLabTech = user?.role === 'lab_technician';
  const isPatient = user?.role === 'patient';

  // Get current doctor info if logged in as doctor
  const currentDoctor = isDoctor ? doctors.find(d => d.userId === user?.id) : null;

  // Filter tests based on user role - doctors only see their own orders, patients only see their own tests
  const roleFilteredTests = useMemo(() => {
    if (isDoctor && currentDoctor) {
      return labTests.filter(t => t.orderedBy === currentDoctor.name);
    }
    if (isPatient) {
      return labTests.filter(t => t.patientName === user?.name || t.patientId === 'p1');
    }
    return labTests;
  }, [labTests, isDoctor, currentDoctor, isPatient, user]);

  // Statistics based on role-filtered tests
  const stats = useMemo(() => ({
    ordered: roleFilteredTests.filter(t => t.status === 'ordered').length,
    sampleCollected: roleFilteredTests.filter(t => t.status === 'sample-collected').length,
    processing: roleFilteredTests.filter(t => t.status === 'processing').length,
    completed: roleFilteredTests.filter(t => t.status === 'completed').length,
    urgent: roleFilteredTests.filter(t => t.priority === 'urgent' || t.priority === 'stat').length,
    todayCompleted: roleFilteredTests.filter(t => t.status === 'completed' && t.resultDate === new Date().toISOString().split('T')[0]).length,
  }), [roleFilteredTests]);

  // Filtered tests
  const filteredTests = useMemo(() => {
    let list = roleFilteredTests;
    
    // Tab filter
    if (activeTab === 'worklist') {
      list = list.filter(t => t.status !== 'completed' && t.status !== 'cancelled');
    } else if (activeTab === 'sample-pending') {
      list = list.filter(t => t.status === 'ordered');
    } else if (activeTab === 'processing') {
      list = list.filter(t => t.status === 'sample-collected' || t.status === 'processing');
    } else if (activeTab === 'completed') {
      list = list.filter(t => t.status === 'completed');
    }
    
    // Category filter
    if (filterCategory !== 'all') {
      list = list.filter(t => t.testCategory === filterCategory);
    }
    
    // Priority filter
    if (filterPriority !== 'all') {
      list = list.filter(t => t.priority === filterPriority);
    }
    
    // Search filter
    if (search) {
      const s = search.toLowerCase();
      list = list.filter(t => 
        t.patientName.toLowerCase().includes(s) || 
        t.testName.toLowerCase().includes(s) ||
        t.patientUHID.toLowerCase().includes(s)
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
  }, [labTests, activeTab, filterCategory, filterPriority, search]);

  const totalPages = Math.ceil(filteredTests.length / itemsPerPage);
  const paginatedTests = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredTests.slice(start, start + itemsPerPage);
  }, [filteredTests, currentPage, itemsPerPage]);

  // Different tabs for different roles
  const tabs = isDoctor ? [
    { id: 'all', label: 'My Orders', count: roleFilteredTests.length },
    { id: 'worklist', label: 'Pending', count: stats.ordered + stats.sampleCollected + stats.processing },
    { id: 'completed', label: 'Reports Ready', count: stats.completed },
  ] : [
    { id: 'worklist', label: 'Worklist', count: stats.ordered + stats.sampleCollected + stats.processing },
    { id: 'sample-pending', label: 'Sample Pending', count: stats.ordered },
    { id: 'processing', label: 'In Processing', count: stats.sampleCollected + stats.processing },
    { id: 'completed', label: 'Completed', count: stats.completed },
    { id: 'all', label: 'All Tests', count: roleFilteredTests.length },
  ];

  // Actions
  const handleCollectSample = (test: LabTest) => {
    setSelectedTest(test);
    setSampleData({
      sampleType: 'Blood',
      collectedBy: user?.name || '',
      collectionTime: new Date().toISOString().slice(0, 16),
      sampleCondition: 'adequate',
      barcodeId: `BAR-${Date.now().toString().slice(-8)}`,
      remarks: '',
    });
    setShowSampleModal(true);
  };

  const confirmSampleCollection = () => {
    if (selectedTest) {
      updateLabTest(selectedTest.id, { 
        status: 'sample-collected', 
        sampleCollectedDate: new Date().toISOString().split('T')[0],
        technicianName: sampleData.collectedBy,
        remarks: sampleData.remarks,
      });
      setShowSampleModal(false);
      setSelectedTest(null);
    }
  };

  const handleStartProcessing = (test: LabTest) => {
    updateLabTest(test.id, { 
      status: 'processing',
      technicianName: user?.name,
    });
  };

  const handleEnterResult = (test: LabTest) => {
    setSelectedTest(test);
    setResultData({
      result: '',
      unit: '',
      interpretation: 'normal',
      remarks: '',
      verifiedBy: '',
    });
    setShowResultModal(true);
  };

  const confirmResult = () => {
    if (selectedTest) {
      const fullResult = `${resultData.result} ${resultData.unit}\nInterpretation: ${resultData.interpretation}\n${resultData.remarks ? `Remarks: ${resultData.remarks}` : ''}`;
      updateLabTest(selectedTest.id, { 
        status: 'completed', 
        result: fullResult,
        resultDate: new Date().toISOString().split('T')[0],
        technicianName: user?.name,
      });
      setShowResultModal(false);
      setSelectedTest(null);
    }
  };

  const handleViewReport = (test: LabTest) => {
    setSelectedTest(test);
    setShowReportModal(true);
  };

  const handleViewHistory = (test: LabTest) => {
    setSelectedTest(test);
    setShowHistoryModal(true);
  };

  // Badge helpers
  const getStatusBadge = (status: string) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'info' | 'error' | 'neutral', icon: React.ReactNode }> = {
      ordered: { variant: 'neutral', icon: <Clock className="w-3 h-3" /> },
      'sample-collected': { variant: 'info', icon: <Droplets className="w-3 h-3" /> },
      processing: { variant: 'warning', icon: <RefreshCw className="w-3 h-3 animate-spin" /> },
      completed: { variant: 'success', icon: <CheckCircle2 className="w-3 h-3" /> },
      cancelled: { variant: 'error', icon: <XCircle className="w-3 h-3" /> },
    };
    const { variant, icon } = config[status] || config.ordered;
    return <Badge variant={variant}><span className="flex items-center gap-1">{icon} {status.replace('-', ' ')}</span></Badge>;
  };

  const getPriorityBadge = (priority: string) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'error', icon: React.ReactNode }> = {
      routine: { variant: 'success', icon: null },
      urgent: { variant: 'warning', icon: <AlertTriangle className="w-3 h-3" /> },
      stat: { variant: 'error', icon: <AlertCircle className="w-3 h-3" /> },
    };
    const { variant, icon } = config[priority] || config.routine;
    return <Badge variant={variant}><span className="flex items-center gap-1">{icon} {priority.toUpperCase()}</span></Badge>;
  };

  const getCategoryIcon = (category: string) => {
    const cat = TEST_CATEGORIES.find(c => c.id === category);
    if (cat) {
      const Icon = cat.icon;
      return <Icon className={`w-5 h-5 text-${cat.color}-600`} />;
    }
    return <FlaskConical className="w-5 h-5 text-slate-600" />;
  };

  return (
    <div className="space-y-6 animate-[fadeInUp_0.5s_ease-out]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">
            {isDoctor ? 'My Lab Orders' : 'Laboratory Management'}
          </h1>
          <p className="text-sm text-slate-500">
            {isDoctor 
              ? `${stats.completed} reports ready • ${stats.ordered + stats.sampleCollected + stats.processing} pending`
              : <>
                  {stats.urgent > 0 && <span className="text-rose-600 font-medium">{stats.urgent} urgent • </span>}
                  {stats.ordered + stats.sampleCollected + stats.processing} pending tests
                </>
            }
          </p>
        </div>
        {!isDoctor && (
          <div className="flex gap-2">
            <Button variant="secondary" size="sm">
              <Download className="w-4 h-4" /> Export
            </Button>
            {canCreate && !isDoctor && (
              <Button size="sm" onClick={() => setShowNewOrderModal(true)}>
                <Plus className="w-4 h-4" /> New Test Order
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card className="!p-4 hover:border-amber-300 transition-colors cursor-pointer" onClick={() => setActiveTab('sample-pending')}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-amber-600">{stats.ordered}</p>
              <p className="text-xs text-slate-500">Sample Pending</p>
            </div>
          </div>
        </Card>
        <Card className="!p-4 hover:border-blue-300 transition-colors cursor-pointer" onClick={() => setActiveTab('processing')}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
              <Droplets className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600">{stats.sampleCollected}</p>
              <p className="text-xs text-slate-500">Collected</p>
            </div>
          </div>
        </Card>
        <Card className="!p-4 hover:border-purple-300 transition-colors cursor-pointer" onClick={() => setActiveTab('processing')}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
              <Microscope className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-purple-600">{stats.processing}</p>
              <p className="text-xs text-slate-500">Processing</p>
            </div>
          </div>
        </Card>
        <Card className="!p-4 hover:border-emerald-300 transition-colors cursor-pointer" onClick={() => setActiveTab('completed')}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-emerald-600">{stats.completed}</p>
              <p className="text-xs text-slate-500">Completed</p>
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
        <Card className="!p-4 hover:border-cyan-300 transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-100 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-cyan-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-cyan-600">{stats.todayCompleted}</p>
              <p className="text-xs text-slate-500">Today Done</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Main Content */}
      <Card>
        {/* Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
          <Tabs tabs={tabs} activeTab={activeTab} onChange={(tab) => { setActiveTab(tab); setCurrentPage(1); }} />
          <div className="flex items-center gap-3">
            {/* Category Filter */}
            <select 
              value={filterCategory} 
              onChange={e => { setFilterCategory(e.target.value); setCurrentPage(1); }}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              <option value="all">All Categories</option>
              {TEST_CATEGORIES.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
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
                placeholder="Search patient, test..." 
                value={search} 
                onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                className="pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500" 
              />
            </div>
          </div>
        </div>

        {/* Test List */}
        <div className="space-y-3">
          {paginatedTests.map(test => (
            <div 
              key={test.id} 
              className={`flex flex-col lg:flex-row lg:items-center justify-between p-4 rounded-xl border transition-all hover:shadow-md ${
                test.priority === 'stat' ? 'bg-rose-50/50 border-rose-200' :
                test.priority === 'urgent' ? 'bg-amber-50/50 border-amber-200' :
                'bg-slate-50 border-slate-100 hover:border-cyan-200'
              }`}
            >
              <div className="flex items-start gap-4 mb-3 lg:mb-0">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  test.priority === 'stat' ? 'bg-rose-100' :
                  test.priority === 'urgent' ? 'bg-amber-100' :
                  'bg-slate-100'
                }`}>
                  {getCategoryIcon(test.testCategory)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-semibold text-slate-800">{test.testName}</p>
                    {getPriorityBadge(test.priority)}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3" /> {test.patientName}
                    </span>
                    <span className="font-mono bg-slate-200 px-1.5 py-0.5 rounded">{test.patientUHID}</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {test.orderedDate}
                    </span>
                    <span>by {test.orderedBy}</span>
                  </div>
                  {test.technicianName && (
                    <p className="text-xs text-slate-400 mt-1">Technician: {test.technicianName}</p>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-3 pl-16 lg:pl-0">
                {getStatusBadge(test.status)}
                <span className="text-sm font-semibold text-slate-700">₹{test.cost}</span>
                
                {/* Action Buttons - Different for doctors vs lab techs */}
                <div className="flex gap-1">
                  {isDoctor ? (
                    // Doctor actions - only view reports
                    test.status === 'completed' ? (
                      <>
                        <Button size="sm" onClick={() => handleViewReport(test)}>
                          <Eye className="w-4 h-4" /> View Report
                        </Button>
                        <Button size="sm" variant="secondary">
                          <Printer className="w-4 h-4" />
                        </Button>
                      </>
                    ) : (
                      <span className="text-xs text-slate-400 italic">Awaiting results...</span>
                    )
                  ) : (
                    // Lab tech actions - full workflow
                    <>
                      {test.status === 'ordered' && canUpdate && (
                        <Button size="sm" onClick={() => handleCollectSample(test)}>
                          <Syringe className="w-4 h-4" /> Collect Sample
                        </Button>
                      )}
                      {test.status === 'sample-collected' && canUpdate && (
                        <Button size="sm" onClick={() => handleStartProcessing(test)}>
                          <Microscope className="w-4 h-4" /> Start Processing
                        </Button>
                      )}
                      {test.status === 'processing' && canUpdate && (
                        <Button size="sm" onClick={() => handleEnterResult(test)}>
                          <FileCheck className="w-4 h-4" /> Enter Result
                        </Button>
                      )}
                      {test.status === 'completed' && (
                        <>
                          <Button size="sm" variant="secondary" onClick={() => handleViewReport(test)}>
                            <Eye className="w-4 h-4" /> View
                          </Button>
                          <Button size="sm" variant="secondary">
                            <Printer className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                      <Button size="sm" variant="secondary" onClick={() => handleViewHistory(test)}>
                        <History className="w-4 h-4" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}

          {filteredTests.length === 0 && (
            <div className="text-center py-12">
              <FlaskConical className="w-16 h-16 mx-auto mb-4 text-slate-300" />
              <p className="text-slate-500 font-medium">No tests found</p>
              <p className="text-sm text-slate-400">Try adjusting your filters or search</p>
            </div>
          )}
        </div>

        {filteredTests.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredTests.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={(items) => { setItemsPerPage(items); setCurrentPage(1); }}
          />
        )}
      </Card>

      {/* Sample Collection Modal */}
      <Modal isOpen={showSampleModal} onClose={() => setShowSampleModal(false)} title="Collect Sample" size="md">
        {selectedTest && (
          <div className="space-y-4">
            {/* Patient & Test Info */}
            <div className="p-4 bg-gradient-to-r from-cyan-50 to-blue-50 rounded-xl border border-cyan-100">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                  {getCategoryIcon(selectedTest.testCategory)}
                </div>
                <div>
                  <p className="font-semibold text-slate-800">{selectedTest.testName}</p>
                  <p className="text-sm text-slate-500">{selectedTest.patientName} • {selectedTest.patientUHID}</p>
                </div>
              </div>
              <div className="flex gap-2 mt-2">
                {getPriorityBadge(selectedTest.priority)}
                <span className="text-xs text-slate-500">Normal Range: {selectedTest.normalRange}</span>
              </div>
            </div>

            {/* Sample Details Form */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Sample Type</label>
                <select 
                  value={sampleData.sampleType}
                  onChange={e => setSampleData({...sampleData, sampleType: e.target.value})}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                >
                  {SAMPLE_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Barcode ID</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={sampleData.barcodeId}
                    onChange={e => setSampleData({...sampleData, barcodeId: e.target.value})}
                    className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono"
                  />
                  <Button size="sm" variant="secondary"><Barcode className="w-4 h-4" /></Button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Collected By</label>
                <input 
                  type="text" 
                  value={sampleData.collectedBy}
                  onChange={e => setSampleData({...sampleData, collectedBy: e.target.value})}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Collection Time</label>
                <input 
                  type="datetime-local" 
                  value={sampleData.collectionTime}
                  onChange={e => setSampleData({...sampleData, collectionTime: e.target.value})}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Sample Condition</label>
                <select 
                  value={sampleData.sampleCondition}
                  onChange={e => setSampleData({...sampleData, sampleCondition: e.target.value})}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                >
                  <option value="adequate">Adequate</option>
                  <option value="hemolyzed">Hemolyzed</option>
                  <option value="lipemic">Lipemic</option>
                  <option value="clotted">Clotted</option>
                  <option value="insufficient">Insufficient</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">Remarks</label>
                <textarea 
                  value={sampleData.remarks}
                  onChange={e => setSampleData({...sampleData, remarks: e.target.value})}
                  rows={2}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  placeholder="Any special notes..."
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button variant="secondary" onClick={() => setShowSampleModal(false)}>Cancel</Button>
              <Button onClick={confirmSampleCollection}>
                <CheckCircle2 className="w-4 h-4" /> Confirm Collection
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Result Entry Modal */}
      <Modal isOpen={showResultModal} onClose={() => setShowResultModal(false)} title="Enter Test Result" size="lg">
        {selectedTest && (
          <div className="space-y-4">
            {/* Test Info */}
            <div className="p-4 bg-gradient-to-r from-purple-50 to-violet-50 rounded-xl border border-purple-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-800">{selectedTest.testName}</p>
                  <p className="text-sm text-slate-500">{selectedTest.patientName} • {selectedTest.patientUHID}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">Normal Range</p>
                  <p className="text-sm font-medium text-slate-700">{selectedTest.normalRange}</p>
                </div>
              </div>
            </div>

            {/* Result Form */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Result Value *</label>
                <input 
                  type="text" 
                  value={resultData.result}
                  onChange={e => setResultData({...resultData, result: e.target.value})}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  placeholder="Enter result value"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Unit</label>
                <input 
                  type="text" 
                  value={resultData.unit}
                  onChange={e => setResultData({...resultData, unit: e.target.value})}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  placeholder="mg/dL, g/dL, etc."
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-2">Interpretation</label>
                <div className="flex gap-3">
                  {(['normal', 'abnormal', 'critical'] as const).map(interp => (
                    <label 
                      key={interp}
                      className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                        resultData.interpretation === interp 
                          ? interp === 'normal' ? 'border-emerald-500 bg-emerald-50' 
                            : interp === 'abnormal' ? 'border-amber-500 bg-amber-50'
                            : 'border-rose-500 bg-rose-50'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <input 
                        type="radio" 
                        name="interpretation" 
                        value={interp}
                        checked={resultData.interpretation === interp}
                        onChange={() => setResultData({...resultData, interpretation: interp})}
                        className="sr-only"
                      />
                      {interp === 'normal' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                      {interp === 'abnormal' && <AlertTriangle className="w-4 h-4 text-amber-600" />}
                      {interp === 'critical' && <AlertCircle className="w-4 h-4 text-rose-600" />}
                      <span className="text-sm font-medium capitalize">{interp}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">Remarks / Comments</label>
                <textarea 
                  value={resultData.remarks}
                  onChange={e => setResultData({...resultData, remarks: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  placeholder="Additional observations, recommendations..."
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Verified By</label>
                <input 
                  type="text" 
                  value={resultData.verifiedBy}
                  onChange={e => setResultData({...resultData, verifiedBy: e.target.value})}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  placeholder="Pathologist name"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button variant="secondary" onClick={() => setShowResultModal(false)}>Cancel</Button>
              <Button onClick={confirmResult} disabled={!resultData.result}>
                <FileCheck className="w-4 h-4" /> Save & Complete
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* View Report Modal */}
      <Modal isOpen={showReportModal} onClose={() => setShowReportModal(false)} title="Lab Report" size="lg">
        {selectedTest && (
          <div className="space-y-4">
            {/* Report Header */}
            <div className="text-center pb-4 border-b border-dashed">
              <h3 className="text-lg font-bold text-slate-800">LABORATORY REPORT</h3>
              <p className="text-sm text-slate-500">MediCare Hospital</p>
            </div>

            {/* Patient Info */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-lg">
              <div>
                <p className="text-xs text-slate-500">Patient Name</p>
                <p className="text-sm font-medium">{selectedTest.patientName}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">UHID</p>
                <p className="text-sm font-medium font-mono">{selectedTest.patientUHID}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Test Date</p>
                <p className="text-sm font-medium">{selectedTest.orderedDate}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Report Date</p>
                <p className="text-sm font-medium">{selectedTest.resultDate}</p>
              </div>
            </div>

            {/* Test Result */}
            <div className="border rounded-lg overflow-hidden">
              <div className="bg-slate-100 px-4 py-2 border-b">
                <p className="text-sm font-semibold text-slate-700">{selectedTest.testName}</p>
              </div>
              <div className="p-4">
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-slate-500">Result</p>
                    <p className="text-lg font-bold text-slate-800">{selectedTest.result?.split('\n')[0] || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Normal Range</p>
                    <p className="text-sm font-medium text-slate-600">{selectedTest.normalRange}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Status</p>
                    {selectedTest.result?.includes('normal') ? (
                      <Badge variant="success">Normal</Badge>
                    ) : selectedTest.result?.includes('critical') ? (
                      <Badge variant="error">Critical</Badge>
                    ) : (
                      <Badge variant="warning">Abnormal</Badge>
                    )}
                  </div>
                </div>
                {selectedTest.remarks && (
                  <div className="pt-3 border-t">
                    <p className="text-xs text-slate-500 mb-1">Remarks</p>
                    <p className="text-sm text-slate-600">{selectedTest.remarks}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-4 border-t">
              <div>
                <p className="text-xs text-slate-500">Technician</p>
                <p className="text-sm font-medium">{selectedTest.technicianName || 'N/A'}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary"><Download className="w-4 h-4" /> Download PDF</Button>
                <Button variant="secondary"><Printer className="w-4 h-4" /> Print</Button>
                <Button><Send className="w-4 h-4" /> Send to Patient</Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* History Modal */}
      <Modal isOpen={showHistoryModal} onClose={() => setShowHistoryModal(false)} title="Test History" size="md">
        {selectedTest && (
          <div className="space-y-4">
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="font-medium text-slate-800">{selectedTest.testName}</p>
              <p className="text-sm text-slate-500">{selectedTest.patientName}</p>
            </div>

            {/* Timeline */}
            <div className="relative pl-6 space-y-4">
              <div className="absolute left-2 top-2 bottom-2 w-0.5 bg-slate-200"></div>
              
              <div className="relative">
                <div className="absolute -left-4 w-4 h-4 rounded-full bg-amber-500 border-2 border-white"></div>
                <div className="pl-4">
                  <p className="text-sm font-medium text-slate-800">Test Ordered</p>
                  <p className="text-xs text-slate-500">{selectedTest.orderedDate} • by {selectedTest.orderedBy}</p>
                </div>
              </div>

              {selectedTest.sampleCollectedDate && (
                <div className="relative">
                  <div className="absolute -left-4 w-4 h-4 rounded-full bg-blue-500 border-2 border-white"></div>
                  <div className="pl-4">
                    <p className="text-sm font-medium text-slate-800">Sample Collected</p>
                    <p className="text-xs text-slate-500">{selectedTest.sampleCollectedDate} • by {selectedTest.technicianName || 'Lab Tech'}</p>
                  </div>
                </div>
              )}

              {selectedTest.status === 'processing' && (
                <div className="relative">
                  <div className="absolute -left-4 w-4 h-4 rounded-full bg-purple-500 border-2 border-white animate-pulse"></div>
                  <div className="pl-4">
                    <p className="text-sm font-medium text-slate-800">Processing</p>
                    <p className="text-xs text-slate-500">In progress...</p>
                  </div>
                </div>
              )}

              {selectedTest.resultDate && (
                <div className="relative">
                  <div className="absolute -left-4 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white"></div>
                  <div className="pl-4">
                    <p className="text-sm font-medium text-slate-800">Result Published</p>
                    <p className="text-xs text-slate-500">{selectedTest.resultDate} • by {selectedTest.technicianName || 'Lab Tech'}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end pt-4 border-t">
              <Button variant="secondary" onClick={() => setShowHistoryModal(false)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* New Order Modal */}
      <Modal isOpen={showNewOrderModal} onClose={() => setShowNewOrderModal(false)} title="New Lab Test Order" size="lg">
        <div className="space-y-4">
          <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
            <p className="text-sm text-amber-800">
              <AlertTriangle className="w-4 h-4 inline mr-2" />
              Lab test orders are typically created from the Consultation or OPD module. 
              Use this form for walk-in patients or special cases.
            </p>
          </div>

          {/* Quick Panels */}
          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">Quick Test Panels</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {TEST_PANELS.map(panel => (
                <button 
                  key={panel.id}
                  className="p-3 text-left bg-slate-50 rounded-lg border border-slate-200 hover:border-cyan-300 hover:bg-cyan-50 transition-all"
                >
                  <p className="text-sm font-medium text-slate-800">{panel.name}</p>
                  <p className="text-xs text-slate-500">{panel.tests.length} tests • ₹{panel.cost}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="secondary" onClick={() => setShowNewOrderModal(false)}>Cancel</Button>
            <Button>Create Order</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

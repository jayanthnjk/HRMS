import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Video, Search, Plus, Clock, CheckCircle2, XCircle, Play, Pause,
  Calendar, User, FileText, Copy, Mic, MicOff, VideoOff, Monitor,
  MessageSquare, Paperclip, Send, Settings, PhoneOff, Users, AlertCircle,
  Wifi, Volume2, Maximize2, Download, Printer, Pill, Stethoscope, 
  ClipboardList, Timer, UserCheck, Bell, Camera, RefreshCw, Activity,
  Heart, Thermometer, Eye, Filter
} from 'lucide-react';
import { Card, Badge, Button, Tabs, Modal, Pagination } from '../components/ui';
import { useData } from '../context/DataContext';
import { Teleconsultation, Department } from '../types';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../types/auth';

// Type for extended consultation
type ExtendedConsultation = Teleconsultation & {
  chiefComplaint?: string;
  vitals?: { bp?: string; pulse?: string; temp?: string; spo2?: string };
  waitingSince?: string;
  techCheckPassed?: boolean;
  recordingUrl?: string;
  attachments?: { name: string; type: string; url: string }[];
};

// Helper to generate mock data
const generateMockData = (): ExtendedConsultation[] => {
  const patientNames = [
    'Rajesh Kumar', 'Priya Sharma', 'Amit Patel', 'Sunita Devi', 'Vikram Singh',
    'Meera Reddy', 'Ankit Gupta', 'Kavita Joshi', 'Rahul Verma', 'Neha Agarwal',
    'Sanjay Mehta', 'Pooja Kapoor', 'Deepak Yadav', 'Anjali Mishra', 'Rohit Saxena',
    'Swati Pandey', 'Manoj Tiwari', 'Ritu Chauhan', 'Arun Nair', 'Divya Menon',
    'Suresh Iyer', 'Lakshmi Pillai', 'Ganesh Rao', 'Padma Krishnan', 'Venkat Reddy',
    'Shobha Naidu', 'Ramesh Choudhary', 'Geeta Bansal', 'Prakash Jain', 'Usha Sinha'
  ];
  
  const doctors = [
    { name: 'Dr. Sharma', dept: 'Cardiology' as Department },
    { name: 'Dr. Patel', dept: 'Dermatology' as Department },
    { name: 'Dr. Singh', dept: 'General Medicine' as Department },
    { name: 'Dr. Gupta', dept: 'Orthopedics' as Department },
    { name: 'Dr. Reddy', dept: 'Neurology' as Department },
    { name: 'Dr. Kumar', dept: 'Pediatrics' as Department },
  ];
  
  const complaints = [
    'Chest pain and shortness of breath', 'Skin rash on arms', 'Follow-up for hypertension',
    'Fever and cold', 'Acne treatment follow-up', 'Palpitations and anxiety',
    'Back pain for 2 weeks', 'Migraine headaches', 'Joint pain and stiffness',
    'Diabetes management', 'Thyroid follow-up', 'Respiratory issues',
    'Digestive problems', 'Sleep disorders', 'Allergy symptoms',
    'Post-surgery follow-up', 'Medication review', 'Chronic fatigue',
    'Blood pressure monitoring', 'Weight management consultation'
  ];
  
  const times = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'];
  
  const data: ExtendedConsultation[] = [];
  
  // Generate dates for past 7 days and next 7 days
  const today = new Date();
  const dates: string[] = [];
  for (let i = -7; i <= 7; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    dates.push(d.toISOString().split('T')[0]);
  }
  
  // Generate 55 records
  for (let i = 1; i <= 55; i++) {
    const doctor = doctors[i % doctors.length];
    const date = dates[i % dates.length];
    const isToday = date === today.toISOString().split('T')[0];
    const isPast = new Date(date) < today;
    
    // Determine status based on date
    let status: Teleconsultation['status'];
    if (isPast && !isToday) {
      status = Math.random() > 0.2 ? 'completed' : 'no-show';
    } else if (isToday) {
      const rand = Math.random();
      if (i <= 3) status = 'in-progress';
      else if (i <= 6) status = 'waiting';
      else if (rand > 0.7) status = 'completed';
      else status = 'scheduled';
    } else {
      status = 'scheduled';
    }
    
    const consultation: ExtendedConsultation = {
      id: `tc${i}`,
      appointmentId: `a${i}`,
      patientId: `p${i}`,
      patientName: patientNames[i % patientNames.length],
      doctorId: `d${(i % doctors.length) + 1}`,
      doctorName: doctor.name,
      department: doctor.dept,
      scheduledDate: date,
      scheduledTime: times[i % times.length],
      duration: [15, 20, 30, 45][i % 4],
      status,
      meetingLink: `https://meet.hospital.com/tc${i}`,
      chiefComplaint: complaints[i % complaints.length],
      techCheckPassed: Math.random() > 0.2,
    };
    
    // Add vitals for some
    if (Math.random() > 0.3) {
      consultation.vitals = {
        bp: `${120 + Math.floor(Math.random() * 30)}/${70 + Math.floor(Math.random() * 20)}`,
        pulse: `${60 + Math.floor(Math.random() * 40)}`,
        spo2: `${95 + Math.floor(Math.random() * 5)}%`,
        temp: `${97 + Math.random() * 2}°F`
      };
    }
    
    // Add waiting time for waiting status
    if (status === 'waiting') {
      const mins = Math.floor(Math.random() * 15) + 1;
      const waitTime = new Date();
      waitTime.setMinutes(waitTime.getMinutes() - mins);
      consultation.waitingSince = waitTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    
    // Add completion data for completed
    if (status === 'completed') {
      consultation.joinedAt = `${date}T${consultation.scheduledTime}:00`;
      consultation.endedAt = `${date}T${consultation.scheduledTime.split(':')[0]}:${parseInt(consultation.scheduledTime.split(':')[1]) + consultation.duration}:00`;
      consultation.notes = 'Patient consultation completed successfully. Follow-up recommended in 2 weeks.';
      consultation.prescription = 'Tab. Medication 500mg - 1 tab TDS x 5 days\nTab. Supplement 10mg - 1 tab OD x 10 days';
      if (Math.random() > 0.5) {
        consultation.recordingUrl = `https://recordings.hospital.com/tc${i}.mp4`;
      }
    }
    
    // Add in-progress data
    if (status === 'in-progress') {
      consultation.joinedAt = new Date().toISOString();
    }
    
    data.push(consultation);
  }
  
  return data;
};

// Generate mock data once
const mockTeleconsultations = generateMockData();

export const Telemedicine: React.FC = () => {
  const navigate = useNavigate();
  const { doctors, patients } = useData();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('queue');
  const [search, setSearch] = useState('');
  const [consultations, setConsultations] = useState(mockTeleconsultations);
  const [selectedConsultation, setSelectedConsultation] = useState<ExtendedConsultation | null>(null);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  
  // Filter states
  const [filterDoctor, setFilterDoctor] = useState('all');
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [filterDate, setFilterDate] = useState('');
  
  // Modal states
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showVideoCallModal, setShowVideoCallModal] = useState(false);
  const [showTechCheckModal, setShowTechCheckModal] = useState(false);
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [showSummaryModal, setShowSummaryModal] = useState(false);

  // Video call states
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState<{from: string; message: string; time: string}[]>([]);
  const [newMessage, setNewMessage] = useState('');

  // Tech check states
  const [techCheck, setTechCheck] = useState({
    camera: 'checking' as 'checking' | 'passed' | 'failed',
    microphone: 'checking' as 'checking' | 'passed' | 'failed',
    speaker: 'checking' as 'checking' | 'passed' | 'failed',
    network: 'checking' as 'checking' | 'passed' | 'failed',
    bandwidth: '',
  });

  // In-call notes and prescription
  const [callNotes, setCallNotes] = useState('');
  const [prescriptionDraft, setPrescriptionDraft] = useState('');

  // Permission checks
  const canCreate = user ? hasPermission(user.role, 'telemedicine', 'create') : false;
  const isDoctor = user?.role === 'doctor';
  const isPatient = user?.role === 'patient';

  // Get current doctor info
  const currentDoctor = isDoctor ? doctors.find(d => d.name === user?.name) : null;
  
  // Patient-specific state
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingStep, setBookingStep] = useState(1);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [bookingReason, setBookingReason] = useState('');

  // Get unique doctors and departments for filters
  const uniqueDoctors = useMemo(() => 
    [...new Set(consultations.map(c => c.doctorName))].sort()
  , [consultations]);
  
  const uniqueDepartments = useMemo(() => 
    [...new Set(consultations.map(c => c.department))].sort()
  , [consultations]);

  // Filter consultations based on role
  const roleFilteredConsultations = useMemo(() => {
    if (isDoctor && currentDoctor) {
      return consultations.filter(c => c.doctorName === currentDoctor.name);
    }
    if (isPatient) {
      // Patient sees only their own consultations - using mock patient name
      return consultations.filter(c => c.patientName === user?.name || c.patientId === 'p1');
    }
    return consultations;
  }, [consultations, isDoctor, currentDoctor, isPatient, user]);

  const today = new Date().toISOString().split('T')[0];

  // Statistics
  const stats = useMemo(() => ({
    todayTotal: roleFilteredConsultations.filter(c => c.scheduledDate === today).length,
    waiting: roleFilteredConsultations.filter(c => c.status === 'waiting').length,
    inProgress: roleFilteredConsultations.filter(c => c.status === 'in-progress').length,
    scheduled: roleFilteredConsultations.filter(c => c.status === 'scheduled' && c.scheduledDate === today).length,
    completed: roleFilteredConsultations.filter(c => c.status === 'completed').length,
    noShow: roleFilteredConsultations.filter(c => c.status === 'no-show').length,
    total: roleFilteredConsultations.length,
  }), [roleFilteredConsultations, today]);

  // Filtered consultations based on tab and filters
  const filteredConsultations = useMemo(() => {
    let list = roleFilteredConsultations;
    
    // Tab filter
    if (activeTab === 'queue') {
      list = list.filter(c => c.scheduledDate === today && ['scheduled', 'waiting', 'in-progress'].includes(c.status));
      list.sort((a, b) => {
        const statusOrder = { 'in-progress': 0, 'waiting': 1, 'scheduled': 2 };
        if (statusOrder[a.status as keyof typeof statusOrder] !== statusOrder[b.status as keyof typeof statusOrder]) {
          return statusOrder[a.status as keyof typeof statusOrder] - statusOrder[b.status as keyof typeof statusOrder];
        }
        return a.scheduledTime.localeCompare(b.scheduledTime);
      });
    } else if (activeTab === 'upcoming') {
      list = list.filter(c => c.scheduledDate > today || (c.scheduledDate === today && c.status === 'scheduled'));
    } else if (activeTab === 'completed') {
      list = list.filter(c => c.status === 'completed');
    } else if (activeTab === 'missed') {
      list = list.filter(c => c.status === 'no-show' || c.status === 'cancelled');
    }
    
    // Additional filters
    if (filterDoctor !== 'all') {
      list = list.filter(c => c.doctorName === filterDoctor);
    }
    if (filterDepartment !== 'all') {
      list = list.filter(c => c.department === filterDepartment);
    }
    if (filterDate) {
      list = list.filter(c => c.scheduledDate === filterDate);
    }
    
    // Search filter
    if (search) {
      const s = search.toLowerCase();
      list = list.filter(c => 
        c.patientName.toLowerCase().includes(s) || 
        c.doctorName.toLowerCase().includes(s) ||
        c.department.toLowerCase().includes(s) ||
        c.chiefComplaint?.toLowerCase().includes(s)
      );
    }
    
    return list;
  }, [roleFilteredConsultations, activeTab, search, today, filterDoctor, filterDepartment, filterDate]);

  // Pagination
  const totalPages = Math.ceil(filteredConsultations.length / itemsPerPage);
  const paginatedConsultations = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredConsultations.slice(start, start + itemsPerPage);
  }, [filteredConsultations, currentPage, itemsPerPage]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, search, filterDoctor, filterDepartment, filterDate]);

  // Tabs based on role
  const tabs = isPatient ? [
    { id: 'upcoming', label: 'Upcoming', count: roleFilteredConsultations.filter(c => c.scheduledDate >= today && ['scheduled', 'waiting'].includes(c.status)).length },
    { id: 'completed', label: 'Past Consultations', count: stats.completed },
    { id: 'all', label: 'All', count: stats.total },
  ] : isDoctor ? [
    { id: 'queue', label: 'My Queue', count: stats.waiting + stats.inProgress + stats.scheduled },
    { id: 'completed', label: 'Completed', count: stats.completed },
    { id: 'all', label: 'All Sessions', count: stats.total },
  ] : [
    { id: 'queue', label: "Today's Queue", count: stats.waiting + stats.inProgress + stats.scheduled },
    { id: 'upcoming', label: 'Upcoming' },
    { id: 'completed', label: 'Completed', count: stats.completed },
    { id: 'missed', label: 'Missed/Cancelled', count: stats.noShow },
    { id: 'all', label: 'All Sessions', count: stats.total },
  ];

  // Call timer effect
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (showVideoCallModal && selectedConsultation?.status === 'in-progress') {
      interval = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [showVideoCallModal, selectedConsultation]);

  // Format duration
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Status badge
  const getStatusBadge = (status: string) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'info' | 'error' | 'neutral', icon: React.ReactNode, label: string }> = {
      scheduled: { variant: 'info', icon: <Clock className="w-3 h-3" />, label: 'Scheduled' },
      waiting: { variant: 'warning', icon: <Clock className="w-3 h-3 animate-pulse" />, label: 'In Waiting Room' },
      'in-progress': { variant: 'success', icon: <Video className="w-3 h-3" />, label: 'In Call' },
      completed: { variant: 'neutral', icon: <CheckCircle2 className="w-3 h-3" />, label: 'Completed' },
      cancelled: { variant: 'error', icon: <XCircle className="w-3 h-3" />, label: 'Cancelled' },
      'no-show': { variant: 'error', icon: <XCircle className="w-3 h-3" />, label: 'No Show' },
    };
    const { variant, icon, label } = config[status] || config.scheduled;
    return <Badge variant={variant}><span className="flex items-center gap-1">{icon} {label}</span></Badge>;
  };

  // Actions
  const handleJoinWaitingRoom = (consultation: ExtendedConsultation) => {
    setSelectedConsultation(consultation);
    setShowTechCheckModal(true);
    setTechCheck({ camera: 'checking', microphone: 'checking', speaker: 'checking', network: 'checking', bandwidth: '' });
    setTimeout(() => setTechCheck(prev => ({ ...prev, camera: 'passed' })), 1000);
    setTimeout(() => setTechCheck(prev => ({ ...prev, microphone: 'passed' })), 1500);
    setTimeout(() => setTechCheck(prev => ({ ...prev, speaker: 'passed' })), 2000);
    setTimeout(() => setTechCheck(prev => ({ ...prev, network: 'passed', bandwidth: '25 Mbps' })), 2500);
  };

  const handleStartCall = () => {
    if (selectedConsultation) {
      setConsultations(prev => prev.map(c => 
        c.id === selectedConsultation.id 
          ? { ...c, status: 'in-progress' as const, joinedAt: new Date().toISOString() }
          : c
      ));
      setSelectedConsultation({ ...selectedConsultation, status: 'in-progress' });
      setShowTechCheckModal(false);
      setShowVideoCallModal(true);
      setCallDuration(0);
    }
  };

  const handleAdmitPatient = (consultation: ExtendedConsultation) => {
    setConsultations(prev => prev.map(c => 
      c.id === consultation.id 
        ? { ...c, status: 'in-progress' as const, joinedAt: new Date().toISOString() }
        : c
    ));
    setSelectedConsultation({ ...consultation, status: 'in-progress' });
    setShowVideoCallModal(true);
    setCallDuration(0);
  };

  const handleEndCall = () => {
    setShowPrescriptionModal(true);
  };

  const handleCompleteConsultation = () => {
    if (selectedConsultation) {
      setConsultations(prev => prev.map(c => 
        c.id === selectedConsultation.id 
          ? { ...c, status: 'completed' as const, endedAt: new Date().toISOString(), notes: callNotes, prescription: prescriptionDraft }
          : c
      ));
      setShowPrescriptionModal(false);
      setShowVideoCallModal(false);
      setShowSummaryModal(true);
      setCallNotes('');
      setPrescriptionDraft('');
    }
  };

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      setChatMessages(prev => [...prev, { from: user?.name || 'You', message: newMessage, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
      setNewMessage('');
    }
  };

  const copyMeetingLink = (link: string) => { navigator.clipboard.writeText(link); };

  const handleMarkNoShow = (consultation: ExtendedConsultation) => {
    setConsultations(prev => prev.map(c => c.id === consultation.id ? { ...c, status: 'no-show' as const } : c));
  };

  const clearFilters = () => {
    setFilterDoctor('all');
    setFilterDepartment('all');
    setFilterDate('');
    setSearch('');
  };

  // Patient booking handler
  const handleBookConsultation = () => {
    if (bookingStep < 3) {
      setBookingStep(bookingStep + 1);
    } else {
      // Create new consultation
      const newConsultation: ExtendedConsultation = {
        id: `tc${Date.now()}`,
        appointmentId: `a${Date.now()}`,
        patientId: 'p1',
        patientName: user?.name || 'Patient',
        doctorId: selectedDoctor,
        doctorName: doctors.find(d => d.id === selectedDoctor)?.name || 'Dr. Sharma',
        department: doctors.find(d => d.id === selectedDoctor)?.department as Department || 'General Medicine',
        scheduledDate: selectedDate,
        scheduledTime: selectedTime,
        duration: 20,
        status: 'scheduled',
        meetingLink: `https://meet.hospital.com/tc${Date.now()}`,
        chiefComplaint: bookingReason,
        techCheckPassed: false,
      };
      setConsultations(prev => [...prev, newConsultation]);
      setShowBookingModal(false);
      setBookingStep(1);
      setSelectedDoctor('');
      setSelectedDate('');
      setSelectedTime('');
      setBookingReason('');
    }
  };

  // Available time slots for booking
  const availableSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'];

  return (
    <div className="space-y-6 animate-[fadeInUp_0.5s_ease-out]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">
            {isPatient ? 'My Teleconsultations' : isDoctor ? 'My Teleconsultations' : 'Telemedicine Center'}
          </h1>
          <p className="text-sm text-slate-500">
            {isPatient 
              ? `${roleFilteredConsultations.filter(c => c.scheduledDate >= today && c.status === 'scheduled').length} upcoming • ${stats.completed} past consultations`
              : isDoctor 
                ? `${stats.waiting} patients waiting • ${stats.inProgress > 0 ? '1 call in progress' : 'No active calls'}`
                : `${stats.total} total sessions • ${stats.waiting} in waiting room`
            }
          </p>
        </div>
        {isPatient ? (
          <Button onClick={() => navigate('/telemedicine/book')}>
            <Plus className="w-4 h-4" /> Book Consultation
          </Button>
        ) : (canCreate && !isDoctor) && (
          <Button onClick={() => setShowScheduleModal(true)}>
            <Plus className="w-4 h-4" /> Schedule Consultation
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      {isPatient ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="!p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-blue-600">{roleFilteredConsultations.filter(c => c.scheduledDate >= today && c.status === 'scheduled').length}</p>
                <p className="text-xs text-slate-500">Upcoming</p>
              </div>
            </div>
          </Card>
          <Card className="!p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                <Clock className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-amber-600">{roleFilteredConsultations.filter(c => c.status === 'waiting').length}</p>
                <p className="text-xs text-slate-500">In Waiting Room</p>
              </div>
            </div>
          </Card>
          <Card className="!p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-purple-600">{stats.completed}</p>
                <p className="text-xs text-slate-500">Completed</p>
              </div>
            </div>
          </Card>
          <Card className="!p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                <Video className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-emerald-600">{stats.total}</p>
                <p className="text-xs text-slate-500">Total Sessions</p>
              </div>
            </div>
          </Card>
        </div>
      ) : (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="cursor-pointer" onClick={() => setActiveTab('queue')}>
          <Card className="!p-4 hover:border-amber-300 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                <Users className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-amber-600">{stats.waiting}</p>
                <p className="text-xs text-slate-500">Waiting Room</p>
              </div>
            </div>
          </Card>
        </div>
        <Card className={`!p-4 ${stats.inProgress > 0 ? 'border-emerald-300 bg-emerald-50/50' : ''}`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stats.inProgress > 0 ? 'bg-emerald-200' : 'bg-emerald-100'}`}>
              <Video className={`w-5 h-5 text-emerald-600 ${stats.inProgress > 0 ? 'animate-pulse' : ''}`} />
            </div>
            <div>
              <p className="text-2xl font-bold text-emerald-600">{stats.inProgress}</p>
              <p className="text-xs text-slate-500">In Progress</p>
            </div>
          </div>
        </Card>
        <div className="cursor-pointer" onClick={() => setActiveTab('queue')}>
          <Card className="!p-4 hover:border-blue-300 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                <Clock className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-blue-600">{stats.scheduled}</p>
                <p className="text-xs text-slate-500">Scheduled Today</p>
              </div>
            </div>
          </Card>
        </div>
        <div className="cursor-pointer" onClick={() => setActiveTab('completed')}>
          <Card className="!p-4 hover:border-purple-300 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-purple-600">{stats.completed}</p>
                <p className="text-xs text-slate-500">Completed</p>
              </div>
            </div>
          </Card>
        </div>
        <Card className="!p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center">
              <XCircle className="w-5 h-5 text-rose-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-rose-600">{stats.noShow}</p>
              <p className="text-xs text-slate-500">No Show</p>
            </div>
          </div>
        </Card>
        <div className="cursor-pointer" onClick={() => setActiveTab('all')}>
          <Card className="!p-4 hover:border-cyan-300 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-100 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-cyan-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-cyan-600">{stats.total}</p>
                <p className="text-xs text-slate-500">Total Sessions</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
      )}

      {/* Active Call Banner - For Doctors */}
      {isDoctor && stats.inProgress > 0 && (
        <Card className="border-emerald-300 bg-gradient-to-r from-emerald-50 to-teal-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center animate-pulse">
                <Video className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="font-semibold text-emerald-800">Active Consultation</p>
                <p className="text-sm text-emerald-600">
                  {roleFilteredConsultations.find(c => c.status === 'in-progress')?.patientName} - 
                  {roleFilteredConsultations.find(c => c.status === 'in-progress')?.chiefComplaint}
                </p>
              </div>
            </div>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => {
              const activeCall = roleFilteredConsultations.find(c => c.status === 'in-progress');
              if (activeCall) { setSelectedConsultation(activeCall); setShowVideoCallModal(true); }
            }}>
              <Video className="w-4 h-4" /> Rejoin Call
            </Button>
          </div>
        </Card>
      )}

      {/* Waiting Room Alert - For Doctors */}
      {isDoctor && stats.waiting > 0 && (
        <Card className="border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-amber-500 rounded-full flex items-center justify-center">
                <Bell className="w-6 h-6 text-white animate-bounce" />
              </div>
              <div>
                <p className="font-semibold text-amber-800">{stats.waiting} Patient(s) Waiting</p>
                <p className="text-sm text-amber-600">
                  {roleFilteredConsultations.filter(c => c.status === 'waiting').slice(0, 3).map(c => c.patientName).join(', ')}
                  {stats.waiting > 3 && ` +${stats.waiting - 3} more`}
                </p>
              </div>
            </div>
            <Button variant="secondary" className="border-amber-300 text-amber-700 hover:bg-amber-100" onClick={() => {
              const waitingPatient = roleFilteredConsultations.find(c => c.status === 'waiting');
              if (waitingPatient) handleAdmitPatient(waitingPatient);
            }}>
              <UserCheck className="w-4 h-4" /> Admit Next Patient
            </Button>
          </div>
        </Card>
      )}

      {/* Main Content */}
      <Card>
        {/* Toolbar */}
        <div className="flex flex-col gap-4 mb-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input type="text" placeholder="Search patient, doctor..." value={search} onChange={e => setSearch(e.target.value)}
                  className="pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-primary-500/20" />
              </div>
            </div>
          </div>
          
          {/* Advanced Filters */}
          <div className="flex flex-wrap items-center gap-3 p-3 bg-slate-50 rounded-lg">
            <Filter className="w-4 h-4 text-slate-500" />
            <select value={filterDoctor} onChange={e => setFilterDoctor(e.target.value)} className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg bg-white">
              <option value="all">All Doctors</option>
              {uniqueDoctors.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <select value={filterDepartment} onChange={e => setFilterDepartment(e.target.value)} className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg bg-white">
              <option value="all">All Departments</option>
              {uniqueDepartments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)} className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg bg-white" />
            {(filterDoctor !== 'all' || filterDepartment !== 'all' || filterDate || search) && (
              <button onClick={clearFilters} className="text-sm text-primary-600 hover:underline">Clear filters</button>
            )}
            <span className="ml-auto text-sm text-slate-500">{filteredConsultations.length} results</span>
          </div>
        </div>

        {/* Queue View - Card Layout */}
        {activeTab === 'queue' && (
          <div className="space-y-4">
            {/* In Progress */}
            {paginatedConsultations.filter(c => c.status === 'in-progress').map(consultation => (
              <div key={consultation.id} className="p-4 rounded-xl border-2 border-emerald-300 bg-gradient-to-r from-emerald-50 to-teal-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-emerald-500 rounded-full flex items-center justify-center">
                      <Video className="w-7 h-7 text-white animate-pulse" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-semibold text-slate-800">{consultation.patientName}</p>
                        {getStatusBadge(consultation.status)}
                      </div>
                      <p className="text-sm text-slate-600">{consultation.chiefComplaint}</p>
                      <div className="flex items-center gap-4 mt-1 text-xs text-slate-500">
                        <span className="flex items-center gap-1"><Stethoscope className="w-3 h-3" /> {consultation.doctorName}</span>
                        <span className="flex items-center gap-1"><Timer className="w-3 h-3" /> {consultation.duration} min</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {consultation.vitals && (
                      <div className="hidden md:flex items-center gap-3 px-4 py-2 bg-white rounded-lg border border-emerald-200">
                        <span className="text-xs"><Heart className="w-3 h-3 inline text-rose-500" /> {consultation.vitals.bp}</span>
                        <span className="text-xs"><Activity className="w-3 h-3 inline text-blue-500" /> {consultation.vitals.pulse}</span>
                        <span className="text-xs text-emerald-600">SpO2: {consultation.vitals.spo2}</span>
                      </div>
                    )}
                    <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { setSelectedConsultation(consultation); setShowVideoCallModal(true); }}>
                      <Video className="w-4 h-4" /> {isDoctor ? 'Continue Call' : 'View Call'}
                    </Button>
                  </div>
                </div>
              </div>
            ))}

            {/* Waiting */}
            {paginatedConsultations.filter(c => c.status === 'waiting').map(consultation => (
              <div key={consultation.id} className="p-4 rounded-xl border-2 border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-amber-500 rounded-full flex items-center justify-center relative">
                      <User className="w-7 h-7 text-white" />
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white" title="Online"></span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-semibold text-slate-800">{consultation.patientName}</p>
                        {getStatusBadge(consultation.status)}
                        <span className="text-xs text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">Waiting since {consultation.waitingSince}</span>
                      </div>
                      <p className="text-sm text-slate-600">{consultation.chiefComplaint}</p>
                      <div className="flex items-center gap-4 mt-1 text-xs text-slate-500">
                        <span className="flex items-center gap-1"><Stethoscope className="w-3 h-3" /> {consultation.doctorName}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> Scheduled: {consultation.scheduledTime}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {isDoctor && <Button onClick={() => handleAdmitPatient(consultation)}><UserCheck className="w-4 h-4" /> Admit Patient</Button>}
                    {!isDoctor && <Button variant="secondary" onClick={() => handleMarkNoShow(consultation)}><XCircle className="w-4 h-4" /> Mark No Show</Button>}
                  </div>
                </div>
              </div>
            ))}

            {/* Scheduled */}
            {paginatedConsultations.filter(c => c.status === 'scheduled').map(consultation => (
              <div key={consultation.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 hover:border-blue-300 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center">
                      <User className="w-7 h-7 text-blue-600" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-semibold text-slate-800">{consultation.patientName}</p>
                        {getStatusBadge(consultation.status)}
                        {consultation.techCheckPassed === false && (
                          <span className="text-xs text-rose-600 bg-rose-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" /> Tech check pending
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-600">{consultation.chiefComplaint}</p>
                      <div className="flex items-center gap-4 mt-1 text-xs text-slate-500">
                        <span className="flex items-center gap-1"><Stethoscope className="w-3 h-3" /> {consultation.doctorName}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {consultation.scheduledTime}</span>
                        <span className="flex items-center gap-1"><Timer className="w-3 h-3" /> {consultation.duration} min</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="p-2 hover:bg-slate-200 rounded-lg text-slate-500" onClick={() => copyMeetingLink(consultation.meetingLink || '')} title="Copy meeting link">
                      <Copy className="w-4 h-4" />
                    </button>
                    {!isDoctor && <Button variant="secondary" size="sm" onClick={() => { setSelectedConsultation(consultation); setShowTechCheckModal(true); }}><Settings className="w-4 h-4" /> Tech Check</Button>}
                    {isDoctor && <Button size="sm" onClick={() => handleJoinWaitingRoom(consultation)}><Video className="w-4 h-4" /> Start Session</Button>}
                  </div>
                </div>
              </div>
            ))}

            {filteredConsultations.length === 0 && (
              <div className="text-center py-12">
                <Video className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                <p className="text-slate-500 font-medium">No consultations in queue</p>
                <p className="text-sm text-slate-400">All caught up for now</p>
              </div>
            )}
          </div>
        )}

        {/* Table View for other tabs */}
        {activeTab !== 'queue' && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50">
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Patient</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Doctor</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Department</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date & Time</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Chief Complaint</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedConsultations.map(consultation => (
                  <tr key={consultation.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center">
                          <User className="w-4 h-4 text-slate-500" />
                        </div>
                        <span className="text-sm font-medium text-slate-800">{consultation.patientName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">{consultation.doctorName}</td>
                    <td className="px-4 py-3"><Badge variant="info">{consultation.department}</Badge></td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-slate-800">{new Date(consultation.scheduledDate).toLocaleDateString()}</p>
                      <p className="text-xs text-slate-500">{consultation.scheduledTime}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600 max-w-[200px] truncate">{consultation.chiefComplaint}</td>
                    <td className="px-4 py-3">{getStatusBadge(consultation.status)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {consultation.status === 'completed' && (
                          <>
                            <Button size="sm" variant="secondary" onClick={() => { setSelectedConsultation(consultation); setShowSummaryModal(true); }}>
                              <Eye className="w-3 h-3" /> Summary
                            </Button>
                            {consultation.recordingUrl && <Button size="sm" variant="secondary"><Play className="w-3 h-3" /></Button>}
                          </>
                        )}
                        {consultation.status === 'scheduled' && (
                          <>
                            <button className="p-1.5 hover:bg-slate-100 rounded text-slate-500" onClick={() => copyMeetingLink(consultation.meetingLink || '')}>
                              <Copy className="w-4 h-4" />
                            </button>
                            {!isDoctor && <Button size="sm" variant="secondary" onClick={() => handleMarkNoShow(consultation)}><XCircle className="w-3 h-3" /></Button>}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredConsultations.length === 0 && (
              <div className="text-center py-12">
                <Video className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                <p className="text-slate-500 font-medium">No consultations found</p>
              </div>
            )}
          </div>
        )}

        {/* Pagination */}
        {filteredConsultations.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredConsultations.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={(items) => { setItemsPerPage(items); setCurrentPage(1); }}
          />
        )}
      </Card>

      {/* Tech Check Modal */}
      <Modal isOpen={showTechCheckModal} onClose={() => setShowTechCheckModal(false)} title="Pre-Call Technical Check" size="md">
        <div className="space-y-6">
          <div className="p-4 bg-slate-50 rounded-xl">
            <p className="text-sm text-slate-600 mb-4">Checking your device readiness for the video call...</p>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                <div className="flex items-center gap-3"><Camera className="w-5 h-5 text-slate-600" /><span className="text-sm font-medium">Camera</span></div>
                {techCheck.camera === 'checking' && <RefreshCw className="w-5 h-5 text-blue-500 animate-spin" />}
                {techCheck.camera === 'passed' && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                {techCheck.camera === 'failed' && <XCircle className="w-5 h-5 text-rose-500" />}
              </div>
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                <div className="flex items-center gap-3"><Mic className="w-5 h-5 text-slate-600" /><span className="text-sm font-medium">Microphone</span></div>
                {techCheck.microphone === 'checking' && <RefreshCw className="w-5 h-5 text-blue-500 animate-spin" />}
                {techCheck.microphone === 'passed' && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                {techCheck.microphone === 'failed' && <XCircle className="w-5 h-5 text-rose-500" />}
              </div>
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                <div className="flex items-center gap-3"><Volume2 className="w-5 h-5 text-slate-600" /><span className="text-sm font-medium">Speaker</span></div>
                {techCheck.speaker === 'checking' && <RefreshCw className="w-5 h-5 text-blue-500 animate-spin" />}
                {techCheck.speaker === 'passed' && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                {techCheck.speaker === 'failed' && <XCircle className="w-5 h-5 text-rose-500" />}
              </div>
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                <div className="flex items-center gap-3"><Wifi className="w-5 h-5 text-slate-600" /><span className="text-sm font-medium">Network</span></div>
                <div className="flex items-center gap-2">
                  {techCheck.bandwidth && <span className="text-xs text-emerald-600">{techCheck.bandwidth}</span>}
                  {techCheck.network === 'checking' && <RefreshCw className="w-5 h-5 text-blue-500 animate-spin" />}
                  {techCheck.network === 'passed' && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                  {techCheck.network === 'failed' && <XCircle className="w-5 h-5 text-rose-500" />}
                </div>
              </div>
            </div>
          </div>
          <div className="aspect-video bg-slate-900 rounded-xl flex items-center justify-center">
            <div className="text-center">
              <div className="w-20 h-20 bg-slate-700 rounded-full mx-auto mb-3 flex items-center justify-center"><User className="w-10 h-10 text-slate-400" /></div>
              <p className="text-slate-400 text-sm">Camera preview</p>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowTechCheckModal(false)}>Cancel</Button>
            <Button onClick={handleStartCall} disabled={Object.values(techCheck).some(v => v === 'checking' || v === 'failed')} className="bg-emerald-600 hover:bg-emerald-700">
              <Video className="w-4 h-4" /> {isDoctor ? 'Start Consultation' : 'Join Call'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Video Call Modal */}
      <Modal isOpen={showVideoCallModal} onClose={() => {}} title="" size="xl">
        <div className="fixed inset-0 bg-slate-900 z-50 flex flex-col">
          <div className="flex items-center justify-between px-6 py-3 bg-slate-800">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-rose-500 rounded-full animate-pulse"></div>
                <span className="text-white text-sm font-medium">{formatDuration(callDuration)}</span>
              </div>
              <span className="text-slate-400">|</span>
              <span className="text-white">{selectedConsultation?.patientName}</span>
              <Badge variant="info">{selectedConsultation?.department}</Badge>
            </div>
            <div className="flex items-center gap-2">
              {isRecording && <span className="flex items-center gap-1 text-rose-400 text-sm"><div className="w-2 h-2 bg-rose-500 rounded-full animate-pulse"></div>Recording</span>}
              <button className="p-2 hover:bg-slate-700 rounded-lg text-slate-400" onClick={() => setIsRecording(!isRecording)}>
                {isRecording ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              </button>
              <button className="p-2 hover:bg-slate-700 rounded-lg text-slate-400"><Maximize2 className="w-5 h-5" /></button>
            </div>
          </div>
          <div className="flex-1 flex">
            <div className={`flex-1 p-4 ${showChat ? 'pr-0' : ''}`}>
              <div className="h-full bg-slate-800 rounded-xl relative overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-32 h-32 bg-slate-700 rounded-full mx-auto mb-4 flex items-center justify-center"><User className="w-16 h-16 text-slate-500" /></div>
                    <p className="text-white text-lg">{selectedConsultation?.patientName}</p>
                    <p className="text-slate-400 text-sm">{selectedConsultation?.chiefComplaint}</p>
                  </div>
                </div>
                <div className="absolute bottom-4 right-4 w-48 h-36 bg-slate-700 rounded-lg border-2 border-slate-600 flex items-center justify-center">
                  {isVideoOn ? <div className="text-center"><User className="w-8 h-8 text-slate-400 mx-auto" /><p className="text-slate-400 text-xs mt-1">You</p></div> : <VideoOff className="w-8 h-8 text-slate-500" />}
                </div>
                {selectedConsultation?.vitals && (
                  <div className="absolute top-4 left-4 bg-slate-900/80 backdrop-blur rounded-lg p-3">
                    <p className="text-xs text-slate-400 mb-2">Patient Vitals</p>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex items-center gap-1 text-white"><Heart className="w-3 h-3 text-rose-400" /><span>{selectedConsultation.vitals.bp}</span></div>
                      <div className="flex items-center gap-1 text-white"><Activity className="w-3 h-3 text-blue-400" /><span>{selectedConsultation.vitals.pulse} bpm</span></div>
                      <div className="flex items-center gap-1 text-white"><Thermometer className="w-3 h-3 text-amber-400" /><span>{selectedConsultation.vitals.temp || '98.6°F'}</span></div>
                      <div className="flex items-center gap-1 text-emerald-400"><span>SpO2: {selectedConsultation.vitals.spo2}</span></div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            {showChat && (
              <div className="w-80 bg-slate-800 border-l border-slate-700 flex flex-col">
                <div className="p-4 border-b border-slate-700"><h3 className="text-white font-medium">In-Call Chat</h3></div>
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {chatMessages.map((msg, i) => (
                    <div key={i} className={`${msg.from === (user?.name || 'You') ? 'text-right' : ''}`}>
                      <div className={`inline-block p-2 rounded-lg max-w-[80%] ${msg.from === (user?.name || 'You') ? 'bg-primary-600 text-white' : 'bg-slate-700 text-white'}`}>
                        <p className="text-sm">{msg.message}</p>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">{msg.time}</p>
                    </div>
                  ))}
                </div>
                <div className="p-4 border-t border-slate-700">
                  <div className="flex gap-2">
                    <input type="text" value={newMessage} onChange={e => setNewMessage(e.target.value)} onKeyPress={e => e.key === 'Enter' && handleSendMessage()} placeholder="Type a message..." className="flex-1 px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white text-sm" />
                    <button onClick={handleSendMessage} className="p-2 bg-primary-600 rounded-lg text-white hover:bg-primary-700"><Send className="w-4 h-4" /></button>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="px-6 py-4 bg-slate-800 border-t border-slate-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {isDoctor && (
                  <>
                    <button className="flex items-center gap-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-white text-sm" onClick={() => setShowPrescriptionModal(true)}><Pill className="w-4 h-4" /> Prescription</button>
                    <button className="flex items-center gap-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-white text-sm"><FileText className="w-4 h-4" /> Notes</button>
                  </>
                )}
                <button className="flex items-center gap-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-white text-sm"><Paperclip className="w-4 h-4" /> Files</button>
              </div>
              <div className="flex items-center gap-3">
                <button className={`w-12 h-12 rounded-full flex items-center justify-center ${isMuted ? 'bg-rose-500' : 'bg-slate-700 hover:bg-slate-600'}`} onClick={() => setIsMuted(!isMuted)}>
                  {isMuted ? <MicOff className="w-5 h-5 text-white" /> : <Mic className="w-5 h-5 text-white" />}
                </button>
                <button className={`w-12 h-12 rounded-full flex items-center justify-center ${!isVideoOn ? 'bg-rose-500' : 'bg-slate-700 hover:bg-slate-600'}`} onClick={() => setIsVideoOn(!isVideoOn)}>
                  {isVideoOn ? <Video className="w-5 h-5 text-white" /> : <VideoOff className="w-5 h-5 text-white" />}
                </button>
                <button className={`w-12 h-12 rounded-full flex items-center justify-center ${isScreenSharing ? 'bg-blue-500' : 'bg-slate-700 hover:bg-slate-600'}`} onClick={() => setIsScreenSharing(!isScreenSharing)}>
                  <Monitor className="w-5 h-5 text-white" />
                </button>
                <button className="w-14 h-14 bg-rose-600 hover:bg-rose-700 rounded-full flex items-center justify-center" onClick={handleEndCall}>
                  <PhoneOff className="w-6 h-6 text-white" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button className={`p-3 rounded-lg ${showChat ? 'bg-primary-600' : 'bg-slate-700 hover:bg-slate-600'}`} onClick={() => setShowChat(!showChat)}><MessageSquare className="w-5 h-5 text-white" /></button>
                <button className="p-3 bg-slate-700 hover:bg-slate-600 rounded-lg"><Settings className="w-5 h-5 text-white" /></button>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* Prescription Modal */}
      <Modal isOpen={showPrescriptionModal} onClose={() => setShowPrescriptionModal(false)} title="End Consultation" size="lg">
        <div className="space-y-6">
          <div className="p-4 bg-gradient-to-r from-primary-50 to-blue-50 rounded-xl border border-primary-100">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center"><User className="w-6 h-6 text-primary-600" /></div>
              <div>
                <p className="font-semibold text-slate-800">{selectedConsultation?.patientName}</p>
                <p className="text-sm text-slate-500">{selectedConsultation?.chiefComplaint}</p>
              </div>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2"><ClipboardList className="w-4 h-4 inline mr-1" /> Consultation Notes</label>
            <textarea value={callNotes} onChange={e => setCallNotes(e.target.value)} rows={4} className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20" placeholder="Enter consultation findings, observations, and recommendations..." />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2"><Pill className="w-4 h-4 inline mr-1" /> E-Prescription</label>
            <textarea value={prescriptionDraft} onChange={e => setPrescriptionDraft(e.target.value)} rows={6} className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 font-mono text-sm" placeholder="Tab. Medicine Name - Dosage - Frequency x Duration&#10;Example: Tab. Paracetamol 500mg - 1 tab TDS x 3 days" />
            <div className="flex gap-2 mt-2">
              <button className="text-xs text-primary-600 hover:underline">+ Add from templates</button>
              <button className="text-xs text-primary-600 hover:underline">+ Drug interaction check</button>
            </div>
          </div>
          <div className="p-4 bg-slate-50 rounded-lg">
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700 mb-2"><Calendar className="w-4 h-4" /> Schedule Follow-up</label>
            <div className="flex gap-3">
              <input type="date" className="px-3 py-2 border border-slate-200 rounded-lg text-sm" />
              <select className="px-3 py-2 border border-slate-200 rounded-lg text-sm">
                <option>In-person visit</option>
                <option>Teleconsultation</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="secondary" onClick={() => setShowPrescriptionModal(false)}>Continue Call</Button>
            <Button onClick={handleCompleteConsultation} className="bg-emerald-600 hover:bg-emerald-700"><CheckCircle2 className="w-4 h-4" /> Complete Consultation</Button>
          </div>
        </div>
      </Modal>

      {/* Summary Modal */}
      <Modal isOpen={showSummaryModal} onClose={() => setShowSummaryModal(false)} title="Consultation Summary" size="lg">
        {selectedConsultation && (
          <div className="space-y-6">
            <div className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border border-emerald-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center"><CheckCircle2 className="w-6 h-6 text-emerald-600" /></div>
                  <div>
                    <p className="font-semibold text-slate-800">Consultation Completed</p>
                    <p className="text-sm text-slate-500">{selectedConsultation.patientName} • {selectedConsultation.doctorName}</p>
                  </div>
                </div>
                <Badge variant="success">Completed</Badge>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-500 mb-1">Date & Time</p>
                <p className="text-sm font-medium">{selectedConsultation.scheduledDate} at {selectedConsultation.scheduledTime}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-500 mb-1">Duration</p>
                <p className="text-sm font-medium">{selectedConsultation.duration} minutes</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg col-span-2">
                <p className="text-xs text-slate-500 mb-1">Chief Complaint</p>
                <p className="text-sm font-medium">{selectedConsultation.chiefComplaint}</p>
              </div>
            </div>
            {selectedConsultation.notes && (
              <div>
                <h4 className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2"><ClipboardList className="w-4 h-4" /> Consultation Notes</h4>
                <div className="p-4 bg-slate-50 rounded-lg"><p className="text-sm text-slate-600 whitespace-pre-wrap">{selectedConsultation.notes}</p></div>
              </div>
            )}
            {selectedConsultation.prescription && (
              <div>
                <h4 className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2"><Pill className="w-4 h-4" /> Prescription</h4>
                <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-100"><pre className="text-sm text-slate-700 whitespace-pre-wrap font-mono">{selectedConsultation.prescription}</pre></div>
              </div>
            )}
            <div className="flex justify-between pt-4 border-t">
              <div className="flex gap-2">
                {selectedConsultation.recordingUrl && <Button variant="secondary" size="sm"><Play className="w-4 h-4" /> View Recording</Button>}
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => setShowSummaryModal(false)}>Close</Button>
                <Button><Download className="w-4 h-4" /> Download Report</Button>
                <Button variant="secondary"><Printer className="w-4 h-4" /> Print</Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Schedule Modal */}
      <Modal isOpen={showScheduleModal} onClose={() => setShowScheduleModal(false)} title="Schedule Teleconsultation" size="md">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Patient</label>
            <select className="w-full px-3 py-2 border border-slate-200 rounded-lg">
              <option value="">Select patient...</option>
              {patients.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName} - {p.uhid}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Doctor</label>
            <select className="w-full px-3 py-2 border border-slate-200 rounded-lg">
              <option value="">Select doctor...</option>
              {doctors.map(d => <option key={d.id} value={d.id}>{d.name} - {d.department}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
              <input type="date" className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Time</label>
              <input type="time" className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Duration</label>
            <select className="w-full px-3 py-2 border border-slate-200 rounded-lg">
              <option value="15">15 minutes</option>
              <option value="20">20 minutes</option>
              <option value="30">30 minutes</option>
              <option value="45">45 minutes</option>
              <option value="60">60 minutes</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Chief Complaint</label>
            <textarea rows={2} className="w-full px-3 py-2 border border-slate-200 rounded-lg" placeholder="Brief description of the reason for consultation..." />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="secondary" onClick={() => setShowScheduleModal(false)}>Cancel</Button>
            <Button onClick={() => setShowScheduleModal(false)}><Calendar className="w-4 h-4" /> Schedule</Button>
          </div>
        </div>
      </Modal>

      {/* Patient Booking Modal */}
      <Modal isOpen={showBookingModal} onClose={() => { setShowBookingModal(false); setBookingStep(1); }} title="Book Video Consultation" size="md">
        <div className="space-y-6">
          {/* Progress Steps */}
          <div className="flex items-center justify-center gap-2">
            {[1, 2, 3].map(step => (
              <div key={step} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${bookingStep >= step ? 'bg-primary-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
                  {step}
                </div>
                {step < 3 && <div className={`w-12 h-1 ${bookingStep > step ? 'bg-primary-600' : 'bg-slate-200'}`} />}
              </div>
            ))}
          </div>
          <p className="text-center text-sm text-slate-500">
            {bookingStep === 1 ? 'Select Doctor' : bookingStep === 2 ? 'Choose Date & Time' : 'Confirm Details'}
          </p>

          {/* Step 1: Select Doctor */}
          {bookingStep === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3">
                {doctors.slice(0, 6).map(doc => (
                  <button key={doc.id} onClick={() => setSelectedDoctor(doc.id)}
                    className={`p-4 rounded-lg border-2 text-left transition-all ${selectedDoctor === doc.id ? 'border-primary-500 bg-primary-50' : 'border-slate-200 hover:border-slate-300'}`}>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                        <Stethoscope className="w-6 h-6 text-primary-600" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">{doc.name}</p>
                        <p className="text-sm text-slate-500">{doc.department} • {doc.qualification}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Select Date & Time */}
          {bookingStep === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Select Date</label>
                <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Select Time Slot</label>
                <div className="grid grid-cols-4 gap-2">
                  {availableSlots.map(slot => (
                    <button key={slot} onClick={() => setSelectedTime(slot)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${selectedTime === slot ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Reason for Consultation</label>
                <textarea value={bookingReason} onChange={e => setBookingReason(e.target.value)} rows={3}
                  className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                  placeholder="Briefly describe your symptoms or reason for consultation..." />
              </div>
            </div>
          )}

          {/* Step 3: Confirm */}
          {bookingStep === 3 && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 rounded-xl space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-slate-500">Doctor</span>
                  <span className="text-sm font-medium text-slate-800">{doctors.find(d => d.id === selectedDoctor)?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-slate-500">Department</span>
                  <span className="text-sm font-medium text-slate-800">{doctors.find(d => d.id === selectedDoctor)?.department}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-slate-500">Date</span>
                  <span className="text-sm font-medium text-slate-800">{selectedDate ? new Date(selectedDate).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : ''}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-slate-500">Time</span>
                  <span className="text-sm font-medium text-slate-800">{selectedTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-slate-500">Consultation Fee</span>
                  <span className="text-sm font-bold text-emerald-600">₹500</span>
                </div>
              </div>
              <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                <p className="text-sm text-blue-800"><strong>Note:</strong> You will receive a meeting link via SMS and email 30 minutes before your scheduled consultation.</p>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between pt-4 border-t">
            <Button variant="secondary" onClick={() => bookingStep > 1 ? setBookingStep(bookingStep - 1) : setShowBookingModal(false)}>
              {bookingStep > 1 ? '← Back' : 'Cancel'}
            </Button>
            <Button onClick={handleBookConsultation}
              disabled={(bookingStep === 1 && !selectedDoctor) || (bookingStep === 2 && (!selectedDate || !selectedTime || !bookingReason))}>
              {bookingStep < 3 ? 'Continue →' : 'Confirm Booking'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

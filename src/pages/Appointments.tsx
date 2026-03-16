import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Plus, Search, ChevronLeft, ChevronRight, 
  Check, X, Eye, Stethoscope, List, Calendar as CalendarIcon
} from 'lucide-react';
import { Button, Modal, Input, Badge, Tabs, Pagination } from '../components/ui';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../types/auth';
import { Appointment, AppointmentStatus } from '../types';

type ViewMode = 'list' | 'day' | 'week' | 'month';

export const Appointments: React.FC = () => {
  const navigate = useNavigate();
  const { appointments, doctors, patients, addAppointment, updateAppointment } = useData();
  const { user } = useAuth();
  const [viewMode, setViewMode] = useState<ViewMode>('day');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedDoctor, setSelectedDoctor] = useState<string>('all');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [statusTab, setStatusTab] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [newAppointment, setNewAppointment] = useState({
    patientId: '', doctorId: '', date: new Date().toISOString().split('T')[0], time: '', type: 'opd' as const, reason: ''
  });
  const [showPatientBookingModal, setShowPatientBookingModal] = useState(false);
  const [patientBooking, setPatientBooking] = useState({
    doctorId: '', date: new Date().toISOString().split('T')[0], time: '', reason: '', department: 'all'
  });

  const dayScrollRef = useRef<HTMLDivElement>(null);
  const weekScrollRef = useRef<HTMLDivElement>(null);
  const currentTimeRef = useRef<HTMLDivElement>(null);

  // Update current time every minute
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Auto-scroll to current time on mount and when view changes
  useEffect(() => {
    if ((viewMode === 'day' || viewMode === 'week') && isToday(selectedDate)) {
      setTimeout(() => {
        currentTimeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 200);
    }
  }, [viewMode, selectedDate]);

  const isDoctor = user?.role === 'doctor';
  const isAdmin = user?.role === 'super_admin' || user?.role === 'admin';
  const isPatient = user?.role === 'patient';
  const isStaff = !isPatient; // Any non-patient role
  const canCreate = user ? hasPermission(user.role, 'appointments', 'create') : false;
  const currentDoctor = isDoctor ? doctors.find(d => d.email === user?.email) : null;
  const currentPatient = isPatient ? patients.find(p => p.email === user?.email) : null;
  const effectiveDoctor = isDoctor && currentDoctor ? currentDoctor.id : selectedDoctor;

  const departments = useMemo(() => {
    const depts = new Set(doctors.map(d => d.department));
    return Array.from(depts).sort();
  }, [doctors]);

  const filteredDoctors = useMemo(() => {
    if (selectedDepartment === 'all') return doctors;
    return doctors.filter(d => d.department === selectedDepartment);
  }, [doctors, selectedDepartment]);

  // Time slots for day view (6 AM to 10 PM - extended hours)
  const timeSlots = Array.from({ length: 17 }, (_, i) => {
    const hour = i + 6;
    return `${hour.toString().padStart(2, '0')}:00`;
  });

  const formatDateStr = (date: Date) => date.toISOString().split('T')[0];

  const getAppointmentsForDate = (date: Date) => {
    const dateStr = formatDateStr(date);
    return appointments.filter(a => {
      // Patient can only see their own appointments
      if (isPatient && currentPatient && a.patientId !== currentPatient.id) return false;
      
      const matchesDate = a.date === dateStr;
      const matchesDoctor = effectiveDoctor === 'all' || a.doctorId === effectiveDoctor;
      const matchesDepartment = selectedDepartment === 'all' || a.department === selectedDepartment;
      const matchesType = typeFilter === 'all' || a.type === typeFilter;
      const matchesSearch = searchQuery === '' || 
        a.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.patientUHID.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.doctorName.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesDate && matchesDoctor && matchesDepartment && matchesType && matchesSearch;
    }).sort((a, b) => a.time.localeCompare(b.time));
  };

  const getAppointmentsForTimeSlot = (date: Date, timeSlot: string) => {
    const dateAppointments = getAppointmentsForDate(date);
    const slotHour = parseInt(timeSlot.split(':')[0]);
    return dateAppointments.filter(a => {
      const aptHour = parseInt(a.time.split(':')[0]);
      return aptHour === slotHour;
    });
  };

  // Week helpers
  const getWeekDates = (date: Date) => {
    const start = new Date(date);
    start.setDate(start.getDate() - start.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      return d;
    });
  };

  // Month helpers
  const getMonthDays = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startingDay = firstDay.getDay();
    const daysInMonth = lastDay.getDate();
    
    const days: (Date | null)[] = [];
    for (let i = 0; i < startingDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(new Date(year, month, i));
    return days;
  };

  const getAppointmentColor = (apt: Appointment) => {
    switch (apt.status) {
      case 'completed': return 'bg-emerald-500 border-emerald-600';
      case 'cancelled': return 'bg-slate-300 border-slate-400';
      case 'in-progress': return 'bg-amber-500 border-amber-600';
      case 'confirmed': return 'bg-primary-500 border-primary-600';
      default: return 'bg-sky-500 border-sky-600';
    }
  };

  const navigateDate = (delta: number) => {
    const newDate = new Date(selectedDate);
    if (viewMode === 'day') newDate.setDate(newDate.getDate() + delta);
    else if (viewMode === 'week') newDate.setDate(newDate.getDate() + (delta * 7));
    else newDate.setMonth(newDate.getMonth() + delta);
    setSelectedDate(newDate);
  };

  const goToToday = () => setSelectedDate(new Date());

  const isToday = (date: Date) => formatDateStr(date) === formatDateStr(new Date());

  // For list view - filter by status
  const filteredAppointments = useMemo(() => {
    return appointments.filter(a => {
      // Patient can only see their own appointments
      if (isPatient && currentPatient && a.patientId !== currentPatient.id) return false;
      
      const matchesDate = a.date === formatDateStr(selectedDate);
      const matchesDoctor = effectiveDoctor === 'all' || a.doctorId === effectiveDoctor;
      const matchesDepartment = selectedDepartment === 'all' || a.department === selectedDepartment;
      const matchesType = typeFilter === 'all' || a.type === typeFilter;
      const matchesSearch = searchQuery === '' || 
        a.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.patientUHID.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.doctorName.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesDate && matchesDoctor && matchesDepartment && matchesType && matchesSearch;
    }).sort((a, b) => a.time.localeCompare(b.time));
  }, [appointments, selectedDate, effectiveDoctor, selectedDepartment, typeFilter, searchQuery, isPatient, currentPatient]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: filteredAppointments.length };
    filteredAppointments.forEach(a => { counts[a.status] = (counts[a.status] || 0) + 1; });
    return counts;
  }, [filteredAppointments]);

  const tabs = [
    { id: 'all', label: 'All', count: statusCounts.all },
    { id: 'scheduled', label: 'Scheduled', count: statusCounts.scheduled || 0 },
    { id: 'confirmed', label: 'Confirmed', count: statusCounts.confirmed || 0 },
    { id: 'in-progress', label: 'In Progress', count: statusCounts['in-progress'] || 0 },
    { id: 'completed', label: 'Completed', count: statusCounts.completed || 0 },
  ];

  const displayedAppointments = statusTab === 'all' ? filteredAppointments : filteredAppointments.filter(a => a.status === statusTab);
  const totalPages = Math.ceil(displayedAppointments.length / itemsPerPage);
  const paginatedAppointments = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return displayedAppointments.slice(start, start + itemsPerPage);
  }, [displayedAppointments, currentPage, itemsPerPage]);

  const getStatusBadge = (status: AppointmentStatus) => {
    const variants: Record<AppointmentStatus, 'success' | 'warning' | 'info' | 'error' | 'neutral'> = {
      scheduled: 'info', confirmed: 'info', 'checked-in': 'warning', 'in-progress': 'warning',
      completed: 'success', cancelled: 'error', 'no-show': 'neutral'
    };
    return <Badge variant={variants[status]}>{status}</Badge>;
  };

  const handleAddAppointment = () => {
    const patient = patients.find(p => p.id === newAppointment.patientId);
    const doctor = doctors.find(d => d.id === newAppointment.doctorId);
    if (!patient || !doctor) return;
    const apt: Appointment = {
      id: `a${Date.now()}`, patientId: patient.id, patientName: `${patient.firstName} ${patient.lastName}`,
      patientUHID: patient.uhid, doctorId: doctor.id, doctorName: doctor.name, department: doctor.department,
      date: newAppointment.date, time: newAppointment.time, duration: 20, type: newAppointment.type,
      status: 'scheduled', reason: newAppointment.reason, isPrepaid: false, amount: doctor.consultationFee
    };
    addAppointment(apt);
    setShowAddModal(false);
    setNewAppointment({ patientId: '', doctorId: '', date: formatDateStr(selectedDate), time: '', type: 'opd', reason: '' });
  };

  const handlePatientBooking = () => {
    if (!currentPatient) return;
    const doctor = doctors.find(d => d.id === patientBooking.doctorId);
    if (!doctor) return;
    const apt: Appointment = {
      id: `a${Date.now()}`, patientId: currentPatient.id, patientName: `${currentPatient.firstName} ${currentPatient.lastName}`,
      patientUHID: currentPatient.uhid, doctorId: doctor.id, doctorName: doctor.name, department: doctor.department,
      date: patientBooking.date, time: patientBooking.time, duration: 20, type: 'opd',
      status: 'scheduled', reason: patientBooking.reason, isPrepaid: false, amount: doctor.consultationFee
    };
    addAppointment(apt);
    setShowPatientBookingModal(false);
    setPatientBooking({ doctorId: '', date: formatDateStr(selectedDate), time: '', reason: '', department: 'all' });
  };

  const patientFilteredDoctors = useMemo(() => {
    if (patientBooking.department === 'all') return doctors;
    return doctors.filter(d => d.department === patientBooking.department);
  }, [doctors, patientBooking.department]);

  const handleStatusChange = (id: string, status: AppointmentStatus) => updateAppointment(id, { status });

  const startConsultation = (apt: Appointment) => {
    updateAppointment(apt.id, { status: 'in-progress' });
    navigate(`/consultation/${apt.id}`);
  };

  const renderAppointmentCard = (apt: Appointment, compact = false) => (
    <div
      key={apt.id}
      className={`${getAppointmentColor(apt)} text-white rounded-md px-2 py-1 text-xs cursor-pointer hover:opacity-90 transition-opacity border-l-4 ${compact ? 'truncate' : ''}`}
      onClick={() => isStaff ? navigate(`/consultation/${apt.id}`) : null}
    >
      <div className="font-semibold">{apt.time} {isPatient ? apt.doctorName.split(' ')[0] : apt.patientName.split(' ')[0]}</div>
      {!compact && <div className="text-white/80 text-[10px]">{isPatient ? apt.department : apt.doctorName}</div>}
    </div>
  );

  // Day View - Teams style with time grid
  const renderDayView = () => {
    const showCurrentTimeLine = isToday(selectedDate);
    const currentHour = currentTime.getHours();
    const currentMinutes = currentTime.getMinutes();
    
    return (
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {/* Day Header */}
        <div className="bg-slate-50 border-b border-slate-200 p-4">
          <div className="text-lg font-semibold text-slate-800">
            {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </div>
          <div className="text-sm text-slate-500 mt-1">
            {getAppointmentsForDate(selectedDate).length} appointments scheduled
            {showCurrentTimeLine && (
              <span className="ml-2 text-primary-600 font-medium">
                • Now: {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
          </div>
        </div>
        
        {/* Time Grid */}
        <div ref={dayScrollRef} className="max-h-[calc(100vh-320px)] overflow-y-auto relative">
          {timeSlots.map((timeSlot) => {
            const slotAppointments = getAppointmentsForTimeSlot(selectedDate, timeSlot);
            const slotHour = parseInt(timeSlot.split(':')[0]);
            const isCurrentHourSlot = showCurrentTimeLine && slotHour === currentHour;
            const minuteOffset = (currentMinutes / 60) * 60; // Position within the hour (60px per hour)
            
            return (
              <div key={timeSlot} className="flex border-b border-slate-100 min-h-[60px] hover:bg-slate-50/50 transition-colors relative">
                {/* Current Time Indicator */}
                {isCurrentHourSlot && (
                  <div 
                    ref={currentTimeRef}
                    className="absolute left-0 right-0 z-20 flex items-center pointer-events-none"
                    style={{ top: `${minuteOffset}px` }}
                  >
                    <div className="w-20 flex justify-end pr-2">
                      <span className="text-[10px] font-bold text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded">
                        {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
                      </span>
                    </div>
                    <div className="flex-1 flex items-center">
                      <div className="w-3 h-3 rounded-full bg-rose-500 -ml-1.5 shadow-lg shadow-rose-200" />
                      <div className="flex-1 h-0.5 bg-rose-500" />
                    </div>
                  </div>
                )}
                
                {/* Time Label */}
                <div className={`w-20 flex-shrink-0 p-2 text-xs font-medium border-r border-slate-100 bg-slate-50/30 ${
                  isCurrentHourSlot ? 'text-rose-500' : 'text-slate-400'
                }`}>
                  {timeSlot}
                </div>
                {/* Appointments */}
                <div className="flex-1 p-2 space-y-1">
                  {slotAppointments.map(apt => (
                    <div
                      key={apt.id}
                      className={`${getAppointmentColor(apt)} text-white rounded-lg px-3 py-2 cursor-pointer hover:opacity-90 transition-all border-l-4 group`}
                      onClick={() => isStaff ? navigate(`/consultation/${apt.id}`) : null}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-semibold text-sm">{isPatient ? apt.doctorName : apt.patientName}</div>
                          <div className="text-white/80 text-xs">{apt.time} • {isPatient ? apt.department : `${apt.doctorName} • ${apt.department}`}</div>
                          {apt.reason && <div className="text-white/70 text-xs mt-1">{apt.reason}</div>}
                        </div>
                        {isStaff && (
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={(e) => { e.stopPropagation(); navigate(`/patients/${apt.patientId}`); }} className="p-1 hover:bg-white/20 rounded" title="View Patient">
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            {apt.status === 'scheduled' && (
                              <button onClick={(e) => { e.stopPropagation(); handleStatusChange(apt.id, 'confirmed'); }} className="p-1 hover:bg-white/20 rounded" title="Confirm">
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {(apt.status === 'confirmed' || apt.status === 'checked-in') && (isDoctor || isAdmin) && (
                              <button onClick={(e) => { e.stopPropagation(); startConsultation(apt); }} className="p-1 hover:bg-white/20 rounded" title="Start">
                                <Stethoscope className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {apt.status === 'in-progress' && (
                              <button onClick={(e) => { e.stopPropagation(); handleStatusChange(apt.id, 'completed'); }} className="p-1 hover:bg-white/20 rounded" title="Complete">
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {apt.status !== 'completed' && apt.status !== 'cancelled' && (
                              <button onClick={(e) => { e.stopPropagation(); handleStatusChange(apt.id, 'cancelled'); }} className="p-1 hover:bg-white/20 rounded" title="Cancel">
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  {slotAppointments.length === 0 && (
                    <div className="h-full flex items-center">
                      <span className="text-xs text-slate-300">—</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Week View - Teams style
  const renderWeekView = () => {
    const weekDates = getWeekDates(selectedDate);
    const showCurrentTimeLine = weekDates.some(d => isToday(d));
    const currentHour = currentTime.getHours();
    const currentMinutes = currentTime.getMinutes();
    const todayIndex = weekDates.findIndex(d => isToday(d));
    
    return (
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {/* Week Header */}
        <div className="grid grid-cols-8 bg-slate-50 border-b border-slate-200">
          <div className="p-3 border-r border-slate-100"></div>
          {weekDates.map((date, i) => (
            <div 
              key={i} 
              className={`p-3 text-center border-r border-slate-100 last:border-r-0 cursor-pointer hover:bg-slate-100 transition-colors ${isToday(date) ? 'bg-primary-50' : ''}`}
              onClick={() => { setSelectedDate(date); setViewMode('day'); }}
            >
              <div className="text-xs font-medium text-slate-500 uppercase">
                {date.toLocaleDateString('en-US', { weekday: 'short' })}
              </div>
              <div className={`text-lg font-semibold mt-1 ${isToday(date) ? 'w-8 h-8 mx-auto rounded-full bg-primary-600 text-white flex items-center justify-center' : 'text-slate-800'}`}>
                {date.getDate()}
              </div>
            </div>
          ))}
        </div>
        
        {/* Week Time Grid */}
        <div ref={weekScrollRef} className="max-h-[calc(100vh-320px)] overflow-y-auto relative">
          {timeSlots.map((timeSlot) => {
            const slotHour = parseInt(timeSlot.split(':')[0]);
            const isCurrentHourSlot = showCurrentTimeLine && slotHour === currentHour;
            const minuteOffset = (currentMinutes / 60) * 50; // 50px per hour in week view
            
            return (
              <div key={timeSlot} className="grid grid-cols-8 border-b border-slate-100 min-h-[50px] relative">
                {/* Current Time Indicator for Week View */}
                {isCurrentHourSlot && todayIndex >= 0 && (
                  <div 
                    ref={currentTimeRef}
                    className="absolute z-20 flex items-center pointer-events-none"
                    style={{ 
                      top: `${minuteOffset}px`,
                      left: `calc(12.5% * ${todayIndex + 1})`,
                      right: `calc(12.5% * ${6 - todayIndex})`
                    }}
                  >
                    <div className="w-2.5 h-2.5 rounded-full bg-rose-500 -ml-1 shadow-lg shadow-rose-200" />
                    <div className="flex-1 h-0.5 bg-rose-500" />
                  </div>
                )}
                
                <div className={`p-2 text-xs font-medium border-r border-slate-100 bg-slate-50/30 flex items-start ${
                  isCurrentHourSlot ? 'text-rose-500' : 'text-slate-400'
                }`}>
                  {timeSlot}
                </div>
                {weekDates.map((date, i) => {
                  const slotAppointments = getAppointmentsForTimeSlot(date, timeSlot);
                  return (
                    <div key={i} className={`p-1 border-r border-slate-100 last:border-r-0 space-y-1 hover:bg-slate-50/50 transition-colors ${
                      isToday(date) && isCurrentHourSlot ? 'bg-rose-50/30' : ''
                    }`}>
                      {slotAppointments.slice(0, 2).map(apt => renderAppointmentCard(apt, true))}
                      {slotAppointments.length > 2 && (
                        <div className="text-[10px] text-slate-400 px-1">+{slotAppointments.length - 2}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Month View - Teams style
  const renderMonthView = () => {
    const monthDays = getMonthDays(selectedDate);
    return (
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {/* Month Header */}
        <div className="grid grid-cols-7 bg-slate-50 border-b border-slate-200">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="p-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider border-r border-slate-100 last:border-r-0">
              {day}
            </div>
          ))}
        </div>
        
        {/* Month Grid */}
        <div className="grid grid-cols-7">
          {monthDays.map((date, i) => {
            if (!date) {
              return <div key={`empty-${i}`} className="min-h-[100px] bg-slate-50/50 border-r border-b border-slate-100" />;
            }
            const dayAppointments = getAppointmentsForDate(date);
            return (
              <div
                key={i}
                className={`min-h-[100px] p-2 border-r border-b border-slate-100 cursor-pointer hover:bg-slate-50 transition-colors ${isToday(date) ? 'bg-primary-50/50' : ''}`}
                onClick={() => { setSelectedDate(date); setViewMode('day'); }}
              >
                <div className={`text-sm font-medium mb-2 ${isToday(date) ? 'w-7 h-7 rounded-full bg-primary-600 text-white flex items-center justify-center' : 'text-slate-700'}`}>
                  {date.getDate()}
                </div>
                <div className="space-y-1">
                  {dayAppointments.slice(0, 3).map(apt => renderAppointmentCard(apt, true))}
                  {dayAppointments.length > 3 && (
                    <div className="text-xs text-slate-500 font-medium px-1">+{dayAppointments.length - 3} more</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // List View - Table style
  const renderListView = () => (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="p-4 border-b border-slate-100">
        <Tabs tabs={tabs} activeTab={statusTab} onChange={(tab) => { setStatusTab(tab); setCurrentPage(1); }} />
      </div>
      
      <div className="divide-y divide-slate-100">
        {paginatedAppointments.map(apt => (
          <div key={apt.id} className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors group">
            <div className="flex items-center gap-4">
              <div className="text-center min-w-[60px]">
                <p className="text-lg font-bold text-slate-800">{apt.time}</p>
                <p className="text-xs text-slate-400">{apt.duration} min</p>
              </div>
              <div className={`w-1 h-12 rounded-full ${
                apt.status === 'completed' ? 'bg-emerald-500' :
                apt.status === 'cancelled' ? 'bg-slate-300' :
                apt.status === 'in-progress' ? 'bg-amber-500' :
                'bg-primary-500'
              }`} />
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-slate-800">{isPatient ? apt.doctorName : apt.patientName}</p>
                  {!isPatient && <span className="text-xs text-slate-400 font-mono bg-slate-100 px-1.5 py-0.5 rounded">{apt.patientUHID}</span>}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{isPatient ? apt.department : `${apt.doctorName} • ${apt.department}`}</p>
                {apt.reason && <p className="text-xs text-slate-400 mt-1">{apt.reason}</p>}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant={apt.type === 'opd' ? 'info' : apt.type === 'surgery' ? 'error' : 'neutral'}>{apt.type}</Badge>
              {getStatusBadge(apt.status)}
              {isStaff && (
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => navigate(`/patients/${apt.patientId}`)} className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-500" title="View Patient">
                    <Eye className="w-4 h-4" />
                  </button>
                  {apt.status === 'scheduled' && (
                    <button onClick={() => handleStatusChange(apt.id, 'confirmed')} className="p-1.5 hover:bg-emerald-100 rounded-lg text-emerald-600" title="Confirm">
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                  {(apt.status === 'confirmed' || apt.status === 'checked-in') && (isDoctor || isAdmin) && (
                    <button onClick={() => startConsultation(apt)} className="p-1.5 hover:bg-blue-100 rounded-lg text-blue-600" title="Start">
                      <Stethoscope className="w-4 h-4" />
                    </button>
                  )}
                  {apt.status === 'in-progress' && (
                    <button onClick={() => handleStatusChange(apt.id, 'completed')} className="p-1.5 hover:bg-emerald-100 rounded-lg text-emerald-600" title="Complete">
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                  {apt.status !== 'completed' && apt.status !== 'cancelled' && (
                    <button onClick={() => handleStatusChange(apt.id, 'cancelled')} className="p-1.5 hover:bg-rose-100 rounded-lg text-rose-600" title="Cancel">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
              {isPatient && apt.status !== 'completed' && apt.status !== 'cancelled' && (
                <button 
                  onClick={() => handleStatusChange(apt.id, 'cancelled')} 
                  className="px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        ))}
        {displayedAppointments.length === 0 && (
          <div className="text-center py-16 text-slate-500">
            <CalendarIcon className="w-12 h-12 mx-auto mb-3 text-slate-300" />
            <p className="font-medium">No appointments found</p>
            <p className="text-sm text-slate-400 mt-1">Try adjusting your filters or select a different date</p>
          </div>
        )}
      </div>
      
      {displayedAppointments.length > 0 && (
        <div className="p-4 border-t border-slate-100">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={displayedAppointments.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={(items) => { setItemsPerPage(items); setCurrentPage(1); }}
          />
        </div>
      )}
    </div>
  );

  const getHeaderTitle = () => {
    if (viewMode === 'day') return selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    if (viewMode === 'week') {
      const weekDates = getWeekDates(selectedDate);
      return `${weekDates[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${weekDates[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
    }
    return selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">{isPatient ? 'My Appointments' : 'Appointments'}</h1>
          <p className="text-sm text-slate-500">{getHeaderTitle()}</p>
        </div>
        {canCreate && !isPatient && (
          <Button onClick={() => setShowAddModal(true)}>
            <Plus className="w-4 h-4" />
            New Appointment
          </Button>
        )}
        {isPatient && (
          <Button onClick={() => setShowPatientBookingModal(true)}>
            <Plus className="w-4 h-4" />
            Book Appointment
          </Button>
        )}
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-xl border border-slate-200 p-3">
        <div className="flex items-center gap-3 flex-wrap">
          {/* Navigation */}
          <div className="flex items-center gap-1">
            <button onClick={() => navigateDate(-1)} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
              <ChevronLeft className="w-4 h-4 text-slate-600" />
            </button>
            <button onClick={goToToday} className="px-3 py-1.5 text-sm font-medium text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
              Today
            </button>
            <button onClick={() => navigateDate(1)} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
              <ChevronRight className="w-4 h-4 text-slate-600" />
            </button>
          </div>

          <div className="h-5 w-px bg-slate-200" />

          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-100 rounded-lg p-0.5">
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'list' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700'
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
            {(['day', 'week', 'month'] as ViewMode[]).map(mode => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors capitalize ${
                  viewMode === mode ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <div className="h-5 w-px bg-slate-200" />

          {/* Search - only for staff */}
          {isStaff && (
            <div className="flex-1 max-w-xs relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search patient, doctor..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-sm bg-slate-50 border-0 rounded-lg focus:ring-2 focus:ring-primary-500 focus:bg-white"
              />
            </div>
          )}

          {/* Filters - only for staff */}
          {isAdmin && (
            <select
              value={selectedDepartment}
              onChange={e => { setSelectedDepartment(e.target.value); setSelectedDoctor('all'); }}
              className="px-3 py-1.5 text-sm bg-slate-50 border-0 rounded-lg focus:ring-2 focus:ring-primary-500 cursor-pointer"
            >
              <option value="all">All Departments</option>
              {departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          )}

          {!isDoctor && !isPatient && (
            <select
              value={selectedDoctor}
              onChange={e => setSelectedDoctor(e.target.value)}
              className="px-3 py-1.5 text-sm bg-slate-50 border-0 rounded-lg focus:ring-2 focus:ring-primary-500 cursor-pointer"
            >
              <option value="all">All Doctors</option>
              {filteredDoctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          )}

          {isStaff && (
            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="px-3 py-1.5 text-sm bg-slate-50 border-0 rounded-lg focus:ring-2 focus:ring-primary-500 cursor-pointer"
            >
              <option value="all">All Types</option>
              <option value="opd">OPD</option>
              <option value="follow-up">Follow-up</option>
              <option value="surgery">Surgery</option>
              <option value="lab">Lab</option>
              <option value="radiology">Radiology</option>
            </select>
          )}
        </div>
      </div>

      {/* Calendar Views */}
      {viewMode === 'list' && renderListView()}
      {viewMode === 'day' && renderDayView()}
      {viewMode === 'week' && renderWeekView()}
      {viewMode === 'month' && renderMonthView()}

      {/* Add Appointment Modal - Staff Only */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="New Appointment" size="md">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Patient *</label>
            <select
              value={newAppointment.patientId}
              onChange={e => setNewAppointment({ ...newAppointment, patientId: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Select Patient</option>
              {patients.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.uhid})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Department</label>
            <select
              value={selectedDepartment}
              onChange={e => setSelectedDepartment(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              <option value="all">All Departments</option>
              {departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Doctor *</label>
            <select
              value={newAppointment.doctorId}
              onChange={e => setNewAppointment({ ...newAppointment, doctorId: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Select Doctor</option>
              {filteredDoctors.map(d => <option key={d.id} value={d.id}>{d.name} - {d.specialization}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Date *" type="date" value={newAppointment.date} onChange={e => setNewAppointment({ ...newAppointment, date: e.target.value })} />
            <Input label="Time *" type="time" value={newAppointment.time} onChange={e => setNewAppointment({ ...newAppointment, time: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Appointment Type</label>
            <select
              value={newAppointment.type}
              onChange={e => setNewAppointment({ ...newAppointment, type: e.target.value as 'opd' })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              <option value="opd">OPD Consultation</option>
              <option value="follow-up">Follow-up</option>
              <option value="surgery">Surgery</option>
              <option value="lab">Lab Test</option>
              <option value="radiology">Radiology</option>
            </select>
          </div>
          <Input label="Reason for Visit *" value={newAppointment.reason} onChange={e => setNewAppointment({ ...newAppointment, reason: e.target.value })} placeholder="Brief description" />
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
          <Button onClick={handleAddAppointment} disabled={!newAppointment.patientId || !newAppointment.doctorId || !newAppointment.date || !newAppointment.time}>
            Book Appointment
          </Button>
        </div>
      </Modal>

      {/* Patient Booking Modal */}
      <Modal isOpen={showPatientBookingModal} onClose={() => setShowPatientBookingModal(false)} title="Book an Appointment" size="md">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Select Department</label>
            <select
              value={patientBooking.department}
              onChange={e => setPatientBooking({ ...patientBooking, department: e.target.value, doctorId: '' })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              <option value="all">All Departments</option>
              {departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Select Doctor *</label>
            <select
              value={patientBooking.doctorId}
              onChange={e => setPatientBooking({ ...patientBooking, doctorId: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Choose a doctor</option>
              {patientFilteredDoctors.map(d => (
                <option key={d.id} value={d.id}>{d.name} - {d.specialization} (₹{d.consultationFee})</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Preferred Date *" 
              type="date" 
              value={patientBooking.date} 
              onChange={e => setPatientBooking({ ...patientBooking, date: e.target.value })}
              min={new Date().toISOString().split('T')[0]}
            />
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Preferred Time *</label>
              <select
                value={patientBooking.time}
                onChange={e => setPatientBooking({ ...patientBooking, time: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select time slot</option>
                <option value="09:00">09:00 AM</option>
                <option value="09:30">09:30 AM</option>
                <option value="10:00">10:00 AM</option>
                <option value="10:30">10:30 AM</option>
                <option value="11:00">11:00 AM</option>
                <option value="11:30">11:30 AM</option>
                <option value="12:00">12:00 PM</option>
                <option value="14:00">02:00 PM</option>
                <option value="14:30">02:30 PM</option>
                <option value="15:00">03:00 PM</option>
                <option value="15:30">03:30 PM</option>
                <option value="16:00">04:00 PM</option>
                <option value="16:30">04:30 PM</option>
                <option value="17:00">05:00 PM</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Reason for Visit *</label>
            <textarea
              value={patientBooking.reason}
              onChange={e => setPatientBooking({ ...patientBooking, reason: e.target.value })}
              placeholder="Please describe your symptoms or reason for visit"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 resize-none"
              rows={3}
            />
          </div>
          {patientBooking.doctorId && (
            <div className="p-3 bg-primary-50 rounded-lg border border-primary-100">
              <p className="text-sm text-primary-800">
                <span className="font-medium">Consultation Fee:</span> ₹{doctors.find(d => d.id === patientBooking.doctorId)?.consultationFee || 0}
              </p>
              <p className="text-xs text-primary-600 mt-1">Payment can be made at the reception before consultation</p>
            </div>
          )}
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="secondary" onClick={() => setShowPatientBookingModal(false)}>Cancel</Button>
          <Button 
            onClick={handlePatientBooking} 
            disabled={!patientBooking.doctorId || !patientBooking.date || !patientBooking.time || !patientBooking.reason}
          >
            Confirm Booking
          </Button>
        </div>
      </Modal>
    </div>
  );
};

import React, { useState, useMemo } from 'react';
import { Stethoscope, Clock, User, FileText, Pill, FlaskConical, Calendar } from 'lucide-react';
import { Card, Badge, Button, Tabs } from '../components/ui';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../types/auth';

export const OPD: React.FC = () => {
  const { appointments, doctors, updateAppointment } = useData();
  const { user } = useAuth();
  const [selectedDoctor, setSelectedDoctor] = useState<string>('all');
  const [activeTab, setActiveTab] = useState('waiting');

  // Permission checks
  const canUpdate = user ? hasPermission(user.role, 'opd', 'update') : false;

  const today = new Date().toISOString().split('T')[0];
  const isDoctor = user?.role === 'doctor';
  const effectiveDoctor = isDoctor ? doctors.find(d => d.email === user?.email)?.id || '' : selectedDoctor;

  const todayOPD = useMemo(() => {
    return appointments.filter(a => {
      const isToday = a.date === today;
      const isOPD = a.type === 'opd' || a.type === 'follow-up';
      const matchesDoctor = effectiveDoctor === 'all' || a.doctorId === effectiveDoctor;
      return isToday && isOPD && matchesDoctor;
    }).sort((a, b) => a.time.localeCompare(b.time));
  }, [appointments, today, effectiveDoctor]);

  const waiting = todayOPD.filter(a => a.status === 'confirmed' || a.status === 'checked-in' || a.status === 'scheduled');
  const inProgress = todayOPD.filter(a => a.status === 'in-progress');
  const completed = todayOPD.filter(a => a.status === 'completed');

  const tabs = [
    { id: 'waiting', label: 'Waiting', count: waiting.length },
    { id: 'in-progress', label: 'In Consultation', count: inProgress.length },
    { id: 'completed', label: 'Completed', count: completed.length },
  ];

  const displayList = activeTab === 'waiting' ? waiting : activeTab === 'in-progress' ? inProgress : completed;

  const startConsultation = (id: string) => updateAppointment(id, { status: 'in-progress' });
  const completeConsultation = (id: string) => updateAppointment(id, { status: 'completed' });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">OPD Management</h1>
          <p className="text-sm text-slate-500">{todayOPD.length} patients today</p>
        </div>
        {!isDoctor && (
          <select value={selectedDoctor} onChange={e => setSelectedDoctor(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500">
            <option value="all">All Doctors</option>
            {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card className="text-center">
          <div className="text-3xl font-bold text-amber-600">{waiting.length}</div>
          <p className="text-sm text-slate-500">Waiting</p>
        </Card>
        <Card className="text-center">
          <div className="text-3xl font-bold text-blue-600">{inProgress.length}</div>
          <p className="text-sm text-slate-500">In Consultation</p>
        </Card>
        <Card className="text-center">
          <div className="text-3xl font-bold text-emerald-600">{completed.length}</div>
          <p className="text-sm text-slate-500">Completed</p>
        </Card>
      </div>

      <Card>
        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
        <div className="mt-4 space-y-3">
          {displayList.map((apt, idx) => (
            <div key={apt.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold">
                  {apt.tokenNumber || idx + 1}
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800">{apt.patientName}</p>
                  <p className="text-xs text-slate-500">{apt.patientUHID} • {apt.reason}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-slate-700">{apt.time}</p>
                  <p className="text-xs text-slate-500">{apt.doctorName}</p>
                </div>
                {activeTab === 'waiting' && canUpdate && (
                  <Button size="sm" onClick={() => startConsultation(apt.id)}>Start</Button>
                )}
                {activeTab === 'in-progress' && canUpdate && (
                  <Button size="sm" variant="secondary" onClick={() => completeConsultation(apt.id)}>Complete</Button>
                )}
              </div>
            </div>
          ))}
          {displayList.length === 0 && (
            <div className="text-center py-8 text-slate-500">
              <Stethoscope className="w-12 h-12 mx-auto mb-3 text-slate-300" />
              <p>No patients in this queue</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

import React, { useState } from 'react';
import { Scissors, Clock, User, Calendar, Play, Check, AlertCircle } from 'lucide-react';
import { Card, Badge, Button, Tabs } from '../components/ui';
import { useData } from '../context/DataContext';

export const Surgery: React.FC = () => {
  const { surgeries, otRooms } = useData();
  const [activeTab, setActiveTab] = useState('today');

  const today = new Date().toISOString().split('T')[0];
  const todaySurgeries = surgeries.filter(s => s.scheduledDate === today);
  const inProgress = surgeries.filter(s => s.status === 'in-progress');
  const scheduled = surgeries.filter(s => s.status === 'scheduled');

  const tabs = [
    { id: 'today', label: "Today's Schedule", count: todaySurgeries.length },
    { id: 'in-progress', label: 'In Progress', count: inProgress.length },
    { id: 'scheduled', label: 'Upcoming', count: scheduled.length },
    { id: 'ot-status', label: 'OT Status', count: otRooms.length },
  ];

  const displaySurgeries = activeTab === 'today' ? todaySurgeries : activeTab === 'in-progress' ? inProgress : scheduled;

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'success' | 'warning' | 'info' | 'error' | 'neutral'> = {
      scheduled: 'info', 'pre-op': 'warning', 'in-progress': 'warning', 'post-op': 'info', completed: 'success', cancelled: 'error'
    };
    return <Badge variant={variants[status] || 'neutral'}>{status}</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Surgery / OT Management</h1>
          <p className="text-sm text-slate-500">{todaySurgeries.length} surgeries scheduled today</p>
        </div>
        <Button><Calendar className="w-4 h-4" />Schedule Surgery</Button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <Card className="text-center"><div className="text-2xl font-bold text-blue-600">{todaySurgeries.length}</div><p className="text-xs text-slate-500">Today</p></Card>
        <Card className="text-center"><div className="text-2xl font-bold text-amber-600">{inProgress.length}</div><p className="text-xs text-slate-500">In Progress</p></Card>
        <Card className="text-center"><div className="text-2xl font-bold text-emerald-600">{otRooms.filter(r => r.status === 'available').length}</div><p className="text-xs text-slate-500">OT Available</p></Card>
        <Card className="text-center"><div className="text-2xl font-bold text-rose-600">{otRooms.filter(r => r.status === 'in-use').length}</div><p className="text-xs text-slate-500">OT In Use</p></Card>
      </div>

      <Card>
        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

        {activeTab !== 'ot-status' ? (
          <div className="mt-4 space-y-3">
            {displaySurgeries.map(surgery => (
              <div key={surgery.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="text-center min-w-[70px]">
                    <p className="text-lg font-bold text-slate-800">{surgery.scheduledTime}</p>
                    <p className="text-xs text-slate-500">{surgery.estimatedDuration} min</p>
                  </div>
                  <div className="h-12 w-px bg-slate-200" />
                  <div>
                    <p className="text-sm font-medium text-slate-800">{surgery.patientName}</p>
                    <p className="text-xs text-primary-600 font-medium">{surgery.surgeryType}</p>
                    <p className="text-xs text-slate-500">{surgery.surgeonName} • {surgery.otRoom}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {getStatusBadge(surgery.status)}
                  <span className="text-sm font-medium text-slate-700">₹{surgery.totalCost.toLocaleString()}</span>
                </div>
              </div>
            ))}
            {displaySurgeries.length === 0 && (
              <div className="text-center py-8 text-slate-500">
                <Scissors className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                <p>No surgeries found</p>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-3 gap-4">
            {otRooms.map(room => (
              <div key={room.id} className={`p-4 rounded-lg border-2 ${
                room.status === 'available' ? 'border-emerald-200 bg-emerald-50' :
                room.status === 'in-use' ? 'border-rose-200 bg-rose-50' :
                room.status === 'cleaning' ? 'border-amber-200 bg-amber-50' : 'border-slate-200 bg-slate-50'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-slate-800">{room.name}</h3>
                  <Badge variant={room.status === 'available' ? 'success' : room.status === 'in-use' ? 'error' : 'warning'}>{room.status}</Badge>
                </div>
                <p className="text-xs text-slate-500 capitalize mb-2">{room.type} OT</p>
                <div className="flex flex-wrap gap-1">
                  {room.equipment.slice(0, 3).map((eq, i) => (
                    <span key={i} className="text-[10px] px-1.5 py-0.5 bg-white rounded text-slate-600">{eq}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

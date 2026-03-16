import React, { useState } from 'react';
import { Droplets, Plus, AlertCircle, Check, Clock } from 'lucide-react';
import { Card, Badge, Button, Tabs, Modal, Input } from '../components/ui';
import { useData } from '../context/DataContext';
import { BloodGroup } from '../types';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../types/auth';

export const BloodBank: React.FC = () => {
  const { bloodUnits, bloodRequests } = useData();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('inventory');
  const [showRequestModal, setShowRequestModal] = useState(false);

  // Permission checks
  const canCreate = user ? hasPermission(user.role, 'blood-bank', 'create') : false;
  const canUpdate = user ? hasPermission(user.role, 'blood-bank', 'update') : false;

  const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const availableUnits = bloodUnits.filter(u => u.status === 'available');
  const pendingRequests = bloodRequests.filter(r => r.status === 'pending');

  const getUnitsCount = (group: BloodGroup) => availableUnits.filter(u => u.bloodGroup === group).length;

  const tabs = [
    { id: 'inventory', label: 'Blood Inventory', count: availableUnits.length },
    { id: 'requests', label: 'Requests', count: pendingRequests.length },
    { id: 'all-units', label: 'All Units', count: bloodUnits.length },
  ];

  const getGroupColor = (group: BloodGroup) => {
    const colors: Record<string, string> = {
      'O-': 'bg-rose-500', 'O+': 'bg-rose-400', 'A-': 'bg-blue-500', 'A+': 'bg-blue-400',
      'B-': 'bg-emerald-500', 'B+': 'bg-emerald-400', 'AB-': 'bg-purple-500', 'AB+': 'bg-purple-400'
    };
    return colors[group] || 'bg-slate-500';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Blood Bank</h1>
          <p className="text-sm text-slate-500">{availableUnits.length} units available</p>
        </div>
        <div className="flex gap-2">
          {canCreate && <Button variant="secondary" onClick={() => setShowRequestModal(true)}><Plus className="w-4 h-4" />New Request</Button>}
          {canCreate && <Button><Droplets className="w-4 h-4" />Add Donation</Button>}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {bloodGroups.slice(0, 4).map(group => (
          <Card key={group} className="text-center">
            <div className={`w-12 h-12 ${getGroupColor(group)} rounded-full flex items-center justify-center mx-auto mb-2`}>
              <span className="text-white font-bold">{group}</span>
            </div>
            <p className="text-2xl font-bold text-slate-800">{getUnitsCount(group)}</p>
            <p className="text-xs text-slate-500">units available</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-4 gap-4">
        {bloodGroups.slice(4).map(group => (
          <Card key={group} className="text-center">
            <div className={`w-12 h-12 ${getGroupColor(group)} rounded-full flex items-center justify-center mx-auto mb-2`}>
              <span className="text-white font-bold">{group}</span>
            </div>
            <p className="text-2xl font-bold text-slate-800">{getUnitsCount(group)}</p>
            <p className="text-xs text-slate-500">units available</p>
          </Card>
        ))}
      </div>

      <Card>
        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

        {activeTab === 'inventory' && (
          <div className="mt-4 grid grid-cols-2 gap-4">
            {bloodGroups.map(group => {
              const units = availableUnits.filter(u => u.bloodGroup === group);
              return (
                <div key={group} className="p-4 bg-slate-50 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 ${getGroupColor(group)} rounded-full flex items-center justify-center`}>
                        <span className="text-white text-sm font-bold">{group}</span>
                      </div>
                      <span className="font-medium text-slate-800">Blood Group {group}</span>
                    </div>
                    <Badge variant={units.length > 5 ? 'success' : units.length > 0 ? 'warning' : 'error'}>
                      {units.length} units
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    {units.slice(0, 3).map(unit => (
                      <div key={unit.id} className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">{unit.bagNumber}</span>
                        <span className="text-slate-500">{unit.component}</span>
                        <span className="text-slate-400">Exp: {new Date(unit.expiryDate).toLocaleDateString()}</span>
                      </div>
                    ))}
                    {units.length > 3 && <p className="text-xs text-slate-400">+{units.length - 3} more units</p>}
                    {units.length === 0 && <p className="text-xs text-slate-400">No units available</p>}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'requests' && (
          <div className="mt-4 space-y-3">
            {bloodRequests.map(req => (
              <div key={req.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 ${getGroupColor(req.bloodGroup)} rounded-full flex items-center justify-center`}>
                    <span className="text-white text-sm font-bold">{req.bloodGroup}</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">{req.patientName}</p>
                    <p className="text-xs text-slate-500">{req.component} • {req.unitsRequired} units</p>
                    <p className="text-xs text-slate-400">{req.purpose}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={req.priority === 'emergency' ? 'error' : req.priority === 'urgent' ? 'warning' : 'info'}>{req.priority}</Badge>
                  <Badge variant={req.status === 'issued' ? 'success' : req.status === 'approved' ? 'info' : 'warning'}>{req.status}</Badge>
                  {req.status === 'pending' && canUpdate && (
                    <div className="flex gap-1">
                      <Button size="sm"><Check className="w-3 h-3" /></Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {bloodRequests.length === 0 && (
              <div className="text-center py-8 text-slate-500">
                <Droplets className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                <p>No blood requests</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'all-units' && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50">
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Bag Number</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Blood Group</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Component</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Donor</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Expiry</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bloodUnits.map(unit => (
                  <tr key={unit.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-sm font-mono text-slate-700">{unit.bagNumber}</td>
                    <td className="px-4 py-3"><Badge variant="info">{unit.bloodGroup}</Badge></td>
                    <td className="px-4 py-3 text-sm text-slate-600 capitalize">{unit.component}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{unit.donorName}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{new Date(unit.expiryDate).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <Badge variant={unit.status === 'available' ? 'success' : unit.status === 'issued' ? 'info' : 'warning'}>{unit.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal isOpen={showRequestModal} onClose={() => setShowRequestModal(false)} title="New Blood Request" size="md">
        <div className="space-y-4">
          <Input label="Patient Name" placeholder="Enter patient name" />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Blood Group</label>
              <select className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md">
                {bloodGroups.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Component</label>
              <select className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md">
                <option value="whole-blood">Whole Blood</option>
                <option value="packed-rbc">Packed RBC</option>
                <option value="platelets">Platelets</option>
                <option value="plasma">Plasma</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Units Required" type="number" defaultValue="1" />
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Priority</label>
              <select className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md">
                <option value="routine">Routine</option>
                <option value="urgent">Urgent</option>
                <option value="emergency">Emergency</option>
              </select>
            </div>
          </div>
          <Input label="Purpose" placeholder="Reason for request" />
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="secondary" onClick={() => setShowRequestModal(false)}>Cancel</Button>
          <Button onClick={() => setShowRequestModal(false)}>Submit Request</Button>
        </div>
      </Modal>
    </div>
  );
};

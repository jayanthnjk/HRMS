import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Eye, Edit, Phone, Mail, UserPlus, User } from 'lucide-react';
import { Button, Card, Badge, Pagination } from '../components/ui';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../types/auth';

export const Patients: React.FC = () => {
  const navigate = useNavigate();
  const { patients } = useData();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [bloodGroupFilter, setBloodGroupFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Permission checks
  const canCreate = user ? hasPermission(user.role, 'patients', 'create') : false;
  const canUpdate = user ? hasPermission(user.role, 'patients', 'update') : false;

  const filteredPatients = useMemo(() => {
    return patients.filter(p => {
      const matchesSearch = `${p.firstName} ${p.lastName} ${p.uhid} ${p.phone}`.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      const matchesBlood = bloodGroupFilter === 'all' || p.bloodGroup === bloodGroupFilter;
      return matchesSearch && matchesStatus && matchesBlood;
    }).sort((a, b) => new Date(b.registrationDate).getTime() - new Date(a.registrationDate).getTime());
  }, [patients, search, statusFilter, bloodGroupFilter]);

  const totalPages = Math.ceil(filteredPatients.length / itemsPerPage);
  const paginatedPatients = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredPatients.slice(start, start + itemsPerPage);
  }, [filteredPatients, currentPage, itemsPerPage]);

  // Reset to page 1 when filters change
  const handleFilterChange = (setter: React.Dispatch<React.SetStateAction<string>>, value: string) => {
    setter(value);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h1 className="text-xl font-bold text-slate-800">Patients</h1><p className="text-sm text-slate-500">{patients.length} total patients registered</p></div>
        {canCreate && (
          <Button onClick={() => navigate('/patients/register')}><UserPlus className="w-4 h-4" />Register New Patient</Button>
        )}
      </div>

      <div className="grid grid-cols-4 gap-4">
        <Card className="text-center"><div className="text-2xl font-bold text-primary-600">{patients.length}</div><p className="text-xs text-slate-500">Total Patients</p></Card>
        <Card className="text-center"><div className="text-2xl font-bold text-emerald-600">{patients.filter(p => p.status === 'active').length}</div><p className="text-xs text-slate-500">Active</p></Card>
        <Card className="text-center"><div className="text-2xl font-bold text-amber-600">{patients.filter(p => new Date(p.registrationDate) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).length}</div><p className="text-xs text-slate-500">New (30 days)</p></Card>
        <Card className="text-center"><div className="text-2xl font-bold text-blue-600">{patients.filter(p => p.insuranceProvider).length}</div><p className="text-xs text-slate-500">With Insurance</p></Card>
      </div>

      <Card>
        <div className="flex flex-wrap items-center gap-4 mb-4">
          <div className="flex-1 min-w-[200px] relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input type="text" placeholder="Search by name, UHID, phone..." value={search} onChange={e => { setSearch(e.target.value); setCurrentPage(1); }} className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select value={statusFilter} onChange={e => handleFilterChange(setStatusFilter, e.target.value)} className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500">
              <option value="all">All Status</option><option value="active">Active</option><option value="inactive">Inactive</option>
            </select>
            <select value={bloodGroupFilter} onChange={e => handleFilterChange(setBloodGroupFilter, e.target.value)} className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500">
              <option value="all">All Blood Groups</option>
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Patient</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">UHID</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Contact</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Blood Group</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Insurance</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Visits</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedPatients.map(patient => (
                <tr key={patient.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3"><div><p className="text-sm font-medium text-slate-800">{patient.firstName} {patient.lastName}</p><p className="text-xs text-slate-500">{patient.gender}, {new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear()} yrs</p></div></td>
                  <td className="px-4 py-3 text-sm text-slate-700 font-mono">{patient.uhid}</td>
                  <td className="px-4 py-3"><div className="flex flex-col gap-1"><span className="text-xs text-slate-600 flex items-center gap-1"><Phone className="w-3 h-3" />{patient.phone}</span><span className="text-xs text-slate-500 flex items-center gap-1"><Mail className="w-3 h-3" />{patient.email}</span></div></td>
                  <td className="px-4 py-3"><Badge variant="info">{patient.bloodGroup || '-'}</Badge></td>
                  <td className="px-4 py-3"><Badge variant={patient.insuranceProvider ? 'success' : 'neutral'}>{patient.insuranceProvider || 'Self-Pay'}</Badge></td>
                  <td className="px-4 py-3 text-sm text-slate-700">{patient.totalVisits}</td>
                  <td className="px-4 py-3"><Badge variant={patient.status === 'active' ? 'success' : 'neutral'}>{patient.status}</Badge></td>
                  <td className="px-4 py-3"><div className="flex items-center gap-2"><button onClick={() => navigate(`/patients/${patient.id}`)} className="p-1.5 hover:bg-slate-100 rounded text-slate-500 hover:text-primary-600" title="View"><Eye className="w-4 h-4" /></button>{canUpdate && <button onClick={() => navigate(`/patients/${patient.id}`)} className="p-1.5 hover:bg-slate-100 rounded text-slate-500 hover:text-primary-600" title="Edit"><Edit className="w-4 h-4" /></button>}</div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredPatients.length === 0 && <div className="text-center py-12 text-slate-500"><User className="w-12 h-12 mx-auto mb-3 text-slate-300" /><p>No patients found</p></div>}
        {filteredPatients.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredPatients.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={(items) => { setItemsPerPage(items); setCurrentPage(1); }}
          />
        )}
      </Card>
    </div>
  );
};

import React, { useState } from 'react';
import { Download, TrendingUp, Users, IndianRupee, BedDouble, FlaskConical } from 'lucide-react';
import { Card, Button, Tabs } from '../components/ui';
import { mockRevenueData, mockDashboardStats } from '../data/mockData';

export const Reports: React.FC = () => {
  const [activeTab, setActiveTab] = useState('revenue');
  const [dateRange, setDateRange] = useState('7days');

  const tabs = [
    { id: 'revenue', label: 'Revenue' },
    { id: 'patients', label: 'Patients' },
    { id: 'departments', label: 'Departments' },
    { id: 'inventory', label: 'Inventory' },
  ];

  const totalRevenue = mockRevenueData.reduce((sum, d) => sum + d.total, 0);
  const avgDaily = totalRevenue / mockRevenueData.length;

  const departmentData = [
    { name: 'Cardiology', patients: 450, revenue: 2500000, growth: 12 },
    { name: 'Neurology', patients: 320, revenue: 1800000, growth: 8 },
    { name: 'Orthopedics', patients: 380, revenue: 2100000, growth: 15 },
    { name: 'Pediatrics', patients: 520, revenue: 1200000, growth: 5 },
    { name: 'Gynecology', patients: 290, revenue: 1500000, growth: 10 },
    { name: 'General Medicine', patients: 680, revenue: 900000, growth: 3 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Reports & Analytics</h1>
          <p className="text-sm text-slate-500">Hospital performance insights</p>
        </div>
        <div className="flex gap-2">
          <select value={dateRange} onChange={e => setDateRange(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg">
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
            <option value="90days">Last 90 Days</option>
            <option value="year">This Year</option>
          </select>
          <Button variant="secondary"><Download className="w-4 h-4" />Export</Button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <Card className="text-center">
          <IndianRupee className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
          <div className="text-2xl font-bold text-slate-800">₹{(totalRevenue / 100000).toFixed(1)}L</div>
          <p className="text-xs text-slate-500">Total Revenue (7 days)</p>
        </Card>
        <Card className="text-center">
          <Users className="w-8 h-8 text-blue-500 mx-auto mb-2" />
          <div className="text-2xl font-bold text-slate-800">{mockDashboardStats.totalPatients.toLocaleString()}</div>
          <p className="text-xs text-slate-500">Total Patients</p>
        </Card>
        <Card className="text-center">
          <BedDouble className="w-8 h-8 text-purple-500 mx-auto mb-2" />
          <div className="text-2xl font-bold text-slate-800">{mockDashboardStats.bedOccupancy}%</div>
          <p className="text-xs text-slate-500">Bed Occupancy</p>
        </Card>
        <Card className="text-center">
          <TrendingUp className="w-8 h-8 text-amber-500 mx-auto mb-2" />
          <div className="text-2xl font-bold text-slate-800">₹{(avgDaily / 1000).toFixed(0)}K</div>
          <p className="text-xs text-slate-500">Avg Daily Revenue</p>
        </Card>
      </div>

      <Card>
        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

        {activeTab === 'revenue' && (
          <div className="mt-6">
            <h3 className="text-sm font-medium text-slate-700 mb-4">Revenue Breakdown (Last 7 Days)</h3>
            <div className="h-64 flex items-end justify-between gap-4 mb-4">
              {mockRevenueData.map((day, i) => {
                const maxRevenue = Math.max(...mockRevenueData.map(d => d.total));
                const height = (day.total / maxRevenue) * 100;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center">
                    <div className="w-full bg-slate-100 rounded-t relative" style={{ height: `${height}%` }}>
                      <div className="absolute inset-0 bg-gradient-to-t from-primary-600 to-primary-400 rounded-t" />
                    </div>
                    <span className="text-xs text-slate-500 mt-2">{new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}</span>
                    <span className="text-xs font-medium text-slate-700">₹{(day.total / 1000).toFixed(0)}K</span>
                  </div>
                );
              })}
            </div>
            <div className="grid grid-cols-4 gap-4 mt-6">
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-xs text-blue-600 font-medium">OPD</p>
                <p className="text-lg font-bold text-blue-700">₹{(mockRevenueData.reduce((s, d) => s + d.opd, 0) / 1000).toFixed(0)}K</p>
              </div>
              <div className="p-3 bg-purple-50 rounded-lg">
                <p className="text-xs text-purple-600 font-medium">IPD</p>
                <p className="text-lg font-bold text-purple-700">₹{(mockRevenueData.reduce((s, d) => s + d.ipd, 0) / 100000).toFixed(1)}L</p>
              </div>
              <div className="p-3 bg-emerald-50 rounded-lg">
                <p className="text-xs text-emerald-600 font-medium">Pharmacy</p>
                <p className="text-lg font-bold text-emerald-700">₹{(mockRevenueData.reduce((s, d) => s + d.pharmacy, 0) / 1000).toFixed(0)}K</p>
              </div>
              <div className="p-3 bg-amber-50 rounded-lg">
                <p className="text-xs text-amber-600 font-medium">Surgery</p>
                <p className="text-lg font-bold text-amber-700">₹{(mockRevenueData.reduce((s, d) => s + d.surgery, 0) / 100000).toFixed(1)}L</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'departments' && (
          <div className="mt-6">
            <h3 className="text-sm font-medium text-slate-700 mb-4">Department Performance</h3>
            <div className="space-y-4">
              {departmentData.map(dept => (
                <div key={dept.name} className="p-4 bg-slate-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-slate-800">{dept.name}</h4>
                    <span className={`text-sm font-medium ${dept.growth > 10 ? 'text-emerald-600' : dept.growth > 5 ? 'text-amber-600' : 'text-slate-600'}`}>
                      ↑ {dept.growth}%
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-slate-500">Patients</p>
                      <p className="text-lg font-bold text-slate-800">{dept.patients}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Revenue</p>
                      <p className="text-lg font-bold text-primary-600">₹{(dept.revenue / 100000).toFixed(1)}L</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'patients' && (
          <div className="mt-6 text-center py-12 text-slate-500">
            <Users className="w-12 h-12 mx-auto mb-3 text-slate-300" />
            <p>Patient analytics coming soon</p>
          </div>
        )}

        {activeTab === 'inventory' && (
          <div className="mt-6 text-center py-12 text-slate-500">
            <FlaskConical className="w-12 h-12 mx-auto mb-3 text-slate-300" />
            <p>Inventory reports coming soon</p>
          </div>
        )}
      </Card>
    </div>
  );
};

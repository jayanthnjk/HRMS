import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Heart, Activity, User, Droplets, Thermometer, ChevronLeft,
  TrendingUp, TrendingDown, Minus, Calendar, Download, Filter
} from 'lucide-react';
import { Card, Badge, Button } from '../components/ui';

interface HealthMetric {
  date: string;
  bp: { systolic: number; diastolic: number };
  pulse: number;
  weight: number;
  bloodSugar: number;
  spo2: number;
  temperature: number;
}

const healthHistory: HealthMetric[] = [
  { date: '2024-01-15', bp: { systolic: 122, diastolic: 78 }, pulse: 72, weight: 68.5, bloodSugar: 98, spo2: 98, temperature: 98.4 },
  { date: '2024-01-08', bp: { systolic: 118, diastolic: 76 }, pulse: 70, weight: 68.8, bloodSugar: 102, spo2: 97, temperature: 98.6 },
  { date: '2024-01-01', bp: { systolic: 125, diastolic: 82 }, pulse: 75, weight: 69.2, bloodSugar: 105, spo2: 98, temperature: 98.2 },
  { date: '2023-12-25', bp: { systolic: 120, diastolic: 80 }, pulse: 68, weight: 69.0, bloodSugar: 95, spo2: 99, temperature: 98.4 },
  { date: '2023-12-18', bp: { systolic: 128, diastolic: 84 }, pulse: 78, weight: 69.5, bloodSugar: 110, spo2: 97, temperature: 98.8 },
  { date: '2023-12-11', bp: { systolic: 124, diastolic: 80 }, pulse: 74, weight: 69.8, bloodSugar: 108, spo2: 98, temperature: 98.6 },
  { date: '2023-12-04', bp: { systolic: 126, diastolic: 82 }, pulse: 76, weight: 70.0, bloodSugar: 112, spo2: 97, temperature: 98.4 },
  { date: '2023-11-27', bp: { systolic: 130, diastolic: 85 }, pulse: 80, weight: 70.5, bloodSugar: 115, spo2: 96, temperature: 99.0 },
  { date: '2023-11-20', bp: { systolic: 128, diastolic: 84 }, pulse: 78, weight: 70.2, bloodSugar: 118, spo2: 97, temperature: 98.6 },
  { date: '2023-11-13', bp: { systolic: 132, diastolic: 86 }, pulse: 82, weight: 71.0, bloodSugar: 120, spo2: 96, temperature: 98.8 },
];

const metrics = [
  { id: 'bp', label: 'Blood Pressure', icon: <Heart className="w-4 h-4" />, unit: 'mmHg', color: 'rose' },
  { id: 'pulse', label: 'Pulse', icon: <Activity className="w-4 h-4" />, unit: 'bpm', color: 'blue' },
  { id: 'weight', label: 'Weight', icon: <User className="w-4 h-4" />, unit: 'kg', color: 'purple' },
  { id: 'bloodSugar', label: 'Blood Sugar', icon: <Droplets className="w-4 h-4" />, unit: 'mg/dL', color: 'amber' },
  { id: 'spo2', label: 'SpO2', icon: <Droplets className="w-4 h-4" />, unit: '%', color: 'emerald' },
  { id: 'temperature', label: 'Temperature', icon: <Thermometer className="w-4 h-4" />, unit: '°F', color: 'cyan' },
];

export const HealthHistory: React.FC = () => {
  const navigate = useNavigate();
  const [selectedMetric, setSelectedMetric] = useState('bp');
  const [dateRange, setDateRange] = useState('all');


  const latestMetrics = healthHistory[0];

  const getStatus = (metric: string, record: HealthMetric): 'normal' | 'high' | 'low' => {
    switch (metric) {
      case 'bp': return record.bp.systolic > 130 ? 'high' : record.bp.systolic < 90 ? 'low' : 'normal';
      case 'pulse': return record.pulse > 100 ? 'high' : record.pulse < 60 ? 'low' : 'normal';
      case 'bloodSugar': return record.bloodSugar > 140 ? 'high' : record.bloodSugar < 70 ? 'low' : 'normal';
      case 'spo2': return record.spo2 < 95 ? 'low' : 'normal';
      case 'temperature': return record.temperature > 99.5 ? 'high' : 'normal';
      default: return 'normal';
    }
  };

  const getValue = (metric: string, record: HealthMetric): string | number => {
    switch (metric) {
      case 'bp': return `${record.bp.systolic}/${record.bp.diastolic}`;
      case 'pulse': return record.pulse;
      case 'weight': return `${record.weight} kg`;
      case 'bloodSugar': return `${record.bloodSugar} mg/dL`;
      case 'spo2': return `${record.spo2}%`;
      case 'temperature': return `${record.temperature}°F`;
      default: return '';
    }
  };

  const getNumericValue = (metric: string, record: HealthMetric): number => {
    switch (metric) {
      case 'bp': return record.bp.systolic;
      case 'pulse': return record.pulse;
      case 'weight': return record.weight;
      case 'bloodSugar': return record.bloodSugar;
      case 'spo2': return record.spo2;
      case 'temperature': return record.temperature;
      default: return 0;
    }
  };

  const filteredHistory = dateRange === 'all' ? healthHistory : healthHistory.slice(0, dateRange === '30' ? 4 : dateRange === '60' ? 8 : 10);

  const currentMetric = metrics.find(m => m.id === selectedMetric);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/patient-portal')} className="p-2 hover:bg-slate-100 rounded-lg">
            <ChevronLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-800">Health Metrics History</h1>
            <p className="text-sm text-slate-500">Track your health trends over time</p>
          </div>
        </div>
        <Button variant="secondary">
          <Download className="w-4 h-4" /> Export Data
        </Button>
      </div>

      {/* Current Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {metrics.map(metric => {
          const value = getValue(metric.id, latestMetrics);
          const status = getStatus(metric.id, latestMetrics);
          const colorMap: Record<string, string> = {
            rose: 'from-rose-50 to-pink-50 border-rose-100',
            blue: 'from-blue-50 to-cyan-50 border-blue-100',
            purple: 'from-purple-50 to-violet-50 border-purple-100',
            amber: 'from-amber-50 to-orange-50 border-amber-100',
            emerald: 'from-emerald-50 to-teal-50 border-emerald-100',
            cyan: 'from-cyan-50 to-sky-50 border-cyan-100',
          };
          const iconColorMap: Record<string, string> = {
            rose: 'bg-rose-100 text-rose-600',
            blue: 'bg-blue-100 text-blue-600',
            purple: 'bg-purple-100 text-purple-600',
            amber: 'bg-amber-100 text-amber-600',
            emerald: 'bg-emerald-100 text-emerald-600',
            cyan: 'bg-cyan-100 text-cyan-600',
          };
          
          return (
            <button
              key={metric.id}
              onClick={() => setSelectedMetric(metric.id)}
              className={`p-4 rounded-xl bg-gradient-to-br border transition-all ${colorMap[metric.color]} ${
                selectedMetric === metric.id ? 'ring-2 ring-primary-500 ring-offset-2' : ''
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${iconColorMap[metric.color]}`}>
                  {metric.icon}
                </div>
                <Badge variant={status === 'normal' ? 'success' : status === 'high' ? 'error' : 'warning'}>
                  {status}
                </Badge>
              </div>
              <p className="text-lg font-bold text-slate-800">{value}</p>
              <p className="text-xs text-slate-500">{metric.label}</p>
            </button>
          );
        })}
      </div>

      {/* History Table */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center bg-${currentMetric?.color}-100 text-${currentMetric?.color}-600`}>
              {currentMetric?.icon}
            </div>
            <div>
              <h3 className="font-semibold text-slate-800">{currentMetric?.label} History</h3>
              <p className="text-sm text-slate-500">Showing {filteredHistory.length} records</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={dateRange}
              onChange={e => setDateRange(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
            >
              <option value="30">Last 30 days</option>
              <option value="60">Last 60 days</option>
              <option value="90">Last 90 days</option>
              <option value="all">All time</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Value</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase">Change</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredHistory.map((record, idx) => {
                const prevRecord = filteredHistory[idx + 1];
                const value = getValue(selectedMetric, record);
                const status = getStatus(selectedMetric, record);
                const currentNum = getNumericValue(selectedMetric, record);
                const prevNum = prevRecord ? getNumericValue(selectedMetric, prevRecord) : currentNum;
                const change = currentNum - prevNum;

                return (
                  <tr key={record.date} className="hover:bg-slate-50">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        <span className="text-sm text-slate-800">
                          {new Date(record.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-sm font-medium text-slate-800">{value}</span>
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant={status === 'normal' ? 'success' : status === 'high' ? 'error' : 'warning'}>
                        {status === 'normal' ? 'Normal' : status === 'high' ? 'High' : 'Low'}
                      </Badge>
                    </td>
                    <td className="px-4 py-4">
                      {prevRecord && (
                        <span className={`flex items-center gap-1 text-sm ${
                          change > 0 ? 'text-rose-500' : change < 0 ? 'text-emerald-500' : 'text-slate-500'
                        }`}>
                          {change > 0 ? <TrendingUp className="w-4 h-4" /> : change < 0 ? <TrendingDown className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
                          {change !== 0 ? (change > 0 ? '+' : '') + change.toFixed(1) : 'No change'}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Tips Card */}
      <Card className="p-6 bg-gradient-to-r from-primary-50 to-blue-50 border-primary-100">
        <h3 className="font-semibold text-slate-800 mb-2">Health Tips</h3>
        <p className="text-sm text-slate-600">
          Based on your recent {currentMetric?.label.toLowerCase()} readings, here are some recommendations:
        </p>
        <ul className="mt-3 space-y-2 text-sm text-slate-600">
          <li className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 bg-primary-500 rounded-full mt-1.5"></span>
            Maintain a consistent sleep schedule of 7-8 hours per night
          </li>
          <li className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 bg-primary-500 rounded-full mt-1.5"></span>
            Stay hydrated by drinking at least 8 glasses of water daily
          </li>
          <li className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 bg-primary-500 rounded-full mt-1.5"></span>
            Include 30 minutes of moderate exercise in your daily routine
          </li>
        </ul>
      </Card>
    </div>
  );
};

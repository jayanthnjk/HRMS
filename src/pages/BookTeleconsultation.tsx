import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Video, Calendar, Clock, User, Stethoscope, ChevronLeft, CheckCircle2,
  ArrowRight, Star, Search
} from 'lucide-react';
import { Card, Button } from '../components/ui';
import { useData } from '../context/DataContext';

export const BookTeleconsultation: React.FC = () => {
  const navigate = useNavigate();
  const { doctors } = useData();
  
  const [step, setStep] = useState(1);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [bookingReason, setBookingReason] = useState('');
  const [bookingComplete, setBookingComplete] = useState(false);
  const [searchDoctor, setSearchDoctor] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('all');

  const availableSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'];
  
  const departments = [...new Set(doctors.map(d => d.department))].sort();

  const filteredDoctors = doctors.filter(d => {
    const matchesSearch = d.name.toLowerCase().includes(searchDoctor.toLowerCase()) || 
                          d.department.toLowerCase().includes(searchDoctor.toLowerCase());
    const matchesDept = filterDepartment === 'all' || d.department === filterDepartment;
    return matchesSearch && matchesDept;
  });

  const handleBooking = () => {
    setBookingComplete(true);
  };

  const selectedDoctorData = doctors.find(d => d.id === selectedDoctor);

  const canProceed = () => {
    if (step === 1) return !!selectedDoctor;
    if (step === 2) return !!selectedDate && !!selectedTime;
    if (step === 3) return !!bookingReason.trim();
    return false;
  };

  if (bookingComplete) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <Card className="text-center py-12">
          <div className="w-24 h-24 bg-emerald-100 rounded-full mx-auto mb-6 flex items-center justify-center">
            <CheckCircle2 className="w-12 h-12 text-emerald-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">Booking Confirmed!</h1>
          <p className="text-slate-500 mb-6">Your teleconsultation has been scheduled successfully.</p>
          
          <div className="bg-slate-50 rounded-xl p-6 mb-6 text-left max-w-md mx-auto">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-slate-500">Doctor</span>
                <span className="font-medium text-slate-800">{selectedDoctorData?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Department</span>
                <span className="font-medium text-slate-800">{selectedDoctorData?.department}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date</span>
                <span className="font-medium text-slate-800">{selectedDate ? new Date(selectedDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }) : ''}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Time</span>
                <span className="font-medium text-slate-800">{selectedTime}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Consultation Fee</span>
                <span className="font-bold text-emerald-600">₹500</span>
              </div>
            </div>
          </div>

          <p className="text-sm text-slate-500 mb-6">
            You will receive a meeting link via SMS and email 30 minutes before your scheduled consultation.
          </p>

          <div className="flex justify-center gap-4">
            <Button variant="secondary" onClick={() => navigate('/telemedicine')}>
              View My Consultations
            </Button>
            <Button onClick={() => navigate('/patient-portal')}>
              Back to Dashboard
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/telemedicine')} className="p-2 hover:bg-slate-100 rounded-lg">
          <ChevronLeft className="w-5 h-5 text-slate-600" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-slate-800">Book Teleconsultation</h1>
          <p className="text-sm text-slate-500">Schedule a video consultation with our specialists</p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center gap-2">
        {[
          { num: 1, label: 'Select Doctor' },
          { num: 2, label: 'Choose Slot' },
          { num: 3, label: 'Confirm' }
        ].map((s, idx) => (
          <div key={s.num} className="flex items-center">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${step >= s.num ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
              <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-sm font-medium">
                {step > s.num ? <CheckCircle2 className="w-4 h-4" /> : s.num}
              </span>
              <span className="text-sm font-medium hidden sm:inline">{s.label}</span>
            </div>
            {idx < 2 && <ArrowRight className={`w-5 h-5 mx-2 ${step > s.num ? 'text-primary-600' : 'text-slate-300'}`} />}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <Card className="p-6">
        {/* Step 1: Select Doctor */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search doctors..."
                  value={searchDoctor}
                  onChange={e => setSearchDoctor(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
              <select
                value={filterDepartment}
                onChange={e => setFilterDepartment(e.target.value)}
                className="px-4 py-2 border border-slate-200 rounded-lg bg-white"
              >
                <option value="all">All Departments</option>
                {departments.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredDoctors.map(doctor => (
                <button
                  key={doctor.id}
                  onClick={() => setSelectedDoctor(doctor.id)}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    selectedDoctor === doctor.id
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-slate-200 hover:border-primary-300'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center text-white text-lg font-bold">
                      {doctor.name.split(' ').pop()?.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-semibold text-slate-800">{doctor.name}</p>
                        {selectedDoctor === doctor.id && (
                          <CheckCircle2 className="w-5 h-5 text-primary-600" />
                        )}
                      </div>
                      <p className="text-sm text-slate-500">{doctor.department}</p>
                      <p className="text-xs text-slate-400">{doctor.qualification}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <span className="flex items-center gap-1 text-xs text-amber-600">
                          <Star className="w-3 h-3 fill-current" /> 4.8
                        </span>
                        <span className="text-xs text-slate-500">{doctor.experience} exp</span>
                        <span className="text-xs font-medium text-emerald-600">₹500</span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {filteredDoctors.length === 0 && (
              <div className="text-center py-12">
                <User className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500">No doctors found matching your criteria</p>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Select Date & Time */}
        {step === 2 && selectedDoctorData && (
          <div className="space-y-6">
            <div className="p-4 bg-primary-50 rounded-xl border border-primary-100">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-600 rounded-full flex items-center justify-center text-white font-bold">
                  {selectedDoctorData.name.split(' ').pop()?.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold text-slate-800">{selectedDoctorData.name}</p>
                  <p className="text-sm text-slate-500">{selectedDoctorData.department}</p>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-1" /> Select Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={e => setSelectedDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                max={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            {selectedDate && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  <Clock className="w-4 h-4 inline mr-1" /> Available Time Slots
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {availableSlots.map(slot => (
                    <button
                      key={slot}
                      onClick={() => setSelectedTime(slot)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        selectedTime === slot
                          ? 'bg-primary-600 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 3: Confirm Details */}
        {step === 3 && selectedDoctorData && (
          <div className="space-y-6">
            <div className="p-6 bg-slate-50 rounded-xl">
              <h3 className="font-semibold text-slate-800 mb-4">Booking Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-slate-500">Doctor</span>
                  <span className="font-medium text-slate-800">{selectedDoctorData.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Department</span>
                  <span className="font-medium text-slate-800">{selectedDoctorData.department}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Date</span>
                  <span className="font-medium text-slate-800">
                    {selectedDate ? new Date(selectedDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : ''}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Time</span>
                  <span className="font-medium text-slate-800">{selectedTime}</span>
                </div>
                <div className="border-t pt-3 flex justify-between">
                  <span className="text-slate-500">Consultation Fee</span>
                  <span className="font-bold text-lg text-primary-600">₹500</span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                <Stethoscope className="w-4 h-4 inline mr-1" /> Reason for Consultation
              </label>
              <textarea
                value={bookingReason}
                onChange={e => setBookingReason(e.target.value)}
                rows={4}
                placeholder="Briefly describe your symptoms or reason for consultation..."
                className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
              <p className="text-sm text-blue-800">
                <Video className="w-4 h-4 inline mr-1" />
                A meeting link will be sent to your registered email and phone number 30 minutes before the consultation.
              </p>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-8 pt-6 border-t">
          <Button
            variant="secondary"
            onClick={() => step > 1 ? setStep(step - 1) : navigate('/telemedicine')}
          >
            {step > 1 ? '← Back' : 'Cancel'}
          </Button>
          <Button
            onClick={() => step < 3 ? setStep(step + 1) : handleBooking()}
            disabled={!canProceed()}
          >
            {step < 3 ? 'Continue →' : 'Confirm Booking'}
          </Button>
        </div>
      </Card>
    </div>
  );
};

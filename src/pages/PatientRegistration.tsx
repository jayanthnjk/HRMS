import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Phone, Heart, Shield, FileText, CheckCircle, Upload, AlertCircle, CreditCard, X } from 'lucide-react';
import { useData } from '../context/DataContext';
import { Patient } from '../types';

type RegistrationStep = 'personal' | 'contact' | 'medical' | 'insurance' | 'documents' | 'review';

interface PatientFormData {
  firstName: string; lastName: string; email: string; phone: string; dateOfBirth: string;
  gender: 'male' | 'female' | 'other'; bloodGroup: string; address: string; city: string; state: string; pincode: string;
  emergencyContact: string; emergencyContactName: string; emergencyContactRelation: string;
  insuranceProvider: string; insurancePolicyNumber: string; insuranceValidTill: string;
  allergies: string; chronicConditions: string; currentMedications: string;
  idProofType: string; idProofNumber: string;
  referredBy: string; occupation: string; maritalStatus: string; nationality: string;
}

const initialFormData: PatientFormData = {
  firstName: '', lastName: '', email: '', phone: '', dateOfBirth: '', gender: 'male', bloodGroup: '',
  address: '', city: '', state: '', pincode: '', emergencyContact: '', emergencyContactName: '', emergencyContactRelation: '',
  insuranceProvider: '', insurancePolicyNumber: '', insuranceValidTill: '',
  allergies: '', chronicConditions: '', currentMedications: '',
  idProofType: '', idProofNumber: '', referredBy: '', occupation: '', maritalStatus: '', nationality: 'Indian'
};

export const PatientRegistration: React.FC = () => {
  const navigate = useNavigate();
  const { patients, addPatient } = useData();
  const [currentStep, setCurrentStep] = useState<RegistrationStep>('personal');
  const [formData, setFormData] = useState<PatientFormData>(initialFormData);
  const [showSuccess, setShowSuccess] = useState(false);
  const [newPatientUHID, setNewPatientUHID] = useState('');

  const steps: { id: RegistrationStep; label: string; icon: React.ReactNode; description: string }[] = [
    { id: 'personal', label: 'Personal Info', icon: <User className="w-4 h-4" />, description: 'Basic details' },
    { id: 'contact', label: 'Contact', icon: <Phone className="w-4 h-4" />, description: 'Address & phone' },
    { id: 'medical', label: 'Medical', icon: <Heart className="w-4 h-4" />, description: 'Health history' },
    { id: 'insurance', label: 'Insurance', icon: <Shield className="w-4 h-4" />, description: 'Coverage details' },
    { id: 'documents', label: 'Documents', icon: <FileText className="w-4 h-4" />, description: 'ID verification' },
    { id: 'review', label: 'Review', icon: <CheckCircle className="w-4 h-4" />, description: 'Confirm details' },
  ];

  const updateForm = (field: keyof PatientFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const getStepIndex = (step: RegistrationStep) => steps.findIndex(s => s.id === step);

  const nextStep = () => {
    const currentIndex = getStepIndex(currentStep);
    if (currentIndex < steps.length - 1) setCurrentStep(steps[currentIndex + 1].id);
  };

  const prevStep = () => {
    const currentIndex = getStepIndex(currentStep);
    if (currentIndex > 0) setCurrentStep(steps[currentIndex - 1].id);
  };

  const handleRegisterPatient = () => {
    const uhid = `MH-${new Date().getFullYear()}-${String(patients.length + 1).padStart(4, '0')}`;
    const patient: Patient = {
      id: `p${Date.now()}`, uhid,
      firstName: formData.firstName, lastName: formData.lastName, email: formData.email, phone: formData.phone,
      dateOfBirth: formData.dateOfBirth, gender: formData.gender, bloodGroup: formData.bloodGroup,
      address: formData.address, city: formData.city, state: formData.state, pincode: formData.pincode,
      emergencyContact: formData.emergencyContact, emergencyContactName: formData.emergencyContactName,
      insuranceProvider: formData.insuranceProvider || undefined, insurancePolicyNumber: formData.insurancePolicyNumber || undefined,
      allergies: formData.allergies ? formData.allergies.split(',').map(a => a.trim()) : undefined,
      chronicConditions: formData.chronicConditions ? formData.chronicConditions.split(',').map(c => c.trim()) : undefined,
      registrationDate: new Date().toISOString().split('T')[0], status: 'active', totalVisits: 0
    };
    addPatient(patient);
    setNewPatientUHID(uhid);
    setShowSuccess(true);
  };

  const inputClass = "w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all";
  const labelClass = "block text-xs font-medium text-slate-600 mb-1.5";
  const selectClass = "w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all appearance-none cursor-pointer";

  const renderStepContent = () => {
    switch (currentStep) {
      case 'personal':
        return (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>First Name <span className="text-red-400">*</span></label>
                <input type="text" value={formData.firstName} onChange={e => updateForm('firstName', e.target.value)} placeholder="Enter first name" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Last Name <span className="text-red-400">*</span></label>
                <input type="text" value={formData.lastName} onChange={e => updateForm('lastName', e.target.value)} placeholder="Enter last name" className={inputClass} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Date of Birth <span className="text-red-400">*</span></label>
                <input type="date" value={formData.dateOfBirth} onChange={e => updateForm('dateOfBirth', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Gender <span className="text-red-400">*</span></label>
                <select value={formData.gender} onChange={e => updateForm('gender', e.target.value)} className={selectClass}>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Blood Group</label>
                <select value={formData.bloodGroup} onChange={e => updateForm('bloodGroup', e.target.value)} className={selectClass}>
                  <option value="">Select blood group</option>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>Marital Status</label>
                <select value={formData.maritalStatus} onChange={e => updateForm('maritalStatus', e.target.value)} className={selectClass}>
                  <option value="">Select status</option>
                  <option value="single">Single</option>
                  <option value="married">Married</option>
                  <option value="divorced">Divorced</option>
                  <option value="widowed">Widowed</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Occupation</label>
                <input type="text" value={formData.occupation} onChange={e => updateForm('occupation', e.target.value)} placeholder="Enter occupation" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Nationality</label>
                <input type="text" value={formData.nationality} onChange={e => updateForm('nationality', e.target.value)} placeholder="Enter nationality" className={inputClass} />
              </div>
            </div>
          </div>
        );
      case 'contact':
        return (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Phone Number <span className="text-red-400">*</span></label>
                <input type="tel" value={formData.phone} onChange={e => updateForm('phone', e.target.value)} placeholder="+91 XXXXX XXXXX" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Email Address</label>
                <input type="email" value={formData.email} onChange={e => updateForm('email', e.target.value)} placeholder="email@example.com" className={inputClass} />
              </div>
            </div>
            <div>
              <label className={labelClass}>Street Address <span className="text-red-400">*</span></label>
              <input type="text" value={formData.address} onChange={e => updateForm('address', e.target.value)} placeholder="Enter full address" className={inputClass} />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>City <span className="text-red-400">*</span></label>
                <input type="text" value={formData.city} onChange={e => updateForm('city', e.target.value)} placeholder="City" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>State <span className="text-red-400">*</span></label>
                <input type="text" value={formData.state} onChange={e => updateForm('state', e.target.value)} placeholder="State" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Pincode <span className="text-red-400">*</span></label>
                <input type="text" value={formData.pincode} onChange={e => updateForm('pincode', e.target.value)} placeholder="Pincode" className={inputClass} />
              </div>
            </div>
            <div className="pt-4 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-700 mb-4 uppercase tracking-wide">Emergency Contact</p>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>Contact Name <span className="text-red-400">*</span></label>
                  <input type="text" value={formData.emergencyContactName} onChange={e => updateForm('emergencyContactName', e.target.value)} placeholder="Full name" className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Contact Phone <span className="text-red-400">*</span></label>
                  <input type="tel" value={formData.emergencyContact} onChange={e => updateForm('emergencyContact', e.target.value)} placeholder="Phone number" className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Relationship</label>
                  <select value={formData.emergencyContactRelation} onChange={e => updateForm('emergencyContactRelation', e.target.value)} className={selectClass}>
                    <option value="">Select</option>
                    <option value="spouse">Spouse</option>
                    <option value="parent">Parent</option>
                    <option value="sibling">Sibling</option>
                    <option value="child">Child</option>
                    <option value="friend">Friend</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        );
      case 'medical':
        return (
          <div className="space-y-5">
            <div className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-100 rounded-lg">
              <AlertCircle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-amber-700">Please provide accurate medical history for better care and treatment.</p>
            </div>
            <div>
              <label className={labelClass}>Known Allergies</label>
              <textarea value={formData.allergies} onChange={e => updateForm('allergies', e.target.value)} placeholder="Enter allergies separated by commas (e.g., Penicillin, Peanuts)" className={`${inputClass} h-20 resize-none`} />
            </div>
            <div>
              <label className={labelClass}>Chronic Conditions</label>
              <textarea value={formData.chronicConditions} onChange={e => updateForm('chronicConditions', e.target.value)} placeholder="Enter conditions separated by commas (e.g., Diabetes, Hypertension)" className={`${inputClass} h-20 resize-none`} />
            </div>
            <div>
              <label className={labelClass}>Current Medications</label>
              <textarea value={formData.currentMedications} onChange={e => updateForm('currentMedications', e.target.value)} placeholder="List current medications with dosage" className={`${inputClass} h-20 resize-none`} />
            </div>
          </div>
        );
      case 'insurance':
        return (
          <div className="space-y-5">
            <div className="flex items-start gap-3 p-3 bg-blue-50 border border-blue-100 rounded-lg">
              <CreditCard className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-blue-700">Insurance details are optional. Add for cashless treatment facility.</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Insurance Provider</label>
                <select value={formData.insuranceProvider} onChange={e => updateForm('insuranceProvider', e.target.value)} className={selectClass}>
                  <option value="">Select provider</option>
                  <option value="ICICI Lombard">ICICI Lombard</option>
                  <option value="Star Health">Star Health</option>
                  <option value="HDFC Ergo">HDFC Ergo</option>
                  <option value="Max Bupa">Max Bupa</option>
                  <option value="Bajaj Allianz">Bajaj Allianz</option>
                  <option value="New India Assurance">New India Assurance</option>
                  <option value="United India">United India</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Policy Number</label>
                <input type="text" value={formData.insurancePolicyNumber} onChange={e => updateForm('insurancePolicyNumber', e.target.value)} placeholder="Enter policy number" className={inputClass} />
              </div>
            </div>
            <div className="w-1/2">
              <label className={labelClass}>Valid Until</label>
              <input type="date" value={formData.insuranceValidTill} onChange={e => updateForm('insuranceValidTill', e.target.value)} className={inputClass} />
            </div>
          </div>
        );
      case 'documents':
        return (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>ID Proof Type</label>
                <select value={formData.idProofType} onChange={e => updateForm('idProofType', e.target.value)} className={selectClass}>
                  <option value="">Select ID type</option>
                  <option value="aadhar">Aadhar Card</option>
                  <option value="pan">PAN Card</option>
                  <option value="passport">Passport</option>
                  <option value="voter">Voter ID</option>
                  <option value="driving">Driving License</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>ID Number</label>
                <input type="text" value={formData.idProofNumber} onChange={e => updateForm('idProofNumber', e.target.value)} placeholder="Enter ID number" className={inputClass} />
              </div>
            </div>
            <div className="border border-dashed border-slate-200 rounded-lg p-6 text-center bg-slate-50/50">
              <Upload className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-500 mb-1">Drop files here or click to upload</p>
              <p className="text-xs text-slate-400">PDF, JPG, PNG up to 5MB</p>
            </div>
            <div>
              <label className={labelClass}>Referred By</label>
              <input type="text" value={formData.referredBy} onChange={e => updateForm('referredBy', e.target.value)} placeholder="Doctor or hospital name (if any)" className={inputClass} />
            </div>
          </div>
        );
      case 'review':
        return (
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-3 bg-emerald-50 border border-emerald-100 rounded-lg">
              <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-emerald-700">Please review all information before submitting.</p>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-slate-800 uppercase tracking-wide pb-2 border-b border-slate-100">Personal</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-slate-500">Name</span><span className="text-slate-800 font-medium">{formData.firstName} {formData.lastName}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">DOB</span><span className="text-slate-700">{formData.dateOfBirth || '-'}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Gender</span><span className="text-slate-700 capitalize">{formData.gender}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Blood Group</span><span className="text-slate-700">{formData.bloodGroup || '-'}</span></div>
                </div>
              </div>
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-slate-800 uppercase tracking-wide pb-2 border-b border-slate-100">Contact</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-slate-500">Phone</span><span className="text-slate-700">{formData.phone || '-'}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Email</span><span className="text-slate-700">{formData.email || '-'}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">City</span><span className="text-slate-700">{formData.city || '-'}</span></div>
                </div>
              </div>
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-slate-800 uppercase tracking-wide pb-2 border-b border-slate-100">Medical</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-slate-500">Allergies</span><span className="text-slate-700 text-right max-w-[150px] truncate">{formData.allergies || 'None'}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Conditions</span><span className="text-slate-700 text-right max-w-[150px] truncate">{formData.chronicConditions || 'None'}</span></div>
                </div>
              </div>
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-slate-800 uppercase tracking-wide pb-2 border-b border-slate-100">Insurance</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-slate-500">Provider</span><span className="text-slate-700">{formData.insuranceProvider || 'Self-Pay'}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Policy</span><span className="text-slate-700">{formData.insurancePolicyNumber || '-'}</span></div>
                </div>
              </div>
            </div>
          </div>
        );
      default: return null;
    }
  };

  if (showSuccess) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl shadow-2xl max-w-md w-full mx-4 overflow-hidden">
          <div className="bg-gradient-to-r from-emerald-500 to-teal-500 p-6 text-center">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
              <CheckCircle className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-xl font-semibold text-white">Registration Complete</h2>
          </div>
          <div className="p-6">
            <div className="text-center mb-6">
              <p className="text-slate-500 text-sm mb-4">Patient UHID</p>
              <p className="text-2xl font-bold text-slate-800 font-mono bg-slate-50 py-3 px-4 rounded-lg">{newPatientUHID}</p>
            </div>
            <div className="space-y-2 mb-6">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                <span>Portal access sent via SMS/Email</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                <span>Health card ready at reception</span>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => navigate('/patients')} className="flex-1 px-4 py-2.5 text-sm font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">
                Back to Patients
              </button>
              <button onClick={() => navigate('/appointments')} className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors">
                Book Appointment
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/patients')} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-slate-500" />
          </button>
          <div>
            <h1 className="text-lg font-semibold text-slate-800">New Patient Registration</h1>
            <p className="text-xs text-slate-500">Complete all required fields to register</p>
          </div>
        </div>
        <button onClick={() => navigate('/patients')} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
          <X className="w-5 h-5 text-slate-400" />
        </button>
      </div>

      {/* Main Content - Teams Style Layout */}
      <div className="flex-1 flex mt-4 gap-6 min-h-0">
        {/* Left Sidebar - Steps */}
        <div className="w-56 flex-shrink-0">
          <div className="space-y-1">
            {steps.map((step, index) => {
              const isActive = currentStep === step.id;
              const isCompleted = getStepIndex(currentStep) > index;
              return (
                <button
                  key={step.id}
                  onClick={() => setCurrentStep(step.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all ${
                    isActive 
                      ? 'bg-primary-50 border border-primary-200' 
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                    isCompleted 
                      ? 'bg-emerald-500 text-white' 
                      : isActive 
                        ? 'bg-primary-600 text-white' 
                        : 'bg-slate-100 text-slate-400'
                  }`}>
                    {isCompleted ? <CheckCircle className="w-4 h-4" /> : step.icon}
                  </div>
                  <div className="min-w-0">
                    <p className={`text-sm font-medium truncate ${isActive ? 'text-primary-700' : 'text-slate-700'}`}>
                      {step.label}
                    </p>
                    <p className={`text-xs truncate ${isActive ? 'text-primary-500' : 'text-slate-400'}`}>
                      {step.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Content - Form */}
        <div className="flex-1 flex flex-col min-h-0 bg-white rounded-xl border border-slate-200 overflow-hidden">
          {/* Form Header */}
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
            <h2 className="text-sm font-semibold text-slate-800">
              {steps.find(s => s.id === currentStep)?.label}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Step {getStepIndex(currentStep) + 1} of {steps.length}
            </p>
          </div>

          {/* Form Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {renderStepContent()}
          </div>

          {/* Form Footer */}
          <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/30 flex items-center justify-between">
            <button
              onClick={currentStep === 'personal' ? () => navigate('/patients') : prevStep}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
            >
              {currentStep === 'personal' ? 'Cancel' : 'Previous'}
            </button>
            <div className="flex items-center gap-2">
              {currentStep === 'review' ? (
                <button
                  onClick={handleRegisterPatient}
                  className="px-5 py-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors flex items-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  Complete Registration
                </button>
              ) : (
                <button
                  onClick={nextStep}
                  className="px-5 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors"
                >
                  Continue
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

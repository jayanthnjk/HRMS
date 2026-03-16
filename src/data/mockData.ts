import {
  Patient, Doctor, Appointment, OPDVisit, IPDAdmission, Ward, Bed,
  EmergencyCase, Surgery, OTRoom, LabTest, RadiologyExam, Medicine,
  BloodUnit, BloodRequest, Employee, LeaveRequest, Attendance, Payroll,
  Bill, InventoryItem, DashboardStats, RevenueData, Notification, Department, TriageLevel
} from '../types';

// Helper to get dates relative to today
const getDate = (daysOffset: number = 0): string => {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString().split('T')[0];
};

const getDateTime = (daysOffset: number = 0, hours: number = 0, minutes: number = 0): string => {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
};

// Random data generators
const firstNames = ['Rajesh', 'Priya', 'Amit', 'Sneha', 'Mohammed', 'Kavita', 'Suresh', 'Anita', 'Vikram', 'Meera', 'Rahul', 'Pooja', 'Arun', 'Deepa', 'Sanjay', 'Lakshmi', 'Kiran', 'Neha', 'Prakash', 'Sunita', 'Ravi', 'Geeta', 'Manoj', 'Rekha', 'Ashok', 'Shanti', 'Dinesh', 'Usha', 'Ramesh', 'Kamala'];
const lastNames = ['Kumar', 'Sharma', 'Patel', 'Reddy', 'Khan', 'Singh', 'Verma', 'Gupta', 'Iyer', 'Nair', 'Desai', 'Joshi', 'Rao', 'Menon', 'Pillai', 'Agarwal', 'Mehta', 'Shah', 'Kapoor', 'Malhotra'];
const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad', 'Pune', 'Kolkata', 'Ahmedabad'];
const insuranceProviders = ['Star Health', 'ICICI Lombard', 'HDFC Ergo', 'Max Bupa', 'Bajaj Allianz', 'New India Assurance', 'United India', ''];

const randomFrom = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randomInt = (min: number, max: number): number => Math.floor(Math.random() * (max - min + 1)) + min;
const randomPhone = (): string => `+91 ${randomInt(70000, 99999)} ${randomInt(10000, 99999)}`;

// Generate 75 Patients
export const mockPatients: Patient[] = Array.from({ length: 75 }, (_, i) => {
  const firstName = randomFrom(firstNames);
  const lastName = randomFrom(lastNames);
  const regDaysAgo = randomInt(1, 365);
  const insurance = randomFrom(insuranceProviders);
  return {
    id: `p${i + 1}`, uhid: `MH-2024-${String(i + 1).padStart(4, '0')}`,
    firstName, lastName, email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@email.com`,
    phone: randomPhone(), dateOfBirth: `${randomInt(1960, 2010)}-${String(randomInt(1, 12)).padStart(2, '0')}-${String(randomInt(1, 28)).padStart(2, '0')}`,
    gender: randomFrom(['male', 'female', 'other'] as const), bloodGroup: randomFrom(bloodGroups),
    address: `${randomInt(1, 999)} ${randomFrom(['MG Road', 'Park Street', 'Hill Road', 'Lake View', 'Garden Lane'])}`,
    city: randomFrom(cities), state: 'Maharashtra', pincode: `${randomInt(400001, 400099)}`,
    emergencyContact: randomPhone(), emergencyContactName: `${randomFrom(firstNames)} ${randomFrom(lastNames)}`,
    insuranceProvider: insurance || undefined, insurancePolicyNumber: insurance ? `POL-${randomInt(100000, 999999)}` : undefined,
    allergies: Math.random() > 0.7 ? [randomFrom(['Penicillin', 'Sulfa', 'Aspirin', 'Peanuts', 'Dust'])] : undefined,
    chronicConditions: Math.random() > 0.6 ? [randomFrom(['Diabetes', 'Hypertension', 'Asthma', 'Heart Disease'])] : undefined,
    registrationDate: getDate(-regDaysAgo), status: randomFrom(['active', 'active', 'active', 'inactive'] as const),
    totalVisits: randomInt(1, 25), lastVisit: getDate(-randomInt(0, 30))
  };
}).sort((a, b) => new Date(b.registrationDate).getTime() - new Date(a.registrationDate).getTime());

// Generate 30 Doctors
const departments = ['General Medicine', 'Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'Gynecology', 'Oncology', 'Dermatology', 'ENT', 'Ophthalmology', 'Psychiatry', 'Surgery', 'Radiology', 'Pathology'] as const;
const specializations: Record<string, string[]> = {
  'General Medicine': ['Internal Medicine', 'Family Medicine', 'Geriatrics'],
  'Cardiology': ['Interventional Cardiology', 'Electrophysiology', 'Heart Failure'],
  'Neurology': ['Stroke', 'Epilepsy', 'Movement Disorders'],
  'Orthopedics': ['Joint Replacement', 'Sports Medicine', 'Spine Surgery'],
  'Pediatrics': ['Neonatology', 'Pediatric Cardiology', 'General Pediatrics'],
  'Gynecology': ['Obstetrics', 'Reproductive Medicine', 'Gynecologic Oncology'],
  'Oncology': ['Medical Oncology', 'Surgical Oncology', 'Radiation Oncology'],
  'Dermatology': ['Cosmetic Dermatology', 'Pediatric Dermatology', 'Dermatopathology'],
  'ENT': ['Otology', 'Rhinology', 'Head & Neck Surgery'],
  'Ophthalmology': ['Retina', 'Glaucoma', 'Cornea'],
  'Psychiatry': ['Child Psychiatry', 'Addiction Medicine', 'Geriatric Psychiatry'],
  'Surgery': ['General Surgery', 'Laparoscopic Surgery', 'Trauma Surgery'],
  'Radiology': ['Diagnostic Radiology', 'Interventional Radiology', 'Nuclear Medicine'],
  'Pathology': ['Clinical Pathology', 'Anatomic Pathology', 'Molecular Pathology']
};

export const mockDoctors: Doctor[] = Array.from({ length: 30 }, (_, i) => {
  const dept = randomFrom([...departments]);
  const specs = specializations[dept] || ['General'];
  return {
    id: `d${i + 1}`, employeeId: `EMP-DOC-${String(i + 1).padStart(3, '0')}`,
    name: `Dr. ${randomFrom(firstNames)} ${randomFrom(lastNames)}`,
    email: `doctor${i + 1}@hospital.com`, phone: randomPhone(),
    department: dept, specialization: randomFrom(specs),
    qualification: randomFrom(['MBBS, MD', 'MBBS, MS', 'MBBS, DM', 'MBBS, MCh', 'MBBS, DNB']),
    experience: randomInt(3, 30), consultationFee: randomInt(3, 15) * 100,
    availability: [
      { day: 'Monday', startTime: '09:00', endTime: '17:00', slotDuration: 15 },
      { day: 'Wednesday', startTime: '09:00', endTime: '17:00', slotDuration: 15 },
      { day: 'Friday', startTime: '09:00', endTime: '13:00', slotDuration: 15 }
    ],
    status: randomFrom(['available', 'available', 'busy', 'on-leave'] as const),
    rating: Number((3.5 + Math.random() * 1.5).toFixed(1)), totalPatients: randomInt(100, 5000)
  };
});

// Generate 100 Appointments
const appointmentTypes: ('opd' | 'follow-up' | 'lab' | 'radiology')[] = ['opd', 'follow-up', 'lab', 'radiology'];
const appointmentStatuses: ('scheduled' | 'confirmed' | 'checked-in' | 'in-progress' | 'completed' | 'cancelled')[] = ['scheduled', 'confirmed', 'checked-in', 'in-progress', 'completed', 'cancelled'];
export const mockAppointments: Appointment[] = Array.from({ length: 100 }, (_, i) => {
  const patient = randomFrom(mockPatients);
  const doctor = randomFrom(mockDoctors);
  const daysOffset = randomInt(-30, 14);
  const status = daysOffset < 0 ? randomFrom(['completed', 'cancelled', 'no-show'] as ('completed' | 'cancelled' | 'no-show')[]) : randomFrom(appointmentStatuses);
  return {
    id: `apt${i + 1}`, patientId: patient.id, patientName: `${patient.firstName} ${patient.lastName}`,
    patientUHID: patient.uhid, doctorId: doctor.id, doctorName: doctor.name,
    department: doctor.department, date: getDate(daysOffset),
    time: `${String(randomInt(9, 17)).padStart(2, '0')}:${randomFrom(['00', '15', '30', '45'])}`,
    duration: 15, type: randomFrom(appointmentTypes), status,
    reason: randomFrom(['Regular checkup', 'Follow-up visit', 'New symptoms', 'Lab results review', 'Prescription refill']),
    notes: Math.random() > 0.7 ? 'Patient requested early morning slot' : undefined,
    tokenNumber: randomInt(1, 50), isPrepaid: Math.random() > 0.5, amount: doctor.consultationFee
  };
}).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

// Generate 80 Lab Tests
const labTestNames = [
  { name: 'Complete Blood Count (CBC)', category: 'Hematology', range: 'WBC: 4.5-11.0 x10^9/L', cost: 350 },
  { name: 'Lipid Profile', category: 'Biochemistry', range: 'Total Cholesterol: <200 mg/dL', cost: 800 },
  { name: 'Liver Function Test (LFT)', category: 'Biochemistry', range: 'ALT: 7-56 U/L', cost: 900 },
  { name: 'Kidney Function Test (KFT)', category: 'Biochemistry', range: 'Creatinine: 0.7-1.3 mg/dL', cost: 750 },
  { name: 'Thyroid Profile (T3, T4, TSH)', category: 'Endocrinology', range: 'TSH: 0.4-4.0 mIU/L', cost: 650 },
  { name: 'HbA1c', category: 'Diabetes', range: 'Normal: <5.7%', cost: 550 },
  { name: 'Fasting Blood Sugar', category: 'Diabetes', range: '70-100 mg/dL', cost: 100 },
  { name: 'Urine Routine', category: 'Urinalysis', range: 'pH: 4.5-8.0', cost: 150 },
  { name: 'Blood Culture', category: 'Microbiology', range: 'No growth', cost: 1200 },
  { name: 'Vitamin D', category: 'Vitamins', range: '30-100 ng/mL', cost: 1500 },
  { name: 'Vitamin B12', category: 'Vitamins', range: '200-900 pg/mL', cost: 900 },
  { name: 'Iron Studies', category: 'Hematology', range: 'Serum Iron: 60-170 mcg/dL', cost: 800 },
  { name: 'ESR', category: 'Hematology', range: 'Male: 0-15 mm/hr', cost: 100 },
  { name: 'CRP', category: 'Immunology', range: '<10 mg/L', cost: 450 },
  { name: 'Prothrombin Time (PT/INR)', category: 'Coagulation', range: 'INR: 0.8-1.2', cost: 400 }
];
const labStatuses: ('ordered' | 'sample-collected' | 'processing' | 'completed')[] = ['ordered', 'sample-collected', 'processing', 'completed'];

export const mockLabTests: LabTest[] = Array.from({ length: 80 }, (_, i) => {
  const patient = randomFrom(mockPatients);
  const test = randomFrom(labTestNames);
  const daysAgo = randomInt(0, 30);
  const status = randomFrom(labStatuses);
  return {
    id: `lab${i + 1}`, patientId: patient.id, patientName: `${patient.firstName} ${patient.lastName}`,
    patientUHID: patient.uhid, testName: test.name, testCategory: test.category,
    orderedBy: randomFrom(mockDoctors).name, orderedDate: getDate(-daysAgo),
    sampleCollectedDate: status !== 'ordered' ? getDate(-daysAgo + 1) : undefined,
    resultDate: status === 'completed' ? getDate(-daysAgo + 2) : undefined,
    result: status === 'completed' ? randomFrom(['Normal', 'Slightly elevated', 'Within range', 'Abnormal - requires attention']) : undefined,
    normalRange: test.range, status, priority: randomFrom(['routine', 'routine', 'urgent', 'stat'] as const),
    cost: test.cost, technicianId: 'tech1', technicianName: 'Lab Tech',
    remarks: status === 'completed' && Math.random() > 0.7 ? 'Recommend follow-up test in 3 months' : undefined
  };
}).sort((a, b) => new Date(b.orderedDate).getTime() - new Date(a.orderedDate).getTime());

// Generate 60 Radiology Exams
const radiologyExams = [
  { type: 'x-ray', name: 'Chest X-Ray PA View', cost: 400 },
  { type: 'x-ray', name: 'X-Ray Spine (Cervical)', cost: 500 },
  { type: 'x-ray', name: 'X-Ray Knee Joint', cost: 350 },
  { type: 'ct-scan', name: 'CT Scan Brain Plain', cost: 3500 },
  { type: 'ct-scan', name: 'CT Scan Abdomen with Contrast', cost: 5500 },
  { type: 'ct-scan', name: 'HRCT Chest', cost: 4000 },
  { type: 'mri', name: 'MRI Brain with Contrast', cost: 8000 },
  { type: 'mri', name: 'MRI Spine (Lumbar)', cost: 7500 },
  { type: 'mri', name: 'MRI Knee Joint', cost: 6500 },
  { type: 'ultrasound', name: 'USG Abdomen Complete', cost: 1200 },
  { type: 'ultrasound', name: 'USG Pelvis', cost: 1000 },
  { type: 'ultrasound', name: 'Echo Cardiography', cost: 2000 },
  { type: 'mammography', name: 'Digital Mammography', cost: 2500 },
  { type: 'pet-scan', name: 'PET-CT Whole Body', cost: 25000 }
];
const radioStatuses: ('ordered' | 'scheduled' | 'in-progress' | 'completed' | 'reported')[] = ['ordered', 'scheduled', 'in-progress', 'completed', 'reported'];

export const mockRadiologyExams: RadiologyExam[] = Array.from({ length: 60 }, (_, i) => {
  const patient = randomFrom(mockPatients);
  const exam = randomFrom([...radiologyExams]);
  const daysAgo = randomInt(0, 30);
  const status = randomFrom(radioStatuses);
  return {
    id: `rad${i + 1}`, patientId: patient.id, patientName: `${patient.firstName} ${patient.lastName}`,
    patientUHID: patient.uhid, examType: exam.type as 'x-ray' | 'ct-scan' | 'mri' | 'ultrasound' | 'mammography' | 'pet-scan', examName: exam.name,
    orderedBy: randomFrom(mockDoctors).name, orderedDate: getDate(-daysAgo),
    scheduledDate: status !== 'ordered' ? getDate(-daysAgo + 1) : undefined,
    scheduledTime: status !== 'ordered' ? `${randomInt(9, 16)}:00` : undefined,
    completedDate: ['completed', 'reported'].includes(status) ? getDate(-daysAgo + 2) : undefined,
    status, priority: randomFrom(['routine', 'routine', 'urgent', 'stat'] as const),
    radiologistId: 'rad1', radiologistName: 'Dr. Radiologist',
    findings: status === 'reported' ? 'No significant abnormality detected.' : undefined,
    impression: status === 'reported' ? 'Normal study.' : undefined,
    cost: exam.cost
  };
}).sort((a, b) => new Date(b.orderedDate).getTime() - new Date(a.orderedDate).getTime());


// Generate 100 Medicines
const medicineData = [
  { name: 'Paracetamol 500mg', generic: 'Paracetamol', category: 'tablet', manufacturer: 'Cipla', price: 25 },
  { name: 'Amoxicillin 500mg', generic: 'Amoxicillin', category: 'capsule', manufacturer: 'Sun Pharma', price: 85 },
  { name: 'Omeprazole 20mg', generic: 'Omeprazole', category: 'capsule', manufacturer: 'Dr. Reddy\'s', price: 65 },
  { name: 'Metformin 500mg', generic: 'Metformin', category: 'tablet', manufacturer: 'USV', price: 35 },
  { name: 'Atorvastatin 10mg', generic: 'Atorvastatin', category: 'tablet', manufacturer: 'Ranbaxy', price: 120 },
  { name: 'Amlodipine 5mg', generic: 'Amlodipine', category: 'tablet', manufacturer: 'Pfizer', price: 45 },
  { name: 'Cetirizine 10mg', generic: 'Cetirizine', category: 'tablet', manufacturer: 'Cipla', price: 30 },
  { name: 'Azithromycin 500mg', generic: 'Azithromycin', category: 'tablet', manufacturer: 'Alkem', price: 95 },
  { name: 'Pantoprazole 40mg', generic: 'Pantoprazole', category: 'tablet', manufacturer: 'Torrent', price: 75 },
  { name: 'Losartan 50mg', generic: 'Losartan', category: 'tablet', manufacturer: 'Lupin', price: 55 },
  { name: 'Cough Syrup', generic: 'Dextromethorphan', category: 'syrup', manufacturer: 'Mankind', price: 85 },
  { name: 'Insulin Glargine', generic: 'Insulin', category: 'injection', manufacturer: 'Sanofi', price: 1200 },
  { name: 'Betadine Cream', generic: 'Povidone-Iodine', category: 'cream', manufacturer: 'Win-Medicare', price: 65 },
  { name: 'Eye Drops', generic: 'Ofloxacin', category: 'drops', manufacturer: 'Alcon', price: 120 },
  { name: 'Salbutamol Inhaler', generic: 'Salbutamol', category: 'inhaler', manufacturer: 'Cipla', price: 180 },
  { name: 'ORS Powder', generic: 'Electrolytes', category: 'powder', manufacturer: 'FDC', price: 25 },
  { name: 'Diclofenac 50mg', generic: 'Diclofenac', category: 'tablet', manufacturer: 'Novartis', price: 40 },
  { name: 'Ranitidine 150mg', generic: 'Ranitidine', category: 'tablet', manufacturer: 'GSK', price: 35 },
  { name: 'Ciprofloxacin 500mg', generic: 'Ciprofloxacin', category: 'tablet', manufacturer: 'Bayer', price: 90 },
  { name: 'Montelukast 10mg', generic: 'Montelukast', category: 'tablet', manufacturer: 'Merck', price: 110 }
];

export const mockMedicines: Medicine[] = Array.from({ length: 100 }, (_, i) => {
  const med = medicineData[i % medicineData.length];
  const qty = randomInt(0, 500);
  const minQty = 50;
  const daysToExpiry = randomInt(-30, 365);
  return {
    id: `med${i + 1}`, name: `${med.name}${i >= 20 ? ` - Batch ${Math.floor(i / 20) + 1}` : ''}`,
    genericName: med.generic, category: med.category as any, manufacturer: med.manufacturer,
    batchNumber: `BN-${randomInt(10000, 99999)}`, sku: `SKU-${String(i + 1).padStart(5, '0')}`,
    quantity: qty, minQuantity: minQty, unitPrice: med.price * 0.7, sellingPrice: med.price,
    expiryDate: getDate(daysToExpiry), location: `Rack ${randomFrom(['A', 'B', 'C', 'D'])}-${randomInt(1, 10)}`,
    status: daysToExpiry < 0 ? 'expired' : qty === 0 ? 'out-of-stock' : qty < minQty ? 'low-stock' : 'in-stock',
    requiresPrescription: Math.random() > 0.3
  };
});

// Generate 50 Employees
const designations: Record<string, string[]> = {
  doctor: ['Consultant', 'Senior Consultant', 'Junior Resident', 'Senior Resident', 'HOD'],
  nurse: ['Staff Nurse', 'Senior Nurse', 'Head Nurse', 'ICU Nurse', 'OT Nurse'],
  receptionist: ['Front Desk Executive', 'Senior Receptionist', 'Patient Coordinator'],
  lab_technician: ['Lab Technician', 'Senior Lab Technician', 'Lab Supervisor'],
  pharmacist: ['Pharmacist', 'Senior Pharmacist', 'Chief Pharmacist'],
  hr_manager: ['HR Executive', 'HR Manager', 'HR Director'],
  finance_manager: ['Accountant', 'Finance Manager', 'CFO'],
  admin: ['Admin Executive', 'Admin Manager', 'Operations Head']
};
const roles: ('doctor' | 'nurse' | 'receptionist' | 'lab_technician' | 'pharmacist' | 'hr_manager' | 'finance_manager' | 'admin')[] = ['doctor', 'nurse', 'receptionist', 'lab_technician', 'pharmacist', 'hr_manager', 'finance_manager', 'admin'];
const deptList: Department[] = ['General Medicine', 'Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'Gynecology', 'Oncology', 'Dermatology', 'ENT', 'Ophthalmology', 'Psychiatry', 'Emergency', 'Surgery', 'Radiology', 'Pathology', 'Pharmacy', 'ICU', 'NICU', 'Administration', 'HR', 'Finance', 'Front Desk'];

export const mockEmployees: Employee[] = Array.from({ length: 50 }, (_, i) => {
  const role = roles[i % roles.length];
  const desigs = designations[role] || ['Executive'];
  const joiningDaysAgo = randomInt(30, 2000);
  return {
    id: `emp${i + 1}`, employeeId: `EMP-${String(i + 1).padStart(4, '0')}`,
    name: `${randomFrom(firstNames)} ${randomFrom(lastNames)}`,
    email: `employee${i + 1}@hospital.com`, phone: randomPhone(),
    role: role, department: randomFrom(deptList),
    designation: randomFrom(desigs), joiningDate: getDate(-joiningDaysAgo),
    salary: randomInt(25000, 150000), status: randomFrom(['active', 'active', 'active', 'on-leave'] as const),
    reportingTo: i > 0 ? `emp${randomInt(1, Math.min(i, 10))}` : undefined,
    address: `${randomInt(1, 999)} ${randomFrom(['MG Road', 'Park Street', 'Hill Road'])}`,
    emergencyContact: randomPhone(),
    bankDetails: {
      bankName: randomFrom(['HDFC Bank', 'ICICI Bank', 'SBI', 'Axis Bank', 'Kotak']),
      accountNumber: `${randomInt(10000000000, 99999999999)}`,
      ifscCode: `${randomFrom(['HDFC', 'ICIC', 'SBIN', 'UTIB'])}0${randomInt(100000, 999999)}`,
      accountHolderName: `${randomFrom(firstNames)} ${randomFrom(lastNames)}`
    },
    documents: [{ id: 'doc1', type: 'id-proof' as const, name: 'Aadhar Card', uploadDate: getDate(-joiningDaysAgo) }]
  };
}).sort((a, b) => new Date(b.joiningDate).getTime() - new Date(a.joiningDate).getTime());

// Generate 60 Leave Requests
const leaveTypes: ('casual' | 'sick' | 'earned' | 'unpaid')[] = ['casual', 'sick', 'earned', 'unpaid'];
export const mockLeaveRequests: LeaveRequest[] = Array.from({ length: 60 }, (_, i) => {
  const emp = randomFrom(mockEmployees);
  const daysAgo = randomInt(-7, 30);
  const leaveDays = randomInt(1, 5);
  return {
    id: `leave${i + 1}`, employeeId: emp.id, employeeName: emp.name,
    leaveType: randomFrom(leaveTypes), fromDate: getDate(-daysAgo),
    toDate: getDate(-daysAgo + leaveDays), days: leaveDays,
    reason: randomFrom(['Personal work', 'Medical appointment', 'Family function', 'Not feeling well', 'Travel']),
    status: randomFrom(['pending', 'approved', 'approved', 'rejected'] as const),
    appliedDate: getDate(-daysAgo - 3),
    approvedBy: Math.random() > 0.3 ? 'HR Manager' : undefined,
    remarks: Math.random() > 0.7 ? 'Approved as per policy' : undefined
  };
}).sort((a, b) => new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime());

// Generate Attendance for last 30 days
export const mockAttendance: Attendance[] = [];
mockEmployees.slice(0, 30).forEach(emp => {
  for (let d = 0; d < 30; d++) {
    const status = randomFrom(['present', 'present', 'present', 'present', 'absent', 'half-day', 'on-leave'] as const);
    mockAttendance.push({
      id: `att-${emp.id}-${d}`, employeeId: emp.id, employeeName: emp.name,
      date: getDate(-d), checkIn: status === 'present' || status === 'half-day' ? `0${randomInt(8, 9)}:${randomInt(0, 59).toString().padStart(2, '0')}` : undefined,
      checkOut: status === 'present' ? `${randomInt(17, 19)}:${randomInt(0, 59).toString().padStart(2, '0')}` : status === 'half-day' ? `13:${randomInt(0, 59).toString().padStart(2, '0')}` : undefined,
      status, workHours: status === 'present' ? randomInt(8, 10) : status === 'half-day' ? 4 : 0
    });
  }
});
mockAttendance.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

// Generate 50 Payroll Records
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const currentYear = new Date().getFullYear();
export const mockPayroll: Payroll[] = Array.from({ length: 50 }, (_, i) => {
  const emp = mockEmployees[i % mockEmployees.length];
  const monthIdx = (new Date().getMonth() - Math.floor(i / mockEmployees.length) + 12) % 12;
  const basic = emp.salary * 0.5;
  const hra = basic * 0.4;
  const da = basic * 0.1;
  const pf = basic * 0.12;
  const tax = emp.salary > 50000 ? emp.salary * 0.1 : 0;
  return {
    id: `pay${i + 1}`, employeeId: emp.employeeId, employeeName: emp.name,
    month: months[monthIdx], year: currentYear,
    basicSalary: basic,
    allowances: [{ type: 'hra' as const, amount: hra }, { type: 'da' as const, amount: da }, { type: 'medical' as const, amount: 1500 }],
    deductions: [{ type: 'pf' as const, amount: pf }, { type: 'tax' as const, amount: tax }],
    grossSalary: basic + hra + da + 1500,
    netSalary: basic + hra + da + 1500 - pf - tax,
    status: randomFrom(['processed', 'paid', 'paid'] as const),
    paymentDate: i < 20 ? getDate(-randomInt(1, 15)) : undefined
  };
}).sort((a, b) => {
  const yearDiff = b.year - a.year;
  if (yearDiff !== 0) return yearDiff;
  return months.indexOf(b.month) - months.indexOf(a.month);
});


// Generate 80 Bills
const billTypes: ('opd' | 'ipd' | 'pharmacy' | 'lab' | 'radiology' | 'surgery' | 'emergency')[] = ['opd', 'ipd', 'pharmacy', 'lab', 'radiology', 'surgery', 'emergency'];
export const mockBills: Bill[] = Array.from({ length: 80 }, (_, i) => {
  const patient = randomFrom(mockPatients);
  const billType = randomFrom(billTypes);
  const daysAgo = randomInt(0, 60);
  const subtotal = randomInt(500, 50000);
  const discount = Math.random() > 0.7 ? subtotal * 0.1 : 0;
  const tax = subtotal * 0.05;
  const total = subtotal - discount + tax;
  const paid = randomFrom([0, total * 0.5, total]);
  return {
    id: `bill${i + 1}`, billNumber: `INV-${getDate(-daysAgo).replace(/-/g, '')}-${String(i + 1).padStart(4, '0')}`,
    patientId: patient.id, patientName: `${patient.firstName} ${patient.lastName}`,
    patientUHID: patient.uhid, billDate: getDate(-daysAgo), dueDate: getDate(-daysAgo + 15),
    billType, items: [
      { id: 'item1', description: `${billType.toUpperCase()} Charges`, category: billType, quantity: 1, unitPrice: subtotal, discount: 0, totalPrice: subtotal }
    ],
    subtotal, discount, tax, totalAmount: total, paidAmount: paid, balanceAmount: total - paid,
    status: (paid >= total ? 'paid' : paid > 0 ? 'partial' : 'pending') as 'paid' | 'partial' | 'pending',
    payments: paid > 0 ? [{ id: 'p1', amount: paid, method: randomFrom(['cash', 'card', 'upi'] as ('cash' | 'card' | 'upi')[]), date: getDate(-daysAgo), receivedBy: 'Cashier' }] : []
  };
}).sort((a, b) => new Date(b.billDate).getTime() - new Date(a.billDate).getTime());

// Generate 80 Inventory Items
const inventoryCategories = ['medicine', 'consumable', 'equipment', 'surgical', 'lab-reagent', 'office'] as const;
const inventoryNames: Record<string, string[]> = {
  medicine: ['Paracetamol', 'Amoxicillin', 'Omeprazole', 'Metformin', 'Insulin'],
  consumable: ['Surgical Gloves', 'Face Masks', 'Cotton Rolls', 'Bandages', 'Syringes', 'IV Sets', 'Gauze Pads'],
  equipment: ['BP Monitor', 'Stethoscope', 'Thermometer', 'Pulse Oximeter', 'Wheelchair', 'Stretcher'],
  surgical: ['Surgical Blades', 'Sutures', 'Surgical Drapes', 'Catheters', 'Surgical Scissors'],
  'lab-reagent': ['Blood Collection Tubes', 'Reagent Strips', 'Culture Media', 'Staining Solutions'],
  office: ['Printer Paper', 'Pens', 'Files', 'Registers', 'Stamps']
};

export const mockInventory: InventoryItem[] = Array.from({ length: 80 }, (_, i) => {
  const category = inventoryCategories[i % inventoryCategories.length];
  const names = inventoryNames[category];
  const qty = randomInt(0, 500);
  const minQty = randomInt(20, 100);
  return {
    id: `inv${i + 1}`, name: `${names[i % names.length]}${i >= names.length ? ` - Type ${Math.floor(i / names.length) + 1}` : ''}`,
    category, sku: `INV-${category.substring(0, 3).toUpperCase()}-${String(i + 1).padStart(4, '0')}`,
    batchNumber: category !== 'equipment' && category !== 'office' ? `BN-${randomInt(10000, 99999)}` : undefined,
    manufacturer: randomFrom(['3M', 'Johnson & Johnson', 'Medline', 'Cardinal Health', 'B. Braun']),
    quantity: qty, minQuantity: minQty, unitPrice: randomInt(10, 5000),
    expiryDate: category !== 'equipment' && category !== 'office' ? getDate(randomInt(-30, 365)) : undefined,
    location: `Store ${randomFrom(['A', 'B', 'C'])}-${randomInt(1, 20)}`,
    status: qty === 0 ? 'out-of-stock' : qty < minQty ? 'low-stock' : 'in-stock',
    lastRestocked: getDate(-randomInt(1, 60)), supplier: randomFrom(['MedSupply Co', 'HealthCare Distributors', 'PharmaCorp', 'MedEquip Ltd'])
  };
});

// Alias for backward compatibility
export const mockInventoryItems = mockInventory;

// Generate 40 Emergency Cases
const triageLevels: TriageLevel[] = ['critical', 'urgent', 'moderate', 'minor'];
const emergencyComplaints = ['Chest Pain', 'Difficulty Breathing', 'Severe Abdominal Pain', 'Head Injury', 'Road Traffic Accident', 'Fall from Height', 'Seizures', 'High Fever', 'Severe Bleeding', 'Unconscious', 'Allergic Reaction', 'Burns', 'Fracture', 'Poisoning'];

export const mockEmergencyCases: EmergencyCase[] = Array.from({ length: 40 }, (_, i) => {
  const patient = Math.random() > 0.3 ? randomFrom(mockPatients) : null;
  const hoursAgo = randomInt(0, 72);
  return {
    id: `emg${i + 1}`, patientId: patient?.id,
    patientName: patient ? `${patient.firstName} ${patient.lastName}` : `${randomFrom(firstNames)} ${randomFrom(lastNames)}`,
    age: randomInt(5, 85), gender: randomFrom(['male', 'female'] as ('male' | 'female')[]), phone: randomPhone(),
    arrivalTime: getDateTime(0, -hoursAgo), triageLevel: randomFrom(triageLevels),
    chiefComplaint: randomFrom(emergencyComplaints),
    vitals: {
      bloodPressure: `${randomInt(90, 180)}/${randomInt(60, 110)}`,
      pulse: randomInt(60, 120), temperature: Number((36 + Math.random() * 3).toFixed(1)),
      weight: randomInt(40, 100), height: randomInt(150, 190), spo2: randomInt(88, 100), respiratoryRate: randomInt(12, 25)
    },
    assignedDoctorId: randomFrom(mockDoctors).id, assignedDoctorName: randomFrom(mockDoctors).name,
    status: randomFrom(['triaged', 'under-treatment', 'admitted', 'discharged'] as ('triaged' | 'under-treatment' | 'admitted' | 'discharged')[]),
    notes: ['Initial assessment completed', 'Vitals monitored'],
    disposition: Math.random() > 0.5 ? randomFrom(['discharge', 'admit', 'refer'] as ('discharge' | 'admit' | 'refer')[]) : undefined
  };
}).sort((a, b) => new Date(b.arrivalTime).getTime() - new Date(a.arrivalTime).getTime());

// Generate 30 IPD Admissions
const wardNames = ['General Ward A', 'General Ward B', 'Private Ward', 'Semi-Private Ward', 'ICU', 'NICU', 'Cardiac ICU'];
export const mockIPDAdmissions: IPDAdmission[] = Array.from({ length: 30 }, (_, i) => {
  const patient = randomFrom(mockPatients);
  const doctor = randomFrom(mockDoctors);
  const daysAgo = randomInt(0, 30);
  const isDisc = Math.random() > 0.6;
  return {
    id: `ipd${i + 1}`, patientId: patient.id, patientName: `${patient.firstName} ${patient.lastName}`,
    patientUHID: patient.uhid, admissionDate: getDate(-daysAgo),
    dischargeDate: isDisc ? getDate(-daysAgo + randomInt(2, 10)) : undefined,
    department: doctor.department, attendingDoctorId: doctor.id, attendingDoctorName: doctor.name,
    wardId: `ward${i % 7 + 1}`, wardName: wardNames[i % 7],
    bedId: `bed${randomInt(1, 50)}`, bedNumber: `${randomFrom(['A', 'B', 'C'])}${randomInt(1, 20)}`,
    bedType: randomFrom(['general', 'semi-private', 'private', 'icu'] as ('general' | 'semi-private' | 'private' | 'icu')[]),
    diagnosis: randomFrom(['Pneumonia', 'Cardiac Observation', 'Post-Surgery Recovery', 'Dengue', 'Typhoid', 'Fracture Management']),
    status: isDisc ? 'discharged' as const : randomFrom(['admitted', 'under-treatment'] as ('admitted' | 'under-treatment')[]),
    dailyCharges: randomInt(2000, 15000), totalCharges: randomInt(20000, 200000),
    insuranceClaimed: Math.random() > 0.5, notes: ['Admission completed', 'Treatment started']
  };
}).sort((a, b) => new Date(b.admissionDate).getTime() - new Date(a.admissionDate).getTime());

// Generate 25 Surgeries
const surgeryTypes = ['Appendectomy', 'Cholecystectomy', 'Hernia Repair', 'Knee Replacement', 'Hip Replacement', 'CABG', 'Cataract Surgery', 'C-Section', 'Hysterectomy', 'Thyroidectomy'];
export const mockSurgeries: Surgery[] = Array.from({ length: 25 }, (_, i) => {
  const patient = randomFrom(mockPatients);
  const surgeon = mockDoctors.find(d => d.department === 'Surgery') || randomFrom(mockDoctors);
  const daysOffset = randomInt(-14, 14);
  return {
    id: `surg${i + 1}`, patientId: patient.id, patientName: `${patient.firstName} ${patient.lastName}`,
    surgeryType: randomFrom(surgeryTypes), surgeonId: surgeon.id, surgeonName: surgeon.name,
    anesthetistId: 'anes1', anesthetistName: 'Dr. Anesthesia',
    otRoom: `OT-${randomInt(1, 5)}`, scheduledDate: getDate(daysOffset),
    scheduledTime: `${randomInt(8, 14)}:00`, estimatedDuration: randomInt(60, 300),
    status: daysOffset < 0 ? 'completed' as const : randomFrom(['scheduled', 'pre-op'] as ('scheduled' | 'pre-op')[]),
    preOpNotes: 'Patient prepared for surgery', postOpNotes: daysOffset < 0 ? 'Surgery successful' : undefined,
    consumables: [{ itemId: 'c1', itemName: 'Surgical Kit', quantity: 1, unitCost: 5000, totalCost: 5000 }],
    totalCost: randomInt(50000, 500000)
  };
}).sort((a, b) => new Date(b.scheduledDate).getTime() - new Date(a.scheduledDate).getTime());

// Generate Blood Bank Data
export const mockBloodUnits: BloodUnit[] = Array.from({ length: 50 }, (_, i) => ({
  id: `bu${i + 1}`, bloodGroup: randomFrom(bloodGroups) as any,
  component: randomFrom(['whole-blood', 'packed-rbc', 'platelets', 'plasma'] as const),
  donorId: `donor${i + 1}`, donorName: `${randomFrom(firstNames)} ${randomFrom(lastNames)}`,
  collectionDate: getDate(-randomInt(1, 30)), expiryDate: getDate(randomInt(-5, 35)),
  status: randomFrom(['available', 'available', 'reserved', 'issued'] as const),
  volume: randomFrom([350, 450]), bagNumber: `BAG-${randomInt(10000, 99999)}`
}));

export const mockBloodRequests: BloodRequest[] = Array.from({ length: 20 }, (_, i) => {
  const patient = randomFrom(mockPatients);
  return {
    id: `br${i + 1}`, patientId: patient.id, patientName: `${patient.firstName} ${patient.lastName}`,
    bloodGroup: randomFrom(bloodGroups) as any, component: 'packed-rbc',
    unitsRequired: randomInt(1, 4), unitsIssued: randomInt(0, 2),
    requestedBy: randomFrom(mockDoctors).name, requestDate: getDate(-randomInt(0, 14)),
    requiredDate: getDate(randomInt(0, 7)), priority: randomFrom(['routine', 'urgent', 'emergency'] as const),
    status: randomFrom(['pending', 'approved', 'issued'] as const),
    purpose: randomFrom(['Surgery', 'Transfusion', 'Emergency', 'Anemia Treatment'])
  };
}).sort((a, b) => new Date(b.requestDate).getTime() - new Date(a.requestDate).getTime());


// Wards and Beds
export const mockWards: Ward[] = wardNames.map((name, i) => ({
  id: `ward${i + 1}`, name, department: randomFrom([...departments]),
  totalBeds: randomInt(10, 30), occupiedBeds: randomInt(5, 20), availableBeds: randomInt(2, 10),
  bedType: i < 2 ? 'general' : i < 4 ? 'semi-private' : i === 4 ? 'icu' : i === 5 ? 'nicu' : 'private',
  chargesPerDay: i < 2 ? 2000 : i < 4 ? 4000 : i === 4 ? 15000 : i === 5 ? 20000 : 8000
}));

export const mockBeds: Bed[] = Array.from({ length: 100 }, (_, i) => {
  const ward = mockWards[i % mockWards.length];
  const isOccupied = Math.random() > 0.4;
  const patient = isOccupied ? randomFrom(mockPatients) : null;
  return {
    id: `bed${i + 1}`, wardId: ward.id, bedNumber: `${ward.name.charAt(0)}${i + 1}`,
    bedType: ward.bedType, status: isOccupied ? 'occupied' : randomFrom(['available', 'available', 'maintenance'] as const),
    currentPatientId: patient?.id, currentPatientName: patient ? `${patient.firstName} ${patient.lastName}` : undefined
  };
});

// OT Rooms
export const mockOTRooms: OTRoom[] = [
  { id: 'ot1', name: 'OT-1 Major', type: 'major', status: 'available', equipment: ['Anesthesia Machine', 'Surgical Lights', 'Monitor'] },
  { id: 'ot2', name: 'OT-2 Major', type: 'major', status: 'in-use', equipment: ['Anesthesia Machine', 'Surgical Lights', 'Monitor', 'C-Arm'] },
  { id: 'ot3', name: 'OT-3 Minor', type: 'minor', status: 'available', equipment: ['Surgical Lights', 'Monitor'] },
  { id: 'ot4', name: 'OT-4 Emergency', type: 'emergency', status: 'available', equipment: ['Anesthesia Machine', 'Surgical Lights', 'Monitor', 'Defibrillator'] },
  { id: 'ot5', name: 'OT-5 Cardiac', type: 'major', status: 'cleaning', equipment: ['Heart-Lung Machine', 'Anesthesia Machine', 'Surgical Lights', 'Monitor'] }
];

// Dashboard Stats
export const mockDashboardStats: DashboardStats = {
  totalPatients: mockPatients.length,
  todayOPD: mockAppointments.filter(a => a.date === getDate(0) && a.type === 'opd').length || 45,
  currentIPD: mockIPDAdmissions.filter(a => !a.dischargeDate).length,
  emergencyCases: mockEmergencyCases.filter(e => e.status !== 'discharged').length,
  scheduledSurgeries: mockSurgeries.filter(s => s.status === 'scheduled').length,
  pendingLabTests: mockLabTests.filter(t => t.status !== 'completed').length,
  pendingRadiology: mockRadiologyExams.filter(r => r.status !== 'reported').length,
  todayRevenue: randomInt(200000, 500000),
  pendingPayments: mockBills.filter(b => b.status === 'pending' || b.status === 'partial').reduce((sum, b) => sum + b.balanceAmount, 0),
  lowStockItems: mockInventory.filter(i => i.status === 'low-stock').length,
  staffOnDuty: mockEmployees.filter(e => e.status === 'active').length,
  bedOccupancy: Math.round((mockBeds.filter(b => b.status === 'occupied').length / mockBeds.length) * 100)
};

// Revenue Data (last 7 days)
export const mockRevenueData: RevenueData[] = Array.from({ length: 7 }, (_, i) => ({
  date: getDate(-6 + i),
  opd: randomInt(30000, 80000), ipd: randomInt(100000, 300000),
  pharmacy: randomInt(20000, 50000), lab: randomInt(15000, 40000),
  radiology: randomInt(25000, 60000), surgery: randomInt(50000, 200000),
  emergency: randomInt(10000, 30000),
  total: randomInt(250000, 700000)
}));

// Notifications
export const mockNotifications: Notification[] = [
  { id: 'n1', type: 'emergency', title: 'Critical Patient', message: 'New critical patient in Emergency', timestamp: getDateTime(0, -1), read: false, priority: 'critical' },
  { id: 'n2', type: 'inventory', title: 'Low Stock Alert', message: '15 items are running low on stock', timestamp: getDateTime(0, -2), read: false, priority: 'high' },
  { id: 'n3', type: 'lab', title: 'Lab Results Ready', message: '12 lab reports pending review', timestamp: getDateTime(0, -3), read: true, priority: 'medium' },
  { id: 'n4', type: 'appointment', title: 'Appointments Today', message: '45 appointments scheduled for today', timestamp: getDateTime(0, -4), read: true, priority: 'low' },
  { id: 'n5', type: 'billing', title: 'Pending Payments', message: '₹2.5L in pending payments', timestamp: getDateTime(0, -5), read: false, priority: 'medium' },
  { id: 'n6', type: 'hr', title: 'Leave Requests', message: '8 leave requests pending approval', timestamp: getDateTime(-1), read: true, priority: 'low' },
  { id: 'n7', type: 'pharmacy', title: 'Expiring Medicines', message: '23 medicines expiring this month', timestamp: getDateTime(-1, -2), read: false, priority: 'high' },
  { id: 'n8', type: 'system', title: 'System Update', message: 'Scheduled maintenance tonight at 2 AM', timestamp: getDateTime(-2), read: true, priority: 'low' }
];

// OPD Visits
export const mockOPDVisits: OPDVisit[] = mockAppointments.filter(a => a.type === 'opd' && a.status === 'completed').slice(0, 30).map((apt, i) => ({
  id: `opd${i + 1}`, patientId: apt.patientId, patientName: apt.patientName,
  doctorId: apt.doctorId, doctorName: apt.doctorName, department: apt.department,
  date: apt.date, tokenNumber: apt.tokenNumber || i + 1,
  chiefComplaint: apt.reason,
  vitals: {
    bloodPressure: `${randomInt(110, 140)}/${randomInt(70, 90)}`,
    pulse: randomInt(70, 90), temperature: 98.6, weight: randomInt(50, 90),
    height: randomInt(155, 180), spo2: randomInt(96, 99), respiratoryRate: randomInt(14, 18)
  },
  diagnosis: randomFrom(['Upper Respiratory Infection', 'Hypertension', 'Diabetes Follow-up', 'General Checkup', 'Gastritis']),
  prescriptions: [{ id: 'rx1', medicineId: 'med1', medicineName: 'Paracetamol 500mg', dosage: '1 tablet', frequency: 'Twice daily', duration: '5 days', quantity: 10, instructions: 'After food' }],
  labOrders: [], radiologyOrders: [], status: 'completed',
  consultationNotes: 'Patient advised rest and medication.'
}));
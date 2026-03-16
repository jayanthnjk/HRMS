// ============================================
// HRMS - Multispecialty Hospital Types
// ============================================

// User Roles for RBAC
export type UserRole = 
  | 'super_admin'
  | 'admin'
  | 'doctor'
  | 'nurse'
  | 'receptionist'
  | 'lab_technician'
  | 'pharmacist'
  | 'radiologist'
  | 'hr_manager'
  | 'finance_manager'
  | 'patient';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: 'active' | 'inactive' | 'locked';
  avatar?: string;
  phone?: string;
  department?: string;
  designation?: string;
  employeeId?: string;
  lastLogin?: string;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  token: string | null;
  loading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

// Hospital Departments/Divisions
export type Department = 
  | 'General Medicine'
  | 'Cardiology'
  | 'Neurology'
  | 'Orthopedics'
  | 'Pediatrics'
  | 'Gynecology'
  | 'Oncology'
  | 'Dermatology'
  | 'ENT'
  | 'Ophthalmology'
  | 'Psychiatry'
  | 'Emergency'
  | 'Surgery'
  | 'Radiology'
  | 'Pathology'
  | 'Pharmacy'
  | 'ICU'
  | 'NICU'
  | 'Administration'
  | 'HR'
  | 'Finance'
  | 'Front Desk';

// Patient
export interface Patient {
  id: string;
  uhid: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  bloodGroup: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  emergencyContact: string;
  emergencyContactName: string;
  insuranceProvider?: string;
  insurancePolicyNumber?: string;
  allergies?: string[];
  chronicConditions?: string[];
  registrationDate: string;
  status: 'active' | 'inactive' | 'deceased';
  totalVisits: number;
  lastVisit?: string;
}

// Doctor
export interface Doctor {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  department: Department;
  specialization: string;
  qualification: string;
  experience: number;
  consultationFee: number;
  availability: DoctorAvailability[];
  status: 'available' | 'busy' | 'on-leave' | 'unavailable';
  rating: number;
  totalPatients: number;
}

export interface DoctorAvailability {
  day: string;
  startTime: string;
  endTime: string;
  slotDuration: number;
}

// Appointments
export type AppointmentType = 'opd' | 'ipd' | 'emergency' | 'follow-up' | 'lab' | 'radiology' | 'surgery';
export type AppointmentStatus = 'scheduled' | 'confirmed' | 'checked-in' | 'in-progress' | 'completed' | 'cancelled' | 'no-show';

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  patientUHID: string;
  doctorId: string;
  doctorName: string;
  department: Department;
  date: string;
  time: string;
  duration: number;
  type: AppointmentType;
  status: AppointmentStatus;
  reason: string;
  notes?: string;
  tokenNumber?: number;
  isPrepaid: boolean;
  amount: number;
}

// OPD (Outpatient)
export interface OPDVisit {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  department: Department;
  date: string;
  tokenNumber: number;
  chiefComplaint: string;
  vitals: Vitals;
  diagnosis: string;
  prescriptions: Prescription[];
  labOrders: LabOrder[];
  radiologyOrders: RadiologyOrder[];
  followUpDate?: string;
  status: 'waiting' | 'in-consultation' | 'completed';
  consultationNotes?: string;
}

export interface Vitals {
  bloodPressure: string;
  pulse: number;
  temperature: number;
  weight: number;
  height: number;
  spo2: number;
  respiratoryRate: number;
}

// IPD (Inpatient)
export type BedType = 'general' | 'semi-private' | 'private' | 'icu' | 'nicu' | 'isolation';
export type AdmissionStatus = 'admitted' | 'under-treatment' | 'discharged' | 'transferred' | 'expired';

export interface IPDAdmission {
  id: string;
  patientId: string;
  patientName: string;
  patientUHID: string;
  admissionDate: string;
  dischargeDate?: string;
  department: Department;
  attendingDoctorId: string;
  attendingDoctorName: string;
  wardId: string;
  wardName: string;
  bedId: string;
  bedNumber: string;
  bedType: BedType;
  diagnosis: string;
  status: AdmissionStatus;
  dailyCharges: number;
  totalCharges: number;
  insuranceClaimed: boolean;
  notes: string[];
}

export interface Ward {
  id: string;
  name: string;
  department: Department;
  totalBeds: number;
  occupiedBeds: number;
  availableBeds: number;
  bedType: BedType;
  chargesPerDay: number;
}

export interface Bed {
  id: string;
  wardId: string;
  bedNumber: string;
  bedType: BedType;
  status: 'available' | 'occupied' | 'maintenance' | 'reserved';
  currentPatientId?: string;
  currentPatientName?: string;
}

// Emergency
export type TriageLevel = 'critical' | 'urgent' | 'moderate' | 'minor';

export interface EmergencyCase {
  id: string;
  patientId?: string;
  patientName: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  phone: string;
  arrivalTime: string;
  triageLevel: TriageLevel;
  chiefComplaint: string;
  vitals: Vitals;
  assignedDoctorId?: string;
  assignedDoctorName?: string;
  status: 'triaged' | 'under-treatment' | 'admitted' | 'discharged' | 'referred' | 'expired';
  notes: string[];
  disposition?: 'discharge' | 'admit' | 'refer' | 'dama';
}

// Surgery/OT
export type SurgeryStatus = 'scheduled' | 'pre-op' | 'in-progress' | 'post-op' | 'completed' | 'cancelled';

export interface Surgery {
  id: string;
  patientId: string;
  patientName: string;
  surgeryType: string;
  surgeonId: string;
  surgeonName: string;
  anesthetistId: string;
  anesthetistName: string;
  otRoom: string;
  scheduledDate: string;
  scheduledTime: string;
  estimatedDuration: number;
  actualStartTime?: string;
  actualEndTime?: string;
  status: SurgeryStatus;
  preOpNotes: string;
  postOpNotes?: string;
  complications?: string;
  consumables: SurgeryConsumable[];
  totalCost: number;
}

export interface SurgeryConsumable {
  itemId: string;
  itemName: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
}

export interface OTRoom {
  id: string;
  name: string;
  type: 'major' | 'minor' | 'emergency';
  status: 'available' | 'in-use' | 'cleaning' | 'maintenance';
  currentSurgeryId?: string;
  equipment: string[];
}

// Lab Management
export type LabTestStatus = 'ordered' | 'sample-collected' | 'processing' | 'completed' | 'cancelled';

export interface LabTest {
  id: string;
  patientId: string;
  patientName: string;
  patientUHID: string;
  testName: string;
  testCategory: string;
  orderedBy: string;
  orderedDate: string;
  sampleCollectedDate?: string;
  resultDate?: string;
  result?: string;
  normalRange: string;
  status: LabTestStatus;
  priority: 'routine' | 'urgent' | 'stat';
  cost: number;
  technicianId?: string;
  technicianName?: string;
  remarks?: string;
}

export interface LabOrder {
  testId: string;
  testName: string;
  priority: 'routine' | 'urgent' | 'stat';
}

// Radiology
export type RadiologyType = 'x-ray' | 'ct-scan' | 'mri' | 'ultrasound' | 'mammography' | 'pet-scan';
export type RadiologyStatus = 'ordered' | 'scheduled' | 'in-progress' | 'completed' | 'reported';

export interface RadiologyExam {
  id: string;
  patientId: string;
  patientName: string;
  patientUHID: string;
  examType: RadiologyType;
  examName: string;
  orderedBy: string;
  orderedDate: string;
  scheduledDate?: string;
  scheduledTime?: string;
  completedDate?: string;
  status: RadiologyStatus;
  priority: 'routine' | 'urgent' | 'stat';
  radiologistId?: string;
  radiologistName?: string;
  findings?: string;
  impression?: string;
  cost: number;
  images?: string[];
}

export interface RadiologyOrder {
  examType: RadiologyType;
  examName: string;
  priority: 'routine' | 'urgent' | 'stat';
  clinicalHistory: string;
}

// Pharmacy
export type MedicineCategory = 'tablet' | 'capsule' | 'syrup' | 'injection' | 'cream' | 'drops' | 'inhaler' | 'powder';

export interface Medicine {
  id: string;
  name: string;
  genericName: string;
  category: MedicineCategory;
  manufacturer: string;
  batchNumber: string;
  sku: string;
  quantity: number;
  minQuantity: number;
  unitPrice: number;
  sellingPrice: number;
  expiryDate: string;
  location: string;
  status: 'in-stock' | 'low-stock' | 'out-of-stock' | 'expired';
  requiresPrescription: boolean;
}

export interface Prescription {
  id: string;
  medicineId: string;
  medicineName: string;
  dosage: string;
  frequency: string;
  duration: string;
  quantity: number;
  instructions: string;
}

export interface PharmacyDispense {
  id: string;
  patientId: string;
  patientName: string;
  prescriptionId?: string;
  items: DispenseItem[];
  totalAmount: number;
  discount: number;
  netAmount: number;
  paymentStatus: 'pending' | 'paid' | 'partial';
  dispensedBy: string;
  dispensedDate: string;
}

export interface DispenseItem {
  medicineId: string;
  medicineName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  batchNumber: string;
}

// Blood Bank
export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export interface BloodUnit {
  id: string;
  bloodGroup: BloodGroup;
  component: 'whole-blood' | 'packed-rbc' | 'platelets' | 'plasma' | 'cryoprecipitate';
  donorId: string;
  donorName: string;
  collectionDate: string;
  expiryDate: string;
  status: 'available' | 'reserved' | 'issued' | 'expired' | 'discarded';
  volume: number;
  bagNumber: string;
}

export interface BloodRequest {
  id: string;
  patientId: string;
  patientName: string;
  bloodGroup: BloodGroup;
  component: string;
  unitsRequired: number;
  unitsIssued: number;
  requestedBy: string;
  requestDate: string;
  requiredDate: string;
  priority: 'routine' | 'urgent' | 'emergency';
  status: 'pending' | 'approved' | 'issued' | 'cancelled';
  purpose: string;
}

// HR Management
export interface Employee {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  department: Department;
  designation: string;
  joiningDate: string;
  salary: number;
  status: 'active' | 'on-leave' | 'resigned' | 'terminated';
  reportingTo?: string;
  address: string;
  emergencyContact: string;
  bankDetails: BankDetails;
  documents: EmployeeDocument[];
}

export interface BankDetails {
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  accountHolderName: string;
}

export interface EmployeeDocument {
  id: string;
  type: 'id-proof' | 'address-proof' | 'qualification' | 'experience' | 'other';
  name: string;
  uploadDate: string;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  leaveType: 'casual' | 'sick' | 'earned' | 'maternity' | 'paternity' | 'unpaid';
  fromDate: string;
  toDate: string;
  days: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  appliedDate: string;
  approvedBy?: string;
  remarks?: string;
}

export interface Attendance {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  checkIn?: string;
  checkOut?: string;
  status: 'present' | 'absent' | 'half-day' | 'on-leave' | 'holiday';
  workHours?: number;
}

// Payroll
export interface Payroll {
  id: string;
  employeeId: string;
  employeeName: string;
  month: string;
  year: number;
  basicSalary: number;
  allowances: PayrollAllowance[];
  deductions: PayrollDeduction[];
  grossSalary: number;
  netSalary: number;
  status: 'draft' | 'processed' | 'paid';
  paymentDate?: string;
}

export interface PayrollAllowance {
  type: 'hra' | 'da' | 'ta' | 'medical' | 'special' | 'bonus';
  amount: number;
}

export interface PayrollDeduction {
  type: 'pf' | 'esi' | 'tax' | 'loan' | 'advance' | 'other';
  amount: number;
}

// Billing
export type PaymentMethod = 'cash' | 'card' | 'upi' | 'netbanking' | 'insurance' | 'cheque';
export type BillStatus = 'draft' | 'pending' | 'partial' | 'paid' | 'cancelled' | 'refunded';

export interface Bill {
  id: string;
  billNumber: string;
  patientId: string;
  patientName: string;
  patientUHID: string;
  billDate: string;
  dueDate: string;
  billType: 'opd' | 'ipd' | 'pharmacy' | 'lab' | 'radiology' | 'surgery' | 'emergency';
  items: BillItem[];
  subtotal: number;
  discount: number;
  tax: number;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  status: BillStatus;
  payments: Payment[];
  insuranceClaim?: InsuranceClaim;
}

export interface BillItem {
  id: string;
  description: string;
  category: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  totalPrice: number;
}

export interface Payment {
  id: string;
  amount: number;
  method: PaymentMethod;
  date: string;
  reference?: string;
  receivedBy: string;
}

export interface InsuranceClaim {
  insuranceProvider: string;
  policyNumber: string;
  claimAmount: number;
  approvedAmount?: number;
  status: 'submitted' | 'under-review' | 'approved' | 'rejected' | 'settled';
  claimDate: string;
  settlementDate?: string;
}

// Inventory
export type InventoryCategory = 'medicine' | 'consumable' | 'equipment' | 'surgical' | 'lab-reagent' | 'office';

export interface InventoryItem {
  id: string;
  name: string;
  category: InventoryCategory;
  sku: string;
  batchNumber?: string;
  manufacturer?: string;
  quantity: number;
  minQuantity: number;
  unitPrice: number;
  sellingPrice?: number;
  expiryDate?: string;
  location: string;
  status: 'in-stock' | 'low-stock' | 'out-of-stock' | 'expired';
  lastRestocked?: string;
  supplier?: string;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  orderDate: string;
  expectedDelivery: string;
  items: POItem[];
  totalAmount: number;
  status: 'draft' | 'submitted' | 'approved' | 'delivered' | 'cancelled';
  createdBy: string;
  approvedBy?: string;
}

export interface POItem {
  itemId: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

// Reports & Analytics
export interface DashboardStats {
  totalPatients: number;
  todayOPD: number;
  currentIPD: number;
  emergencyCases: number;
  scheduledSurgeries: number;
  pendingLabTests: number;
  pendingRadiology: number;
  todayRevenue: number;
  pendingPayments: number;
  lowStockItems: number;
  staffOnDuty: number;
  bedOccupancy: number;
}

export interface RevenueData {
  date: string;
  opd: number;
  ipd: number;
  pharmacy: number;
  lab: number;
  radiology: number;
  surgery: number;
  emergency: number;
  total: number;
}

// Notifications
export interface Notification {
  id: string;
  type: 'appointment' | 'emergency' | 'lab' | 'pharmacy' | 'billing' | 'hr' | 'inventory' | 'system';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  priority: 'low' | 'medium' | 'high' | 'critical';
  actionUrl?: string;
}

// ============================================
// PAYMENT GATEWAY INTEGRATIONS
// ============================================

export type PaymentGateway = 'razorpay' | 'paytm' | 'phonepe' | 'gpay' | 'cash' | 'card' | 'netbanking' | 'insurance';

export interface OnlinePayment {
  id: string;
  billId: string;
  patientId: string;
  patientName: string;
  amount: number;
  gateway: PaymentGateway;
  transactionId?: string;
  orderId?: string;
  status: 'initiated' | 'pending' | 'success' | 'failed' | 'refunded';
  paymentMethod?: 'upi' | 'card' | 'netbanking' | 'wallet';
  upiId?: string;
  cardLast4?: string;
  bankName?: string;
  createdAt: string;
  completedAt?: string;
  refundedAt?: string;
  refundAmount?: number;
  errorMessage?: string;
  metadata?: Record<string, unknown>;
}

export interface UPIPayment {
  id: string;
  upiApp: 'phonepe' | 'gpay' | 'paytm' | 'bhim' | 'other';
  upiId: string;
  amount: number;
  status: 'pending' | 'success' | 'failed';
  transactionRef: string;
}

export interface PaymentGatewayConfig {
  gateway: PaymentGateway;
  enabled: boolean;
  merchantId?: string;
  apiKey?: string;
  secretKey?: string;
  webhookSecret?: string;
  testMode: boolean;
}

// ============================================
// COMMUNICATION FEATURES
// ============================================

export type CommunicationType = 'sms' | 'email' | 'whatsapp' | 'push';
export type CommunicationStatus = 'pending' | 'sent' | 'delivered' | 'failed' | 'read';

export interface CommunicationTemplate {
  id: string;
  name: string;
  type: CommunicationType;
  category: 'appointment' | 'billing' | 'lab-report' | 'prescription' | 'reminder' | 'promotional' | 'emergency';
  subject?: string;
  content: string;
  variables: string[];
  isActive: boolean;
}

export interface CommunicationLog {
  id: string;
  type: CommunicationType;
  templateId?: string;
  recipientId: string;
  recipientName: string;
  recipientContact: string;
  subject?: string;
  message: string;
  status: CommunicationStatus;
  sentAt?: string;
  deliveredAt?: string;
  readAt?: string;
  failureReason?: string;
  metadata?: Record<string, unknown>;
}

export interface WhatsAppMessage {
  id: string;
  patientId: string;
  patientName: string;
  phoneNumber: string;
  messageType: 'text' | 'template' | 'document' | 'image';
  content: string;
  templateName?: string;
  attachmentUrl?: string;
  status: CommunicationStatus;
  sentAt: string;
  deliveredAt?: string;
  readAt?: string;
}

export interface SMSConfig {
  provider: 'twilio' | 'msg91' | 'textlocal' | 'aws-sns';
  enabled: boolean;
  senderId: string;
  apiKey?: string;
  authToken?: string;
}

export interface EmailConfig {
  provider: 'smtp' | 'sendgrid' | 'aws-ses' | 'mailgun';
  enabled: boolean;
  fromEmail: string;
  fromName: string;
  smtpHost?: string;
  smtpPort?: number;
  apiKey?: string;
}

export interface WhatsAppConfig {
  provider: 'twilio' | 'gupshup' | 'meta-business';
  enabled: boolean;
  phoneNumberId: string;
  accessToken?: string;
  webhookVerifyToken?: string;
}

// ============================================
// PATIENT PORTAL
// ============================================

export interface PatientPortalAccess {
  patientId: string;
  email: string;
  isActive: boolean;
  lastLogin?: string;
  twoFactorEnabled: boolean;
  preferences: PatientPreferences;
}

export interface PatientPreferences {
  appointmentReminders: boolean;
  labReportNotifications: boolean;
  billingAlerts: boolean;
  promotionalMessages: boolean;
  preferredCommunication: CommunicationType;
}

// ============================================
// HEALTH PACKAGES
// ============================================

export interface HealthPackage {
  id: string;
  name: string;
  description: string;
  category: 'preventive' | 'diagnostic' | 'wellness' | 'corporate';
  tests: HealthPackageTest[];
  consultations: HealthPackageConsultation[];
  originalPrice: number;
  discountedPrice: number;
  validityDays: number;
  isActive: boolean;
  popularityRank: number;
}

export interface HealthPackageTest {
  testId: string;
  testName: string;
  category: string;
}

export interface HealthPackageConsultation {
  department: Department;
  consultationType: 'initial' | 'follow-up';
}

export interface HealthPackageBooking {
  id: string;
  packageId: string;
  packageName: string;
  patientId: string;
  patientName: string;
  bookingDate: string;
  scheduledDate: string;
  status: 'booked' | 'in-progress' | 'completed' | 'cancelled';
  amountPaid: number;
  testsCompleted: string[];
  consultationsCompleted: string[];
}

// ============================================
// TELEMEDICINE
// ============================================

export type TeleconsultationStatus = 'scheduled' | 'waiting' | 'in-progress' | 'completed' | 'cancelled' | 'no-show';

export interface Teleconsultation {
  id: string;
  appointmentId: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  department: Department;
  scheduledDate: string;
  scheduledTime: string;
  duration: number;
  status: TeleconsultationStatus;
  meetingLink?: string;
  meetingId?: string;
  joinedAt?: string;
  endedAt?: string;
  prescription?: string;
  notes?: string;
  recordingUrl?: string;
}

// ============================================
// FEEDBACK & RATINGS
// ============================================

export interface PatientFeedback {
  id: string;
  patientId: string;
  patientName: string;
  visitId?: string;
  visitType: 'opd' | 'ipd' | 'emergency' | 'teleconsultation';
  doctorId?: string;
  doctorName?: string;
  department?: Department;
  overallRating: number;
  doctorRating?: number;
  staffRating?: number;
  facilityRating?: number;
  waitTimeRating?: number;
  comments?: string;
  suggestions?: string;
  wouldRecommend: boolean;
  submittedAt: string;
  isAnonymous: boolean;
  response?: string;
  respondedAt?: string;
  respondedBy?: string;
}

// ============================================
// LOYALTY PROGRAM
// ============================================

export interface LoyaltyProgram {
  id: string;
  patientId: string;
  patientName: string;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  totalPoints: number;
  availablePoints: number;
  redeemedPoints: number;
  lifetimeSpend: number;
  enrolledDate: string;
  tierUpgradeDate?: string;
}

export interface LoyaltyTransaction {
  id: string;
  loyaltyId: string;
  patientId: string;
  type: 'earn' | 'redeem' | 'expire' | 'bonus';
  points: number;
  description: string;
  referenceId?: string;
  referenceType?: 'bill' | 'appointment' | 'referral' | 'promotion';
  createdAt: string;
  expiresAt?: string;
}

export interface LoyaltyReward {
  id: string;
  name: string;
  description: string;
  pointsRequired: number;
  rewardType: 'discount' | 'free-service' | 'gift' | 'upgrade';
  discountPercent?: number;
  discountMaxAmount?: number;
  freeServiceId?: string;
  isActive: boolean;
  validFrom: string;
  validTo: string;
  termsConditions: string;
}

// ============================================
// INSURANCE TPA INTEGRATION
// ============================================

export interface InsuranceTPA {
  id: string;
  name: string;
  code: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  isActive: boolean;
  claimSubmissionUrl?: string;
  preAuthUrl?: string;
}

export interface InsurancePreAuth {
  id: string;
  patientId: string;
  patientName: string;
  insuranceProvider: string;
  policyNumber: string;
  tpaId: string;
  tpaName: string;
  admissionType: 'planned' | 'emergency';
  estimatedAmount: number;
  requestedAmount: number;
  approvedAmount?: number;
  diagnosis: string;
  procedureCodes: string[];
  status: 'draft' | 'submitted' | 'under-review' | 'approved' | 'rejected' | 'query';
  submittedAt?: string;
  responseAt?: string;
  validTill?: string;
  remarks?: string;
  documents: string[];
}

// ============================================
// SECOND OPINION
// ============================================

export interface SecondOpinionRequest {
  id: string;
  patientId: string;
  patientName: string;
  requestDate: string;
  currentDiagnosis: string;
  currentTreatmentPlan: string;
  requestedSpecialty: Department;
  preferredDoctorId?: string;
  preferredDoctorName?: string;
  documents: string[];
  status: 'pending' | 'assigned' | 'in-review' | 'completed';
  assignedDoctorId?: string;
  assignedDoctorName?: string;
  opinion?: string;
  recommendations?: string;
  completedAt?: string;
  fee: number;
  isPaid: boolean;
}

// ============================================
// REFERRAL MANAGEMENT
// ============================================

export interface PatientReferral {
  id: string;
  referrerId: string;
  referrerName: string;
  referrerType: 'patient' | 'doctor' | 'corporate' | 'agent';
  referredPatientId?: string;
  referredPatientName: string;
  referredPatientPhone: string;
  referredPatientEmail?: string;
  status: 'pending' | 'registered' | 'visited' | 'converted';
  referralDate: string;
  registrationDate?: string;
  firstVisitDate?: string;
  rewardPoints?: number;
  rewardAmount?: number;
  notes?: string;
}

// Module permissions
export type Module = 
  | 'dashboard'
  | 'patients'
  | 'appointments'
  | 'opd'
  | 'ipd'
  | 'emergency'
  | 'surgery'
  | 'lab'
  | 'radiology'
  | 'pharmacy'
  | 'blood-bank'
  | 'billing'
  | 'payments'
  | 'communications'
  | 'inventory'
  | 'hr'
  | 'payroll'
  | 'reports'
  | 'settings'
  | 'patient-portal'
  | 'health-packages'
  | 'telemedicine'
  | 'feedback'
  | 'loyalty'
  | 'insurance'
  | 'referrals';

export type ModuleAction = 'read' | 'create' | 'update' | 'delete';

export interface Permission {
  module: Module;
  actions: ModuleAction[];
  scope?: 'all' | 'own' | 'department';
}

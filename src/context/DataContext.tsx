import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  Patient, Doctor, Appointment, IPDAdmission, Ward, Bed, EmergencyCase,
  Surgery, OTRoom, LabTest, RadiologyExam, Medicine, BloodUnit, BloodRequest,
  Employee, LeaveRequest, Bill, InventoryItem, Notification, Payroll
} from '../types';
import {
  mockPatients, mockDoctors, mockAppointments, mockIPDAdmissions, mockWards,
  mockBeds, mockEmergencyCases, mockSurgeries, mockOTRooms, mockLabTests,
  mockRadiologyExams, mockMedicines, mockBloodUnits, mockBloodRequests,
  mockEmployees, mockLeaveRequests, mockBills, mockInventoryItems, mockNotifications, mockPayroll
} from '../data/mockData';

interface DataContextType {
  // Data
  patients: Patient[];
  doctors: Doctor[];
  appointments: Appointment[];
  ipdAdmissions: IPDAdmission[];
  wards: Ward[];
  beds: Bed[];
  emergencyCases: EmergencyCase[];
  surgeries: Surgery[];
  otRooms: OTRoom[];
  labTests: LabTest[];
  radiologyExams: RadiologyExam[];
  medicines: Medicine[];
  bloodUnits: BloodUnit[];
  bloodRequests: BloodRequest[];
  employees: Employee[];
  leaveRequests: LeaveRequest[];
  bills: Bill[];
  inventory: InventoryItem[];
  notifications: Notification[];
  payroll: Payroll[];
  // Actions
  addPatient: (patient: Patient) => void;
  updatePatient: (id: string, data: Partial<Patient>) => void;
  addAppointment: (appointment: Appointment) => void;
  updateAppointment: (id: string, data: Partial<Appointment>) => void;
  deleteAppointment: (id: string) => void;
  addIPDAdmission: (admission: IPDAdmission) => void;
  updateIPDAdmission: (id: string, data: Partial<IPDAdmission>) => void;
  addEmergencyCase: (emergency: EmergencyCase) => void;
  updateEmergencyCase: (id: string, data: Partial<EmergencyCase>) => void;
  addLabTest: (test: LabTest) => void;
  updateLabTest: (id: string, data: Partial<LabTest>) => void;
  addRadiologyExam: (exam: RadiologyExam) => void;
  updateRadiologyExam: (id: string, data: Partial<RadiologyExam>) => void;
  updateMedicine: (id: string, data: Partial<Medicine>) => void;
  addBill: (bill: Bill) => void;
  updateBill: (id: string, data: Partial<Bill>) => void;
  updateInventory: (id: string, data: Partial<InventoryItem>) => void;
  addEmployee: (employee: Employee) => void;
  updateEmployee: (id: string, data: Partial<Employee>) => void;
  addLeaveRequest: (request: LeaveRequest) => void;
  updateLeaveRequest: (id: string, data: Partial<LeaveRequest>) => void;
  addPayroll: (payroll: Payroll) => void;
  updatePayroll: (id: string, data: Partial<Payroll>) => void;
  markNotificationRead: (id: string) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [patients, setPatients] = useState<Patient[]>(mockPatients);
  const [doctors] = useState<Doctor[]>(mockDoctors);
  const [appointments, setAppointments] = useState<Appointment[]>(mockAppointments);
  const [ipdAdmissions, setIPDAdmissions] = useState<IPDAdmission[]>(mockIPDAdmissions);
  const [wards] = useState<Ward[]>(mockWards);
  const [beds, setBeds] = useState<Bed[]>(mockBeds);
  const [emergencyCases, setEmergencyCases] = useState<EmergencyCase[]>(mockEmergencyCases);
  const [surgeries] = useState<Surgery[]>(mockSurgeries);
  const [otRooms] = useState<OTRoom[]>(mockOTRooms);
  const [labTests, setLabTests] = useState<LabTest[]>(mockLabTests);
  const [radiologyExams, setRadiologyExams] = useState<RadiologyExam[]>(mockRadiologyExams);
  const [medicines, setMedicines] = useState<Medicine[]>(mockMedicines);
  const [bloodUnits] = useState<BloodUnit[]>(mockBloodUnits);
  const [bloodRequests] = useState<BloodRequest[]>(mockBloodRequests);
  const [employees, setEmployees] = useState<Employee[]>(mockEmployees);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(mockLeaveRequests);
  const [bills, setBills] = useState<Bill[]>(mockBills);
  const [inventory, setInventory] = useState<InventoryItem[]>(mockInventoryItems);
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
  const [payroll, setPayroll] = useState<Payroll[]>(mockPayroll);

  const addPatient = useCallback((patient: Patient) => {
    setPatients(prev => [...prev, patient]);
  }, []);

  const updatePatient = useCallback((id: string, data: Partial<Patient>) => {
    setPatients(prev => prev.map(p => p.id === id ? { ...p, ...data } : p));
  }, []);

  const addAppointment = useCallback((appointment: Appointment) => {
    setAppointments(prev => [...prev, appointment]);
  }, []);

  const updateAppointment = useCallback((id: string, data: Partial<Appointment>) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, ...data } : a));
  }, []);

  const deleteAppointment = useCallback((id: string) => {
    setAppointments(prev => prev.filter(a => a.id !== id));
  }, []);

  const addIPDAdmission = useCallback((admission: IPDAdmission) => {
    setIPDAdmissions(prev => [...prev, admission]);
    setBeds(prev => prev.map(b => 
      b.id === admission.bedId ? { ...b, status: 'occupied', currentPatientId: admission.patientId, currentPatientName: admission.patientName } : b
    ));
  }, []);

  const updateIPDAdmission = useCallback((id: string, data: Partial<IPDAdmission>) => {
    setIPDAdmissions(prev => prev.map(a => a.id === id ? { ...a, ...data } : a));
  }, []);

  const addEmergencyCase = useCallback((emergency: EmergencyCase) => {
    setEmergencyCases(prev => [...prev, emergency]);
  }, []);

  const updateEmergencyCase = useCallback((id: string, data: Partial<EmergencyCase>) => {
    setEmergencyCases(prev => prev.map(e => e.id === id ? { ...e, ...data } : e));
  }, []);

  const addLabTest = useCallback((test: LabTest) => {
    setLabTests(prev => [...prev, test]);
  }, []);

  const updateLabTest = useCallback((id: string, data: Partial<LabTest>) => {
    setLabTests(prev => prev.map(t => t.id === id ? { ...t, ...data } : t));
  }, []);

  const addRadiologyExam = useCallback((exam: RadiologyExam) => {
    setRadiologyExams(prev => [...prev, exam]);
  }, []);

  const updateRadiologyExam = useCallback((id: string, data: Partial<RadiologyExam>) => {
    setRadiologyExams(prev => prev.map(e => e.id === id ? { ...e, ...data } : e));
  }, []);

  const updateMedicine = useCallback((id: string, data: Partial<Medicine>) => {
    setMedicines(prev => prev.map(m => m.id === id ? { ...m, ...data } : m));
  }, []);

  const addBill = useCallback((bill: Bill) => {
    setBills(prev => [...prev, bill]);
  }, []);

  const updateBill = useCallback((id: string, data: Partial<Bill>) => {
    setBills(prev => prev.map(b => b.id === id ? { ...b, ...data } : b));
  }, []);

  const updateInventory = useCallback((id: string, data: Partial<InventoryItem>) => {
    setInventory(prev => prev.map(i => i.id === id ? { ...i, ...data } : i));
  }, []);

  const addEmployee = useCallback((employee: Employee) => {
    setEmployees(prev => [...prev, employee]);
  }, []);

  const updateEmployee = useCallback((id: string, data: Partial<Employee>) => {
    setEmployees(prev => prev.map(e => e.id === id ? { ...e, ...data } : e));
  }, []);

  const addLeaveRequest = useCallback((request: LeaveRequest) => {
    setLeaveRequests(prev => [...prev, request]);
  }, []);

  const updateLeaveRequest = useCallback((id: string, data: Partial<LeaveRequest>) => {
    setLeaveRequests(prev => prev.map(r => r.id === id ? { ...r, ...data } : r));
  }, []);

  const addPayroll = useCallback((payrollItem: Payroll) => {
    setPayroll(prev => [...prev, payrollItem]);
  }, []);

  const updatePayroll = useCallback((id: string, data: Partial<Payroll>) => {
    setPayroll(prev => prev.map(p => p.id === id ? { ...p, ...data } : p));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  return (
    <DataContext.Provider value={{
      patients, doctors, appointments, ipdAdmissions, wards, beds, emergencyCases,
      surgeries, otRooms, labTests, radiologyExams, medicines, bloodUnits, bloodRequests,
      employees, leaveRequests, bills, inventory, notifications, payroll,
      addPatient, updatePatient, addAppointment, updateAppointment, deleteAppointment,
      addIPDAdmission, updateIPDAdmission, addEmergencyCase, updateEmergencyCase,
      addLabTest, updateLabTest, addRadiologyExam, updateRadiologyExam, updateMedicine,
      addBill, updateBill, updateInventory, addEmployee, updateEmployee,
      addLeaveRequest, updateLeaveRequest, addPayroll, updatePayroll, markNotificationRead
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

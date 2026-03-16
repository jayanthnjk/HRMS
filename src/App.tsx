import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { Layout } from './components/layout/Layout';
import { Login } from './pages/auth/Login';
import { AccessDenied } from './pages/auth/AccessDenied';

// Pages
import { Dashboard } from './pages/Dashboard';
import { Profile } from './pages/Profile';
import { EditProfile } from './pages/EditProfile';
import { Patients } from './pages/Patients';
import { PatientDetails } from './pages/PatientDetails';
import { PatientRegistration } from './pages/PatientRegistration';
import { Appointments } from './pages/Appointments';
import { Consultation } from './pages/Consultation';
import { OPD } from './pages/OPD';
import { IPD } from './pages/IPD';
import { IPDDetails } from './pages/IPDDetails';
import { Emergency } from './pages/Emergency';
import { Surgery } from './pages/Surgery';
import { Laboratory } from './pages/Laboratory';
import { Radiology } from './pages/Radiology';
import { Pharmacy } from './pages/Pharmacy';
import { BloodBank } from './pages/BloodBank';
import { Billing } from './pages/Billing';
import { BillDetails } from './pages/BillDetails';
import { Payments } from './pages/Payments';
import { Communications } from './pages/Communications';
import { Inventory } from './pages/Inventory';
import { HR } from './pages/HR';
import { Payroll } from './pages/Payroll';
import { Reports } from './pages/Reports';
import { Settings } from './pages/Settings';
import { PatientPortal } from './pages/PatientPortal';
import { HealthPackages } from './pages/HealthPackages';
import { Telemedicine } from './pages/Telemedicine';
import { BookTeleconsultation } from './pages/BookTeleconsultation';
import { HealthPackageCheckout } from './pages/HealthPackageCheckout';
import { PayBill } from './pages/PayBill';
import { HealthHistory } from './pages/HealthHistory';
import { Feedback } from './pages/Feedback';
import { Loyalty } from './pages/Loyalty';

function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/access-denied" element={<AccessDenied />} />

            <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
              <Route index element={<Dashboard />} />
              <Route path="profile" element={<ProtectedRoute module="settings"><Profile /></ProtectedRoute>} />
              <Route path="profile/edit" element={<ProtectedRoute module="settings"><EditProfile /></ProtectedRoute>} />
              <Route path="patients" element={<ProtectedRoute module="patients"><Patients /></ProtectedRoute>} />
              <Route path="patients/register" element={<ProtectedRoute module="patients"><PatientRegistration /></ProtectedRoute>} />
              <Route path="patients/:id" element={<ProtectedRoute module="patients"><PatientDetails /></ProtectedRoute>} />
              <Route path="appointments" element={<ProtectedRoute module="appointments"><Appointments /></ProtectedRoute>} />
              <Route path="consultation/:appointmentId" element={<ProtectedRoute module="opd"><Consultation /></ProtectedRoute>} />
              <Route path="opd" element={<ProtectedRoute module="opd"><OPD /></ProtectedRoute>} />
              <Route path="ipd" element={<ProtectedRoute module="ipd"><IPD /></ProtectedRoute>} />
              <Route path="ipd/:id" element={<ProtectedRoute module="ipd"><IPDDetails /></ProtectedRoute>} />
              <Route path="emergency" element={<ProtectedRoute module="emergency"><Emergency /></ProtectedRoute>} />
              <Route path="surgery" element={<ProtectedRoute module="surgery"><Surgery /></ProtectedRoute>} />
              <Route path="lab" element={<ProtectedRoute module="lab"><Laboratory /></ProtectedRoute>} />
              <Route path="radiology" element={<ProtectedRoute module="radiology"><Radiology /></ProtectedRoute>} />
              <Route path="pharmacy" element={<ProtectedRoute module="pharmacy"><Pharmacy /></ProtectedRoute>} />
              <Route path="blood-bank" element={<ProtectedRoute module="blood-bank"><BloodBank /></ProtectedRoute>} />
              <Route path="billing" element={<ProtectedRoute module="billing"><Billing /></ProtectedRoute>} />
              <Route path="billing/:id" element={<ProtectedRoute module="billing"><BillDetails /></ProtectedRoute>} />
              <Route path="payments" element={<ProtectedRoute module="payments"><Payments /></ProtectedRoute>} />
              <Route path="communications" element={<ProtectedRoute module="communications"><Communications /></ProtectedRoute>} />
              <Route path="inventory" element={<ProtectedRoute module="inventory"><Inventory /></ProtectedRoute>} />
              <Route path="hr" element={<ProtectedRoute module="hr"><HR /></ProtectedRoute>} />
              <Route path="payroll" element={<ProtectedRoute module="payroll"><Payroll /></ProtectedRoute>} />
              <Route path="reports" element={<ProtectedRoute module="reports"><Reports /></ProtectedRoute>} />
              <Route path="settings" element={<ProtectedRoute module="settings"><Settings /></ProtectedRoute>} />
              <Route path="patient-portal" element={<ProtectedRoute module="patient-portal"><PatientPortal /></ProtectedRoute>} />
              <Route path="health-packages" element={<ProtectedRoute module="health-packages"><HealthPackages /></ProtectedRoute>} />
              <Route path="telemedicine" element={<ProtectedRoute module="telemedicine"><Telemedicine /></ProtectedRoute>} />
              <Route path="telemedicine/book" element={<ProtectedRoute module="telemedicine"><BookTeleconsultation /></ProtectedRoute>} />
              <Route path="health-packages/checkout" element={<ProtectedRoute module="health-packages"><HealthPackageCheckout /></ProtectedRoute>} />
              <Route path="billing/pay/:billId" element={<ProtectedRoute module="billing"><PayBill /></ProtectedRoute>} />
              <Route path="patient/health-history" element={<ProtectedRoute module="patient-portal"><HealthHistory /></ProtectedRoute>} />
              <Route path="feedback" element={<ProtectedRoute module="feedback"><Feedback /></ProtectedRoute>} />
              <Route path="loyalty" element={<ProtectedRoute module="loyalty"><Loyalty /></ProtectedRoute>} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </DataProvider>
    </AuthProvider>
  );
}

export default App;

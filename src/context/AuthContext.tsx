import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { User, AuthState, LoginCredentials, Module, ModuleAction } from '../types';
import { hasPermission } from '../types/auth';
import { logAuthEvent } from '../services/authLogging';
import { getLockoutStatus, recordFailedAttempt, clearLockout, getRemainingAttempts } from '../services/accountLockout';

// Mock users for demo
const MOCK_USERS: Record<string, { user: User; password: string }> = {
  'admin@hospital.com': {
    password: 'Admin@123',
    user: {
      id: 'u1', email: 'admin@hospital.com', name: 'Dr. Kiranmai Reddy',
      role: 'super_admin', status: 'active', department: 'Administration',
      designation: 'Hospital Director', employeeId: 'EMP-000', createdAt: '2020-01-01',
    },
  },
  'doctor@hospital.com': {
    password: 'Doctor@123',
    user: {
      id: 'u2', email: 'doctor@hospital.com', name: 'Dr. Anil Kapoor',
      role: 'doctor', status: 'active', department: 'Cardiology',
      designation: 'Senior Consultant', employeeId: 'EMP-001', createdAt: '2015-03-15',
    },
  },
  'nurse@hospital.com': {
    password: 'Nurse@123',
    user: {
      id: 'u3', email: 'nurse@hospital.com', name: 'Priya Desai',
      role: 'nurse', status: 'active', department: 'ICU',
      designation: 'Head Nurse', employeeId: 'EMP-020', createdAt: '2016-09-15',
    },
  },
  'reception@hospital.com': {
    password: 'Reception@123',
    user: {
      id: 'u4', email: 'reception@hospital.com', name: 'Rahul Sharma',
      role: 'receptionist', status: 'active', department: 'Front Desk',
      designation: 'Senior Receptionist', employeeId: 'EMP-030', createdAt: '2019-01-10',
    },
  },
  'lab@hospital.com': {
    password: 'Lab@1234',
    user: {
      id: 'u5', email: 'lab@hospital.com', name: 'Suresh Kumar',
      role: 'lab_technician', status: 'active', department: 'Pathology',
      designation: 'Senior Lab Technician', employeeId: 'EMP-010', createdAt: '2018-06-01',
    },
  },
  'pharmacy@hospital.com': {
    password: 'Pharmacy@123',
    user: {
      id: 'u6', email: 'pharmacy@hospital.com', name: 'Meera Patel',
      role: 'pharmacist', status: 'active', department: 'Pharmacy',
      designation: 'Chief Pharmacist', employeeId: 'EMP-040', createdAt: '2017-04-20',
    },
  },
  'radiology@hospital.com': {
    password: 'Radiology@123',
    user: {
      id: 'u7', email: 'radiology@hospital.com', name: 'Dr. Ashok Verma',
      role: 'radiologist', status: 'active', department: 'Radiology',
      designation: 'Senior Radiologist', employeeId: 'EMP-050', createdAt: '2016-02-10',
    },
  },
  'hr@hospital.com': {
    password: 'HR@12345',
    user: {
      id: 'u8', email: 'hr@hospital.com', name: 'Anita Kulkarni',
      role: 'hr_manager', status: 'active', department: 'HR',
      designation: 'HR Manager', employeeId: 'EMP-060', createdAt: '2018-08-15',
    },
  },
  'finance@hospital.com': {
    password: 'Finance@123',
    user: {
      id: 'u9', email: 'finance@hospital.com', name: 'Rajiv Menon',
      role: 'finance_manager', status: 'active', department: 'Finance',
      designation: 'Finance Manager', employeeId: 'EMP-070', createdAt: '2017-11-01',
    },
  },
  'patient@example.com': {
    password: 'Patient@123',
    user: {
      id: 'u10', email: 'patient@example.com', name: 'Rajesh Kumar',
      role: 'patient', status: 'active', createdAt: '2024-01-15',
    },
  },
};

type AuthAction =
  | { type: 'LOGIN_START' }
  | { type: 'LOGIN_SUCCESS'; payload: { user: User; token: string } }
  | { type: 'LOGIN_FAILURE' }
  | { type: 'LOGOUT' }
  | { type: 'SET_LOADING'; payload: boolean };

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  token: null,
  loading: true,
};

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'LOGIN_START':
      return { ...state, loading: true };
    case 'LOGIN_SUCCESS':
      return { ...state, user: action.payload.user, token: action.payload.token, isAuthenticated: true, loading: false };
    case 'LOGIN_FAILURE':
      return { ...state, loading: false };
    case 'LOGOUT':
      return { ...initialState, loading: false };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    default:
      return state;
  }
}

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  checkPermission: (module: Module, action: ModuleAction) => boolean;
  getLockoutInfo: (email: string) => { isLocked: boolean; remainingMinutes: number; remainingAttempts: number };
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const SESSION_KEY = 'hrms_session';
const SESSION_TIMEOUT = 30 * 60 * 1000;

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const checkSession = () => {
      const sessionData = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
      if (sessionData) {
        try {
          const { user, token, expiresAt } = JSON.parse(sessionData);
          if (new Date(expiresAt) > new Date()) {
            dispatch({ type: 'LOGIN_SUCCESS', payload: { user, token } });
          } else {
            localStorage.removeItem(SESSION_KEY);
            sessionStorage.removeItem(SESSION_KEY);
            dispatch({ type: 'SET_LOADING', payload: false });
          }
        } catch {
          localStorage.removeItem(SESSION_KEY);
          sessionStorage.removeItem(SESSION_KEY);
          dispatch({ type: 'SET_LOADING', payload: false });
        }
      } else {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };
    checkSession();
  }, []);

  useEffect(() => {
    if (!state.isAuthenticated) return;
    let timeoutId: ReturnType<typeof setTimeout>;
    const resetTimeout = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => { logout(); }, SESSION_TIMEOUT);
    };
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach(event => window.addEventListener(event, resetTimeout));
    resetTimeout();
    return () => {
      clearTimeout(timeoutId);
      events.forEach(event => window.removeEventListener(event, resetTimeout));
    };
  }, [state.isAuthenticated]);

  const login = useCallback(async (credentials: LoginCredentials): Promise<{ success: boolean; error?: string }> => {
    dispatch({ type: 'LOGIN_START' });
    
    // Check if account is locked
    const lockoutStatus = getLockoutStatus(credentials.email);
    if (lockoutStatus.isLocked) {
      dispatch({ type: 'LOGIN_FAILURE' });
      logAuthEvent('login_failure', credentials.email, false, undefined, 'Account locked');
      return { 
        success: false, 
        error: `Account is locked. Please try again in ${lockoutStatus.remainingMinutes} minute(s).` 
      };
    }
    
    await new Promise(resolve => setTimeout(resolve, 800));
    const mockUser = MOCK_USERS[credentials.email.toLowerCase()];
    
    if (mockUser && mockUser.password === credentials.password) {
      // Check if user account is active
      if (mockUser.user.status === 'locked') {
        dispatch({ type: 'LOGIN_FAILURE' });
        logAuthEvent('login_failure', credentials.email, false, mockUser.user.id, 'Account disabled');
        return { success: false, error: 'Your account has been disabled. Please contact administrator.' };
      }
      
      // Successful login - clear any lockout data
      clearLockout(credentials.email);
      
      const token = `token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const expiresAt = new Date(Date.now() + SESSION_TIMEOUT).toISOString();
      const sessionData = { user: { ...mockUser.user, lastLogin: new Date().toISOString() }, token, expiresAt };
      
      if (credentials.rememberMe) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
      } else {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
      }
      
      dispatch({ type: 'LOGIN_SUCCESS', payload: { user: sessionData.user, token } });
      logAuthEvent('login_success', credentials.email, true, mockUser.user.id);
      return { success: true };
    }
    
    // Failed login - record attempt and check for lockout
    const isNowLocked = recordFailedAttempt(credentials.email);
    dispatch({ type: 'LOGIN_FAILURE' });
    
    if (isNowLocked) {
      logAuthEvent('account_locked', credentials.email, false, undefined, 'Too many failed attempts');
      return { 
        success: false, 
        error: 'Too many failed attempts. Your account has been locked for 15 minutes.' 
      };
    }
    
    const remaining = getRemainingAttempts(credentials.email);
    logAuthEvent('login_failure', credentials.email, false, undefined, 'Invalid credentials');
    return { 
      success: false, 
      error: `Invalid email or password. ${remaining} attempt(s) remaining before lockout.` 
    };
  }, []);

  const logout = useCallback(() => {
    const userEmail = state.user?.email;
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    dispatch({ type: 'LOGOUT' });
    if (userEmail) {
      logAuthEvent('logout', userEmail, true, state.user?.id);
    }
  }, [state.user]);

  const getLockoutInfo = useCallback((email: string) => {
    const status = getLockoutStatus(email);
    return {
      isLocked: status.isLocked,
      remainingMinutes: status.remainingMinutes,
      remainingAttempts: getRemainingAttempts(email),
    };
  }, []);

  const checkPermission = useCallback((module: Module, action: ModuleAction): boolean => {
    if (!state.user) return false;
    return hasPermission(state.user.role, module, action);
  }, [state.user]);

  return (
    <AuthContext.Provider value={{ ...state, login, logout, checkPermission, getLockoutInfo }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

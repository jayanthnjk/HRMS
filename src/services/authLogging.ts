// Authentication logging service
// Implements Requirements 23.8 - Log all authentication events

export type AuthEventType = 
  | 'login_success'
  | 'login_failure'
  | 'logout'
  | 'session_timeout'
  | 'account_locked'
  | 'password_change'
  | 'password_reset_request'
  | 'password_reset_complete'
  | '2fa_enabled'
  | '2fa_disabled';

export interface AuthLogEntry {
  id: string;
  timestamp: string;
  eventType: AuthEventType;
  userId?: string;
  userEmail: string;
  ipAddress: string;
  userAgent: string;
  success: boolean;
  details?: string;
}

// In-memory storage for demo (would be API calls in production)
const AUTH_LOG_KEY = 'hrms_auth_log';
const MAX_LOG_ENTRIES = 1000;

/**
 * Logs an authentication event
 */
export function logAuthEvent(
  eventType: AuthEventType,
  userEmail: string,
  success: boolean,
  userId?: string,
  details?: string
): AuthLogEntry {
  const entry: AuthLogEntry = {
    id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
    eventType,
    userId,
    userEmail,
    ipAddress: getClientIP(),
    userAgent: navigator.userAgent,
    success,
    details,
  };

  saveLogEntry(entry);
  return entry;
}

/**
 * Gets client IP (mock for demo - would use server-side detection in production)
 */
function getClientIP(): string {
  // In production, this would be obtained from the server
  return '127.0.0.1';
}

/**
 * Saves log entry to storage
 */
function saveLogEntry(entry: AuthLogEntry): void {
  try {
    const logs = getAuthLogs();
    logs.unshift(entry);
    
    // Keep only the most recent entries
    if (logs.length > MAX_LOG_ENTRIES) {
      logs.splice(MAX_LOG_ENTRIES);
    }
    
    localStorage.setItem(AUTH_LOG_KEY, JSON.stringify(logs));
  } catch (error) {
    console.error('Failed to save auth log:', error);
  }
}

/**
 * Gets all authentication logs
 */
export function getAuthLogs(): AuthLogEntry[] {
  try {
    const stored = localStorage.getItem(AUTH_LOG_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

/**
 * Gets authentication logs for a specific user
 */
export function getUserAuthLogs(userEmail: string): AuthLogEntry[] {
  return getAuthLogs().filter(log => log.userEmail === userEmail);
}

/**
 * Gets failed login attempts for a user within a time window
 */
export function getFailedLoginAttempts(userEmail: string, windowMinutes: number = 15): number {
  const cutoff = new Date(Date.now() - windowMinutes * 60 * 1000);
  return getAuthLogs().filter(
    log => 
      log.userEmail === userEmail &&
      log.eventType === 'login_failure' &&
      new Date(log.timestamp) > cutoff
  ).length;
}

/**
 * Clears authentication logs (admin only)
 */
export function clearAuthLogs(): void {
  localStorage.removeItem(AUTH_LOG_KEY);
}

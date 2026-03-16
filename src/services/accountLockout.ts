// Account lockout service
// Implements Requirements 23.7 - Lock accounts after 5 failed attempts for 15 minutes

export interface LockoutStatus {
  isLocked: boolean;
  remainingMinutes: number;
  failedAttempts: number;
  lockoutExpiry?: string;
}

const LOCKOUT_KEY_PREFIX = 'hrms_lockout_';
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MINUTES = 15;

interface LockoutData {
  failedAttempts: number;
  lastFailedAttempt: string;
  lockoutExpiry?: string;
}

/**
 * Gets the lockout status for a user
 */
export function getLockoutStatus(email: string): LockoutStatus {
  const data = getLockoutData(email);
  
  if (!data) {
    return { isLocked: false, remainingMinutes: 0, failedAttempts: 0 };
  }

  // Check if lockout has expired
  if (data.lockoutExpiry) {
    const expiry = new Date(data.lockoutExpiry);
    const now = new Date();
    
    if (now < expiry) {
      const remainingMs = expiry.getTime() - now.getTime();
      const remainingMinutes = Math.ceil(remainingMs / (60 * 1000));
      return {
        isLocked: true,
        remainingMinutes,
        failedAttempts: data.failedAttempts,
        lockoutExpiry: data.lockoutExpiry,
      };
    } else {
      // Lockout expired, clear it
      clearLockout(email);
      return { isLocked: false, remainingMinutes: 0, failedAttempts: 0 };
    }
  }

  return {
    isLocked: false,
    remainingMinutes: 0,
    failedAttempts: data.failedAttempts,
  };
}

/**
 * Records a failed login attempt
 * Returns true if account is now locked
 */
export function recordFailedAttempt(email: string): boolean {
  const data = getLockoutData(email) || {
    failedAttempts: 0,
    lastFailedAttempt: new Date().toISOString(),
  };

  // Check if we should reset the counter (if last attempt was more than lockout duration ago)
  const lastAttempt = new Date(data.lastFailedAttempt);
  const resetThreshold = new Date(Date.now() - LOCKOUT_DURATION_MINUTES * 60 * 1000);
  
  if (lastAttempt < resetThreshold && !data.lockoutExpiry) {
    data.failedAttempts = 0;
  }

  data.failedAttempts++;
  data.lastFailedAttempt = new Date().toISOString();

  // Lock account if max attempts reached
  if (data.failedAttempts >= MAX_FAILED_ATTEMPTS) {
    data.lockoutExpiry = new Date(Date.now() + LOCKOUT_DURATION_MINUTES * 60 * 1000).toISOString();
    saveLockoutData(email, data);
    return true;
  }

  saveLockoutData(email, data);
  return false;
}

/**
 * Clears lockout data after successful login
 */
export function clearLockout(email: string): void {
  localStorage.removeItem(LOCKOUT_KEY_PREFIX + email.toLowerCase());
}

/**
 * Gets remaining attempts before lockout
 */
export function getRemainingAttempts(email: string): number {
  const data = getLockoutData(email);
  if (!data) return MAX_FAILED_ATTEMPTS;
  return Math.max(0, MAX_FAILED_ATTEMPTS - data.failedAttempts);
}

// Internal helpers
function getLockoutData(email: string): LockoutData | null {
  try {
    const stored = localStorage.getItem(LOCKOUT_KEY_PREFIX + email.toLowerCase());
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

function saveLockoutData(email: string, data: LockoutData): void {
  try {
    localStorage.setItem(LOCKOUT_KEY_PREFIX + email.toLowerCase(), JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save lockout data:', error);
  }
}

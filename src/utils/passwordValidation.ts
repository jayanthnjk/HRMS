// Password validation utilities for HMS
// Implements password policy: min 8 chars, uppercase, lowercase, number, special char

export interface PasswordValidationResult {
  isValid: boolean;
  errors: string[];
  strength: 'weak' | 'fair' | 'good' | 'strong';
}

export interface PasswordRequirements {
  minLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumber: boolean;
  hasSpecialChar: boolean;
}

/**
 * Validates password against security policy
 * Requirements: 23.3 - Strong password policy
 */
export function validatePassword(password: string): PasswordValidationResult {
  const requirements = checkPasswordRequirements(password);
  const errors: string[] = [];

  if (!requirements.minLength) {
    errors.push('Password must be at least 8 characters long');
  }
  if (!requirements.hasUppercase) {
    errors.push('Password must contain at least one uppercase letter');
  }
  if (!requirements.hasLowercase) {
    errors.push('Password must contain at least one lowercase letter');
  }
  if (!requirements.hasNumber) {
    errors.push('Password must contain at least one number');
  }
  if (!requirements.hasSpecialChar) {
    errors.push('Password must contain at least one special character (!@#$%^&*(),.?":{}|<>)');
  }

  const metRequirements = Object.values(requirements).filter(Boolean).length;
  let strength: PasswordValidationResult['strength'] = 'weak';
  
  if (metRequirements >= 5 && password.length >= 12) {
    strength = 'strong';
  } else if (metRequirements >= 4) {
    strength = 'good';
  } else if (metRequirements >= 3) {
    strength = 'fair';
  }

  return {
    isValid: errors.length === 0,
    errors,
    strength,
  };
}

/**
 * Checks individual password requirements
 */
export function checkPasswordRequirements(password: string): PasswordRequirements {
  return {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };
}

/**
 * Gets password strength color for UI display
 */
export function getPasswordStrengthColor(strength: PasswordValidationResult['strength']): string {
  switch (strength) {
    case 'strong': return 'bg-green-500';
    case 'good': return 'bg-teal-500';
    case 'fair': return 'bg-amber-500';
    case 'weak': return 'bg-red-500';
    default: return 'bg-gray-300';
  }
}

/**
 * Gets password strength percentage for progress bar
 */
export function getPasswordStrengthPercentage(strength: PasswordValidationResult['strength']): number {
  switch (strength) {
    case 'strong': return 100;
    case 'good': return 75;
    case 'fair': return 50;
    case 'weak': return 25;
    default: return 0;
  }
}

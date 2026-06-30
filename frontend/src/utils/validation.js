const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value) {
  return EMAIL_REGEX.test(value.trim());
}

export function validateEmail(value, t) {
  const trimmed = value.trim();
  if (!trimmed) return t ? t('validation.emailRequired') : 'validation.emailRequired';
  if (!isValidEmail(trimmed)) return t ? t('validation.emailInvalid') : 'validation.emailInvalid';
  return '';
}

export function validateRequired(value, fieldKey = 'validation.fieldRequired', t, fieldLabel) {
  if (!value || !String(value).trim()) {
    if (t && fieldLabel) return t('validation.fieldRequired', { field: fieldLabel });
    if (t) return t(fieldKey);
    return typeof fieldKey === 'string' && fieldKey.includes('.') ? fieldKey : `${fieldKey} is required`;
  }
  return '';
}

export function validatePasswordComplexity(password, t) {
  if (!password) return t ? t('validation.passwordRequired') : 'validation.passwordRequired';
  if (password.length < 8) return t ? t('validation.passwordMin8') : 'validation.passwordMin8';
  if (!/[A-Z]/.test(password)) return t ? t('validation.passwordUppercase') : 'validation.passwordUppercase';
  if (!/[a-z]/.test(password)) return t ? t('validation.passwordLowercase') : 'validation.passwordLowercase';
  if (!/[0-9]/.test(password)) return t ? t('validation.passwordNumber') : 'validation.passwordNumber';
  if (!/[^A-Za-z0-9]/.test(password)) return t ? t('validation.passwordSpecial') : 'validation.passwordSpecial';
  return '';
}

export function validatePasswordMatch(password, confirmPassword, t) {
  if (!confirmPassword) return t ? t('validation.confirmPasswordRequired') : 'validation.confirmPasswordRequired';
  if (password !== confirmPassword) return t ? t('validation.passwordsMismatch') : 'validation.passwordsMismatch';
  return '';
}

export function getPasswordStrength(password, t) {
  if (!password) return { score: 0, label: '' };

  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  const label = (key) => (t ? t(key) : key);
  if (score <= 2) return { score: 1, label: label('auth.strengthWeak') };
  if (score <= 4) return { score: 2, label: label('auth.strengthFair') };
  if (score <= 5) return { score: 3, label: label('auth.strengthGood') };
  return { score: 4, label: label('auth.strengthStrong') };
}

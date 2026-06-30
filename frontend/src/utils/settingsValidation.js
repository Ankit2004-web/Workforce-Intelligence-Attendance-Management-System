import { validateEmail, validateRequired } from './validation';

const PHONE_REGEX = /^\+?[\d\s()-]{10,20}$/;

export function validatePhone(value) {
  const trimmed = value?.trim() || '';
  if (!trimmed) return '';
  if (!PHONE_REGEX.test(trimmed)) return 'Enter a valid phone number (e.g. +91 98765 43210)';
  return '';
}

export function validateProfileForm(data) {
  const errors = {};
  const firstName = validateRequired(data.firstName, 'First name');
  if (firstName) errors.firstName = firstName;
  const lastName = validateRequired(data.lastName, 'Last name');
  if (lastName) errors.lastName = lastName;
  const email = validateEmail(data.email);
  if (email) errors.email = email;
  const phone = validatePhone(data.phone);
  if (phone) errors.phone = phone;
  return errors;
}

export function validatePasswordChange(current, newPass, confirm) {
  const errors = {};
  if (!current) errors.currentPassword = 'Current password is required';
  if (!newPass) errors.newPassword = 'New password is required';
  else if (newPass.length < 8) errors.newPassword = 'Password must be at least 8 characters';
  if (!confirm) errors.confirmPassword = 'Please confirm your password';
  else if (newPass !== confirm) errors.confirmPassword = 'Passwords do not match';
  return errors;
}

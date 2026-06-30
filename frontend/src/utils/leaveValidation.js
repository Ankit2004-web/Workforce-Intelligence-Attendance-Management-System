import { validateRequired } from './validation';
import { computePolicyAvailable, normalizeLeaveTypeCode, validateCompanyLeavePolicy } from './leavePolicyRules';

export function calculateLeaveDays(fromDate, toDate) {
  if (!fromDate || !toDate) return 0;
  const from = new Date(fromDate);
  const to = new Date(toDate);
  if (to < from) return 0;
  return Math.ceil((to - from) / (1000 * 60 * 60 * 24)) + 1;
}

function hasOverlappingLeave(fromDate, toDate, existingRecords = []) {
  const from = new Date(fromDate);
  const to = new Date(toDate);
  return existingRecords.some((record) => {
    if (record.status === 'Rejected' || record.status === 'Cancelled') return false;
    const rFrom = new Date(record.fromDate);
    const rTo = new Date(record.toDate);
    return from <= rTo && to >= rFrom;
  });
}

function getAvailableBalance(leaveType, balances = [], asOfDate) {
  const canonical = normalizeLeaveTypeCode(leaveType);
  const match = balances.find(
    (balance) =>
      normalizeLeaveTypeCode(balance.code) === canonical
      || normalizeLeaveTypeCode(balance.label) === canonical
      || balance.code === leaveType
      || balance.label === leaveType,
  );

  if (canonical) {
    return computePolicyAvailable(leaveType, match, asOfDate ? new Date(asOfDate) : new Date());
  }

  return match ? Number(match.available || 0) : 0;
}

export function validateLeaveForm(form, { balances = [], existingRecords = [] } = {}, t) {
  const errors = {};

  errors.leaveType = validateRequired(form.leaveType, 'validation.leaveTypeRequired', t);
  errors.fromDate = validateRequired(form.fromDate, 'validation.fromDateRequired', t);
  errors.toDate = validateRequired(form.toDate, 'validation.toDateRequired', t);
  errors.reason = validateRequired(form.reason, 'validation.reasonRequired', t);

  if (!errors.fromDate && !errors.toDate) {
    const from = new Date(form.fromDate);
    const to = new Date(form.toDate);
    if (to < from) {
      errors.toDate = t ? t('validation.toDateAfterFrom') : 'validation.toDateAfterFrom';
    }
  }

  const days = calculateLeaveDays(form.fromDate, form.toDate);
  if (days <= 0 && !errors.fromDate && !errors.toDate) {
    errors.toDate = t ? t('validation.invalidDateRange') : 'validation.invalidDateRange';
  }

  const policyMessage = validateCompanyLeavePolicy(form, { balances, existingRecords }, t);
  if (policyMessage) {
    errors.leaveType = policyMessage;
  } else if (form.leaveType && days > 0) {
    const available = getAvailableBalance(form.leaveType, balances, form.fromDate);
    if (days > available) {
      errors.leaveType = t
        ? t('validation.insufficientBalance', { available, requested: days })
        : 'validation.insufficientBalance';
    }
  }

  if (form.fromDate && form.toDate && !errors.toDate) {
    if (hasOverlappingLeave(form.fromDate, form.toDate, existingRecords)) {
      errors.fromDate = t ? t('validation.overlappingLeave') : 'validation.overlappingLeave';
    }
  }

  const cleaned = {};
  Object.entries(errors).forEach(([key, value]) => {
    if (value) cleaned[key] = value;
  });
  return cleaned;
}

export function getEmptyLeaveForm() {
  return {
    leaveType: '',
    fromDate: '',
    toDate: '',
    reason: '',
  };
}

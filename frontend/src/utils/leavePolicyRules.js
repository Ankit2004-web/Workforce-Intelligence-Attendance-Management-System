export const COMPANY_LEAVE_RULES = {
  CASUAL: { monthlyAccrual: 0.75, annualCap: 9 },
  EARNED: { monthlyAccrual: 1.25, annualCap: 15 },
  SICK: { monthlyAccrual: 0.75, annualCap: 9 },
  FLOATER: { annualCap: 2, maxPerSixMonths: 1 },
  BEREAVEMENT: { annualCap: 5 },
  PATERNITY: { annualCap: 5 },
  MATERNITY: { annualCap: 5 },
};

const ALIASES = {
  CL: 'CASUAL',
  CASUAL: 'CASUAL',
  PERSONAL: 'CASUAL',
  EL: 'EARNED',
  EARNED: 'EARNED',
  ANNUAL: 'EARNED',
  SL: 'SICK',
  SICK: 'SICK',
  FH: 'FLOATER',
  FLOATER: 'FLOATER',
  FLOATER_HOLIDAY: 'FLOATER',
  BL: 'BEREAVEMENT',
  BEREAVEMENT: 'BEREAVEMENT',
  PL: 'PATERNITY',
  PATERNITY: 'PATERNITY',
  ML: 'MATERNITY',
  MATERNITY: 'MATERNITY',
};

export function normalizeLeaveTypeCode(code) {
  if (!code) return null;
  const key = String(code).trim().toUpperCase();
  return ALIASES[key] ?? (COMPANY_LEAVE_RULES[key] ? key : null);
}

export function getAccruedEntitlement(leaveTypeCode, asOfDate = new Date()) {
  const canonical = normalizeLeaveTypeCode(leaveTypeCode);
  const rule = canonical ? COMPANY_LEAVE_RULES[canonical] : null;
  if (!rule) return 0;

  if (rule.monthlyAccrual) {
    const month = asOfDate.getMonth() + 1;
    return Math.min(rule.monthlyAccrual * month, rule.annualCap);
  }

  return rule.annualCap ?? 0;
}

export function computePolicyAvailable(leaveTypeCode, balance, asOfDate = new Date()) {
  const canonical = normalizeLeaveTypeCode(leaveTypeCode);
  if (!canonical || !COMPANY_LEAVE_RULES[canonical]) {
    return balance ? Number(balance.available || 0) : 0;
  }

  const accrued = getAccruedEntitlement(canonical, asOfDate);
  const used = Number(balance?.used || 0);
  const pending = Number(balance?.pending || 0);
  const carried = Number(balance?.carriedForward || balance?.carried || 0);

  return Math.max(0, accrued + carried - used - pending);
}

function addMonths(date, months) {
  const copy = new Date(date);
  copy.setMonth(copy.getMonth() + months);
  return copy;
}

function sumFloaterDaysInWindow(existingRecords, fromDate, toDate) {
  const from = new Date(fromDate);
  const windowStart = addMonths(from, -6);
  const end = new Date(toDate);

  return existingRecords
    .filter((record) => {
      if (record.status === 'Rejected' || record.status === 'Cancelled') return false;
      const code = normalizeLeaveTypeCode(record.leaveTypeCode ?? record.leaveType);
      if (code !== 'FLOATER') return false;
      const recordStart = new Date(record.fromDate ?? record.startDate);
      return recordStart >= windowStart && recordStart <= end;
    })
    .reduce((sum, record) => sum + Number(record.days || record.totalDays || 0), 0);
}

export function validateCompanyLeavePolicy(form, { balances = [], existingRecords = [] } = {}, t) {
  const days = form.fromDate && form.toDate
    ? Math.ceil((new Date(form.toDate) - new Date(form.fromDate)) / 86400000) + 1
    : 0;

  if (!form.leaveType || days <= 0) {
    return null;
  }

  const canonical = normalizeLeaveTypeCode(form.leaveType);
  const rule = canonical ? COMPANY_LEAVE_RULES[canonical] : null;
  if (!rule) {
    return null;
  }

  const balance = balances.find(
    (item) =>
      normalizeLeaveTypeCode(item.code) === canonical
      || normalizeLeaveTypeCode(item.label) === canonical,
  );
  const asOfDate = new Date(form.fromDate);
  const available = computePolicyAvailable(form.leaveType, balance, asOfDate);

  if (days > available) {
    if (rule.monthlyAccrual && t) {
      return t('leave.policy.exceedsAccrual', {
        leaveType: t(`leave.type.${canonical.toLowerCase()}`, canonical),
        monthly: rule.monthlyAccrual,
        annualCap: rule.annualCap,
        available: available.toFixed(2).replace(/\.?0+$/, ''),
        requested: days,
      });
    }
    if (canonical === 'FLOATER' && t) {
      return t('leave.policy.floaterExceeded', { available, requested: days });
    }
    if (t) {
      return t('leave.policy.exceedsAnnual', {
        leaveType: t(`leave.type.${canonical.toLowerCase()}`, canonical),
        annualCap: rule.annualCap,
        available: available.toFixed(2).replace(/\.?0+$/, ''),
        requested: days,
      });
    }
    return 'Leave request exceeds available balance under company policy.';
  }

  if (canonical === 'FLOATER' && rule.maxPerSixMonths) {
    const inWindow = sumFloaterDaysInWindow(existingRecords, form.fromDate, form.toDate);
    if (inWindow + days > rule.maxPerSixMonths) {
      return t
        ? t('leave.policy.floaterWindow')
        : 'Floater Holiday is limited to 1 day within any 6-month period.';
    }
  }

  return null;
}

export const LEAVE_POLICY_SUMMARY = [
  { key: 'casual', rate: '0.75 / month (max 9 / year)' },
  { key: 'earned', rate: '1.25 / month (max 15 / year)' },
  { key: 'sick', rate: '0.75 / month (max 9 / year)' },
  { key: 'floater', rate: '2 / year (max 1 per 6 months)' },
  { key: 'bereavement', rate: '5 days / year' },
  { key: 'paternity', rate: '5 days / year' },
];

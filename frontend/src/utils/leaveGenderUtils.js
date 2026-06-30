export function isFemaleGender(gender) {
  return String(gender ?? '').trim().toLowerCase() === 'female';
}

export function adaptLeaveTypesForGender(leaveTypes, gender) {
  const female = isFemaleGender(gender);
  const hasMaternity = leaveTypes.some(
    (type) => type.leaveTypeCode?.toUpperCase() === 'MATERNITY',
  );

  return leaveTypes.flatMap((type) => {
    const code = type.leaveTypeCode?.toUpperCase();

    if (female) {
      if (code === 'PATERNITY') {
        if (hasMaternity) return [];
        return [{
          ...type,
          leaveTypeCode: 'MATERNITY',
          leaveTypeName: 'Maternity Leave',
        }];
      }
      return [type];
    }

    if (code === 'MATERNITY') return [];
    return [type];
  });
}

export function adaptLeaveBalancesForGender(balances, gender) {
  const female = isFemaleGender(gender);
  const hasMaternity = balances.some((balance) => balance.code?.toUpperCase() === 'MATERNITY');

  return balances
    .map((balance) => {
      const code = balance.code?.toUpperCase();
      if (female && code === 'PATERNITY' && !hasMaternity) {
        return {
          ...balance,
          code: 'MATERNITY',
          label: 'Maternity Leave',
        };
      }
      return balance;
    })
    .filter((balance) => {
      const code = balance.code?.toUpperCase();
      if (female) return code !== 'PATERNITY';
      return code !== 'MATERNITY';
    });
}

export function getLeavePolicySummaryForGender(gender) {
  const female = isFemaleGender(gender);
  return [
    { key: 'casual', rate: '0.75 / month (max 9 / year)' },
    { key: 'earned', rate: '1.25 / month (max 15 / year)' },
    { key: 'sick', rate: '0.75 / month (max 9 / year)' },
    { key: 'floater', rate: '2 / year (max 1 per 6 months)' },
    { key: 'bereavement', rate: '5 days / year' },
    female
      ? { key: 'maternity', rate: '5 days / year' }
      : { key: 'paternity', rate: '5 days / year' },
  ];
}

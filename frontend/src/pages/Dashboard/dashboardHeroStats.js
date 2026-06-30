/**
 * Derive executive hero stats from loaded dashboard data (no extra API calls).
 */

function kpiValue(kpis, id) {
  const match = kpis?.find((k) => k.id === id);
  return match?.value ?? undefined;
}

export function heroStatsFromAdminData(data) {
  if (!data) return undefined;
  const overview = data.charts?.attendanceOverview;
  return {
    employees: kpiValue(data.kpis, 'totalEmployees'),
    present: overview?.present != null ? String(overview.present) : kpiValue(data.kpis, 'activeToday'),
    leave: overview?.onLeave != null ? String(overview.onLeave) : kpiValue(data.kpis, 'pendingLeave'),
  };
}

export function heroStatsFromHrData(data) {
  if (!data) return undefined;
  return {
    employees: kpiValue(data.kpis, 'totalEmployees'),
    present: kpiValue(data.kpis, 'activeToday'),
    leave: kpiValue(data.kpis, 'pendingLeave'),
  };
}

export function heroStatsFromManagerData(data) {
  if (!data) return undefined;
  const teamSize = Number(kpiValue(data.kpis, 'teamSize') ?? 0);
  const onLeave = Number(kpiValue(data.kpis, 'onLeaveToday') ?? 0);
  return {
    employees: kpiValue(data.kpis, 'teamSize'),
    present: String(Math.max(0, teamSize - onLeave)),
    leave: kpiValue(data.kpis, 'onLeaveToday'),
  };
}

export function heroStatsFromEmployeeData(data) {
  if (!data) return undefined;
  return {
    employees: kpiValue(data.kpis, 'todayStatus') ?? '—',
    present: kpiValue(data.kpis, 'monthlyAttendance'),
    leave: kpiValue(data.kpis, 'pendingRequests'),
  };
}

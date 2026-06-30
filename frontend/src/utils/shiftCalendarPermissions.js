export function getShiftCalendarPermissions(roleCode) {
  const role = String(roleCode ?? 'employee').toLowerCase();

  return {
    assign: ['admin', 'hr', 'manager'].includes(role),
    edit: ['admin', 'hr', 'manager'].includes(role),
    delete: role === 'admin',
    copyWeek: ['admin', 'hr', 'manager'].includes(role),
    autoSchedule: ['admin', 'hr'].includes(role),
    publish: ['admin', 'hr'].includes(role),
    export: true,
    print: true,
    viewAll: ['admin', 'hr', 'manager'].includes(role),
    manageTeamOnly: role === 'manager',
  };
}

import { RBAC_MODULES, PERMISSION_ACTIONS, DEFAULT_PERMISSION_MATRIX } from './mockRbacData';

const ROLE_NAME_KEYS = {
  admin: 'enum.role.admin',
  employee: 'enum.role.employee',
  manager: 'enum.role.manager',
  hr: 'enum.role.hr',
};

const ROLE_COLORS = {
  admin: '#7C3AED',
  employee: '#64748b',
  manager: '#1F6FEB',
  hr: '#0E9F6E',
};

function emptyMatrixForRoles(roles) {
  const matrix = {};
  roles.forEach((role) => {
    matrix[role.id] = {};
    RBAC_MODULES.forEach((mod) => {
      matrix[role.id][mod.id] = PERMISSION_ACTIONS.reduce((actions, action) => {
        actions[action.id] = false;
        return actions;
      }, {});
    });
  });
  return matrix;
}

export function mapPermissionMatrixFromApi(apiData) {
  if (!apiData?.entries?.length) {
    return {
      roles: [],
      matrix: DEFAULT_PERMISSION_MATRIX,
      entryLookup: new Map(),
    };
  }

  const roles = (apiData.roles ?? []).map((role) => {
    const roleCode = (role.roleCode ?? role.RoleCode ?? '').toLowerCase();
    return {
      id: role.publicId ?? role.PublicId,
      roleCode,
      name: role.roleName ?? role.RoleName ?? roleCode,
      nameKey: ROLE_NAME_KEYS[roleCode],
      description: role.description ?? '',
      userCount: role.assignedUserCount ?? 0,
      isSystem: true,
      color: ROLE_COLORS[roleCode] ?? '#1F6FEB',
    };
  });

  const matrix = emptyMatrixForRoles(roles);
  const entryLookup = new Map();

  apiData.entries.forEach((entry) => {
    const roleId = entry.rolePublicId ?? entry.RolePublicId;
    const moduleCode = (entry.moduleCode ?? entry.ModuleCode ?? '').toLowerCase();
    const actionCode = (entry.actionCode ?? entry.ActionCode ?? '').toLowerCase();
    const permissionPublicId = entry.permissionPublicId ?? entry.PermissionPublicId;
    const isGranted = entry.isGranted ?? entry.IsGranted ?? false;

    if (!matrix[roleId]) {
      matrix[roleId] = {};
    }
    if (!matrix[roleId][moduleCode]) {
      matrix[roleId][moduleCode] = {};
    }
    matrix[roleId][moduleCode][actionCode] = isGranted;

    entryLookup.set(`${roleId}:${moduleCode}:${actionCode}`, {
      rolePublicId: roleId,
      permissionPublicId,
      isGranted,
    });
  });

  return { roles, matrix, entryLookup };
}

export function diffPermissionMatrix(currentMatrix, baselineMatrix, entryLookup) {
  const changes = [];

  entryLookup.forEach((meta, key) => {
    const [roleId, moduleCode, actionCode] = key.split(':');
    const current = currentMatrix[roleId]?.[moduleCode]?.[actionCode] ?? false;
    const baseline = baselineMatrix[roleId]?.[moduleCode]?.[actionCode] ?? false;

    if (current !== baseline) {
      changes.push({
        rolePublicId: meta.rolePublicId,
        permissionPublicId: meta.permissionPublicId,
        isGranted: current,
      });
    }
  });

  return changes;
}

export function cloneMatrix(matrix) {
  return JSON.parse(JSON.stringify(matrix));
}

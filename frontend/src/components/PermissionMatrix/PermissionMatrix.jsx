import { RBAC_MODULES, PERMISSION_ACTIONS } from '../../services/mockRbacData';
import { useTranslation } from '../../context/LanguageContext';
import './PermissionMatrix.css';

function PermissionMatrix({
  roles,
  matrix,
  selectedModule,
  selectedRole,
  onToggle,
  readOnly = false,
  compact = false,
}) {
  const { t } = useTranslation();
  const displayRoles = selectedRole
    ? roles.filter((r) => r.id === selectedRole)
    : roles;

  const displayModules = selectedModule
    ? RBAC_MODULES.filter((m) => m.id === selectedModule)
    : RBAC_MODULES;

  const roleLabel = (role) => t(role.nameKey ?? role.name, role.name);

  return (
    <div className={`permission-matrix ${compact ? 'permission-matrix--compact' : ''}`}>
      <div className="permission-matrix__wrapper">
        <table className="permission-matrix__table">
          <thead>
            <tr>
              <th className="permission-matrix__corner">{t('userMgmt.permissionMatrix')}</th>
              {displayRoles.map((role) => (
                <th key={role.id} className="permission-matrix__role-header">
                  <span className="permission-matrix__role-name">{roleLabel(role)}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {displayModules.map((mod) => (
              PERMISSION_ACTIONS.map((action, actionIdx) => (
                <tr key={`${mod.id}-${action.id}`} className={actionIdx === 0 ? 'permission-matrix__module-start' : ''}>
                  <td className="permission-matrix__module-cell">
                    {actionIdx === 0 && (
                      <span className="permission-matrix__module-name">{t(mod.nameKey)}</span>
                    )}
                    <span className="permission-matrix__action-name">{t(action.labelKey)}</span>
                  </td>
                  {displayRoles.map((role) => {
                    const checked = matrix[role.id]?.[mod.id]?.[action.id] ?? false;
                    return (
                      <td key={role.id} className="permission-matrix__cell">
                        <label className={`permission-matrix__checkbox ${checked ? 'permission-matrix__checkbox--checked' : ''}`}>
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={readOnly}
                            onChange={() => onToggle?.(role.id, mod.id, action.id, !checked)}
                            aria-label={`${roleLabel(role)} - ${t(mod.nameKey)} - ${t(action.labelKey)}`}
                          />
                          <span className="permission-matrix__checkmark">
                            {checked && (
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            )}
                          </span>
                        </label>
                      </td>
                    );
                  })}
                </tr>
              ))
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PermissionMatrix;

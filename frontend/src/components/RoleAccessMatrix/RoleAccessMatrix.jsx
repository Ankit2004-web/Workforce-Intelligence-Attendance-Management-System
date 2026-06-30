import { RBAC_MODULES, ACCESS_LEVELS, getModuleAccessLevel } from '../../services/mockRbacData';
import { useTranslation } from '../../context/LanguageContext';
import './RoleAccessMatrix.css';

function RoleAccessMatrix({ roles, matrix }) {
  const { t } = useTranslation();

  const roleLabel = (role) => t(role.nameKey ?? role.name, role.name);

  return (
    <div className="role-access-matrix">
      <div className="role-access-matrix__wrapper">
        <table className="role-access-matrix__table">
          <thead>
            <tr>
              <th className="role-access-matrix__corner">{t('userMgmt.permissions')}</th>
              {roles.map((role) => (
                <th key={role.id} className="role-access-matrix__header">
                  <span className="role-access-matrix__role-dot" style={{ backgroundColor: role.color }} />
                  {roleLabel(role)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {RBAC_MODULES.map((mod) => (
              <tr key={mod.id}>
                <td className="role-access-matrix__module">{t(mod.nameKey)}</td>
                {roles.map((role) => {
                  const level = getModuleAccessLevel(role.id, mod.id, matrix);
                  const config = ACCESS_LEVELS[level];
                  const accessLabel = t(config.labelKey);
                  return (
                    <td key={role.id} className="role-access-matrix__cell">
                      <span
                        className="role-access-matrix__indicator"
                        style={{ backgroundColor: config.color, color: config.text }}
                        title={`${roleLabel(role)}: ${accessLabel}`}
                      >
                        {accessLabel}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="role-access-matrix__legend">
        {Object.entries(ACCESS_LEVELS).map(([key, config]) => (
          <span key={key} className="role-access-matrix__legend-item">
            <span className="role-access-matrix__legend-swatch" style={{ backgroundColor: config.color }} />
            {t(config.labelKey)}
          </span>
        ))}
      </div>
    </div>
  );
}

export default RoleAccessMatrix;

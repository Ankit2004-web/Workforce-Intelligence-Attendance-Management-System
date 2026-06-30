import { useState, useEffect } from 'react';
import { PageHeader, FilterPanel } from '../../components';
import PermissionMatrix from '../../components/PermissionMatrix';
import RoleAccessMatrix from '../../components/RoleAccessMatrix';
import {
  SYSTEM_ROLES,
  RBAC_MODULES,
  DEFAULT_PERMISSION_MATRIX,
} from '../../services/mockRbacData';
import { fetchPermissionMatrix, updatePermissionMatrix, getPermissionBaselineMatrix } from '../../services/permissionService';
import { cloneMatrix } from '../../services/permissionMapper';
import { getErrorMessage } from '../../services/apiUtils';
import { useTranslation } from '../../context/LanguageContext';
import UserManagementNav from './UserManagementNav';
import './user-mgmt-shared.css';
import './PermissionsPage.css';

function PermissionsPage() {
  const { t } = useTranslation();
  const [roles, setRoles] = useState(SYSTEM_ROLES);
  const [matrix, setMatrix] = useState(DEFAULT_PERMISSION_MATRIX);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const matrixData = await fetchPermissionMatrix();
        if (!cancelled) {
          setRoles(matrixData.roles.length > 0 ? matrixData.roles : SYSTEM_ROLES);
          setMatrix(matrixData.matrix ?? DEFAULT_PERMISSION_MATRIX);
        }
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err, t('userMgmt.loadPermissionsError')));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [t]);

  const handleToggle = (roleId, modId, actionId, value) => {
    setMatrix((prev) => ({
      ...prev,
      [roleId]: {
        ...prev[roleId],
        [modId]: {
          ...prev[roleId]?.[modId],
          [actionId]: value,
        },
      },
    }));
  };

  const handleSave = async () => {
    try {
      await updatePermissionMatrix(matrix);
      setToast(t('userMgmt.permissionsSaved'));
    } catch (err) {
      setToast(getErrorMessage(err, t('userMgmt.savePermissionsError')));
    }
    setTimeout(() => setToast(''), 3000);
  };

  const handleReset = () => {
    const baseline = getPermissionBaselineMatrix();
    setMatrix(cloneMatrix(Object.keys(baseline).length > 0 ? baseline : DEFAULT_PERMISSION_MATRIX));
    setToast(t('userMgmt.permissionsReset'));
    setTimeout(() => setToast(''), 3000);
  };

  const roleLabel = (role) => t(role.nameKey ?? role.name, role.name);
  const filterRoles = roles.length > 0 ? roles : SYSTEM_ROLES;

  return (
    <div className="um-page permissions-page">
      <PageHeader
        title={t('userMgmt.permissionsTitle')}
        subtitle={t('userMgmt.permissionsSubtitle')}
      />

      <UserManagementNav />

      {toast && <div className="um-toast" role="status">{toast}</div>}
      {error && <div className="auth-alert auth-alert--error" role="alert">{error}</div>}

      <FilterPanel onReset={() => { setModuleFilter(''); setRoleFilter(''); }}>
        <div className="um-filters">
          <div className="um-filter-field">
            <label htmlFor="perm-module" className="um-filter-label">{t('userMgmt.moduleFilter')}</label>
            <select id="perm-module" className="um-filter-select" value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)}>
              <option value="">{t('filter.allModules')}</option>
              {RBAC_MODULES.map((m) => <option key={m.id} value={m.id}>{t(m.nameKey)}</option>)}
            </select>
          </div>
          <div className="um-filter-field">
            <label htmlFor="perm-role" className="um-filter-label">{t('userMgmt.roleFilterLabel')}</label>
            <select id="perm-role" className="um-filter-select" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
              <option value="">{t('filter.allRoles')}</option>
              {filterRoles.map((r) => <option key={r.id} value={r.id}>{roleLabel(r)}</option>)}
            </select>
          </div>
        </div>
      </FilterPanel>

      {loading ? (
        <p className="emp-loading">{t('userMgmt.loadingPermissions')}</p>
      ) : (
      <>
      <section className="permissions-page__section">
        <h3 className="um-section-title">{t('userMgmt.roleAccessMatrix')}</h3>
        <p className="permissions-page__desc">{t('userMgmt.roleAccessDesc')}</p>
        <RoleAccessMatrix roles={filterRoles} matrix={matrix} />
      </section>

      <section className="permissions-page__section">
        <div className="permissions-page__header-row">
          <div>
            <h3 className="um-section-title">{t('userMgmt.permissionMatrix')}</h3>
            <p className="permissions-page__desc">{t('userMgmt.permissionMatrixDesc')}</p>
          </div>
          <div className="permissions-page__actions">
            <button type="button" className="um-btn um-btn--primary" onClick={handleSave}>{t('userMgmt.saveChanges')}</button>
            <button type="button" className="um-btn um-btn--secondary" onClick={handleReset}>{t('userMgmt.resetDefaults')}</button>
          </div>
        </div>
        <PermissionMatrix
          roles={filterRoles}
          matrix={matrix}
          selectedModule={moduleFilter || undefined}
          selectedRole={roleFilter || undefined}
          onToggle={handleToggle}
        />
      </section>
      </>
      )}
    </div>
  );
}

export default PermissionsPage;

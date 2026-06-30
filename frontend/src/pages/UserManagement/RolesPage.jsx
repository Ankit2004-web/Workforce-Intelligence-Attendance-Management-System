import { useState, useEffect } from 'react';
import { PageHeader } from '../../components';
import RoleCard from '../../components/RoleCard';
import RoleBadge from '../../components/RoleBadge';
import ProfileAvatar from '../../components/ProfileAvatar/ProfileAvatar';
import {
  fetchRoles,
  fetchRolePermissions,
  createRole,
  updateRole,
} from '../../services/roleService';
import { fetchUsers } from '../../services/userService';
import { getErrorMessage } from '../../services/apiUtils';
import { useTranslation } from '../../context/LanguageContext';
import UserManagementNav from './UserManagementNav';
import RoleFormModal from './RoleFormModal';
import './user-mgmt-shared.css';
import './RolesPage.css';

const ROLE_NAME_KEYS = {
  employee: 'enum.role.employee',
  manager: 'enum.role.manager',
  hr: 'enum.role.hr',
  admin: 'enum.role.admin',
  Employee: 'enum.role.employee',
  Manager: 'enum.role.manager',
  HR: 'enum.role.hr',
  Admin: 'enum.role.admin',
};

function roleLabel(role, t) {
  if (!role) return '';
  if (role.nameKey) return t(role.nameKey);
  return t(ROLE_NAME_KEYS[role.name] ?? role.name, role.name);
}

function filterUsersByRole(users, role) {
  if (!role) return [];
  const roleCode = String(role.roleCode ?? role.id ?? '').toLowerCase();
  const roleName = String(role.name ?? '').toLowerCase();
  return users.filter((user) => {
    const userRoleId = String(user.roleId ?? '').toLowerCase();
    const userRole = String(user.role ?? '').toLowerCase();
    return userRoleId === roleCode || userRole === roleName;
  });
}

function RolesPage() {
  const { t } = useTranslation();
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);
  const [assignedUsers, setAssignedUsers] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState('create');
  const [editingRole, setEditingRole] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const roleList = await fetchRoles();
        if (!cancelled && roleList.length > 0) {
          setRoles(roleList);
          setSelectedRole(roleList[0]);
        }
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err, t('userMgmt.loadRolesError')));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [t]);

  useEffect(() => {
    if (!selectedRole?.id) return;
    let cancelled = false;
    (async () => {
      try {
        const [usersResult, rolePermissions] = await Promise.all([
          fetchUsers({ pageNumber: 1, pageSize: 300 }),
          fetchRolePermissions(selectedRole.id),
        ]);
        if (!cancelled) {
          setAssignedUsers(filterUsersByRole(usersResult.items ?? [], selectedRole));
          setPermissions(rolePermissions ?? []);
        }
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err, t('userMgmt.loadRoleDetailsError')));
      }
    })();
    return () => { cancelled = true; };
  }, [selectedRole, t]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleCreateRole = () => {
    setFormMode('create');
    setEditingRole(null);
    setFormOpen(true);
  };

  const handleEditRole = (role) => {
    setFormMode('edit');
    setEditingRole(role);
    setFormOpen(true);
  };

  const handleFormSubmit = async (form) => {
    setSubmitting(true);
    try {
      if (formMode === 'create') {
        const created = await createRole(form);
        setRoles((prev) => [...prev, created]);
        setSelectedRole(created);
        showToast(t('userMgmt.roleCreated', { name: created.name ?? form.roleName }));
      } else if (editingRole) {
        const updated = await updateRole(editingRole.id, form);
        setRoles((prev) => prev.map((r) => (r.id === editingRole.id ? updated : r)));
        setSelectedRole((prev) => (prev?.id === editingRole.id ? updated : prev));
        showToast(t('userMgmt.roleUpdated', { name: updated.name ?? form.roleName }));
      }
      setFormOpen(false);
      setEditingRole(null);
    } catch (err) {
      showToast(getErrorMessage(err, t('userMgmt.saveRoleError')));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="um-page roles-page">
      <PageHeader
        title={t('userMgmt.rolesTitle')}
        subtitle={t('userMgmt.rolesSubtitle')}
      />

      <UserManagementNav />

      {toast && <div className="um-toast" role="status">{toast}</div>}
      {error && <div className="auth-alert auth-alert--error" role="alert">{error}</div>}

      <div className="um-actions">
        <button type="button" className="um-btn um-btn--primary" onClick={handleCreateRole}>
          {t('userMgmt.createRole')}
        </button>
      </div>

      {loading ? (
        <p className="emp-loading">{t('userMgmt.loadingRoles')}</p>
      ) : (
      <div className="roles-page__layout">
        <div className="roles-page__cards">
          {roles.map((role) => (
            <RoleCard
              key={role.id}
              role={role}
              selected={selectedRole?.id === role.id}
              onSelect={setSelectedRole}
              onEdit={() => handleEditRole(role)}
              onDelete={() => showToast(t('userMgmt.roleDeleteBlocked', {
                type: role.isSystem ? t('userMgmt.systemRole') : '',
                name: roleLabel(role, t),
              }))}
            />
          ))}
        </div>

        <aside className="roles-page__detail">
          <h3 className="roles-page__detail-title">{t('userMgmt.roleDetails')}</h3>

          <section className="roles-page__section">
            <h4 className="roles-page__section-label">{t('userMgmt.roleInformation')}</h4>
            <div className="roles-page__info">
              <RoleBadge role={roleLabel(selectedRole, t)} />
              <p className="roles-page__desc">{selectedRole?.description}</p>
              <dl className="roles-page__meta">
                <div><dt>{t('userMgmt.roleCode')}</dt><dd>{selectedRole?.roleCode ?? t('common.notAvailable')}</dd></div>
                <div><dt>{t('userMgmt.userCount')}</dt><dd>{selectedRole?.userCount ?? assignedUsers.length}</dd></div>
                <div><dt>{t('userMgmt.roleType')}</dt><dd>{selectedRole?.isSystem ? t('userMgmt.systemRole') : t('userMgmt.customRole')}</dd></div>
              </dl>
            </div>
          </section>

          <section className="roles-page__section">
            <h4 className="roles-page__section-label">{t('userMgmt.assignedUsers', { count: assignedUsers.length })}</h4>
            <ul className="roles-page__user-list">
              {assignedUsers.length === 0 ? (
                <li className="roles-page__empty">{t('userMgmt.noUsersAssigned')}</li>
              ) : (
                assignedUsers.map((u) => (
                  <li key={u.id} className="roles-page__user-item">
                    <ProfileAvatar name={u.name} size="sm" className="roles-page__user-avatar" />
                    <div>
                      <span className="roles-page__user-name">{u.name}</span>
                      <span className="roles-page__user-email">{u.email}</span>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </section>

          <section className="roles-page__section">
            <h4 className="roles-page__section-label">{t('userMgmt.permissions')}</h4>
            <ul className="roles-page__perm-list">
              {permissions.length === 0 ? (
                <li className="roles-page__empty">{t('userMgmt.noPermissions')}</li>
              ) : (
                permissions.map((p) => (
                  <li key={p.moduleKey ?? p.module} className="roles-page__perm-item">
                    <strong>{t(p.moduleKey ?? p.module, p.module)}</strong>
                    <span className="roles-page__perm-tags">
                      {(p.permissions ?? []).map((perm) => (
                        <span key={perm} className="roles-page__perm-tag">{t(perm, perm)}</span>
                      ))}
                    </span>
                  </li>
                ))
              )}
            </ul>
          </section>
        </aside>
      </div>
      )}

      <RoleFormModal
        isOpen={formOpen}
        mode={formMode}
        role={editingRole}
        onSubmit={handleFormSubmit}
        onCancel={() => {
          setFormOpen(false);
          setEditingRole(null);
        }}
        submitting={submitting}
      />
    </div>
  );
}

export default RolesPage;

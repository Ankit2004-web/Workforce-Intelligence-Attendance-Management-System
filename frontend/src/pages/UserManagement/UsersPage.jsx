import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader, FilterPanel } from '../../components';
import UserTable from '../../components/UserTable';
import UserProfileDrawer from '../../components/UserProfileDrawer';
import {
  ALL_ROLES_FILTER,
  ALL_STATUSES_FILTER,
  ROLE_FILTER_OPTIONS,
  STATUS_FILTER_OPTIONS,
} from '../../services/mockRbacData';
import {
  fetchUsers,
  updateUserStatus,
  createUser,
  updateUser,
  exportUsersCsv,
} from '../../services/userService';
import { fetchRoles } from '../../services/roleService';
import { fetchPermissionMatrix } from '../../services/permissionService';
import { forgotPassword } from '../../services/authService';
import { getErrorMessage } from '../../services/apiUtils';
import { useTranslation } from '../../context/LanguageContext';
import UserManagementNav from './UserManagementNav';
import UserFormModal from './UserFormModal';
import './user-mgmt-shared.css';
import './UsersPage.css';

function UsersPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permissionMatrix, setPermissionMatrix] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState(() => searchParams.get('q') ?? '');
  const [role, setRole] = useState(ALL_ROLES_FILTER);
  const [status, setStatus] = useState(ALL_STATUSES_FILTER);
  const [selectedUser, setSelectedUser] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState('create');
  const [editingUser, setEditingUser] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    setSearch(searchParams.get('q') ?? '');
  }, [searchParams]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const [userResult, roleList, matrix] = await Promise.all([
          fetchUsers({ pageNumber: 1, pageSize: 100 }),
          fetchRoles(),
          fetchPermissionMatrix().catch(() => ({})),
        ]);
        if (!cancelled) {
          setUsers(userResult.items ?? []);
          setRoles(roleList ?? []);
          setPermissionMatrix(matrix ?? {});
        }
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err, 'Unable to load users.'));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      if (search) {
        const q = search.toLowerCase();
        const haystack = `${u.name} ${u.username} ${u.email} ${u.role}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (role !== ALL_ROLES_FILTER && u.roleId !== role && u.role !== role) return false;
      if (status !== ALL_STATUSES_FILTER && u.status !== status.toLowerCase()) return false;
      return true;
    });
  }, [users, search, role, status]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleView = (user) => {
    setSelectedUser(user);
    setDrawerOpen(true);
  };

  const handleEdit = (user) => {
    setFormMode('edit');
    setEditingUser(user);
    setFormOpen(true);
  };

  const handleActivate = async (user) => {
    try {
      const updated = await updateUserStatus(user.publicId ?? user.id, true);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? updated : u)));
      showToast(t('userMgmt.userActivated', { name: user.name }));
    } catch (err) {
      showToast(getErrorMessage(err, t('userMgmt.saveUserError')));
    }
  };

  const handleDeactivate = async (user) => {
    try {
      const updated = await updateUserStatus(user.publicId ?? user.id, false);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? updated : u)));
      showToast(t('userMgmt.userDeactivated', { name: user.name }));
    } catch (err) {
      showToast(getErrorMessage(err, t('userMgmt.saveUserError')));
    }
  };

  const handleResetPassword = async (user) => {
    try {
      await forgotPassword(user.email);
      showToast(t('userMgmt.passwordResetSent', { email: user.email }));
    } catch (err) {
      showToast(getErrorMessage(err, t('userMgmt.saveUserError')));
    }
  };

  const handleExport = () => {
    exportUsersCsv(filtered);
    showToast(t('userMgmt.exportedUsers', { count: filtered.length }));
  };

  const handleAddUser = () => {
    setFormMode('create');
    setEditingUser(null);
    setFormError('');
    setFormOpen(true);
  };

  const handleFormSubmit = async (form) => {
    setSubmitting(true);
    setFormError('');
    try {
      if (formMode === 'create') {
        const created = await createUser(form);
        setSearch('');
        setRole(ALL_ROLES_FILTER);
        setStatus(ALL_STATUSES_FILTER);
        setUsers((prev) => [created, ...prev.filter((user) => user.id !== created.id)]);
        showToast(t('userMgmt.userCreated', { name: created.name }));
      } else if (editingUser) {
        const updated = await updateUser(editingUser.publicId ?? editingUser.id, form);
        setUsers((prev) => prev.map((u) => (u.id === editingUser.id ? updated : u)));
        showToast(t('userMgmt.userUpdated', { name: updated.name }));
      }
      setFormOpen(false);
      setEditingUser(null);
    } catch (err) {
      const message = getErrorMessage(err, t('userMgmt.saveUserError'));
      setFormError(message);
      showToast(message);
    } finally {
      setSubmitting(false);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setRole(ALL_ROLES_FILTER);
    setStatus(ALL_STATUSES_FILTER);
  };

  return (
    <div className="um-page users-page">
      <PageHeader
        title={t('userMgmt.usersTitle')}
        subtitle={t('userMgmt.usersSubtitle')}
      />

      <UserManagementNav />

      {toast && <div className="um-toast" role="status">{toast}</div>}
      {error && <div className="auth-alert auth-alert--error" role="alert">{error}</div>}

      <div className="um-actions">
        <button type="button" className="um-btn um-btn--primary" onClick={handleAddUser}>
          {t('userMgmt.addUser')}
        </button>
        <button type="button" className="um-btn um-btn--secondary" onClick={handleExport}>
          {t('userMgmt.exportUsers')}
        </button>
      </div>

      <FilterPanel onReset={resetFilters}>
        <div className="um-filters">
          <div className="um-filter-field">
            <label htmlFor="user-search" className="um-filter-label">{t('userMgmt.searchUser')}</label>
            <input
              id="user-search"
              type="search"
              className="um-filter-input"
              placeholder={t('userMgmt.searchPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="um-filter-field">
            <label htmlFor="user-role" className="um-filter-label">{t('userMgmt.roleFilter')}</label>
            <select id="user-role" className="um-filter-select" value={role} onChange={(e) => setRole(e.target.value)}>
              {ROLE_FILTER_OPTIONS.map((r) => (
                <option key={r.value} value={r.value}>{t(r.labelKey)}</option>
              ))}
            </select>
          </div>
          <div className="um-filter-field">
            <label htmlFor="user-status" className="um-filter-label">{t('userMgmt.statusFilter')}</label>
            <select id="user-status" className="um-filter-select" value={status} onChange={(e) => setStatus(e.target.value)}>
              {STATUS_FILTER_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>{t(s.labelKey)}</option>
              ))}
            </select>
          </div>
        </div>
      </FilterPanel>

      {loading ? (
        <p className="emp-loading">{t('userMgmt.loadingUsers')}</p>
      ) : (
        <UserTable
          users={filtered}
          onView={handleView}
          onEdit={handleEdit}
          onActivate={handleActivate}
          onDeactivate={handleDeactivate}
          onResetPassword={handleResetPassword}
          emptyMessage={t('userMgmt.noUsers')}
        />
      )}

      <UserProfileDrawer
        user={selectedUser}
        matrix={permissionMatrix}
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />

      <UserFormModal
        isOpen={formOpen}
        mode={formMode}
        user={editingUser}
        roles={roles}
        onSubmit={handleFormSubmit}
        onCancel={() => {
          setFormOpen(false);
          setEditingUser(null);
          setFormError('');
        }}
        submitting={submitting}
        error={formError}
      />
    </div>
  );
}

export default UsersPage;

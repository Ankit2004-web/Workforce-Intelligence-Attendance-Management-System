import { useEffect, useState } from 'react';
import { useTranslation } from '../../context/LanguageContext';
import './UserFormModal.css';

const EMPTY_FORM = {
  firstName: '',
  lastName: '',
  username: '',
  email: '',
  phone: '',
  password: '',
  roleCode: '',
};

const ROLE_NAME_KEYS = {
  employee: 'enum.role.employee',
  manager: 'enum.role.manager',
  hr: 'enum.role.hr',
  admin: 'enum.role.admin',
};

function UserFormModal({ isOpen, mode, user, roles, onSubmit, onCancel, submitting, error }) {
  const { t } = useTranslation();
  const [form, setForm] = useState(EMPTY_FORM);
  const isEdit = mode === 'edit';

  useEffect(() => {
    if (!isOpen) return;
    if (isEdit && user) {
      setForm({
        firstName: user.name?.split(' ')[0] ?? '',
        lastName: user.name?.split(' ').slice(1).join(' ') ?? '',
        username: user.username ?? '',
        email: user.email ?? '',
        phone: user.phone === '—' ? '' : (user.phone ?? ''),
        password: '',
        roleCode: user.roleId ?? '',
      });
    } else {
      setForm({
        ...EMPTY_FORM,
        roleCode: roles[0]?.roleCode ?? roles[0]?.id ?? '',
      });
    }
  }, [isOpen, isEdit, user, roles]);

  if (!isOpen) return null;

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(form);
  };

  const roleLabel = (role) => {
    const key = role.nameKey ?? ROLE_NAME_KEYS[role.id] ?? ROLE_NAME_KEYS[role.roleCode];
    return key ? t(key) : role.name;
  };

  return (
    <div className="um-form-modal" role="dialog" aria-modal="true" aria-labelledby="user-form-title">
      <div className="um-form-modal__backdrop" onClick={onCancel} aria-hidden="true" />
      <div className="um-form-modal__dialog">
        <h3 id="user-form-title" className="um-form-modal__title">
          {isEdit ? t('userMgmt.editUser') : t('userMgmt.addUser')}
        </h3>
        <form className="um-form-modal__form" onSubmit={handleSubmit}>
          {error && <div className="auth-alert auth-alert--error" role="alert">{error}</div>}
          <div className="um-form-modal__grid">
            <label className="um-form-modal__field">
              <span>{t('userMgmt.firstName')}</span>
              <input type="text" value={form.firstName} onChange={handleChange('firstName')} required />
            </label>
            <label className="um-form-modal__field">
              <span>{t('userMgmt.lastName')}</span>
              <input type="text" value={form.lastName} onChange={handleChange('lastName')} required />
            </label>
            {!isEdit && (
              <>
                <label className="um-form-modal__field">
                  <span>{t('userMgmt.username')}</span>
                  <input type="text" value={form.username} onChange={handleChange('username')} required />
                </label>
                <label className="um-form-modal__field">
                  <span>{t('profile.email')}</span>
                  <input type="email" value={form.email} onChange={handleChange('email')} required />
                </label>
                <label className="um-form-modal__field um-form-modal__field--full">
                  <span>{t('profile.security.newPassword')}</span>
                  <input type="password" value={form.password} onChange={handleChange('password')} required minLength={8} />
                </label>
              </>
            )}
            <label className="um-form-modal__field">
              <span>{t('userMgmt.phone')}</span>
              <input type="tel" value={form.phone} onChange={handleChange('phone')} />
            </label>
            <label className="um-form-modal__field">
              <span>{t('userMgmt.role')}</span>
              <select value={form.roleCode} onChange={handleChange('roleCode')} required>
                {roles.map((role) => (
                  <option key={role.id} value={role.roleCode ?? role.id}>
                    {roleLabel(role)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="um-form-modal__actions">
            <button type="button" className="um-btn um-btn--secondary" onClick={onCancel} disabled={submitting}>
              {t('common.cancel')}
            </button>
            <button type="submit" className="um-btn um-btn--primary" disabled={submitting}>
              {submitting ? t('common.saving') : isEdit ? t('common.saveChanges') : t('userMgmt.createUser')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default UserFormModal;

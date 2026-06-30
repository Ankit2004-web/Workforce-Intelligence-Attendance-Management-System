import { useEffect, useState } from 'react';
import { useTranslation } from '../../context/LanguageContext';
import './UserFormModal.css';

const EMPTY_FORM = {
  roleCode: '',
  roleName: '',
  description: '',
};

function RoleFormModal({ isOpen, mode, role, onSubmit, onCancel, submitting }) {
  const { t } = useTranslation();
  const [form, setForm] = useState(EMPTY_FORM);
  const isEdit = mode === 'edit';

  useEffect(() => {
    if (!isOpen) return;
    if (isEdit && role) {
      setForm({
        roleCode: role.roleCode ?? '',
        roleName: role.name ?? '',
        description: role.description === 'No description available.' ? '' : (role.description ?? ''),
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [isOpen, isEdit, role]);

  if (!isOpen) return null;

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="um-form-modal" role="dialog" aria-modal="true" aria-labelledby="role-form-title">
      <div className="um-form-modal__backdrop" onClick={onCancel} aria-hidden="true" />
      <div className="um-form-modal__dialog">
        <h3 id="role-form-title" className="um-form-modal__title">
          {isEdit ? t('userMgmt.editRole') : t('userMgmt.createRole')}
        </h3>
        <form className="um-form-modal__form" onSubmit={handleSubmit}>
          <div className="um-form-modal__grid um-form-modal__grid--single">
            {!isEdit && (
              <label className="um-form-modal__field um-form-modal__field--full">
                <span>{t('userMgmt.roleCode')}</span>
                <input
                  type="text"
                  value={form.roleCode}
                  onChange={handleChange('roleCode')}
                  placeholder={t('userMgmt.roleCodePlaceholder')}
                  required
                  pattern="[a-z0-9_]+"
                  title={t('userMgmt.roleCodePattern')}
                />
              </label>
            )}
            <label className="um-form-modal__field um-form-modal__field--full">
              <span>{t('userMgmt.roleName')}</span>
              <input type="text" value={form.roleName} onChange={handleChange('roleName')} required />
            </label>
            <label className="um-form-modal__field um-form-modal__field--full">
              <span>{t('userMgmt.description')}</span>
              <textarea
                value={form.description}
                onChange={handleChange('description')}
                rows={3}
                className="um-form-modal__textarea"
              />
            </label>
          </div>
          <div className="um-form-modal__actions">
            <button type="button" className="um-btn um-btn--secondary" onClick={onCancel} disabled={submitting}>
              {t('common.cancel')}
            </button>
            <button type="submit" className="um-btn um-btn--primary" disabled={submitting}>
              {submitting ? t('common.saving') : isEdit ? t('common.saveChanges') : t('userMgmt.createRole')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default RoleFormModal;

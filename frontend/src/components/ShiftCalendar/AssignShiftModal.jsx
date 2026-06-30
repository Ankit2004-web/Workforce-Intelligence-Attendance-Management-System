import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from '../../context/LanguageContext';
import { getDepartmentLabel, getEmployeeDisplayName } from '../../utils/shiftCalendarUtils';
import './AssignShiftModal.css';

const SHIFT_TYPE_OPTIONS = ['Morning Shift', 'Evening Shift', 'Night Shift', 'General Shift'];

function AssignShiftModal({
  isOpen,
  onClose,
  onSubmit,
  employees = [],
  departments = [],
  shiftTemplates = [],
  defaults = {},
  loading = false,
  validationMessages = null,
}) {
  const { t } = useTranslation();
  const formRef = useRef(null);
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [employeeQuery, setEmployeeQuery] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;
    const handler = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    setDepartmentFilter(defaults.department ?? '');
    setEmployeeQuery('');
  }, [isOpen, defaults.department]);

  const departmentOptions = useMemo(() => {
    const values = new Set(
      departments.map((dept) => getDepartmentLabel(dept)).filter(Boolean),
    );
    employees.forEach((emp) => {
      if (emp.department) values.add(emp.department);
    });
    return [...values].sort((a, b) => a.localeCompare(b));
  }, [departments, employees]);

  const visibleEmployees = useMemo(() => {
    let list = employees;
    if (departmentFilter) {
      list = list.filter((emp) => emp.department === departmentFilter);
    }
    const query = employeeQuery.trim().toLowerCase();
    if (query) {
      list = list.filter((emp) => {
        const haystack = `${getEmployeeDisplayName(emp)} ${emp.employeeCode ?? ''}`.toLowerCase();
        return haystack.includes(query);
      });
    }
    return [...list].sort((a, b) => getEmployeeDisplayName(a).localeCompare(getEmployeeDisplayName(b)));
  }, [employees, departmentFilter, employeeQuery]);

  if (!isOpen) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(formRef.current);
    const employeePublicId = formData.get('employeePublicId');
    onSubmit({
      employeePublicIds: employeePublicId ? [employeePublicId] : [],
      shiftType: formData.get('shiftType'),
      startDate: formData.get('startDate'),
      endDate: formData.get('endDate'),
      startTime: formData.get('startTime'),
      endTime: formData.get('endTime'),
      department: formData.get('department'),
      notes: formData.get('notes'),
    });
  };

  const templateForType = (type) => shiftTemplates.find(
    (tpl) => (tpl.templateName ?? tpl.name) === type,
  );

  const defaultShift = defaults.shiftType ?? SHIFT_TYPE_OPTIONS[3];
  const defaultTpl = templateForType(defaultShift);
  const defaultStartDate = defaults.startDate ?? defaults.date ?? '';
  const defaultEndDate = defaults.endDate ?? defaults.date ?? '';
  const defaultEmployeeId = defaults.employeePublicIds?.[0] ?? defaults.employeePublicId ?? '';

  return (
    <div className="assign-shift-modal" role="dialog" aria-modal="true" aria-labelledby="assign-shift-title">
      <div className="assign-shift-modal__backdrop" onClick={onClose} aria-hidden="true" />
      <div className="assign-shift-modal__dialog">
        <div className="assign-shift-modal__header">
          <h3 id="assign-shift-title">{t('shift.modal.assignTitle')}</h3>
          <button type="button" className="assign-shift-modal__close" onClick={onClose} aria-label={t('common.close')}>×</button>
        </div>

        <form ref={formRef} className="assign-shift-modal__form" onSubmit={handleSubmit}>
          <div className="assign-shift-modal__grid">
            <div className="assign-shift-modal__field">
              <label htmlFor="assign-dept" className="assign-shift-modal__label">{t('shift.modal.department')}</label>
              <select
                id="assign-dept"
                name="department"
                className="assign-shift-modal__input"
                value={departmentFilter}
                onChange={(event) => setDepartmentFilter(event.target.value)}
              >
                <option value="">{t('shift.modal.selectDepartment')}</option>
                {departmentOptions.map((dept) => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
            <div className="assign-shift-modal__field">
              <label htmlFor="assign-employee-search" className="assign-shift-modal__label">{t('shift.searchEmployee')}</label>
              <input
                id="assign-employee-search"
                type="search"
                className="assign-shift-modal__input"
                placeholder={t('shift.searchEmployeePlaceholder')}
                value={employeeQuery}
                onChange={(event) => setEmployeeQuery(event.target.value)}
              />
            </div>
          </div>

          <div className="assign-shift-modal__field assign-shift-modal__field--full">
            <label htmlFor="assign-employee" className="assign-shift-modal__label">{t('shift.modal.employee')}</label>
            <select
              id="assign-employee"
              name="employeePublicId"
              className="assign-shift-modal__input assign-shift-modal__select"
              defaultValue={defaultEmployeeId}
              required
            >
              <option value="">{t('shift.modal.selectEmployee')}</option>
              {visibleEmployees.map((emp) => {
                const id = emp.publicId ?? emp.id;
                const code = emp.employeeCode ? ` (${emp.employeeCode})` : '';
                return (
                  <option key={id} value={id}>
                    {getEmployeeDisplayName(emp)}{code}
                  </option>
                );
              })}
            </select>
            {visibleEmployees.length === 0 && (
              <p className="assign-shift-modal__hint">{t('shift.modal.noEmployees')}</p>
            )}
          </div>

          <div className="assign-shift-modal__grid">
            <div className="assign-shift-modal__field">
              <label htmlFor="assign-shift-type" className="assign-shift-modal__label">{t('shift.modal.shiftType')}</label>
              <select id="assign-shift-type" name="shiftType" className="assign-shift-modal__input" defaultValue={defaultShift} required>
                {SHIFT_TYPE_OPTIONS.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>
            <div className="assign-shift-modal__field">
              <label htmlFor="assign-start-date" className="assign-shift-modal__label">{t('shift.modal.startDate')}</label>
              <input id="assign-start-date" name="startDate" type="date" className="assign-shift-modal__input" defaultValue={defaultStartDate} required />
            </div>
            <div className="assign-shift-modal__field">
              <label htmlFor="assign-end-date" className="assign-shift-modal__label">{t('shift.modal.endDate')}</label>
              <input id="assign-end-date" name="endDate" type="date" className="assign-shift-modal__input" defaultValue={defaultEndDate} required />
            </div>
            <div className="assign-shift-modal__field">
              <label htmlFor="assign-start" className="assign-shift-modal__label">{t('shift.modal.startTime')}</label>
              <input id="assign-start" name="startTime" type="time" className="assign-shift-modal__input" defaultValue={defaults.startTime ?? defaultTpl?.startTime ?? defaultTpl?.start ?? '09:00'} />
            </div>
            <div className="assign-shift-modal__field">
              <label htmlFor="assign-end" className="assign-shift-modal__label">{t('shift.modal.endTime')}</label>
              <input id="assign-end" name="endTime" type="time" className="assign-shift-modal__input" defaultValue={defaults.endTime ?? defaultTpl?.endTime ?? defaultTpl?.end ?? '18:00'} />
            </div>
          </div>

          <div className="assign-shift-modal__field assign-shift-modal__field--full">
            <label htmlFor="assign-notes" className="assign-shift-modal__label">{t('shift.modal.notes')}</label>
            <textarea id="assign-notes" name="notes" className="assign-shift-modal__textarea" rows={3} defaultValue={defaults.notes ?? ''} />
          </div>

          {validationMessages && (
            <div className="assign-shift-modal__validation" role="alert">
              {validationMessages.errors?.map((msg) => <p key={msg} className="assign-shift-modal__error">{msg}</p>)}
              {validationMessages.warnings?.map((msg) => <p key={msg} className="assign-shift-modal__warning">{msg}</p>)}
            </div>
          )}

          <div className="assign-shift-modal__actions">
            <button type="button" className="shift-btn shift-btn--secondary" onClick={onClose} disabled={loading}>
              {t('common.cancel')}
            </button>
            <button type="submit" className="shift-btn shift-btn--primary shift-action-btn--assign" disabled={loading || visibleEmployees.length === 0}>
              {loading ? t('shift.processing') : t('shift.assign')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AssignShiftModal;

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components';
import {
  DEPARTMENTS,
  EMPLOYMENT_STATUSES,
  EMPLOYMENT_TYPES,
  EMPLOYMENT_TYPE_KEYS,
} from '../../constants/employeeConstants';
import {
  fetchEmployee,
  createEmployee,
  updateEmployee,
  fetchEmployees,
  buildCreateEmployeePayload,
  buildUpdateEmployeePayload,
} from '../../services/employeeService';
import { fetchLookups } from '../../services/lookupService';
import { getErrorMessage } from '../../services/apiUtils';
import {
  validateEmployeeForm,
  getEmptyEmployeeForm,
  employeeToForm,
  getDefaultWorkingShift,
} from '../../utils/employeeValidation';
import { ROUTES } from '../../routes/routeConfig';
import { useTranslation } from '../../context/LanguageContext';
import './employee-shared.css';
import './EmployeeFormPage.css';

const STATUS_KEYS = {
  Active: 'enum.status.active',
  Inactive: 'enum.status.inactive',
  'On Leave': 'enum.status.onLeave',
  Probation: 'enum.status.probation',
  Terminated: 'enum.status.terminated',
};

const DEPT_KEYS = {
  Technology: 'enum.dept.technology',
  IT: 'enum.dept.it',
  Graphics: 'enum.dept.graphics',
  Engineering: 'enum.dept.engineering',
  Sales: 'enum.dept.sales',
  Marketing: 'enum.dept.marketing',
  Operations: 'enum.dept.operations',
  HR: 'enum.dept.hr',
  Finance: 'enum.dept.finance',
};

function FormField({ id, label, required, error, children, fullWidth }) {
  return (
    <div className={`emp-form-field ${fullWidth ? 'emp-form-field--full' : ''}`}>
      <label htmlFor={id} className={`emp-form-label ${required ? 'emp-form-label--required' : ''}`}>
        {label}
      </label>
      {children}
      {error && <span className="emp-form-error">{error}</span>}
    </div>
  );
}

function EmployeeFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const isEdit = Boolean(id);
  const [form, setForm] = useState(getEmptyEmployeeForm());
  const [lookups, setLookups] = useState({ departments: [], locations: [], shifts: [], employees: [] });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [lookupData, employeeResult] = await Promise.all([
          fetchLookups(),
          fetchEmployees(1, 200),
        ]);
        if (cancelled) return;
        setLookups({
          ...lookupData,
          employees: employeeResult.items ?? [],
        });

        if (isEdit && id) {
          const employee = await fetchEmployee(id);
          if (!cancelled) {
            const formData = employeeToForm(employee);
            if (!formData.locationPublicId && employee.locationName) {
              const location = lookupData.locations?.find(
                (loc) => loc.name === employee.locationName,
              );
              formData.locationPublicId = location?.publicId ?? '';
            }
            setForm(formData);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setFormError(getErrorMessage(err, t('employee.loadFormError')));
          if (isEdit) navigate(ROUTES.EMPLOYEES);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [isEdit, id, navigate, t]);

  const updateField = (field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'department') {
        next.workingShift = getDefaultWorkingShift(value);
      }
      return next;
    });
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const validationErrors = validateEmployeeForm(form, t);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSaving(true);
    try {
      if (isEdit) {
        await updateEmployee(id, buildUpdateEmployeePayload(form, lookups));
      } else {
        await createEmployee(buildCreateEmployeePayload(form, lookups));
      }
      setSaveSuccess(true);
      setTimeout(() => navigate(ROUTES.EMPLOYEES), 1200);
    } catch (err) {
      setFormError(getErrorMessage(err, t('employee.saveError')));
    } finally {
      setIsSaving(false);
    }
  };

  const departmentOptions = lookups.departments.length
    ? lookups.departments.map((d) => d.name)
    : DEPARTMENTS;

  const shiftOptions = lookups.shifts.length
    ? lookups.shifts
    : [{ label: form.workingShift, publicId: form.workingShiftTemplatePublicId }];

  const managerOptions = lookups.employees.filter((e) => e.id !== id);

  if (loading) {
    return <div className="emp-page"><p className="emp-loading">{t('employee.loadingForm')}</p></div>;
  }

  return (
    <div className="emp-page employee-form-page">
      <PageHeader
        title={isEdit ? t('employee.editEmployee') : t('employee.addEmployee')}
        subtitle={isEdit ? t('employee.editSubtitle') : t('employee.createSubtitle')}
      />

      {formError && <div className="auth-alert auth-alert--error" role="alert">{formError}</div>}
      {saveSuccess && (
        <div className="employee-form-page__success" role="status">
          {t('employee.saveSuccess')}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <section className="emp-form-section">
          <h3 className="emp-form-section__title">{t('employee.personalInfo')}</h3>
          <div className="emp-form-grid">
            <FormField id="firstName" label={t('employee.firstName')} required error={errors.firstName}>
              <input id="firstName" type="text" className="emp-form-input" value={form.firstName} onChange={(e) => updateField('firstName', e.target.value)} />
            </FormField>
            <FormField id="lastName" label={t('employee.lastName')} required error={errors.lastName}>
              <input id="lastName" type="text" className="emp-form-input" value={form.lastName} onChange={(e) => updateField('lastName', e.target.value)} />
            </FormField>
            <FormField id="email" label={t('employee.email')} required error={errors.email}>
              <input id="email" type="email" className="emp-form-input" value={form.email} onChange={(e) => updateField('email', e.target.value)} disabled={isEdit} />
            </FormField>
            <FormField id="phone" label={t('employee.phone')} required error={errors.phone}>
              <input id="phone" type="tel" className="emp-form-input" value={form.phone} onChange={(e) => updateField('phone', e.target.value)} />
            </FormField>
            <FormField id="gender" label={t('employee.gender')} error={errors.gender}>
              <select id="gender" className="emp-form-select" value={form.gender} onChange={(e) => updateField('gender', e.target.value)}>
                <option value="">{t('employee.selectGender')}</option>
                <option value="Female">{t('employee.genderFemale')}</option>
                <option value="Male">{t('employee.genderMale')}</option>
              </select>
            </FormField>
            <FormField id="jobTitle" label={t('employee.jobTitle')} error={errors.jobTitle}>
              <input id="jobTitle" type="text" className="emp-form-input" value={form.jobTitle} onChange={(e) => updateField('jobTitle', e.target.value)} />
            </FormField>
            <FormField id="jobLocation" label={t('employee.jobLocation')} error={errors.jobLocation}>
              <select
                id="jobLocation"
                className="emp-form-select"
                value={form.locationPublicId}
                onChange={(e) => updateField('locationPublicId', e.target.value)}
              >
                <option value="">{t('employee.selectLocation')}</option>
                {lookups.locations.map((location) => (
                  <option key={location.publicId} value={location.publicId}>
                    {location.name}
                  </option>
                ))}
              </select>
            </FormField>
          </div>
        </section>

        <section className="emp-form-section">
          <h3 className="emp-form-section__title">{t('employee.employmentInfo')}</h3>
          <div className="emp-form-grid">
            <FormField id="employeeCode" label={t('employee.employeeCode')} required error={errors.employeeCode}>
              <input id="employeeCode" type="text" className="emp-form-input" value={form.employeeCode} onChange={(e) => updateField('employeeCode', e.target.value)} disabled={isEdit} />
            </FormField>
            <FormField id="department" label={t('employee.department')} required error={errors.department}>
              <select id="department" className="emp-form-select" value={form.department} onChange={(e) => updateField('department', e.target.value)}>
                <option value="">{t('employee.selectDepartment')}</option>
                {departmentOptions.map((d) => (
                  <option key={d} value={d}>{t(DEPT_KEYS[d] ?? d, d)}</option>
                ))}
              </select>
            </FormField>
            <FormField id="manager" label={t('employee.manager')} error={errors.manager}>
              <select id="manager" className="emp-form-select" value={form.manager} onChange={(e) => updateField('manager', e.target.value)}>
                <option value="">{t('employee.noManager')}</option>
                {managerOptions.map((m) => (
                  <option key={m.id} value={m.name}>{m.name}</option>
                ))}
              </select>
            </FormField>
            <FormField id="joiningDate" label={t('employee.joiningDate')} required error={errors.joiningDate}>
              <input id="joiningDate" type="date" className="emp-form-input" value={form.joiningDate} onChange={(e) => updateField('joiningDate', e.target.value)} />
            </FormField>
            <FormField id="status" label={t('employee.employmentStatus')} required error={errors.status}>
              <select id="status" className="emp-form-select" value={form.status} onChange={(e) => updateField('status', e.target.value)}>
                {EMPLOYMENT_STATUSES.map((s) => (
                  <option key={s} value={s}>{t(STATUS_KEYS[s] ?? s, s)}</option>
                ))}
              </select>
            </FormField>
            <FormField id="employmentType" label={t('employee.employmentType')} required error={errors.employmentType}>
              <select id="employmentType" className="emp-form-select" value={form.employmentType} onChange={(e) => updateField('employmentType', e.target.value)}>
                {EMPLOYMENT_TYPES.map((type) => (
                  <option key={type} value={type}>{t(EMPLOYMENT_TYPE_KEYS[type] ?? type, type)}</option>
                ))}
              </select>
            </FormField>
            <FormField id="workingShift" label={t('employee.workingShift')} required error={errors.workingShift}>
              <select id="workingShift" className="emp-form-select" value={form.workingShift} onChange={(e) => updateField('workingShift', e.target.value)}>
                {shiftOptions.map((shift) => (
                  <option key={shift.publicId || shift.label} value={shift.label}>{shift.label}</option>
                ))}
              </select>
            </FormField>
          </div>
        </section>

        <div className="emp-form-actions">
          <button type="button" className="emp-btn emp-btn--secondary" onClick={() => navigate(isEdit ? `${ROUTES.EMPLOYEES}/${id}` : ROUTES.EMPLOYEES)}>
            {t('employee.cancel')}
          </button>
          <button type="submit" className="emp-btn emp-btn--primary" disabled={isSaving}>
            {isSaving ? t('employee.saving') : t('employee.save')}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EmployeeFormPage;

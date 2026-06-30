import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components';
import LeaveBalanceCard from '../../components/LeaveBalanceCard';
import {
  fetchLeaveBalance,
  fetchLeaveRequests,
  createLeaveRequest,
  mapLeaveTypeToApiCode,
} from '../../services/leaveService';
import { fetchLeaveTypes } from '../../services/lookupService';
import {
  validateLeaveForm,
  getEmptyLeaveForm,
  calculateLeaveDays,
} from '../../utils/leaveValidation';
import { validateCompanyLeavePolicy } from '../../utils/leavePolicyRules';
import {
  adaptLeaveBalancesForGender,
  adaptLeaveTypesForGender,
  getLeavePolicySummaryForGender,
} from '../../utils/leaveGenderUtils';
import { getAuthSession } from '../../services/authSession';
import { getErrorMessage } from '../../services/apiUtils';
import { useEmployeeLink } from '../../hooks/useCurrentEmployee';
import { fetchEmployee } from '../../services/employeeService';
import EmployeeLinkNotice from '../../components/EmployeeLinkNotice';
import { useTranslation } from '../../context/LanguageContext';
import LeaveNav from './LeaveNav';
import { ROUTES } from '../../routes/routeConfig';
import './leave-shared.css';
import './ApplyLeavePage.css';

const BALANCE_COLORS = ['primary', 'success', 'accent', 'warning'];

function ApplyLeavePage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { hasEmployeeLink, employeePublicId } = useEmployeeLink();
  const [form, setForm] = useState(getEmptyLeaveForm());
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [balances, setBalances] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [existingRecords, setExistingRecords] = useState([]);
  const [employeeGender, setEmployeeGender] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      setLoading(true);
      try {
        if (!employeePublicId) {
          if (!cancelled) {
            setLoadError('');
            setLoading(false);
          }
          return;
        }
        const year = new Date().getFullYear();
        const [balanceData, typeData, requestData, employeeProfile] = await Promise.all([
          fetchLeaveBalance(employeePublicId, year),
          fetchLeaveTypes(),
          fetchLeaveRequests(employeePublicId),
          fetchEmployee(employeePublicId).catch(() => null),
        ]);
        if (!cancelled) {
          const gender = employeeProfile?.gender ?? '';
          setEmployeeGender(gender);
          setBalances(adaptLeaveBalancesForGender(balanceData, gender));
          setLeaveTypes(adaptLeaveTypesForGender(typeData, gender));
          setExistingRecords(requestData);
          setLoadError('');
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(getErrorMessage(err, t('leave.loadDataError')));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();
    return () => {
      cancelled = true;
    };
  }, [employeePublicId, t]);

  const policySummary = useMemo(
    () => getLeavePolicySummaryForGender(employeeGender),
    [employeeGender],
  );

  const policyWarning = useMemo(
    () => validateCompanyLeavePolicy(form, { balances, existingRecords }, t),
    [form, balances, existingRecords, t],
  );

  const days = useMemo(
    () => calculateLeaveDays(form.fromDate, form.toDate),
    [form.fromDate, form.toDate],
  );

  const totalAvailable = useMemo(
    () => balances.reduce((sum, balance) => sum + Number(balance.available || 0), 0),
    [balances],
  );

  const selectedLeaveTypeName = useMemo(() => {
    const match = leaveTypes.find((type) => type.leaveTypeCode === form.leaveType);
    return match?.leaveTypeName ?? form.leaveType;
  }, [form.leaveType, leaveTypes]);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
    if (submitError) setSubmitError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateLeaveForm(form, { balances, existingRecords }, t);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');
    try {
      if (!employeePublicId) {
        setSubmitError(t('employeeLink.message'));
        return;
      }
      await createLeaveRequest({
        employeePublicId,
        leaveTypeCode: mapLeaveTypeToApiCode(form.leaveType),
        startDate: form.fromDate,
        endDate: form.toDate,
        reason: form.reason,
      });
      setIsSuccess(true);
    } catch (err) {
      setSubmitError(getErrorMessage(err, t('leave.submitError')));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="leave-page apply-leave-page">
        <PageHeader title={t('leave.applyTitle')} subtitle={t('leave.applySuccessSubtitle')} />
        <LeaveNav />
        <div className="apply-leave-page__success-wrap">
          <div className="leave-success-card">
            <div className="leave-success-card__icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <h2 className="leave-success-card__title">{t('leave.submittedTitle')}</h2>
            <p className="leave-success-card__message">
              {t('leave.submittedMessage', {
                type: selectedLeaveTypeName,
                days,
                from: form.fromDate,
                to: form.toDate,
              })}
            </p>
            <button
              type="button"
              className="leave-btn leave-btn--primary"
              onClick={() => navigate(ROUTES.LEAVE_HISTORY)}
            >
              {t('leave.viewHistory')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const session = getAuthSession();

  return (
    <div className="leave-page apply-leave-page">
      <PageHeader
        title={t('leave.applyTitle')}
        subtitle={t('leave.applySubtitle')}
      />

      <LeaveNav />

      {!hasEmployeeLink && <EmployeeLinkNotice />}

      {hasEmployeeLink && loadError && (
        <div className="auth-alert auth-alert--error" role="alert">
          {loadError}
        </div>
      )}

      {hasEmployeeLink && submitError && (
        <div className="auth-alert auth-alert--error" role="alert">
          {submitError}
        </div>
      )}

      {hasEmployeeLink && session?.user?.roleCode === 'employee' && (
        <p className="apply-leave-page__info-banner">
          {t('leave.infoBanner')}
        </p>
      )}

      {hasEmployeeLink && (
        <div className="apply-leave-page__policy-banner" role="note">
          <strong>{t('leave.policyTitle')}</strong>
          <ul>
            {policySummary.map((item) => (
              <li key={item.key}>{t(`leave.policy.${item.key}`)}</li>
            ))}
          </ul>
        </div>
      )}

      {hasEmployeeLink && policyWarning && (
        <div className="auth-alert auth-alert--error" role="alert">
          {policyWarning}
        </div>
      )}

      {hasEmployeeLink && loading ? (
        <p>{t('leave.loadingBalances')}</p>
      ) : (
        <>
          <div className="leave-balance-grid">
            {balances.map((balance, index) => (
              <LeaveBalanceCard
                key={balance.code || balance.label}
                label={balance.label}
                available={balance.available}
                used={balance.used}
                total={balance.total}
                color={BALANCE_COLORS[index % BALANCE_COLORS.length]}
              />
            ))}
            <LeaveBalanceCard
              label={t('leave.totalAvailable')}
              available={totalAvailable}
              total={totalAvailable}
              color="primary"
              isTotal
            />
          </div>

          <form className="leave-form-card" onSubmit={handleSubmit} noValidate>
            <div className="leave-form-grid">
              <div className="leave-form-field leave-form-field--full">
                <label htmlFor="leave-type" className="leave-form-label leave-form-label--required">
                  {t('leave.leaveType')}
                </label>
                <select
                  id="leave-type"
                  className={`leave-form-select ${errors.leaveType ? 'leave-form-select--error' : ''}`}
                  value={form.leaveType}
                  onChange={(e) => updateField('leaveType', e.target.value)}
                >
                  <option value="">{t('leave.selectLeaveType')}</option>
                  {leaveTypes.map((type) => (
                    <option key={type.leaveTypeCode} value={type.leaveTypeCode}>
                      {type.leaveTypeName}
                    </option>
                  ))}
                </select>
                {errors.leaveType && <span className="leave-form-error">{errors.leaveType}</span>}
              </div>

              <div className="leave-form-field">
                <label htmlFor="from-date" className="leave-form-label leave-form-label--required">
                  {t('leave.fromDate')}
                </label>
                <input
                  id="from-date"
                  type="date"
                  className={`leave-form-input ${errors.fromDate ? 'leave-form-input--error' : ''}`}
                  value={form.fromDate}
                  onChange={(e) => updateField('fromDate', e.target.value)}
                />
                {errors.fromDate && <span className="leave-form-error">{errors.fromDate}</span>}
              </div>

              <div className="leave-form-field">
                <label htmlFor="to-date" className="leave-form-label leave-form-label--required">
                  {t('leave.toDate')}
                </label>
                <input
                  id="to-date"
                  type="date"
                  className={`leave-form-input ${errors.toDate ? 'leave-form-input--error' : ''}`}
                  value={form.toDate}
                  onChange={(e) => updateField('toDate', e.target.value)}
                />
                {errors.toDate && <span className="leave-form-error">{errors.toDate}</span>}
              </div>

              <div className="leave-form-field">
                <label htmlFor="num-days" className="leave-form-label">
                  {t('leave.numberOfDays')}
                </label>
                <input
                  id="num-days"
                  type="text"
                  className="leave-form-input leave-form-input--readonly"
                  value={days > 0 ? t('leave.daysCount', { count: days }) : t('common.notAvailable')}
                  readOnly
                />
              </div>

              <div className="leave-form-field leave-form-field--full">
                <label htmlFor="reason" className="leave-form-label leave-form-label--required">
                  {t('leave.reason')}
                </label>
                <textarea
                  id="reason"
                  className={`leave-form-textarea ${errors.reason ? 'leave-form-textarea--error' : ''}`}
                  placeholder={t('leave.reasonPlaceholder')}
                  value={form.reason}
                  onChange={(e) => updateField('reason', e.target.value)}
                />
                {errors.reason && <span className="leave-form-error">{errors.reason}</span>}
              </div>
            </div>

            <div className="leave-form-actions">
              <button
                type="button"
                className="leave-btn leave-btn--secondary"
                onClick={() => navigate(ROUTES.LEAVE_HISTORY)}
              >
                {t('common.cancel')}
              </button>
              <button type="submit" className="leave-btn leave-btn--primary" disabled={isSubmitting}>
                {isSubmitting ? t('leave.submitting') : t('leave.submitRequest')}
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}

export default ApplyLeavePage;

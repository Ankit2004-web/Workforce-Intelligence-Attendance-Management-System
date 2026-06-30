import AttendanceStatusBadge from '../AttendanceStatusBadge';
import { useTranslation } from '../../context/LanguageContext';
import './ApprovalPanel.css';

function ApprovalPanel({
  request,
  onApprove,
  onReject,
  isProcessing,
  rejectError,
}) {
  const { t } = useTranslation();

  if (!request) {
    return (
      <div className="approval-panel approval-panel--empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
        <p>{t('attendance.approval.selectRequest')}</p>
      </div>
    );
  }

  const isPending = request.status === 'Pending';

  return (
    <div className="approval-panel">
      <div className="approval-panel__header">
        <h3 className="approval-panel__title">{t('attendance.approval.requestDetails')}</h3>
        <AttendanceStatusBadge status={request.status} />
      </div>

      <div className="approval-panel__section">
        <h4 className="approval-panel__section-title">{t('attendance.approval.employee')}</h4>
        <dl className="approval-panel__fields">
          <div className="approval-panel__field">
            <dt>{t('attendance.approval.name')}</dt>
            <dd>{request.employeeName}</dd>
          </div>
          <div className="approval-panel__field">
            <dt>{t('attendance.approval.code')}</dt>
            <dd>{request.employeeCode}</dd>
          </div>
          <div className="approval-panel__field">
            <dt>{t('filter.department')}</dt>
            <dd>{request.department}</dd>
          </div>
        </dl>
      </div>

      <div className="approval-panel__section">
        <h4 className="approval-panel__section-title">{t('attendance.approval.requestInfo')}</h4>
        <dl className="approval-panel__fields">
          <div className="approval-panel__field">
            <dt>{t('attendance.approval.attendanceDate')}</dt>
            <dd>{request.attendanceDate}</dd>
          </div>
          <div className="approval-panel__field approval-panel__field--full">
            <dt>{t('attendance.approval.requestedChange')}</dt>
            <dd className="approval-panel__highlight">{request.requestedChange}</dd>
          </div>
          <div className="approval-panel__field approval-panel__field--full">
            <dt>{t('attendance.approval.reason')}</dt>
            <dd>{request.reason}</dd>
          </div>
        </dl>
      </div>

      <div className="approval-panel__section">
        <h4 className="approval-panel__section-title">{t('attendance.approval.attendanceRecord')}</h4>
        <div className="approval-panel__record-grid">
          <div className="approval-panel__record-item">
            <span className="approval-panel__record-label">{t('table.checkIn')}</span>
            <span className="approval-panel__record-value">{request.checkIn}</span>
          </div>
          <div className="approval-panel__record-item">
            <span className="approval-panel__record-label">{t('table.checkOut')}</span>
            <span className="approval-panel__record-value">{request.checkOut}</span>
          </div>
          <div className="approval-panel__record-item">
            <span className="approval-panel__record-label">{t('table.workHours')}</span>
            <span className="approval-panel__record-value">{request.workHours}</span>
          </div>
          <div className="approval-panel__record-item">
            <span className="approval-panel__record-label">{t('table.breakHours')}</span>
            <span className="approval-panel__record-value">{request.breakHours}</span>
          </div>
        </div>
        <p className="approval-panel__submitted">{t('attendance.approval.submitted', { date: request.submittedAt })}</p>
      </div>

      {request.status === 'Rejected' && request.rejectReason && (
        <div className="approval-panel__reject-note">
          <strong>{t('attendance.approval.rejectionReason')}</strong> {request.rejectReason}
        </div>
      )}

      {isPending && (
        <div className="approval-panel__actions">
          <button
            type="button"
            className="approval-panel__btn approval-panel__btn--approve"
            onClick={() => onApprove?.(request)}
            disabled={isProcessing}
          >
            {t('attendance.approval.approve')}
          </button>
          <button
            type="button"
            className="approval-panel__btn approval-panel__btn--reject"
            onClick={() => onReject?.(request)}
            disabled={isProcessing}
          >
            {t('attendance.approval.reject')}
          </button>
        </div>
      )}

      {rejectError && <p className="approval-panel__error">{rejectError}</p>}
    </div>
  );
}

export default ApprovalPanel;

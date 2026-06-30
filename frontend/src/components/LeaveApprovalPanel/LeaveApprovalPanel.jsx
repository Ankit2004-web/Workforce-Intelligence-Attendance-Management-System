import LeaveStatusBadge from '../LeaveStatusBadge';
import { useTranslation } from '../../context/LanguageContext';
import './LeaveApprovalPanel.css';

function LeaveApprovalPanel({
  request,
  onApprove,
  onReject,
  onEscalate,
  isProcessing,
}) {
  const { t } = useTranslation();

  if (!request) {
    return (
      <div className="leave-approval-panel leave-approval-panel--empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
        <p>{t('leave.approval.selectRequest')}</p>
      </div>
    );
  }

  const isPending = request.status === 'Pending';

  return (
    <div className="leave-approval-panel">
      <div className="leave-approval-panel__header">
        <h3 className="leave-approval-panel__title">{t('leave.approval.details')}</h3>
        <LeaveStatusBadge status={request.status} size="lg" />
      </div>

      <div className="leave-approval-panel__section">
        <h4 className="leave-approval-panel__section-title">{t('attendance.approval.employee')}</h4>
        <dl className="leave-approval-panel__fields">
          <div className="leave-approval-panel__field">
            <dt>{t('attendance.approval.name')}</dt>
            <dd>{request.employeeName || t('common.notAvailable')}</dd>
          </div>
          <div className="leave-approval-panel__field">
            <dt>{t('attendance.approval.code')}</dt>
            <dd>{request.employeeCode || t('common.notAvailable')}</dd>
          </div>
          <div className="leave-approval-panel__field">
            <dt>{t('filter.department')}</dt>
            <dd>{request.department || t('common.notAvailable')}</dd>
          </div>
        </dl>
      </div>

      <div className="leave-approval-panel__section">
        <h4 className="leave-approval-panel__section-title">{t('leave.approval.leaveRequest')}</h4>
        <dl className="leave-approval-panel__fields">
          <div className="leave-approval-panel__field">
            <dt>{t('leave.leaveType')}</dt>
            <dd className="leave-approval-panel__highlight">{request.leaveType}</dd>
          </div>
          <div className="leave-approval-panel__field">
            <dt>{t('leave.fromDate')}</dt>
            <dd>{request.fromDate}</dd>
          </div>
          <div className="leave-approval-panel__field">
            <dt>{t('leave.toDate')}</dt>
            <dd>{request.toDate}</dd>
          </div>
          <div className="leave-approval-panel__field">
            <dt>{t('leave.approval.days')}</dt>
            <dd>{t('leave.daysCount', { count: request.days })}</dd>
          </div>
          <div className="leave-approval-panel__field leave-approval-panel__field--full">
            <dt>{t('leave.reason')}</dt>
            <dd>{request.reason}</dd>
          </div>
        </dl>
      </div>

      {request.balanceContext && (
        <div className="leave-approval-panel__balance">
          <h4 className="leave-approval-panel__section-title">{t('leave.approval.balanceContext')}</h4>
          <div className="leave-approval-panel__balance-grid">
            <div className="leave-approval-panel__balance-item">
              <span className="leave-approval-panel__balance-value">
                {request.balanceContext.available}
              </span>
              <span className="leave-approval-panel__balance-label">{t('leave.approval.available')}</span>
            </div>
            <div className="leave-approval-panel__balance-item">
              <span className="leave-approval-panel__balance-value leave-approval-panel__balance-value--warn">
                {request.balanceContext.requested}
              </span>
              <span className="leave-approval-panel__balance-label">{t('leave.approval.requested')}</span>
            </div>
            <div className="leave-approval-panel__balance-item">
              <span className="leave-approval-panel__balance-value leave-approval-panel__balance-value--success">
                {request.balanceContext.remaining}
              </span>
              <span className="leave-approval-panel__balance-label">{t('leave.approval.remaining')}</span>
            </div>
          </div>
        </div>
      )}

      <p className="leave-approval-panel__applied">{t('leave.approval.applied', { date: request.appliedDate })}</p>

      {request.rejectReason && (
        <div className="leave-approval-panel__note leave-approval-panel__note--reject">
          <strong>{t('leave.approval.rejection')}</strong> {request.rejectReason}
        </div>
      )}

      {request.escalationComment && (
        <div className="leave-approval-panel__note leave-approval-panel__note--escalate">
          <strong>{t('leave.approval.escalation')}</strong> {request.escalationComment}
        </div>
      )}

      {isPending && (
        <div className="leave-approval-panel__actions">
          <button
            type="button"
            className="leave-approval-panel__btn leave-approval-panel__btn--approve"
            onClick={() => onApprove?.(request)}
            disabled={isProcessing}
          >
            {t('leave.approval.approve')}
          </button>
          <button
            type="button"
            className="leave-approval-panel__btn leave-approval-panel__btn--reject"
            onClick={() => onReject?.(request)}
            disabled={isProcessing}
          >
            {t('leave.approval.reject')}
          </button>
          <button
            type="button"
            className="leave-approval-panel__btn leave-approval-panel__btn--escalate"
            onClick={() => onEscalate?.(request)}
            disabled={isProcessing}
          >
            {t('leave.approval.escalate')}
          </button>
        </div>
      )}
    </div>
  );
}

export default LeaveApprovalPanel;

import { useTranslation } from '../../context/LanguageContext';
import './LeaveStatusBadge.css';

const VARIANT = {
  Pending: 'pending',
  Approved: 'approved',
  Rejected: 'rejected',
  Cancelled: 'cancelled',
  Escalated: 'escalated',
};

const STATUS_KEYS = {
  Pending: 'enum.leave.pending',
  Approved: 'enum.leave.approved',
  Rejected: 'enum.leave.rejected',
  Cancelled: 'enum.leave.cancelled',
  Escalated: 'enum.leave.escalated',
};

function LeaveStatusBadge({ status, size = 'md' }) {
  const { t } = useTranslation();
  const key = VARIANT[status] || 'neutral';
  const labelKey = STATUS_KEYS[status];

  return (
    <span className={`leave-status-badge leave-status-badge--${key} leave-status-badge--${size}`}>
      {labelKey ? t(labelKey) : status}
    </span>
  );
}

export default LeaveStatusBadge;

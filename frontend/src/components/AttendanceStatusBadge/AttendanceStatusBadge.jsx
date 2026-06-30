import { useTranslation } from '../../context/LanguageContext';
import './AttendanceStatusBadge.css';

const STATUS_VARIANT = {
  Present: 'present',
  Late: 'late',
  Absent: 'absent',
  'Half Day': 'half-day',
  Pending: 'pending',
  Approved: 'approved',
  Rejected: 'rejected',
};

const STATUS_KEYS = {
  Present: 'enum.attendance.present',
  Late: 'enum.attendance.late',
  Absent: 'enum.attendance.absent',
  'Half Day': 'enum.attendance.halfDay',
  Pending: 'enum.leave.pending',
  Approved: 'enum.leave.approved',
  Rejected: 'enum.leave.rejected',
};

function AttendanceStatusBadge({ status, size = 'md' }) {
  const { t } = useTranslation();
  const key = STATUS_VARIANT[status] || 'neutral';
  const className = `att-status-badge att-status-badge--${key} att-status-badge--${size}`;
  const labelKey = STATUS_KEYS[status];
  return <span className={className}>{labelKey ? t(labelKey) : status}</span>;
}

export default AttendanceStatusBadge;

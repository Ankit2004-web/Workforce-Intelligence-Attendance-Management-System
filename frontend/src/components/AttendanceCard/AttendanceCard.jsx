import AttendanceStatusBadge from '../AttendanceStatusBadge';
import './AttendanceCard.css';

function AttendanceCard({ label, value, subtext, icon, variant = 'primary' }) {
  return (
    <div className={`attendance-card attendance-card--${variant}`}>
      {icon && <div className="attendance-card__icon">{icon}</div>}
      <div className="attendance-card__content">
        <span className="attendance-card__label">{label}</span>
        <span className="attendance-card__value">{value}</span>
        {subtext && <span className="attendance-card__subtext">{subtext}</span>}
      </div>
    </div>
  );
}

export function AttendanceStatusCard({ status }) {
  return (
    <div className="attendance-card attendance-card--status">
      <div className="attendance-card__content">
        <span className="attendance-card__label">Current Status</span>
        <AttendanceStatusBadge status={status} size="lg" />
      </div>
    </div>
  );
}

export default AttendanceCard;

import LeaveStatusBadge from '../LeaveStatusBadge';
import './LeaveRequestCard.css';

function LeaveRequestCard({ request, compact }) {
  if (!request) return null;

  return (
    <div className={`leave-request-card ${compact ? 'leave-request-card--compact' : ''}`}>
      <div className="leave-request-card__header">
        <div>
          <span className="leave-request-card__id">{request.id}</span>
          <h4 className="leave-request-card__type">{request.leaveType}</h4>
        </div>
        <LeaveStatusBadge status={request.status} />
      </div>
      <div className="leave-request-card__dates">
        <span>{request.fromDate}</span>
        <span className="leave-request-card__arrow">→</span>
        <span>{request.toDate}</span>
        <span className="leave-request-card__days">{request.days} day(s)</span>
      </div>
      {!compact && request.reason && (
        <p className="leave-request-card__reason">{request.reason}</p>
      )}
      <span className="leave-request-card__applied">Applied: {request.appliedDate}</span>
    </div>
  );
}

export default LeaveRequestCard;

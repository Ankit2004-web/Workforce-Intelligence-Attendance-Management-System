import './ShiftCard.css';
import { getShiftColorKey } from '../../services/mockShiftData';

function ShiftCard({
  shiftType,
  category,
  employeeCount,
  hasConflict,
  holidayName,
  compact,
  onClick,
}) {
  const colorKey = hasConflict ? 'conflict' : (category || getShiftColorKey(shiftType));
  const showCount = employeeCount != null && employeeCount > 0
    && colorKey !== 'holiday'
    && colorKey !== 'off';

  const shortLabel = compact
    ? shiftType.replace(' Shift', '').replace(' Leave', '').split(' ')[0]
    : shiftType.replace(' Shift', '');

  return (
    <button
      type="button"
      className={`shift-card shift-card--${colorKey} ${compact ? 'shift-card--compact' : ''} ${
        hasConflict ? 'shift-card--conflict' : ''
      }`}
      title={
        holidayName
          ? `${holidayName} — ${shiftType}`
          : `${shiftType}${employeeCount != null ? ` · ${employeeCount} employees` : ''}`
      }
      onClick={(event) => {
        event.stopPropagation();
        onClick?.({ shiftType, category, employeeCount, hasConflict, holidayName });
      }}
    >
      <span className="shift-card__label">
        <span className="shift-card__type">{shortLabel}</span>
        {showCount && (
          <span className="shift-card__count-wrap" aria-hidden="true">
            <svg className="shift-card__people-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            <span className="shift-card__count">{employeeCount}</span>
          </span>
        )}
      </span>
      {hasConflict && <span className="shift-card__conflict-dot" aria-label="Conflict" />}
    </button>
  );
}

export default ShiftCard;

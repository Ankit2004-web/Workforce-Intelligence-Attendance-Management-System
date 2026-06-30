import './AttendanceTimeline.css';

const EVENT_ICONS = {
  checkIn: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
      <polyline points="10 17 15 12 10 7" />
      <line x1="15" y1="12" x2="3" y2="12" />
    </svg>
  ),
  breakStart: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <line x1="10" y1="15" x2="10" y2="9" />
      <line x1="14" y1="15" x2="14" y2="9" />
    </svg>
  ),
  breakEnd: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polygon points="5 3 19 12 5 21 5 3" />
    </svg>
  ),
  checkOut: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  ),
};

function AttendanceTimeline({ events = [] }) {
  return (
    <div className="attendance-timeline">
      {events.map((event, index) => (
        <div
          key={event.id || index}
          className={`attendance-timeline__item ${
            event.completed ? 'attendance-timeline__item--completed' : ''
          } ${event.active ? 'attendance-timeline__item--active' : ''} ${
            event.pending ? 'attendance-timeline__item--pending' : ''
          }`}
        >
          <div className="attendance-timeline__track">
            <div className="attendance-timeline__dot">
              {EVENT_ICONS[event.type] || EVENT_ICONS.checkIn}
            </div>
            {index < events.length - 1 && <div className="attendance-timeline__line" />}
          </div>
          <div className="attendance-timeline__content">
            <span className="attendance-timeline__label">{event.label}</span>
            <span className="attendance-timeline__time">
              {event.time || (event.pending ? 'Pending' : '—')}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default AttendanceTimeline;

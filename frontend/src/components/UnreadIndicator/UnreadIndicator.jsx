import './UnreadIndicator.css';

function UnreadIndicator({ show = true, className = '' }) {
  if (!show) return null;
  return <span className={`unread-indicator ${className}`} aria-label="Unread" />;
}

export default UnreadIndicator;

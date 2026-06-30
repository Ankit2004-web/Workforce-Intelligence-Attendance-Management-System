import './NotificationBadge.css';

function NotificationBadge({ count = 0, max = 99 }) {
  if (!count || count <= 0) return null;

  const display = count > max ? `${max}+` : count;

  return (
    <span className="notification-badge" aria-label={`${count} unread notifications`}>
      {display}
    </span>
  );
}

export default NotificationBadge;

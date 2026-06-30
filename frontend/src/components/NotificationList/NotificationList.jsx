import NotificationCard from '../NotificationCard';
import { useTranslation } from '../../context/LanguageContext';
import './NotificationList.css';

function NotificationList({
  notifications,
  emptyMessage,
  onMarkRead,
  onArchive,
  compact = false,
}) {
  const { t } = useTranslation();

  if (notifications.length === 0) {
    return (
      <div className="notification-list__empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        <p>{emptyMessage ?? t('notifications.noFound')}</p>
      </div>
    );
  }

  return (
    <div className={`notification-list ${compact ? 'notification-list--compact' : ''}`}>
      {notifications.map((notification) => (
        <NotificationCard
          key={notification.id}
          notification={notification}
          compact={compact}
          onMarkRead={onMarkRead}
          onArchive={onArchive}
        />
      ))}
    </div>
  );
}

export default NotificationList;

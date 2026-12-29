import { useNavigate } from 'react-router-dom';
import UnreadIndicator from '../UnreadIndicator';
import {
  CATEGORY_CONFIG,
  formatRelativeTime,
  getMessagePreview,
} from '../../services/mockNotificationData';
import { canAccessPath, getCurrentRoleCode } from '../../config/roleAccess';
import { useTranslation } from '../../context/LanguageContext';
import './NotificationCard.css';

const CHANNEL_LABEL_KEYS = {
  'in-app': 'notifications.channel.inApp',
  email: 'notifications.channel.email',
  teams: 'notifications.channel.teams',
};

const NOTIF_STATUS_KEYS = {
  unread: 'enum.notifStatus.unread',
  read: 'enum.notifStatus.read',
  archived: 'enum.notifStatus.archived',
};

const CATEGORY_LABEL_KEYS = {
  attendance: 'notifications.category.attendance',
  leave: 'notifications.category.leave',
  shift: 'notifications.category.shift',
  system: 'notifications.category.system',
};

const ICONS = {
  clock: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  calendar: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  shift: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <path d="M8 14h.01M12 14h.01M16 14h.01" />
    </svg>
  ),
  shield: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  ),
};

function destinationFor(notification) {
  const role = getCurrentRoleCode() ?? 'employee';
  const requested = notification.moduleRoute;
  if (requested && canAccessPath(requested, role)) {
    return requested;
  }

  const text = `${notification.title ?? ''} ${notification.category ?? ''} ${requested ?? ''}`.toLowerCase();
  if (text.includes('leave')) return '/leave/history';
  if (text.includes('attendance') || text.includes('check')) return '/attendance/history';
  if (text.includes('shift')) return '/shift/calendar';
  if (text.includes('password') || text.includes('security') || text.includes('account')) return '/settings/profile';
  return '/notifications';
}

function NotificationCard({
  notification,
  compact = false,
  onMarkRead,
  onArchive,
  onOpen,
}) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const config = CATEGORY_CONFIG[notification.category] || CATEGORY_CONFIG.system;
  const isUnread = notification.status === 'unread';
  const isArchived = notification.status === 'archived';

  const handleOpen = () => {
    if (isUnread && onMarkRead) onMarkRead(notification.id);
    if (onOpen) {
      onOpen(notification);
      return;
    }
    navigate(destinationFor(notification));
  };

  return (
    <article
      className={`notification-card ${isUnread ? 'notification-card--unread' : ''} ${
        isArchived ? 'notification-card--archived' : ''
      } ${compact ? 'notification-card--compact' : ''}`}
      onClick={handleOpen}
      onKeyDown={(event) => event.key === 'Enter' && handleOpen()}
      role="button"
      tabIndex={0}
    >
      <div
        className="notification-card__icon"
        style={{ '--notif-accent': config.color }}
        aria-hidden="true"
      >
        {ICONS[config.icon]}
      </div>

      <div className="notification-card__body">
        <div className="notification-card__header">
          <div className="notification-card__title-row">
            {isUnread && <UnreadIndicator className="notification-card__unread-dot" />}
            <h3 className="notification-card__title">{notification.title}</h3>
          </div>
          <span className="notification-card__time">{formatRelativeTime(notification.timestamp, t)}</span>
        </div>

        <p className="notification-card__message">
          {compact ? getMessagePreview(notification.message, 70) : getMessagePreview(notification.message)}
        </p>

        {!compact && (
          <div className="notification-card__meta">
            <span className="notification-card__module">
              {t(CATEGORY_LABEL_KEYS[notification.category] ?? notification.module, notification.module)}
            </span>
            <span className="notification-card__type">{notification.type}</span>
            <span className="notification-card__channel">
              {t(CHANNEL_LABEL_KEYS[notification.channel] ?? notification.channel, notification.channel)}
            </span>
            <span className={`notification-card__status notification-card__status--${notification.status}`}>
              {t(NOTIF_STATUS_KEYS[notification.status] ?? notification.status, notification.status)}
            </span>
          </div>
        )}

        {!compact && (
          <div className="notification-card__actions" onClick={(event) => event.stopPropagation()}>
            {isUnread && onMarkRead && (
              <button type="button" className="notification-card__action" onClick={() => onMarkRead(notification.id)}>
                {t('notifications.dropdown.markAllRead')}
              </button>
            )}
            {!isArchived && onArchive && (
              <button type="button" className="notification-card__action" onClick={() => onArchive(notification.id)}>
                {t('notifications.stat.archived')}
              </button>
            )}
            <button type="button" className="notification-card__action notification-card__action--primary" onClick={handleOpen}>
              {t('common.view')}
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

export default NotificationCard;

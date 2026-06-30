import { useTranslation } from '../../context/LanguageContext';
import './NotificationWidget.css';

function NotificationWidget({ title, notifications = [], onViewAll }) {
  const { t } = useTranslation();
  const resolvedTitle = title ?? t('nav.notifications');

  return (
    <div className="notification-widget">
      <div className="notification-widget__header">
        <h3 className="notification-widget__title">{resolvedTitle}</h3>
        {onViewAll && (
          <button type="button" className="notification-widget__view-all" onClick={onViewAll}>
            {t('notifications.widget.viewAll')}
          </button>
        )}
      </div>
      <ul className="notification-widget__list">
        {notifications.length === 0 ? (
          <li className="notification-widget__empty">{t('notifications.widget.empty')}</li>
        ) : (
          notifications.map((item) => (
            <li
              key={item.id}
              className={`notification-widget__item ${item.unread ? 'notification-widget__item--unread' : ''}`}
            >
              <div className="notification-widget__dot" aria-hidden="true" />
              <div className="notification-widget__content">
                <span className="notification-widget__item-title">{item.title}</span>
                <p className="notification-widget__message">{item.message}</p>
                <span className="notification-widget__time">{item.time}</span>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

export default NotificationWidget;

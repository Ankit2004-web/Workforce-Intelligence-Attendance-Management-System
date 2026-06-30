import { useRef, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import NotificationBadge from '../NotificationBadge';
import NotificationCard from '../NotificationCard';
import { useNotifications } from '../../context/NotificationContext';
import { useTranslation } from '../../context/LanguageContext';
import { ROUTES } from '../../routes/routeConfig';
import { useDropdownClickOutside, useHeaderDropdownPosition } from '../../hooks/useHeaderDropdownPosition';
import './NotificationDropdown.css';

function NotificationDropdown() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const panelRef = useRef(null);
  const navigate = useNavigate();
  const panelStyle = useHeaderDropdownPosition(containerRef, open, { align: 'right', gap: 10, width: 400 });
  const {
    unreadCount,
    recentNotifications,
    ensureNotificationsLoaded,
    markAsRead,
    markAllAsRead,
    archiveNotification,
  } = useNotifications();

  useEffect(() => {
    if (open) {
      void ensureNotificationsLoaded();
    }
  }, [open, ensureNotificationsLoaded]);

  useDropdownClickOutside([containerRef, panelRef], open, () => setOpen(false));

  const handleViewAll = () => {
    setOpen(false);
    navigate(ROUTES.NOTIFICATIONS);
  };

  const handlePreferences = () => {
    setOpen(false);
    navigate(ROUTES.NOTIFICATION_PREFERENCES);
  };

  return (
    <div className="notification-dropdown" ref={containerRef}>
      <button
        type="button"
        className={`notification-dropdown__trigger ${open ? 'notification-dropdown__trigger--active' : ''}`}
        onClick={() => setOpen((prev) => !prev)}
        aria-label={t('notifications.dropdown.aria')}
        aria-expanded={open}
        aria-haspopup="true"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        <NotificationBadge count={unreadCount} />
      </button>

      {open && panelStyle && createPortal(
        <div
          ref={panelRef}
          className="notification-dropdown__panel notification-dropdown__panel--portal"
          style={panelStyle}
          role="menu"
        >
          <div className="notification-dropdown__header">
            <h2 className="notification-dropdown__title">{t('notifications.dropdown.title')}</h2>
            {unreadCount > 0 && (
              <button
                type="button"
                className="notification-dropdown__mark-all"
                onClick={markAllAsRead}
              >
                {t('notifications.dropdown.markAllRead')}
              </button>
            )}
          </div>

          <div className="notification-dropdown__list">
            {recentNotifications.length === 0 ? (
              <p className="notification-dropdown__empty">{t('notifications.dropdown.empty')}</p>
            ) : (
              recentNotifications.map((notification) => (
                <div key={notification.id} className="notification-dropdown__item">
                  <NotificationCard
                    notification={notification}
                    compact
                    onMarkRead={markAsRead}
                    onArchive={archiveNotification}
                  />
                </div>
              ))
            )}
          </div>

          <div className="notification-dropdown__footer">
            <button type="button" className="notification-dropdown__footer-btn" onClick={handleViewAll}>
              {t('notifications.dropdown.viewAll')}
            </button>
            <button type="button" className="notification-dropdown__footer-btn" onClick={handlePreferences}>
              {t('notifications.dropdown.preferences')}
            </button>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}

export default NotificationDropdown;

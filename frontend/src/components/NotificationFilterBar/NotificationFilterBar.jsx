import { NOTIFICATION_TYPES, NOTIFICATION_STATUSES } from '../../services/mockNotificationData';
import { useTranslation } from '../../context/LanguageContext';
import './NotificationFilterBar.css';

const NOTIF_STATUS_KEYS = {
  unread: 'enum.notifStatus.unread',
  read: 'enum.notifStatus.read',
  archived: 'enum.notifStatus.archived',
};

function NotificationFilterBar({
  search,
  onSearchChange,
  type,
  onTypeChange,
  status,
  onStatusChange,
  dateFrom,
  onDateFromChange,
  dateTo,
  onDateToChange,
  onReset,
}) {
  const { t } = useTranslation();

  return (
    <div className="notification-filter-bar">
      <div className="notification-filter-bar__search">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="search"
          className="notification-filter-bar__search-input"
          placeholder={t('notifications.filter.searchPlaceholder')}
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label={t('notifications.filter.searchPlaceholder')}
        />
      </div>

      <div className="notification-filter-bar__filters">
        <div className="notification-filter-bar__field">
          <label htmlFor="notif-type" className="notification-filter-bar__label">{t('notifications.filter.type')}</label>
          <select
            id="notif-type"
            className="notification-filter-bar__select"
            value={type}
            onChange={(e) => onTypeChange(e.target.value)}
          >
            <option value="">{t('notifications.filter.allTypes')}</option>
            {NOTIFICATION_TYPES.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>

        <div className="notification-filter-bar__field">
          <label htmlFor="notif-status" className="notification-filter-bar__label">{t('notifications.filter.status')}</label>
          <select
            id="notif-status"
            className="notification-filter-bar__select"
            value={status}
            onChange={(e) => onStatusChange(e.target.value)}
          >
            <option value="">{t('notifications.filter.allStatuses')}</option>
            {NOTIFICATION_STATUSES.map((s) => (
              <option key={s} value={s}>{t(NOTIF_STATUS_KEYS[s] ?? s, s)}</option>
            ))}
          </select>
        </div>

        <div className="notification-filter-bar__field">
          <label htmlFor="notif-from" className="notification-filter-bar__label">{t('filter.dateFrom')}</label>
          <input
            id="notif-from"
            type="date"
            className="notification-filter-bar__input"
            value={dateFrom}
            onChange={(e) => onDateFromChange(e.target.value)}
          />
        </div>

        <div className="notification-filter-bar__field">
          <label htmlFor="notif-to" className="notification-filter-bar__label">{t('filter.dateTo')}</label>
          <input
            id="notif-to"
            type="date"
            className="notification-filter-bar__input"
            value={dateTo}
            onChange={(e) => onDateToChange(e.target.value)}
          />
        </div>

        {onReset && (
          <button type="button" className="notification-filter-bar__reset" onClick={onReset}>
            {t('notifications.filter.reset')}
          </button>
        )}
      </div>
    </div>
  );
}

export default NotificationFilterBar;
